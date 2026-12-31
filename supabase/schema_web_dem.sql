-- Đếm khách cho website Hệ Sinh Thái HIỂU. CHỈ lưu số đếm theo ngày: không IP, không cookie, không thông tin cá nhân.
-- Chạy lại nhiều lần không sao.
create table if not exists public.web_dem (
  ngay date not null,
  su_kien text not null,
  trang text not null,
  so integer not null default 0,
  primary key (ngay, su_kien, trang)
);
alter table public.web_dem enable row level security; -- không có policy: chỉ service_role đọc/ghi

create or replace function public.web_dem_tang(p_su_kien text, p_trang text)
returns void language sql security definer set search_path = public as $$
  insert into web_dem (ngay, su_kien, trang, so)
  values ((now() at time zone 'Asia/Ho_Chi_Minh')::date, p_su_kien, p_trang, 1)
  on conflict (ngay, su_kien, trang) do update set so = web_dem.so + 1;
$$;
revoke all on function public.web_dem_tang(text, text) from public, anon, authenticated;
grant execute on function public.web_dem_tang(text, text) to service_role;
