(function(){
// "Tổng Kết" — GOM 3 màn Tuần/Tháng/Năm vào 1 mục có 3 tab (06/12/2026, Quỳnh: "3 phần tổng kết có gom lại được không").
// Mỗi tab vẫn là module cũ nguyên vẹn (tong-ket-tuan/thang/nam.js), chỉ vẽ vào ô con #tk-sub — không sửa logic bên trong.
// Link cũ #tong-ket-tuan/#tong-ket-thang/#tong-ket-nam vẫn chạy: app-shell.js đổi sang route này + đặt window.PendingTongKetTab.
const TABS = [['tuan','📅','Tuần','tong-ket-tuan'],['thang','📊','Tháng','tong-ket-thang'],['nam','🏆','Năm','tong-ket-nam']];
let lastTab = 'tuan';

// Tặng người chưa mở khoá xem Tổng Kết Tuần của chính mình trong ĐÚNG 1 tuần (31/12): bắt đầu tính từ lần đầu
// mở mục này khi đã ghi từ 3 khoản; hết tuần đó thì khoá lại như cũ.
async function freeWeek(ctx){
  const week = isoDate(startOfWeek(new Date()));
  const { data, error } = await ctx.supabase.from('module_drafts').select('data')
    .eq('user_id', ctx.user.id).eq('module_key', 'tk-tuan-mien-phi').maybeSingle();
  if(error) return { free:false };
  if(data && data.data) return { free: data.data.week === week };
  const { data: rows } = await ctx.supabase.from('tc_finance_entries').select('id').eq('user_id', ctx.user.id).limit(3);
  if(!rows || rows.length < 3) return { free:false, notStarted:true };
  const { error: saveError } = await ctx.supabase.from('module_drafts').upsert(
    { user_id: ctx.user.id, module_key: 'tk-tuan-mien-phi', data: { week }, updated_at: new Date().toISOString() },
    { onConflict: 'user_id,module_key' });
  return { free: !saveError };
}

function render(container, ctx){
  const locked = !hasActiveAccess();
  let preview = false;
  let tab = lastTab;
  if(window.PendingTongKetTab){ tab = window.PendingTongKetTab; window.PendingTongKetTab = null; }
  if(!TABS.some(t=>t[0]===tab) || locked) tab = 'tuan';

  function draw(){
    lastTab = tab;
    container.innerHTML = `
      <div class="seg">${TABS.map(([k,ic,label])=>`<div class="${tab===k?'on':''}" data-tk-tab="${k}" style="font-size:17px;font-weight:800;">${ic} ${label}</div>`).join('')}</div>
      ${preview ? `<div class="hint-box" style="font-size:15px;">🎁 Tặng bạn xem Tổng Kết Tuần đến hết Chủ Nhật này. <a href="#nang-cap" style="color:var(--accent);font-weight:700;">Mở khoá</a> để xem mọi tuần.</div>` : ''}
      <div id="tk-sub"></div>`;
    container.querySelectorAll('[data-tk-tab]').forEach(el=>{ el.onclick = ()=>{ tab = el.getAttribute('data-tk-tab'); draw(); window.scrollTo(0,0); }; });
    const key = TABS.find(t=>t[0]===tab)[3];
    const mod = window.Modules && window.Modules[key];
    const sub = container.querySelector('#tk-sub');
    if(preview && tab!=='tuan'){
      sub.innerHTML = `<div class="card" style="text-align:center;"><div style="font-size:30px;">🔒</div><div style="font-size:16px;margin:8px 0 14px;">Tổng Kết Tháng và Năm mở cùng bản trọn đời.</div><a class="btn" href="#nang-cap" style="text-decoration:none;">Xem gói mở khoá</a></div>`;
      return;
    }
    if(mod) mod.render(sub, ctx);
  }
  if(!locked){ draw(); return; }
  container.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
  freeWeek(ctx).catch(()=>({ free:false })).then(r=>{
    if(AppState.route !== 'tong-ket' || !container.isConnected) return;
    preview = r.free;
    draw();
    if(!preview){
      renderLockOverlay(container);
      const cta = document.getElementById('tc-lock-cta');
      if(cta && r.notStarted) cta.insertAdjacentHTML('beforebegin', '<p style="font-size:15px;color:var(--ink-soft);margin-bottom:12px;">🎁 Ghi đủ 3 khoản để xem Tổng Kết Tuần đầu tiên miễn phí.</p>');
    }
  });
}

window.Modules = window.Modules || {};
window.Modules['tong-ket'] = { title:'Tổng Kết', render };
})();
