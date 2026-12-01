-- Khoá "Làm Chủ Edit Video Bằng AI" (edit-video-ai/lp/): lưu thông tin người đăng ký để TỰ GỬI EMAIL link học + việc cần làm ngay
-- sau khi họ chuyển khoản (api/edit-ai-dang-ky.js ghi, api/_lib/edit-ai-email.js + api/cron/edit-ai-gui-email.js gửi).
-- Chạy 1 lần trong Supabase SQL Editor. Chỉ service role ghi/đọc: bật RLS, KHÔNG tạo policy nào. File riêng theo từng app (xem CLAUDE.md).
create table if not exists edit_ai_dang_ky (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,      -- 10 số, bắt đầu bằng 0; cũng là mã trong nội dung CK "SEVQR EDITAI <sđt>"
  email text not null,
  email_sent_at timestamptz,       -- đã gửi email chào mừng chưa (chống gửi trùng)
  created_at timestamptz not null default now()
);
alter table edit_ai_dang_ky enable row level security;
create index if not exists edit_ai_dang_ky_created_idx on edit_ai_dang_ky (created_at desc);
