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
-- 26/12/2026: đánh dấu thư mời Zoom xây kênh đã gửi / đã huỷ (api/_lib/xay-kenh-moi-lai.js).
alter table edit_ai_dang_ky add column if not exists moi_lai text;

-- 03/12/2026: sđt được chị Quỳnh CẤP TAY quyền vào học (tặng kèm bộ kit Xây Kênh, học viên 1:1...) không qua chuyển khoản.
-- api/edit-ai-hoc.js và api/edit-ai-lp-status.js coi sđt có trong bảng này như đã thanh toán. Thêm người bằng
-- insert ... on conflict do nothing (file cấp quyền để ngoài repo vì có sđt). Chỉ service role đọc: bật RLS, không policy.
create table if not exists edit_ai_cap_tay (
  phone text primary key,          -- 10 số, bắt đầu bằng 0, đúng sđt học viên gõ ở trang học
  ghi_chu text,
  created_at timestamptz not null default now()
);
alter table edit_ai_cap_tay enable row level security;
