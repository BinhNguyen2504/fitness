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

-- Ghi một tài liệu. base là phiên bản máy đang giữ, 0 nếu tạo mới. Gọi lại cùng op thì không ghi thêm.
create function push_doc(p_kind text, p_id text, p_base int, p_op uuid, p_data jsonb, p_deleted boolean default false)
returns json language plpgsql security invoker set search_path = public as $$
declare r docs; ok boolean := true;
begin
  if auth.uid() is null then raise exception 'chưa đăng nhập' using errcode = '42501'; end if;
  -- Khóa theo người dùng để số seq tăng đúng thứ tự ghi xong, lần kéo về không sót dòng.
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text));
  select * into r from docs where owner = auth.uid() and kind = p_kind and id = p_id;
  if not found then
    insert into docs (kind, id, data, op, deleted) values (p_kind, p_id, p_data, p_op, p_deleted) returning * into r;
  elsif r.op = p_op then null;
  elsif r.version = p_base then
    update docs set data = p_data, version = r.version + 1, op = p_op, deleted = p_deleted, seq = nextval('docs_seq'), at = now()
      where owner = auth.uid() and kind = p_kind and id = p_id returning * into r;
  else ok := false;
  end if;
  return json_build_object('ok', ok, 'version', r.version, 'seq', r.seq, 'data', r.data, 'deleted', r.deleted);
end $$;
revoke all on function push_doc from public, anon;
grant execute on function push_doc to authenticated;
