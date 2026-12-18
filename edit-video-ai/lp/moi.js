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

// 3 bước: video thật chạy trong khung điện thoại khi cuộn tới (không tiếng, rời khung hình thì dừng); sóng âm và dấu tick của AI.
(function(){
  const song=document.querySelector('.b3-song');
  if(song) for(let i=0;i<46;i++){ const u=document.createElement('u'), bo=(i>8&&i<14)||(i>26&&i<33);
    u.style.height=(bo?14:22+Math.abs(Math.sin(i*1.7)+Math.cos(i*.6))*36)+'%'; if(bo) u.className='bo'; song.appendChild(u); }
  if(!('IntersectionObserver' in window)) return;
  const it=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ai=document.querySelector('.b3-ai');
  if(ai) new IntersectionObserver((es,o)=>{ if(es[0].isIntersecting){ ai.classList.add('dang'); o.disconnect(); } },{threshold:.4}).observe(ai);
  if(it) return;
  document.querySelectorAll('.b3-may').forEach(m=>new IntersectionObserver(es=>{
    let v=m.querySelector('video');
    if(!es[0].isIntersecting){ if(v) v.pause(); return; }
    if(!v){ v=document.createElement('video'); v.muted=true; v.loop=true; v.playsInline=true; v.setAttribute('aria-hidden','true'); v.poster=m.querySelector('img').src; v.src=m.dataset.v; m.appendChild(v); }
    v.play().catch(()=>{});
  },{threshold:.3}).observe(m));
})();
