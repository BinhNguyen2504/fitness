-- Cơ sở dữ liệu của ứng dụng trên Supabase (D06A mục 3.2 và 4). Chép từ spikes/offline-sync/schema.sql đã duyệt ở G6,
-- bỏ phần giả lập Supabase và thu lại các quyền mà Supabase cấp sẵn.
-- Chạy một lần trên project mới, trong SQL Editor. Lỗi ở đâu thì cả tệp bị hủy, không tạo dở dang.
-- Kho ảnh của bài tự thêm (D06A mục 4) nằm ở photos.sql, chạy sau tệp này.
begin;

create sequence docs_seq;
create table docs (
  owner   uuid not null default auth.uid(),
  kind    text not null check (kind in ('plan','session','exercise','override','settings')),
  id      text not null check (length(id) between 1 and 80),
  -- Cùng phép đo với size() trong check.js, nên máy biết trước mục nào sẽ bị từ chối. Đổi mức thì đổi cả hai nơi.
  data    jsonb not null check (octet_length(data::text) < 200000),
  version int  not null default 1,
  op      uuid not null,
  ops     jsonb not null default '{}',   -- 20 lần ghi gần nhất và phiên bản mỗi lần tạo ra
  deleted boolean not null default false,
  seq     bigint not null default nextval('docs_seq'),
  at      timestamptz not null default now(),
  primary key (owner, kind, id)
);
create index docs_pull on docs (owner, seq);
alter table docs enable row level security;
create policy own_read on docs for select to authenticated using (owner = auth.uid());
create policy own_add  on docs for insert to authenticated with check (owner = auth.uid());
create policy own_edit on docs for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
revoke all on docs from anon, authenticated, public;
grant select, insert, update on docs to authenticated;   -- không cấp delete: xóa là đánh dấu
revoke all on sequence docs_seq from anon, authenticated, public;   -- Supabase cấp sẵn quyền cho mọi thứ mới tạo trong public
grant usage on sequence docs_seq to authenticated;

-- Cách tính của bài cố định theo mã (D05 mục 2). Chặn ở bảng, nên ghi thẳng vào bảng cũng không đổi được.
create function keep_calc() returns trigger language plpgsql set search_path = public as $$
begin
  if new.data->'calc' is distinct from old.data->'calc' then raise exception 'không đổi được cách tính của mã %', old.id using errcode = '23514'; end if;
  return new;
end $$;
create trigger keep_calc before update on docs for each row when (old.kind = 'exercise') execute function keep_calc();
-- Buổi chép cách tính của bài, nên mỗi lần ghi phải so với mọi bản chép của tài khoản, không chỉ với tài liệu bài.
-- Tên trigger đứng sau keep_calc vì Postgres chạy theo thứ tự tên. Cùng số cấu trúc v mới so được, vì bản sau có thể ghi cách tính theo dạng khác.
create function calcs(p_kind text, p_id text, p_data jsonb) returns table (ex text, calc jsonb, v jsonb) language sql immutable set search_path = public as $$
  select p_id, p_data->'calc', p_data->'v' where p_kind = 'exercise' and p_data ? 'calc'
  union all select i->>'ex', i->'calc', p_data->'v' from jsonb_array_elements(case when p_kind = 'session' and jsonb_typeof(p_data->'items') = 'array' then p_data->'items' else '[]' end) i where i ? 'calc'
$$;
create function one_calc() returns trigger language plpgsql set search_path = public as $$
declare bad text;
begin
  -- Mỗi mã mục và mã hiệp chỉ có một lần trong buổi.
  if new.kind = 'session' then
    select x #>> '{}' into bad from jsonb_path_query(new.data, '$.items[*].id') x group by x having count(*) > 1 limit 1;
    if bad is null then select x #>> '{}' into bad from jsonb_path_query(new.data, '$.items[*].done[*].id') x group by x having count(*) > 1 limit 1; end if;
    if bad is not null then raise exception 'mã % có hai lần trong buổi %', bad, new.id using errcode = '23514'; end if;
  end if;
  with mine as materialized (select * from calcs(new.kind, new.id, new.data))
  select m.ex into bad from mine m join (select * from mine union all select c.* from docs d, calcs(d.kind, d.id, d.data) c where d.owner = new.owner and d.kind in ('exercise', 'session') and exists (select 1 from mine)) o
    on o.ex = m.ex and o.v is not distinct from m.v and o.calc is distinct from m.calc limit 1;
  if bad is not null then raise exception 'cách tính khác với dữ liệu đã có của bài %', bad using errcode = '23514'; end if;
  return new;
end $$;
create trigger one_calc before insert or update on docs for each row when (new.kind in ('exercise', 'session')) execute function one_calc();
revoke all on function keep_calc, calcs, one_calc from public, anon, authenticated;
grant execute on function calcs to authenticated;

-- Đợt của nơi lưu. Số phiên bản và seq trên máy chỉ so được trong cùng một đợt.
-- server_info: mã của lần dựng cơ sở dữ liệu. Đổi bằng tay sau khi khôi phục từ bản chép cũ, để mọi máy so lại từ đầu.
create table server_info (epoch uuid not null default gen_random_uuid());
insert into server_info default values;
alter table server_info enable row level security;
create policy any_read on server_info for select to authenticated using (true);
revoke all on server_info from anon, authenticated, public;
grant select on server_info to authenticated;
-- rounds: mã đợt của từng tài khoản, tự đổi khi ghi dòng đầu tiên vào chỗ trống. Nhờ vậy mất dữ liệu mà tài khoản, bộ đếm và
-- server_info còn nguyên thì các máy khác vẫn biết. Ứng dụng không xóa dòng nào, nên trống chỉ có thể là mới hoặc đã mất.
create table rounds (owner uuid primary key default auth.uid(), round uuid not null default gen_random_uuid());
alter table rounds enable row level security;
create policy own_round on rounds for all to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
revoke all on rounds from anon, authenticated, public;
grant select, insert, update on rounds to authenticated;
create function new_round(p_owner uuid) returns void language sql security invoker set search_path = public as
  $$ insert into rounds (owner) values (p_owner) on conflict (owner) do update set round = gen_random_uuid() $$;
create function open_round() returns trigger language plpgsql set search_path = public as $$
begin
  if not exists (select 1 from docs where owner = new.owner) then perform new_round(new.owner); end if;
  return new;
end $$;
create trigger open_round before insert on docs for each row execute function open_round();
create function cur_epoch() returns text language sql stable security invoker set search_path = public as
  $$ select (select epoch from server_info) || ':' || coalesce((select round::text from rounds where owner = auth.uid()), '') $$;
create function sync_info() returns json language sql stable security invoker set search_path = public as
  $$ select json_build_object('epoch', cur_epoch(), 'empty', not exists (select 1 from docs where owner = auth.uid())) $$;
-- Đợt và các dòng đọc trong cùng một lệnh, nên luôn thuộc về nhau.
create function pull_docs(p_after bigint) returns json language sql stable security invoker set search_path = public as
  $$ select json_build_object('epoch', cur_epoch(), 'rows', coalesce((select json_agg(r) from (select kind, id, data, version, deleted, seq from docs where owner = auth.uid() and seq > p_after order by seq limit 500) r), '[]')) $$;
revoke all on function new_round, open_round, cur_epoch, sync_info, pull_docs from public, anon, authenticated;
grant execute on function new_round, cur_epoch, sync_info, pull_docs to authenticated;

-- Ghi một tài liệu. base là phiên bản máy đang giữ, 0 nếu tạo mới. Gọi lại cùng op thì không ghi thêm.
-- p_epoch là đợt máy đang biết. Khác đợt thì không ghi, vì p_base không còn nghĩa.
-- mine là phiên bản mà chính lần ghi này đã tạo ra. Nhỏ hơn version nghĩa là sau đó máy khác đã ghi tiếp.
create function push_doc(p_kind text, p_id text, p_base int, p_op uuid, p_data jsonb, p_deleted boolean, p_epoch text)
returns json language plpgsql security invoker set search_path = public as $$
declare r docs; ok boolean := true; mine int;
begin
  if auth.uid() is null then raise exception 'chưa đăng nhập' using errcode = '42501'; end if;
  -- Khóa theo người dùng để số seq tăng đúng thứ tự ghi xong, lần kéo về không sót dòng.
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  select * into r from docs where owner = auth.uid() and kind = p_kind and id = p_id;
  -- Đúng lần ghi này đã được nhận: trả kết quả cũ, kể cả khi đợt đã đổi sau đó.
  if found and r.ops ? p_op::text then mine := (r.ops->>p_op::text)::int;
  elsif p_epoch is distinct from cur_epoch() then return json_build_object('ok', false, 'moved', true);
  elsif r.id is null then
    if p_base > 0 then
      -- Máy từng đồng bộ tài liệu này mà ở đây không có. Trống hết: không ghi lẻ, máy phải hỏi Gửi lại tất cả.
      if not exists (select 1 from docs where owner = auth.uid()) then return json_build_object('ok', false, 'gone', true); end if;
      -- Chỉ mất một phần: mở đợt mới để mọi máy so lại toàn bộ.
      perform new_round(auth.uid()); return json_build_object('ok', false, 'moved', true);
    end if;
    insert into docs (kind, id, data, op, ops, deleted) values (p_kind, p_id, p_data, p_op, jsonb_build_object(p_op, 1), p_deleted) returning * into r;
    mine := 1;
  elsif r.version = p_base then
    update docs set data = p_data, version = r.version + 1, op = p_op, deleted = p_deleted, seq = nextval('docs_seq'), at = now(),
        ops = coalesce((select jsonb_object_agg(k, v) from jsonb_each(r.ops) e(k, v) where v::int > r.version - 19), '{}') || jsonb_build_object(p_op, r.version + 1)
      where owner = auth.uid() and kind = p_kind and id = p_id returning * into r;
    mine := r.version;
  else ok := false;
  end if;
  return json_build_object('ok', ok, 'epoch', cur_epoch(), 'mine', mine, 'version', r.version, 'seq', r.seq, 'data', r.data, 'deleted', r.deleted);
end $$;
revoke all on function push_doc from public, anon, authenticated;
grant execute on function push_doc to authenticated;

commit;
