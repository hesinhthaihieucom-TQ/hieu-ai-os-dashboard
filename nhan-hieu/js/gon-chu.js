// Gập bớt chữ dài ở mọi trang (Quỳnh 2026-12-21: "vẫn quá nhiều chữ, muốn nhiều hình hơn chữ") — quy
// tắc chung của app: đoạn mô tả/gợi ý dài chỉ hiện vài dòng đầu + nút "Đọc thêm". CHỈ áp cho phần
// giải thích đầu trang và hộp gợi ý (.page-head p, .hint-box); KHÔNG đụng kết quả AI, bài viết, danh
// sách người dùng đã lưu, ô nhập (những chỗ đó người dùng cần đọc đủ). Không sửa nội dung, chỉ thêm
// class + 1 nút ngay sau phần tử, nên các module vẽ lại bằng innerHTML vẫn chạy bình thường (observer
// tự áp lại sau mỗi lần vẽ).
(function(){
  const MIN_CHARS = 170;
  // Hiệu ứng trượt-hiện chỉ cho lần vẽ đầu của mỗi trang (~2,5 giây đầu); sau đó mỗi lần module vẽ lại
  // (gõ ô tìm kiếm, bấm tab...) thì KHÔNG chạy lại, tránh nhấp nháy khi đang gõ.
  function apply(root){
    if(!root.dataset.t0) root.dataset.t0 = String(Date.now());
    else if(Date.now() - Number(root.dataset.t0) > 2500) root.classList.add('no-anim');
    root.querySelectorAll('.page-head p, .hint-box').forEach(el=>{
      if(el.dataset.gon) return;
      if(el.closest('.error-box')) return;
      if(el.querySelector('input,textarea,select,button')) return;
      if((el.textContent||'').trim().length < MIN_CHARS) return;
      el.dataset.gon = '1';
      el.classList.add('gon-chu');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'gon-nut'; btn.textContent = 'Đọc thêm ▾';
      btn.onclick = (e)=>{ e.stopPropagation(); const open = el.classList.toggle('gon-mo'); btn.textContent = open ? 'Thu gọn ▴' : 'Đọc thêm ▾'; };
      el.insertAdjacentElement('afterend', btn);
    });
  }
  function start(){
    const main = document.getElementById('main-content');
    if(!main){ setTimeout(start, 300); return; }
    apply(main);
    new MutationObserver(()=>apply(main)).observe(main, { childList:true, subtree:true });
  }
  // #main-content bị tạo lại mỗi lần đổi trang (renderApp) nên bám theo #app để gắn lại observer.
  const app = document.getElementById('app');
  if(app) new MutationObserver(()=>{ const m=document.getElementById('main-content'); if(m && !m.dataset.gonObs){ m.dataset.gonObs='1'; apply(m); new MutationObserver(()=>apply(m)).observe(m,{childList:true,subtree:true}); } }).observe(app,{childList:true,subtree:true});
  start();
})();
