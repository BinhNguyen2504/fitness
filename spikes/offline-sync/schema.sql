-- Thử mô hình "một bảng tài liệu". Khối đầu chỉ giả lập phần Supabase có sẵn.
create schema auth;
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid $$;
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
grant usage on schema public, auth to anon, authenticated;

create sequence docs_seq;
create table docs (
  owner   uuid not null default auth.uid(),
  kind    text not null check (kind in ('plan','session','exercise','override','settings')),
  id      text not null check (length(id) between 1 and 80),
  data    jsonb not null check (pg_column_size(data) < 200000),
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
grant usage on sequence docs_seq to authenticated;

-- Cách tính của bài cố định theo mã (D05 mục 2). Chặn ở bảng, nên ghi thẳng vào bảng cũng không đổi được.
create function keep_calc() returns trigger language plpgsql as $$
begin
  if new.data->'calc' is distinct from old.data->'calc' then raise exception 'không đổi được cách tính của mã %', old.id using errcode = '23514'; end if;
  return new;
end $$;
create trigger keep_calc before update on docs for each row when (old.kind = 'exercise') execute function keep_calc();

-- Mã của lần dựng cơ sở dữ liệu. Đổi nghĩa là nơi lưu đã được dựng lại, số seq trên máy không còn dùng được.
create table server_info (epoch uuid not null default gen_random_uuid());
insert into server_info default values;
alter table server_info enable row level security;
create policy any_read on server_info for select to authenticated using (true);
revoke all on server_info from anon, authenticated, public;
grant select on server_info to authenticated;
create function sync_info() returns json language sql stable security invoker set search_path = public as
  $$ select json_build_object('epoch', (select epoch from server_info), 'empty', not exists (select 1 from docs where owner = auth.uid())) $$;
revoke all on function sync_info from public, anon;
grant execute on function sync_info to authenticated;

-- Ghi một tài liệu. base là phiên bản máy đang giữ, 0 nếu tạo mới. Gọi lại cùng op thì không ghi thêm.
-- mine là phiên bản mà chính lần ghi này đã tạo ra. Nhỏ hơn version nghĩa là sau đó máy khác đã ghi tiếp.
create function push_doc(p_kind text, p_id text, p_base int, p_op uuid, p_data jsonb, p_deleted boolean default false)
returns json language plpgsql security invoker set search_path = public as $$
declare r docs; ok boolean := true; mine int;
begin
  if auth.uid() is null then raise exception 'chưa đăng nhập' using errcode = '42501'; end if;
  -- Khóa theo người dùng để số seq tăng đúng thứ tự ghi xong, lần kéo về không sót dòng.
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  select * into r from docs where owner = auth.uid() and kind = p_kind and id = p_id;
  if not found then
    -- Máy từng đồng bộ tài liệu này mà ở đây không có: nơi lưu đã bị làm trống. Không ghi lẻ, máy phải hỏi Gửi lại tất cả.
    if p_base > 0 then return json_build_object('ok', false, 'gone', true); end if;
    insert into docs (kind, id, data, op, ops, deleted) values (p_kind, p_id, p_data, p_op, jsonb_build_object(p_op, 1), p_deleted) returning * into r;
    mine := 1;
  elsif r.ops ? p_op::text then mine := (r.ops->>p_op::text)::int;
  elsif r.version = p_base then
    update docs set data = p_data, version = r.version + 1, op = p_op, deleted = p_deleted, seq = nextval('docs_seq'), at = now(),
        ops = coalesce((select jsonb_object_agg(k, v) from jsonb_each(r.ops) e(k, v) where v::int > r.version - 19), '{}') || jsonb_build_object(p_op, r.version + 1)
      where owner = auth.uid() and kind = p_kind and id = p_id returning * into r;
    mine := r.version;
  else ok := false;
  end if;
  return json_build_object('ok', ok, 'mine', mine, 'version', r.version, 'seq', r.seq, 'data', r.data, 'deleted', r.deleted);
end $$;
revoke all on function push_doc from public, anon;
grant execute on function push_doc to authenticated;
