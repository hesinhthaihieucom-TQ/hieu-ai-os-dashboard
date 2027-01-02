-- App "100 điều rực rỡ" (100-dieu/). Chạy lại bao nhiêu lần cũng được.
-- Mỗi người chỉ đọc/ghi được dữ liệu và ảnh của chính mình.

create table if not exists public.d100_docs (
  user_id uuid not null references auth.users(id) on delete cascade,
  doc_id text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, doc_id)
);
alter table public.d100_docs enable row level security;
drop policy if exists d100_docs_own on public.d100_docs;
create policy d100_docs_own on public.d100_docs for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- kho tệp riêng tư: thư mục con đầu tiên phải là id của chính người đó
insert into storage.buckets (id, name, public) values ('d100', 'd100', false)
  on conflict (id) do update set public = false;
drop policy if exists d100_files_own on storage.objects;
create policy d100_files_own on storage.objects for all to authenticated
  using (bucket_id = 'd100' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'd100' and (storage.foldername(name))[1] = auth.uid()::text);
