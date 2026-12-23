-- Hiểu Mệnh (hieu-menh/): mở khóa trọn bộ luận giải 199.000đ cho MỖI bộ thông tin (họ tên + ngày sinh).
-- Chỉ lưu MÃ BĂM (sha256) của họ tên + ngày sinh, KHÔNG lưu tên hay ngày sinh thật. Không cần tài khoản.
-- Luồng: trang gọi api/hieumenh-order tạo 1 dòng cho_thanh_toan kèm ref ngẫu nhiên -> khách chuyển khoản
-- "SEVQR HMN<ref>" đúng 199.000đ -> api/sepay-webhook.js (nhánh HMN) đổi thành da_thanh_toan ->
-- trang hỏi api/hieumenh-status theo mã băm để mở khóa. Cần chạy file này trong Supabase SQL Editor 1 lần.
-- An toàn chạy lại nhiều lần. Chỉ service_role (api/) đọc ghi; không có policy cho anon/authenticated.
create table if not exists hieumenh_unlocks (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  profile_hash text not null,
  amount integer not null default 199000,
  status text not null default 'cho_thanh_toan', -- cho_thanh_toan | da_thanh_toan | hoan_tien
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
alter table hieumenh_unlocks enable row level security;
create index if not exists hieumenh_unlocks_hash_idx on hieumenh_unlocks (profile_hash, status);
create index if not exists hieumenh_unlocks_created_idx on hieumenh_unlocks (created_at desc);
