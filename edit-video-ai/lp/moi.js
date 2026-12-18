// Phong cách mới: nhân đôi nội dung dải chạy để vòng lặp liền mạch. Chỉ là hình thức, lỗi cũng không ảnh hưởng đăng ký/thanh toán.
(function(){
  document.querySelectorAll('.chay div').forEach(d=>{ d.innerHTML+=d.innerHTML; });

  // "Hợp với ai": chia nhãn thành 2 hàng chạy ngược chiều; bản sao ẩn với trình đọc màn hình
  const box=document.querySelector('.k-chipsx'); if(!box) return;
  const nhan=[...box.children];
  [0,1].forEach(i=>{ const h=document.createElement('div'); h.className='hang';
    const ds=nhan.slice(i*3).concat(nhan.slice(0,i*3));
    for(let k=0;k<2;k++) ds.forEach(n=>{ const c=n.cloneNode(true); if(k||i) c.setAttribute('aria-hidden','true'); h.appendChild(c); });
    box.appendChild(h); });
  nhan.forEach(n=>n.remove());
})();
