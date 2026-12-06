(function(){
// "Tổng Kết" — GOM 3 màn Tuần/Tháng/Năm vào 1 mục có 3 tab (06/12/2026, Quỳnh: "3 phần tổng kết có gom lại được không").
// Mỗi tab vẫn là module cũ nguyên vẹn (tong-ket-tuan/thang/nam.js), chỉ vẽ vào ô con #tk-sub — không sửa logic bên trong.
// Link cũ #tong-ket-tuan/#tong-ket-thang/#tong-ket-nam vẫn chạy: app-shell.js đổi sang route này + đặt window.PendingTongKetTab.
const TABS = [['tuan','📅','Tuần','tong-ket-tuan'],['thang','📊','Tháng','tong-ket-thang'],['nam','🏆','Năm','tong-ket-nam']];
let lastTab = 'tuan';

function render(container, ctx){
  let tab = lastTab;
  if(window.PendingTongKetTab){ tab = window.PendingTongKetTab; window.PendingTongKetTab = null; }
  if(!TABS.some(t=>t[0]===tab)) tab = 'tuan';

  function draw(){
    lastTab = tab;
    container.innerHTML = `
      <div class="seg">${TABS.map(([k,ic,label])=>`<div class="${tab===k?'on':''}" data-tk-tab="${k}" style="font-size:17px;font-weight:800;">${ic} ${label}</div>`).join('')}</div>
      <div id="tk-sub"></div>`;
    container.querySelectorAll('[data-tk-tab]').forEach(el=>{ el.onclick = ()=>{ tab = el.getAttribute('data-tk-tab'); draw(); window.scrollTo(0,0); }; });
    const key = TABS.find(t=>t[0]===tab)[3];
    const mod = window.Modules && window.Modules[key];
    if(mod) mod.render(container.querySelector('#tk-sub'), ctx);
  }
  draw();
}

window.Modules = window.Modules || {};
window.Modules['tong-ket'] = { title:'Tổng Kết', render };
})();
