-- Lộ trình 90 ngày xây kênh (tai-lieu/lo-trinh-kim-hanh/) — lưu tiến độ tick theo tài khoản.
-- Additive/idempotent: chạy lại bao nhiêu lần cũng được. Cần schema_core.sql đã chạy (dùng auth.users).
-- Chưa chạy file này thì trang vẫn dùng được, chỉ là tiến độ lưu trên trình duyệt thay vì tài khoản.

create table if not exists lo_trinh_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,   -- { start: 'YYYY-MM-DD', ticks: { 'd1_h0': true, ... } }
  updated_at timestamptz not null default now()
);

alter table lo_trinh_progress enable row level security;

drop policy if exists "lo_trinh_progress_select_own" on lo_trinh_progress;
create policy "lo_trinh_progress_select_own" on lo_trinh_progress
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "lo_trinh_progress_insert_own" on lo_trinh_progress;
create policy "lo_trinh_progress_insert_own" on lo_trinh_progress
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "lo_trinh_progress_update_own" on lo_trinh_progress;
create policy "lo_trinh_progress_update_own" on lo_trinh_progress
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Cấp tay quyền vào Lộ trình 90 ngày (khoá Huấn Luyện 1:1) cho 1 tài khoản: vào bảng profiles, bật hl11_access = true.
-- Học viên đã đóng khoá 1:1 qua ladipage (SePay) và admin tự có quyền, không cần bật cột này.
alter table profiles add column if not exists hl11_access boolean not null default false;
