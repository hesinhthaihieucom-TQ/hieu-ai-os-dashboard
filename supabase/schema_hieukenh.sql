-- Bộ kit "Hiểu để Xây Kênh": mỗi học viên có 1 trang Lộ trình 90 ngày riêng (/lotrinh90ngay/<tên>/),
-- do bộ kit trong Claude của học viên tự đẩy lên qua api/hieukenh-publish.js. Chị Quỳnh không phải thêm từng người.
-- Additive/idempotent: chạy lại bao nhiêu lần cũng được. Cần schema_core.sql đã chạy (profiles, is_admin(), auth.users).
-- Chưa chạy file này thì lệnh đẩy trang trả lỗi rõ ràng, bộ kit vẫn dùng được bình thường ở khung bên cạnh.
--
-- GHI CHÚ BẢO MẬT: học viên (role authenticated) CHỈ ĐỌC được dòng của chính mình, admin đọc tất cả.
-- KHÔNG có policy insert/update/delete cho authenticated: mọi lần ghi đi qua API bằng service role,
-- sau khi API kiểm tra quyền (tự mở khi đã đóng 1:1 hoặc mua riêng bộ kit, hoặc cấp tay), giới hạn kích thước và lọc link.

create table if not exists hieukenh_sites (
  user_id uuid primary key references auth.users(id) on delete cascade,
  slug text not null unique,
  ten text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists hieukenh_pages (
  user_id uuid not null references auth.users(id) on delete cascade,
  page_key text not null check (page_key in ('ho-so','lich','hom-nay','duyet-dang','tuan','bo-link')),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, page_key)
);

-- 02/12/2026: thêm bảng 'bo-link' (lệnh 6 Bộ link sản phẩm). Bảng tạo từ trước vẫn giữ ràng buộc cũ
-- (create table if not exists không đổi bảng có sẵn), nên phải thay ràng buộc ở đây; không làm thì lệnh 6 đẩy lên bị từ chối.
alter table hieukenh_pages drop constraint if exists hieukenh_pages_page_key_check;
alter table hieukenh_pages add constraint hieukenh_pages_page_key_check
  check (page_key in ('ho-so','lich','hom-nay','duyet-dang','tuan','bo-link'));

alter table hieukenh_sites enable row level security;
alter table hieukenh_pages enable row level security;

drop policy if exists "hieukenh_sites_select_own_or_admin" on hieukenh_sites;
create policy "hieukenh_sites_select_own_or_admin" on hieukenh_sites
  for select to authenticated using (user_id = auth.uid() or is_admin());

drop policy if exists "hieukenh_pages_select_own_or_admin" on hieukenh_pages;
create policy "hieukenh_pages_select_own_or_admin" on hieukenh_pages
  for select to authenticated using (user_id = auth.uid() or is_admin());

-- Quyền dùng bộ kit (đẩy trang lên lộ trình) TỰ MỞ khi sepay_transactions có khoản "SEVQR HL11 <ref_code>"
-- (5.900.000đ / 8.900.000đ) hoặc "SEVQR KIT <ref_code>" (1.490.000đ), xem api/hieukenh-publish.js.
-- Cột dưới đây chỉ để cấp tay trường hợp đặc biệt (tặng, đóng bằng cách khác): bật hieukenh_access = true.
-- Admin tự có quyền. Cũng có thể cấp nhanh qua biến môi trường Vercel HIEUKENH_EMAILS (email cách nhau dấu phẩy).
alter table profiles add column if not exists hieukenh_access boolean not null default false;
