(function(){
// CHỈ Tài sản/Tiêu sản — 2026-08-26, góp ý Quỳnh: "để mỗi tài sản tiêu sản thui chứ" (trước đây gộp
// chung 4 lựa chọn tài_sản/tiêu_sản/CP cố định/CP biến đổi vào 1 nhóm chip duy nhất, dù đây là 2 TRỤC
// PHÂN LOẠI khác nhau: tài sản/tiêu sản biến đổi TỪNG GIAO DỊCH nên hỏi lại mỗi lần ghi là đúng; CP cố
// định/biến đổi là thuộc tính CỦA DANH MỤC, đã thiết lập sẵn ở Quản Lý Danh Mục (danh-muc.js,
// tc_categories.default_classification) — không cần hỏi lại ở đây nữa).
const EXPENSE_CATEGORIES = [
  { key:'tai_san', label:'Tài sản', hint:'mua vàng, gửi TK, đầu tư...' },
  { key:'tieu_san', label:'Tiêu sản', hint:'mất giá trị, thu phí hàng tháng...' },
];

// Nếu đang có khoản nợ lãi ≥15%/năm (xem loadDebtWarning), gợi ý ưu tiên trả nợ thay vì chia
// đều 10/5/85% — quy tắc này chỉ đúng khi không có nợ lãi cao (chuyên gia tài chính đều khuyên
// dồn lực trả nợ lãi cao trước, vì lãi nợ "ăn" nhanh hơn bất kỳ khoản đầu tư nào có thể sinh ra).
function vibeIcon(v){ return v==='green' ? '💚' : v==='red' ? '❤️' : '🩶'; }

// Giải thích gốc rễ tâm thức phía sau mỗi lựa chọn (theo đúng Phần I tài liệu spec) — hiện ngay khi
// chọn, để Vibe Check không phải 1 lựa chọn vô nghĩa mà thực sự dạy người dùng điều gì đó mỗi lần.
const VIBE_INFO = {
  green: { label:'💚 Biết ơn, hoan hỷ', explain:'Tiền chuyển động trong sự biết ơn, hoan hỷ là Dòng Tiền Bình An — mang năng lượng sinh sôi, giúp khơi thông Nút Chặn Dòng Tiền của bạn.' },
  red: { label:'😰 Lo âu, xót xa', explain:'Tiền chuyển động trong sự sợ hãi, lo âu, xót xa là Dòng Tiền Sợ Hãi — mang năng lượng huỷ hoại, tự tay tạo thêm Nút Chặn Dòng Tiền cho chính bạn.' },
  gray: { label:'🩶 Vô cảm, tự động', explain:'Bấm tiền ra/vào như một nghĩa vụ, không cảm xúc gì — tín hiệu bạn đang ngắt kết nối với dòng tiền. Thử dừng lại 1 nhịp thở trước khi chọn tiếp.' },
};

// Danh mục giờ đọc từ tc_categories — THIẾT LẬP SẴN (xem danh-muc.js), không còn "học" dần từ lịch
// sử ghi chép nữa (góp ý Quỳnh 2026-08-24: "muốn nó là thiết lập ban đầu, không phải chọn lúc
// ghi"). "+ Khác" vẫn cho thêm nhanh ngay tại đây (xem submit()) — nhưng giờ ghi THẲNG vào
// tc_categories luôn, để lần sau hiện lại ở đúng 1 nơi (cả đây và màn Quản Lý Danh Mục).

const TOUR_STEPS = [
  { selector: '#gc-cal-open', title: 'Xem và ghi ngày đã qua', text: 'Bấm ◀ ▶ để lùi/tiến từng ngày, hoặc bấm vào ngày để mở lịch tháng (ô xanh là ngày đã ghi). Chọn ngày nào thì ghi và xem đúng ngày đó.' },
  { selector: '#gc-quick', title: 'Ghi nhanh khoản hay gặp', text: 'Chạm một khoản quen thuộc rồi chạm một mặt cảm xúc là lưu xong. Nút hiện ra khi bạn đã ghi một khoản giống nhau từ 2 lần.' },
  { selector: '#gc-type-chips', title: 'Thu nhập hay chi tiêu', text: 'Chọn đúng loại giao dịch trước — form bên dưới sẽ đổi theo (thu nhập hỏi chia quỹ, chi tiêu hỏi Tài sản/Tiêu sản).' },
  { selector: '#gc-vibe-chips', title: 'Vibe Check — bước quan trọng nhất', text: 'Chọn cảm nhận thật của bạn lúc tiền vào/ra. Đây là dữ liệu gốc cho toàn bộ tâm thức tài chính của cuốn sổ này, không phải lựa chọn cho có.' },
  { selector: '#gc-submit', title: 'Lưu giao dịch', text: 'Ghi chân thật mỗi ngày, dù khoản nhỏ nhất — đây là dữ liệu gốc mà Tổng Kết Tuần/Tháng và các tính năng khác đều dựa vào.' },
  { selector: '[data-action="enable-push"], #gc-reminder-time', title: 'Nhắc ghi chép theo giờ của bạn', text: 'Bấm "Bật thông báo" một lần là đủ — sau đó app hiện rõ "Đã bật" và cho chọn tần suất (hằng ngày/hằng tuần/tạm dừng) cùng giờ nhắc riêng. Muốn tắt hẳn thì có nút "Tắt thông báo" ngay bên dưới.' },
  { selector: '[data-toggle-options]', title: 'Ghi nhầm thì sửa được', text: 'Bấm "Tuỳ chọn" ở từng giao dịch đã ghi → Sửa để chỉnh lại số tiền, nội dung, danh mục, ngày hay cảm nhận (không cần xoá rồi ghi lại), hoặc Xoá nếu muốn bỏ hẳn.' },
];

// Gợi ý Tài sản/Tiêu sản theo TÊN mục (không ép: người dùng đổi được; mục mơ hồ như Sức khỏe, Trả nợ, Khác thì không gợi ý).
function suggestKind(label){
  const t = String(label||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
  if(/tich luy|tiet kiem|dau tu|vang\b|co phieu|chung khoan|giao duc|sach vo|hoc phi|khoa hoc/.test(t)) return 'tai_san';
  if(/an uong|di chuyen|xang|mua sam|quan ao|giai tri|du lich|hoa don|dien|nuoc|mang\b|thue nha|tra gop|do dung|qua tang|xa hoi/.test(t)) return 'tieu_san';
  return null;
}

function fundSplitHtml(amount, debtWarning){
  if(debtWarning){
    return `⚠️ Bạn đang có khoản nợ <b>${esc(debtWarning.creditorName)}</b> lãi <b>${esc(debtWarning.rate)}%/năm</b> — ước tính mất <b>${Math.round(debtWarning.monthlyInterest).toLocaleString('vi-VN')}đ tiền lãi/tháng</b>. Chuyên gia khuyên dồn phần lớn khoản thu này trả nợ lãi cao trước, thay vì chia đều 10/5/85%. <a href="#quan-ly-no" style="color:var(--accent);font-weight:600;">Xem Quản Lý Nợ →</a>`;
  }
  const n = Number(amount) || 0;
  const tuDo = Math.round(n * 0.10), choDi = Math.round(n * 0.05), noCp = Math.round(n * 0.85);
  return `Tự động chia quỹ: 💰 Tự Do Tài Chính (10%) <b>${tuDo.toLocaleString('vi-VN')}đ</b> · 🎁 Cho Đi (5%) <b>${choDi.toLocaleString('vi-VN')}đ</b> · 📋 Nợ & Chi Phí (85%) <b>${noCp.toLocaleString('vi-VN')}đ</b>`;
}

function render(container, ctx){
  const DRAFT_KEY = 'ghi-chep';
  const state = {
    loading: true,
    date: isoDate(new Date()),
    // Lịch tháng để xem/ghi ngày đã qua (Quỳnh 16/12: "phải để cho mình xem và ghi những ngày đã qua, phải có lịch ngày")
    // — trước chỉ có ô chọn ngày giấu trong nút ⋯ nên không ai thấy.
    cal: { open:false, month: isoDate(new Date()).slice(0,7), days:{}, loading:false },
    entries: [],
    form: { type:'expense', amount:'', description:'', category:'', category_label:'', vibe:null, vibe_reason:'' },
    saving: false,
    error: null,
    // Sửa giao dịch đã ghi (chị Quỳnh 2026-10-04: "ghi nhầm thì sửa được chứ không chỉ xoá") — dùng
    // lại chính form nhập: bấm Sửa thì đổ dữ liệu vào form, lưu sẽ UPDATE thay vì INSERT.
    // formBeforeEdit giữ bản đang gõ dở của form "thêm mới" để trả lại nguyên vẹn sau khi sửa xong/huỷ.
    editingId: null,
    formBeforeEdit: null,
    expandedOptionsIds: new Set(),
    debtWarning: null,
    // Ghi một chạm + phản hồi sau khi lưu (31/12): recent = 60 ngày gần nhất để tìm khoản hay ghi và tính chuỗi ngày.
    recent: [], quickArmed: false, saved: null,
    categories: [],
    showCustomCategory: false,
    reasonOpen: false,   // ô "Cảm nhận" chỉ hiện khi bấm "💭 Thêm cảm nhận" (Quỳnh 07/12)
    showCatPicker: false, showMore: false,
    // "Nhắc ghi chép" — CHUYỂN từ Tài khoản sang đây (2026-08-26, góp ý Quỳnh: "phần nhắc ghi chép
    // cho vào mục ghi chép thu chi chứ") vì nhắc nhở này đúng là để nhắc ghi ở TRANG NÀY, đặt cạnh
    // luôn hợp lý hơn nằm ở Tài khoản. Logic giữ nguyên 100%, chỉ đổi CHỖ ở.
    pushSupported: !!(window.PushManager && navigator.serviceWorker && window.Notification),
    pushSubscribed: false,
    // Chưa biết đã bật chưa (đang đọc từ trình duyệt) thì KHÔNG hiện nút "Bật thông báo" — trước đây nút
    // này nháy lên trong lúc chờ rồi mới đổi sang "Đã bật", khiến người đã bật rồi lại bấm bật lần nữa.
    pushChecked: false,
    pushBusy: false,
    pushError: null,
    reminderFreq: (ctx.profile && ctx.profile.tc_reminder_frequency) || 'daily',
    savingFreq: false,
    // Giờ nhắc riêng 'HH:MM' (giờ VN), rỗng = dùng giờ mặc định theo tần suất — xem api/cron/send-reminders.js
    reminderTime: (ctx.profile && ctx.profile.tc_reminder_time) || '',
    reminderOpen: false, // Quỳnh 07/12: "phần nhắc ghi chép làm gọn lại" — mặc định thu gọn thành 1 dòng, chạm để mở chỉnh
    savingTime: false,
    timeMsg: null,
    testPushBusy: false,
    testPushResult: null,
  };
  // Đang sửa giao dịch cũ thì KHÔNG lưu draft — draft chỉ dành cho form "thêm mới", nếu lưu dữ liệu
  // đang sửa vào đó, lần sau mở lại sẽ hiện lẫn vào form thêm mới và dễ lỡ ghi thành giao dịch mới.
  function persistDraft(){ if(state.editingId) return; saveModuleDraft(ctx, DRAFT_KEY, { form: state.form }); }
  function blankForm(type){ return { type: type||'expense', amount:'', description:'', category:'', category_label:'', vibe:null, vibe_reason:'' }; }

  function startEdit(id){
    const e = state.entries.find(x=>x.id===id);
    if(!e) return;
    if(!state.editingId) state.formBeforeEdit = state.form; // chỉ nhớ bản "thêm mới" lần đầu, bấm sửa tiếp giao dịch khác không đè mất
    state.editingId = id;
    state.form = {
      type: e.type, amount: String(Number(e.amount)), description: e.description || '',
      category: e.category || '', category_label: e.category_label || '',
      vibe: e.vibe || null, vibe_reason: e.vibe_reason || '',
    };
    // Danh mục của giao dịch cũ có thể không còn trong danh sách (đã xoá/đổi tên) — mở ô "+ Khác" để
    // vẫn hiện đúng giá trị cũ chứ không bị trống mất.
    state.showCustomCategory = !!state.form.category_label && !state.categories.some(c=>c.type===e.type && c.label===state.form.category_label);
    state.error = null;
    draw();
    const card = container.querySelector('#gc-form-card');
    if(card) card.scrollIntoView({ behavior:'smooth', block:'start' });
  }
  function cancelEdit(){
    state.form = state.formBeforeEdit || blankForm();
    state.formBeforeEdit = null; state.editingId = null;
    state.showCustomCategory = false; state.error = null;
    draw();
  }

  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  // Đọc trạng thái đã đăng ký push sẵn có chưa (vd đã bật ở thiết bị này trước đó) — không tự hỏi
  // quyền, chỉ đọc để hiện đúng nút Bật/Tắt. Copy pattern từ nhan-hieu/js/lich-dang.js.
  async function checkPushSubscription(){
    if(!state.pushSupported) return;
    try{
      // serviceWorker.ready có thể không bao giờ resolve (SW chưa đăng ký được) — chặn bằng timeout để
      // khối này không kẹt mãi ở "Đang kiểm tra", sau 4 giây coi như chưa bật.
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_, reject)=>setTimeout(()=>reject(new Error('timeout')), 4000)),
      ]);
      const sub = await reg.pushManager.getSubscription();
      state.pushSubscribed = !!sub;
    } catch(e){ state.pushSubscribed = false; }
    state.pushChecked = true;
    draw();
  }
  checkPushSubscription();

  // Bật nhắc ghi chép: xin quyền → đăng ký PushManager → gửi lên server lưu lại. Trên iPhone CHỈ
  // hoạt động nếu đã "Thêm vào Màn hình chính" trước (Safari không hỗ trợ Web Push cho tab thường).
  // Copy pattern từ nhan-hieu/js/lich-dang.js enablePush(), giữ nguyên lý do lỗi để không bị hiểu
  // nhầm "app lỗi" trong khi thực ra là chưa cài app/chưa cấp quyền.
  async function enablePush(){
    if(state.pushBusy) return;
    state.pushBusy = true; state.pushError = null; draw();
    try{
      if(!state.pushSupported) throw new Error('Trình duyệt này không hỗ trợ thông báo đẩy.');
      const permission = await Notification.requestPermission();
      if(permission !== 'granted') throw new Error('Bạn chưa cấp quyền thông báo — vào cài đặt trình duyệt/điện thoại để bật lại nếu muốn thử lại.');
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
      await callApi('/api/push-subscribe', { ...sub.toJSON(), app: 'tai-chinh' });
      state.pushSubscribed = true;
      state.pushChecked = true;
    } catch(e){
      state.pushError = pushErrorMessage(e);
    }
    state.pushBusy = false; draw();
  }

  async function disablePush(){
    if(state.pushBusy) return;
    state.pushBusy = true; state.pushError = null; draw();
    try{
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if(sub){
        await callApi('/api/push-unsubscribe', { endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
      state.pushSubscribed = false;
    } catch(e){
      state.pushError = e.message || 'Không tắt được thông báo — thử lại giúp mình.';
    }
    state.pushBusy = false; draw();
  }

  // Qua RPC vì user không update() thẳng profiles được (RLS đã khoá — xem comment ở schema_tai_chinh.sql).
  async function setReminderFreq(freq){
    if(state.savingFreq || state.reminderFreq === freq) return;
    state.savingFreq = true; draw();
    const { error } = await ctx.supabase.rpc('set_tc_reminder_frequency', { freq });
    if(!error){ state.reminderFreq = freq; if(ctx.profile) ctx.profile.tc_reminder_frequency = freq; }
    state.savingFreq = false; draw();
  }

  function defaultReminderTime(freq){ return freq === 'weekly' ? '19:00' : '20:00'; }
  function effectiveReminderTime(){ return state.reminderTime || defaultReminderTime(state.reminderFreq); }
  function reminderSummary(){
    if(state.reminderFreq === 'off') return '⏸ Đang tạm dừng nhắc ghi chép (vẫn bật thông báo trên thiết bị này).';
    return state.reminderFreq === 'weekly'
      ? `Nhắc mỗi Chủ Nhật lúc ${effectiveReminderTime()}.`
      : `Nhắc mỗi ngày lúc ${effectiveReminderTime()}.`;
  }
  async function setReminderTime(value){
    if(state.savingTime || !/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(value || '')) return;
    state.savingTime = true; state.timeMsg = null; draw();
    const { error } = await ctx.supabase.rpc('set_tc_reminder_time', { p_time: value });
    if(!error){
      state.reminderTime = value;
      if(ctx.profile) ctx.profile.tc_reminder_time = value;
      state.timeMsg = { ok:true, text:'Đã lưu ✓' };
    } else {
      state.timeMsg = { ok:false, text:'Chưa lưu được giờ nhắc — thử lại sau ít phút nhé.' };
    }
    state.savingTime = false; draw();
    setTimeout(()=>{ if(state.timeMsg && state.timeMsg.ok){ state.timeMsg = null; const el = container.querySelector('#gc-time-msg'); if(el) el.textContent = ''; } }, 2000);
  }

  async function testPush(){
    if(state.testPushBusy) return;
    state.testPushBusy = true; state.testPushResult = null; draw();
    try{
      const data = await callApi('/api/test-push', {});
      state.testPushResult = { ok: !!data.ok, message: data.message || (data.ok ? 'Đã gửi thành công.' : 'Không gửi được.') };
    } catch(e){
      state.testPushResult = { ok:false, message: e.message || 'Không gửi được — thử lại giúp mình.' };
    }
    state.testPushBusy = false; draw();
  }

  // ---- Lịch ngày ----
  const pad2 = n => String(n).padStart(2,'0');
  function shiftMonth(m, d){ const [y,mo] = m.split('-').map(Number); const t = new Date(y, mo-1+d, 1); return t.getFullYear()+'-'+pad2(t.getMonth()+1); }
  function shiftDay(iso, d){ const t = new Date(iso+'T00:00:00'); t.setDate(t.getDate()+d); return isoDate(t); }
  function dayLabel(iso){
    const today = isoDate(new Date());
    if(iso === today) return 'Hôm nay';
    if(iso === shiftDay(today,-1)) return 'Hôm qua';
    const t = new Date(iso+'T00:00:00');
    return ['CN','T2','T3','T4','T5','T6','T7'][t.getDay()] + ', ' + iso.split('-').reverse().join('/');
  }
  async function loadCal(){
    const m = state.cal.month; state.cal.loading = true; draw();
    const { data } = await ctx.supabase.from('tc_finance_entries').select('entry_date,type,amount')
      .eq('user_id', ctx.user.id).gte('entry_date', m+'-01').lt('entry_date', shiftMonth(m,1)+'-01');
    if(state.cal.month !== m) return;
    const days = {};
    (data||[]).forEach(e=>{ const d = days[e.entry_date] = days[e.entry_date] || { inc:0, exp:0, n:0 }; d.n++; if(e.type==='income') d.inc += Number(e.amount); else if(e.type==='expense') d.exp += Number(e.amount); });
    state.cal.days = days; state.cal.loading = false; draw();
  }
  function goDate(iso){
    const today = isoDate(new Date()); if(iso > today) iso = today;
    state.date = iso; state.cal.open = false;
    // Đang sửa: đổi ngày = chuyển giao dịch sang ngày đó (giữ nguyên như ô chọn ngày cũ), không tải ngày khác.
    if(state.editingId) draw(); else load();
  }
  function dateBarHtml(){
    const today = isoDate(new Date()), isToday = state.date === today;
    const nb = 'width:44px;height:44px;flex:none;border-radius:50%;border:1px solid var(--line);background:var(--panel);display:flex;align-items:center;justify-content:center;font-size:17px;cursor:pointer;';
    return `<div style="display:flex;align-items:center;gap:8px;margin:0 52px 12px 0;">
        <span data-gc-shift="-1" style="${nb}">◀</span>
        <div id="gc-cal-open" style="flex:1;min-width:0;text-align:center;padding:10px 8px;border-radius:16px;cursor:pointer;font-size:17px;font-weight:800;background:${isToday?'var(--panel)':'var(--gold-soft)'};border:2px solid ${isToday?'var(--line)':'var(--gold)'};">📅 ${esc(dayLabel(state.date))} ▾</div>
        <span data-gc-shift="1" style="${nb}${isToday?'opacity:.3;pointer-events:none;':''}">▶</span>
      </div>
      ${isToday ? '' : `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin:-4px 0 12px;font-size:15px;color:var(--gold-dark);font-weight:700;"><span>✍️ Đang ghi cho ngày ${esc(state.date.split('-').reverse().slice(0,2).join('/'))}</span><span id="gc-go-today" style="cursor:pointer;color:var(--accent);white-space:nowrap;">Về hôm nay ↩</span></div>`}`;
  }
  function calSheetHtml(){
    const c = state.cal; if(!c.open) return '';
    const [y,mo] = c.month.split('-').map(Number);
    const first = new Date(y, mo-1, 1), nDays = new Date(y, mo, 0).getDate();
    const lead = (first.getDay()+6)%7; // tuần bắt đầu Thứ Hai, khớp startOfWeek() của app
    const today = isoDate(new Date());
    const cells = [];
    for(let i=0;i<lead;i++) cells.push('<div></div>');
    for(let d=1; d<=nDays; d++){
      const iso = `${c.month}-${pad2(d)}`, info = c.days[iso], future = iso > today, sel = iso === state.date;
      cells.push(`<div ${future?'':`data-gc-pick="${iso}"`} style="aspect-ratio:1/1.15;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:${future?'default':'pointer'};opacity:${future?.35:1};background:${sel?'var(--accent)':info?'var(--accent-soft)':'transparent'};color:${sel?'#fff':'var(--ink)'};border:${iso===today&&!sel?'2px solid var(--accent)':'2px solid transparent'};">
        <b style="font-size:16px;line-height:1;">${d}</b>
        ${info ? `<span style="font-size:10.5px;font-weight:700;line-height:1;color:${sel?'#fff':'var(--danger)'};">${info.exp?fmtMoneyShort(info.exp):'•'}</span>` : '<span style="font-size:10.5px;line-height:1;">&nbsp;</span>'}
      </div>`);
    }
    const cur = c.month >= today.slice(0,7);
    const nb = 'width:40px;height:40px;border-radius:50%;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;cursor:pointer;';
    return `<div class="gc-sheet open"><div class="gc-sheet-in">
      <div class="gc-sheet-head"><b>📅 Chọn ngày</b><span class="gc-x" data-gc-cal-close="1">✕</span></div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
        <span data-gc-cal-m="-1" style="${nb}">◀</span>
        <b style="font-size:18px;">Tháng ${mo}/${y}</b>
        <span data-gc-cal-m="1" style="${nb}${cur?'opacity:.3;pointer-events:none;':''}">▶</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;text-align:center;font-size:13px;font-weight:700;color:var(--ink-soft);margin-bottom:4px;">${['T2','T3','T4','T5','T6','T7','CN'].map(t=>`<span>${t}</span>`).join('')}</div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;">${cells.join('')}</div>
      <div style="font-size:14px;color:var(--ink-soft);margin-top:10px;text-align:center;">${c.loading?'…':'Ô xanh = ngày đã ghi · số đỏ = đã chi'}</div>
      <button class="btn btn-ghost btn-full" data-gc-pick="${today}" style="margin:12px 0 0;">📅 Hôm nay</button>
    </div></div>`;
  }

  async function load(){
    state.loading = true; state.error = null; draw();
    const { data, error } = await ctx.supabase.from('tc_finance_entries')
      .select('*').eq('user_id', ctx.user.id).eq('entry_date', state.date)
      .order('created_at', { ascending:true });
    state.entries = error ? [] : (data||[]);
    state.loading = false;
    draw();
  }

  // Đang gõ dở 1 giao dịch (chọn loại, nhập số tiền, chọn Vibe Check...) mà lỡ bấm sang màn khác
  // thì không được mất — khôi phục lại đúng draft đã gõ khi quay lại (góp ý Quỳnh 2026-08-22).
  async function restoreDraft(){
    const draft = await loadModuleDraft(ctx, DRAFT_KEY);
    if(draft && draft.form) { state.form = draft.form; draw(); }
  }

  async function loadDebtWarning(){
    const { data } = await ctx.supabase.from('tc_debts')
      .select('creditor_name, interest_rate, current_balance')
      .eq('user_id', ctx.user.id).eq('is_paid_off', false).gte('interest_rate', 15)
      .order('interest_rate', { ascending:false }).limit(1).maybeSingle();
    if(data){
      state.debtWarning = {
        creditorName: data.creditor_name,
        rate: data.interest_rate,
        monthlyInterest: Number(data.current_balance) * (Number(data.interest_rate)/100) / 12,
      };
      draw();
    }
  }

  async function loadCategories(){
    await ensureCategoriesSeeded(ctx);
    const { data } = await ctx.supabase.from('tc_categories').select('*').eq('user_id', ctx.user.id).order('label');
    state.categories = data || [];
    draw();
  }

  async function loadRecent(){
    const since = isoDate(new Date(Date.now() - 60*86400000));
    const { data } = await ctx.supabase.from('tc_finance_entries')
      .select('entry_date,type,amount,category,category_label,description')
      .eq('user_id', ctx.user.id).gte('entry_date', since).order('entry_date', { ascending:false });
    state.recent = data || [];
  }
  // Khoản "hay ghi" = cùng loại + mục + số tiền từ 2 lần trở lên, lấy 4 khoản nhiều nhất.
  // Để dành đã có nút loại riêng, nên mục "Tích Lũy" trong Chi (bản cũ, còn dùng làm hạn mức ở Mục Tiêu) không bày ra khi ghi.
  function pickCats(){ return state.categories.filter(c=>c.type===state.form.type && !(c.type==='expense' && c.label===TICH_LUY_CATEGORY_LABEL)); }
  function quickItems(){
    const by = {};
    state.recent.forEach(e=>{
      if(!e.category_label || (e.type==='expense' && e.category_label===TICH_LUY_CATEGORY_LABEL)) return;
      const k = [e.type, e.category_label, Number(e.amount)].join('|');
      if(!by[k]) by[k] = { n:0, e };
      by[k].n++;
    });
    return Object.values(by).filter(x=>x.n>=2).sort((a,b)=>b.n-a.n).slice(0,4).map(x=>x.e);
  }
  function quickHtml(){
    const items = state.editingId ? [] : quickItems();
    if(!items.length) return '';
    return `<div id="gc-quick" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">${items.map((e,i)=>`
      <div data-quick="${i}" style="display:flex;align-items:center;gap:8px;min-width:0;padding:8px 10px;border-radius:14px;cursor:pointer;background:var(--panel);border:2px solid var(--line);">
        <span style="font-size:22px;flex:none;">${categoryIcon(e.category_label, e.type)}</span>
        <span style="min-width:0;line-height:1.25;"><b style="display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(e.category_label)}</b><span style="font-size:15px;font-weight:800;color:${e.type==='income'?'var(--accent)':e.type==='tich_luy'?'var(--gold-dark)':'var(--danger)'};">${fmtMoneyShort(Number(e.amount))}</span></span>
      </div>`).join('')}</div>`;
  }
  function buildSaved(vibe){
    const spent = state.entries.filter(e=>e.type==='expense').reduce((t,e)=>t+Number(e.amount),0);
    const days = new Set(state.recent.map(e=>e.entry_date));
    let cur = new Date(); if(!days.has(isoDate(cur))) cur = new Date(cur.getTime() - 86400000);
    let streak = 0; while(days.has(isoDate(cur))){ streak++; cur = new Date(cur.getTime() - 86400000); }
    const say = { green:'Tiền đi qua trong biết ơn. Giữ nhịp này nhé.', red:'Thở một nhịp. Ghi ra được là bạn đang nhìn thẳng vào nó.', gray:'Khoản sau, dừng một nhịp xem lòng mình thế nào.' }[vibe] || '';
    return { spent, streak, say, count: state.entries.length, today: state.date === isoDate(new Date()) };
  }
  function savedHtml(){
    const s = state.saved; if(!s) return '';
    return `<div id="gc-saved" style="background:var(--accent-soft);border:2px solid var(--accent);border-radius:16px;padding:12px 14px;">
      <div style="display:flex;justify-content:space-between;gap:8px;font-size:17px;font-weight:800;color:var(--accent-dark);"><span>✓ Đã lưu</span><span data-saved-close="1" style="cursor:pointer;">✕</span></div>
      <div style="font-size:15px;font-weight:700;margin-top:4px;">${s.today?'Hôm nay':'Ngày này'}: ${s.count} khoản · chi ${fmtMoneyShort(s.spent)}${s.streak>1?` · 🔥 ${s.streak} ngày liên tiếp`:''}</div>
      <div style="font-size:15px;line-height:1.45;color:var(--ink-soft);margin-top:4px;">${s.say}</div>
    </div>`;
  }

  async function submit(){
    if(state.saving) return;
    const amt = Number(state.form.amount);
    if(!amt || amt <= 0){ state.error = '👆 Nhập số tiền.'; draw(); return; }
    // Ghi nhanh kiểu bấm-chọn: không gõ nội dung thì lấy luôn tên danh mục làm nội dung (2026-12-06, chị Quỳnh: ít chữ).
    if(!state.form.description.trim() && state.form.category_label.trim()) state.form.description = state.form.category_label.trim();
    if(!state.form.description.trim()){ state.error = '👆 Chọn 1 danh mục (hoặc ghi chú ở ⋯).'; draw(); return; }
    if(!state.form.vibe){ state.error = '👆 Chọn 1 mặt cảm xúc.'; draw(); return; }
    state.saving = true; state.error = null; draw();
    const payload = {
      user_id: ctx.user.id,
      entry_date: state.date,
      type: state.form.type,
      amount: amt,
      description: state.form.description.trim(),
      category: (state.form.type === 'expense' && state.form.category) ? state.form.category : null,
      // "Tích Lũy" giờ là 1 LOẠI giao dịch riêng (2026-09-01, góp ý Quỳnh: "mục loại giao dịch cũng
      // phải có mục tích lũy riêng chứ" — nâng cấp từ bản trước chỉ là danh mục con ẩn dưới Chi tiêu)
      // — category_label ở đây chính là danh mục con Tích Lũy (Vàng, Cổ phiếu...), đọc từ
      // tc_categories type='tich_luy' giống hệt cách Thu nhập/Chi tiêu đã có danh mục riêng.
      category_label: state.form.category_label.trim() || null,
      vibe: state.form.vibe,
      vibe_reason: state.form.vibe_reason.trim() || null,
    };
    const wasEditing = !!state.editingId;
    const { error } = wasEditing
      ? await ctx.supabase.from('tc_finance_entries').update(payload).eq('id', state.editingId)
      : await ctx.supabase.from('tc_finance_entries').insert(payload);
    state.saving = false;
    if(error){ state.error = 'Không lưu được — thử lại. (' + error.message + ')'; draw(); return; }
    // Gõ danh mục mới qua "+ Khác" ngay lúc ghi (không bắt phải qua Quản Lý Danh Mục trước) — lưu
    // luôn vào tc_categories để lần sau hiện lại ở đúng 1 nơi, cả đây và màn Quản Lý Danh Mục.
    if(payload.category_label && !state.categories.some(c=>c.type===payload.type && c.label===payload.category_label)){
      // default_classification (CP cố định/biến đổi) KHÔNG lấy từ payload.category nữa — đó giờ chỉ
      // là Tài sản/Tiêu sản (trục khác hẳn, xem comment ở EXPENSE_CATEGORIES). Danh mục mới thêm ở
      // đây chưa có CP cố định/biến đổi — vào Quản Lý Danh Mục để gắn thêm nếu cần cho Ngân sách.
      await ctx.supabase.from('tc_categories').insert({
        user_id: ctx.user.id, type: payload.type, label: payload.category_label,
        default_classification: null,
      });
    }
    if(wasEditing){
      state.form = state.formBeforeEdit || blankForm();
      state.formBeforeEdit = null; state.editingId = null;
    } else {
      state.form = blankForm(state.form.type); state.reasonOpen = false;
      await clearModuleDraft(ctx, DRAFT_KEY);
    }
    state.showCustomCategory = false; state.quickArmed = false;
    await load();
    if(!wasEditing){
      await loadRecent();
      state.saved = buildSaved(payload.vibe); draw();
      window.scrollTo(0,0);
    }
    await loadCategories();
  }

  function html(){
    const income = state.entries.filter(e=>e.type==='income');
    const expense = state.entries.filter(e=>e.type==='expense');
    const tichLuy = state.entries.filter(e=>e.type==='tich_luy');
    const totalIncome = income.reduce((s,e)=>s+Number(e.amount),0);
    const totalExpense = expense.reduce((s,e)=>s+Number(e.amount),0);
    const totalTichLuy = tichLuy.reduce((s,e)=>s+Number(e.amount),0);
    const isIncome = state.form.type === 'income';
    const isTichLuy = state.form.type === 'tich_luy';

    return `
      <span class="tour-trigger" id="gc-start-tour">❓</span>
      ${dateBarHtml()}
      ${calSheetHtml()}
      <div id="gc-form-card" class="gc-screen" style="${state.editingId?'outline:2px solid var(--accent);outline-offset:6px;border-radius:18px;':''}">
        ${state.error ? `<div class="gc-toast">${esc(state.error)}</div>` : ''}
        ${state.editingId ? `<div class="gc-toast" style="background:var(--accent);">✏️ Đang sửa — chỉnh xong bấm ✓</div>` : ''}

        ${savedHtml()}
        ${quickHtml()}
        <div class="gc-types" id="gc-type-chips">
          ${[['income','💰','var(--accent)','var(--accent-soft)','Thu'],['expense','💸','var(--danger)','var(--danger-soft)','Chi'],['tich_luy','🏦','var(--gold)','var(--gold-soft)','Để dành']].map(([k,ic,col,bg,name])=>`<div data-type="${k}" style="background:${state.form.type===k?'var(--panel)':bg};border:3px solid ${state.form.type===k?col:'transparent'};${state.form.type===k?'':'opacity:.65;'}">${ic}<b>${name}</b></div>`).join('')}
        </div>

        <div class="gc-amount-box">
          <input type="text" inputmode="numeric" id="gc-amount" placeholder="0" value="${esc(formatThousands(state.form.amount))}" autocomplete="off"><span class="gc-cur">đ</span>
        </div>
        <div class="gc-cats" id="gc-cat-grid">
          ${(()=>{
            const all = pickCats();
            const cur = state.form.category_label;
            if(cur && !all.some(c=>c.label===cur)) all.unshift({ label:cur });
            return all.map(c=>{
              const sel = state.form.category_label===c.label;
              const col = categoryColor(c.label);
              const ic = categoryIcon(c.label, state.form.type);
              // Không đoán được hình riêng (rơi về 🧾) thì dùng chữ cái đầu trên nền màu — đỡ cả hàng toàn biên lai giống nhau.
              const inner = ic==='🧾' ? `<span style="color:#fff;font-weight:900;font-size:26px;">${esc(String(c.label).trim().charAt(0).toUpperCase())}</span>` : ic;
              return `<div class="gc-bub ${sel?'sel':''}" data-cat-tile="${esc(c.label)}"><i style="background:${ic==='🧾'?col:col+'26'};${sel?`box-shadow:0 0 0 3px var(--bg),0 0 0 6px ${col};`:''}">${inner}</i><b>${esc(c.label)}</b></div>`;
            }).join('');
          })()}
          <div class="gc-bub" data-cat-more="1"><i style="background:var(--line);color:var(--ink-soft);font-size:30px;">➕</i><b>Thêm</b></div>
        </div>

        <div class="gc-ask">${state.quickArmed?'👇 Chạm một mặt là lưu luôn':'🪷 Lúc này lòng bạn thế nào?'}</div>
        <div class="gc-faces" id="gc-vibe-chips">
          ${[['green','😊','Biết ơn'],['red','😰','Lo âu'],['gray','😶','Tự động']].map(([k,face,name])=>`<div data-vibe="${k}" title="${esc(VIBE_INFO[k].label.replace(/^\S+\s/,''))}" style="background:${state.form.vibe===k?(k==='green'?'var(--accent-soft)':k==='red'?'var(--danger-soft)':'var(--line)'):'var(--panel)'};border:3px solid ${state.form.vibe===k?(k==='green'?'var(--accent)':k==='red'?'var(--danger)':'var(--ink-mute)'):'var(--line)'};${state.form.vibe&&state.form.vibe!==k?'opacity:.5;':''}">${face}<small>${name}</small></div>`).join('')}
          <div data-gc-more="1" style="border:3px solid var(--line);background:var(--panel);font-size:26px;font-weight:800;color:var(--ink-soft);">⋯</div>
        </div>

        ${state.form.vibe ? `<div class="gc-feel gc-feel-${state.form.vibe}">${esc(VIBE_INFO[state.form.vibe].explain)}</div>` : ''}

        <input type="text" id="gc-desc" class="gc-field" placeholder="📝 Mô tả (vd: tiền nhà)" value="${esc(state.form.description)}" autocomplete="off">
        ${state.form.vibe ? ((state.reasonOpen || state.form.vibe_reason)
          ? `<input type="text" id="gc-vibe-reason" class="gc-field" placeholder="💭 Vì sao bạn thấy vậy?" value="${esc(state.form.vibe_reason)}" autocomplete="off">`
          : `<div id="gc-reason-open" class="gc-add-reason">💭 Thêm cảm nhận</div>`) : ''}
        <button class="btn btn-full gc-save" id="gc-submit" style="margin:0;" ${state.saving?'disabled':''}>${state.saving?'…':'✓ Lưu'}</button>
      </div>

      <div class="gc-sheet ${state.showCatPicker?'open':''}" id="gc-cat-sheet">
        <div class="gc-sheet-in">
          <div class="gc-sheet-head"><b>${state.form.type==='income'?'💰':state.form.type==='tich_luy'?'🏦':'💸'}</b><span class="gc-x" data-close-sheet="1">✕</span></div>
          <div class="gc-sheet-grid">
            ${pickCats().map(c=>`<div class="gc-cat big ${state.form.category_label===c.label?'sel':''}" data-cat-tile="${esc(c.label)}"><i>${categoryIcon(c.label, state.form.type)}</i><b>${esc(c.label)}</b></div>`).join('')}
          </div>
          <div style="display:flex;gap:8px;margin-top:12px;">
            <input type="text" id="gc-category-label-custom" value="${state.showCustomCategory?esc(state.form.category_label):''}" placeholder="➕ ${isIncome?'VD: Cho thuê nhà':isTichLuy?'VD: Vàng, Cổ phiếu':'VD: Tiền điện nước'}" style="flex:1;min-width:0;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font-size:16px;font-family:inherit;background:var(--input-bg);color:var(--ink);">
            <span class="btn" id="gc-custom-ok" style="margin:0;padding:12px 18px;">✓</span>
          </div>
        </div>
      </div>

      <div class="gc-sheet ${state.showMore?'open':''}" id="gc-more-sheet">
        <div class="gc-sheet-in">
          <div class="gc-sheet-head"><b>⋯ 📅</b><span class="gc-x" data-close-sheet="1">✕</span></div>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <a href="#nhap-sao-ke" style="display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--accent-soft);border-radius:14px;font-size:17px;font-weight:800;color:var(--accent-dark);text-decoration:none;">🏦 Kết nối ngân hàng</a>
            <input type="date" id="gc-date" value="${esc(state.date)}" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font-size:16px;font-family:inherit;background:var(--input-bg);color:var(--ink);">
            ${isIncome ? `<div class="hint-box" id="gc-fund-split" style="margin:0;">${fundSplitHtml(state.form.amount, state.debtWarning)}</div>` : state.form.type==='expense' ? `
              <div style="font-size:16px;font-weight:700;">${glossaryWrap('Tài sản hay Tiêu sản?', 'tai_san', 'tieu_san')}</div>
              ${state.form.category && state.form.categoryAuto ? `<div style="font-size:15px;color:var(--ink-soft);">💡 Gợi ý theo mục “${esc(state.form.category_label)}” — bấm chip khác nếu không đúng</div>` : ''}
              <div class="chips" id="gc-category-chips" style="margin-top:0;">
                ${EXPENSE_CATEGORIES.map(c=>`<div class="chip ${state.form.category===c.key?'selected':''}" data-category="${c.key}" title="${esc(c.hint)}">${esc(c.label)}</div>`).join('')}
              </div>` : ''}
            ${state.editingId ? `<button class="btn-ghost btn btn-full" id="gc-cancel-edit" style="margin:0;">✕ Huỷ sửa</button>` : ''}
            <button class="btn btn-full" data-close-sheet="1" style="margin:0;">✓</button>
          </div>
        </div>
      </div>

      <div class="gc-day">
        <div class="gc-day-h"><span>📅 ${state.date===isoDate(new Date()) ? 'Hôm nay' : esc(state.date.split('-').reverse().join('/'))}</span>${!state.loading && state.entries.length===0 ? '<span class="gc-day-empty">chưa ghi khoản nào</span>' : ''}</div>
        <div class="gc-day-row">
          <div><i>💰</i><b style="color:var(--accent);">${fmtMoneyShort(totalIncome)}</b><small>Thu</small></div>
          <div><i>💸</i><b style="color:var(--danger);">${fmtMoneyShort(totalExpense)}</b><small>Chi</small></div>
          <div><i>🏦</i><b style="color:var(--gold-dark);">${fmtMoneyShort(totalTichLuy)}</b><small>Tích lũy</small></div>
        </div>
      </div>

      ${state.loading ? `<div class="loading"><div class="spinner"></div></div>` : (state.entries.length===0 ? '' : state.entries.map(e=>{
        const catLabel = e.type==='expense' ? ((EXPENSE_CATEGORIES.find(c=>c.key===e.category)||{}).label) : null;
        const spendLabel = e.category_label || null;
        const typeLabel = e.type==='income' ? '💰 Thu nhập' : e.type==='tich_luy' ? '🏦 Tích Lũy' : '💸 Chi tiêu';
        const amountColor = e.type==='income' ? 'var(--accent)' : e.type==='tich_luy' ? 'var(--gold)' : 'var(--danger)';
        const optionsOpen = state.expandedOptionsIds.has(e.id);
        return `
        <div class="list-item" ${state.editingId===e.id?'style="border-color:var(--accent);"':''}>
          <div style="width:46px;height:46px;border-radius:14px;background:var(--accent-soft);display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0;">${categoryIcon(e.category_label, e.type)}</div>
          <div class="txt">
            <div class="meta">${vibeIcon(e.vibe)} ${typeLabel}${catLabel?` · ${esc(catLabel)}`:''}${spendLabel?` · ${esc(spendLabel)}`:''}${e.tich_luy_category?` · ${esc(e.tich_luy_category)}`:''}</div>
            ${esc(e.description||'(không ghi chú)')}
            ${e.vibe_reason ? `<div style="font-size:16px;color:var(--ink-soft);font-style:italic;margin-top:4px;">"${esc(e.vibe_reason)}"</div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0;">
            <div style="font-weight:700;color:${amountColor};">${e.type==='income'?'+':'-'}${Number(e.amount).toLocaleString('vi-VN')}đ</div>
            <span style="color:var(--accent);font-size:16px;font-weight:600;cursor:pointer;" data-toggle-options="${e.id}">${optionsOpen?'▾':'▸'} Tuỳ chọn</span>
            ${optionsOpen ? `
              <div style="display:flex;gap:8px;">
                <span class="btn-ghost btn btn-sm" data-edit="${e.id}" style="padding:5px 12px;font-size:16px;">Sửa</span>
                <span class="btn-ghost btn btn-sm" data-delete="${e.id}" style="padding:5px 12px;font-size:16px;">Xoá</span>
              </div>` : ''}
          </div>
        </div>
      `;}).join(''))}

      <div class="section" style="margin-top:20px;">
        ${(()=>{
          const sub = state.pushSubscribed;
          const open = sub && state.reminderOpen;
          const freqLabel = { daily:'Hằng ngày', weekly:'Chủ Nhật hằng tuần', off:'Tạm dừng' }[state.reminderFreq] || 'Hằng ngày';
          const subtitle = !state.pushSupported ? 'Thiết bị này chưa hỗ trợ' : !state.pushChecked ? 'Đang kiểm tra…' : sub ? (state.reminderFreq==='off' ? '⏸ Đang tạm dừng' : `✅ ${freqLabel} · ${effectiveReminderTime()}`) : 'Chưa bật — bật để được nhắc ghi thu chi';
          const right = (state.pushSupported && state.pushChecked && !sub) ? `<button class="btn btn-sm" data-action="enable-push" ${state.pushBusy?'disabled':''} style="margin:0;flex:none;">${state.pushBusy?'Đang bật…':'Bật'}</button>` : sub ? `<span style="font-size:18px;color:var(--ink-soft);flex:none;">${open?'▴':'▾'}</span>` : '';
          return `
            <div ${sub?'data-rem-toggle="1"':''} style="display:flex;align-items:center;gap:12px;${sub?'cursor:pointer;':''}">
              <span style="font-size:24px;flex:none;">🔔</span>
              <div style="flex:1;min-width:0;"><div style="font-size:17px;font-weight:800;">Nhắc ghi chép</div><div style="font-size:15px;color:var(--ink-soft);">${esc(subtitle)}</div></div>
              ${right}
            </div>
            ${(!sub && state.pushSupported && state.pushChecked) ? `<div style="font-size:14px;color:var(--ink-soft);margin-top:8px;">iPhone: cần “Thêm vào Màn hình chính” trước khi bật.</div>` : ''}
            ${open ? `
              <div style="margin-top:14px;">
                <div class="chips">
                  <div class="chip ${state.reminderFreq==='daily'?'selected':''}" data-freq="daily">Hằng ngày</div>
                  <div class="chip ${state.reminderFreq==='weekly'?'selected':''}" data-freq="weekly">Chủ Nhật</div>
                  <div class="chip ${state.reminderFreq==='off'?'selected':''}" data-freq="off">Tạm dừng</div>
                </div>
              </div>
              ${state.reminderFreq !== 'off' ? `
                <div style="margin-top:12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                  <label for="gc-reminder-time" style="font-size:16px;font-weight:600;color:var(--ink-soft);">⏰ Giờ nhắc</label>
                  <input type="time" id="gc-reminder-time" value="${esc(effectiveReminderTime())}" ${state.savingTime?'disabled':''} style="padding:10px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;font-family:'Be Vietnam Pro',sans-serif;background:var(--input-bg);color:var(--ink);">
                  <span id="gc-time-msg" style="font-size:16px;font-weight:600;color:${state.timeMsg && !state.timeMsg.ok ? 'var(--danger)' : 'var(--accent)'};">${state.savingTime ? 'Đang lưu…' : (state.timeMsg ? esc(state.timeMsg.text) : '')}</span>
                </div>` : ''}
              <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
                <span class="btn-ghost btn btn-sm" data-action="test-push" ${state.testPushBusy?'disabled':''}>${state.testPushBusy?'Đang gửi…':'📨 Gửi thử'}</span>
                <button class="btn-ghost btn btn-sm" data-action="disable-push" ${state.pushBusy?'disabled':''}>${state.pushBusy?'Đang tắt…':'🔕 Tắt'}</button>
              </div>
              ${state.testPushResult ? `<div class="${state.testPushResult.ok?'hint-box':'error-box'}" style="margin-top:8px;">${esc(state.testPushResult.message)}</div>` : ''}
            ` : ''}`;
        })()}
        ${state.pushError?`<div class="error-box" style="margin-top:10px;">${esc(state.pushError)}</div>`:''}
      </div>
    `;
  }

  function bind(){
    const tourBtn = container.querySelector('#gc-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(TOUR_STEPS);

    // Đang sửa: đổi ngày nghĩa là chuyển giao dịch sang ngày đó, KHÔNG được chuyển trang xem ngày khác
    // (load() sẽ làm mất giao dịch đang sửa khỏi danh sách) — chỉ ghi nhận ngày mới, lưu xong mới tải lại.
    container.querySelector('#gc-date').onchange = (e)=>{ state.date = e.target.value; if(!state.editingId) load(); };
    container.querySelectorAll('[data-gc-shift]').forEach(el=>{ el.onclick = ()=>goDate(shiftDay(state.date, Number(el.getAttribute('data-gc-shift')))); });
    const calOpen = container.querySelector('#gc-cal-open');
    if(calOpen) calOpen.onclick = ()=>{ state.cal.open = true; state.cal.month = state.date.slice(0,7); loadCal(); };
    const goToday = container.querySelector('#gc-go-today'); if(goToday) goToday.onclick = ()=>goDate(isoDate(new Date()));
    container.querySelectorAll('[data-gc-cal-close]').forEach(el=>{ el.onclick = ()=>{ state.cal.open = false; draw(); }; });
    container.querySelectorAll('[data-gc-cal-m]').forEach(el=>{ el.onclick = ()=>{ state.cal.month = shiftMonth(state.cal.month, Number(el.getAttribute('data-gc-cal-m'))); state.cal.days = {}; loadCal(); }; });
    container.querySelectorAll('[data-gc-pick]').forEach(el=>{ el.onclick = ()=>goDate(el.getAttribute('data-gc-pick')); });
    const cancelEditBtn = container.querySelector('#gc-cancel-edit');
    if(cancelEditBtn) cancelEditBtn.onclick = cancelEdit;
    container.querySelectorAll('[data-toggle-options]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-toggle-options');
        if(state.expandedOptionsIds.has(id)) state.expandedOptionsIds.delete(id); else state.expandedOptionsIds.add(id);
        draw();
      };
    });
    container.querySelectorAll('[data-edit]').forEach(el=>{
      el.onclick = ()=>startEdit(el.getAttribute('data-edit'));
    });
    container.querySelectorAll('[data-quick]').forEach(el=>{
      el.onclick = ()=>{
        const e = quickItems()[Number(el.getAttribute('data-quick'))]; if(!e) return;
        state.form = { type:e.type, amount:String(Number(e.amount)), description:e.description||e.category_label, category:e.category||'', category_label:e.category_label, vibe:null, vibe_reason:'' };
        state.quickArmed = true; state.saved = null; state.error = null; draw(); persistDraft();
      };
    });
    const savedClose = container.querySelector('[data-saved-close]');
    if(savedClose) savedClose.onclick = ()=>{ state.saved = null; draw(); };
    container.querySelectorAll('#gc-type-chips [data-type]').forEach(el=>{
      el.onclick = ()=>{ state.quickArmed = false; state.saved = null; state.form.type = el.getAttribute('data-type'); state.error = null; draw(); persistDraft(); };
    });
    const catChips = container.querySelector('#gc-category-chips');
    if(catChips) catChips.querySelectorAll('[data-category]').forEach(el=>{
      el.onclick = ()=>{ state.form.category = el.getAttribute('data-category'); state.form.categoryAuto = false; draw(); persistDraft(); };
    });
    const vibeChips = container.querySelector('#gc-vibe-chips');
    if(vibeChips) vibeChips.querySelectorAll('[data-vibe]').forEach(el=>{
      el.onclick = ()=>{ state.form.vibe = el.getAttribute('data-vibe'); state.error = null; if(state.quickArmed && !state.editingId){ submit(); return; } draw(); persistDraft(); };
    });
    const roEl = container.querySelector('#gc-reason-open');
    if(roEl) roEl.onclick = ()=>{ state.reasonOpen = true; draw(); const f = container.querySelector('#gc-vibe-reason'); if(f) f.focus(); };
    const vrEl = container.querySelector('#gc-vibe-reason');
    if(vrEl) vrEl.oninput = (e)=>{ state.form.vibe_reason = e.target.value; persistDraft(); };
    container.querySelectorAll('[data-cat-tile]').forEach(el=>{
      el.onclick = ()=>{
        state.form.category_label = el.getAttribute('data-cat-tile');
        state.showCustomCategory = false; state.showCatPicker = false; state.error = null;
        // Không dùng default_classification (CP cố định/biến đổi — trục khác). Tài sản/Tiêu sản chỉ GỢI Ý theo tên mục (Quỳnh 07/12:
        // "có gợi ý đâu là tài sản, tiêu sản không") và chỉ điền khi chưa tự chọn; chọn tay thì không bị ghi đè.
        if(state.form.type==='expense' && (!state.form.category || state.form.categoryAuto)){
          const sg = suggestKind(state.form.category_label);
          state.form.category = sg || ''; state.form.categoryAuto = !!sg;
        }
        draw(); persistDraft();
      };
    });
    const moreCat = container.querySelector('[data-cat-more]');
    if(moreCat) moreCat.onclick = ()=>{ state.showCatPicker = true; draw(); };
    const moreBtn = container.querySelector('[data-gc-more]');
    if(moreBtn) moreBtn.onclick = ()=>{ state.showMore = true; draw(); };
    container.querySelectorAll('[data-close-sheet]').forEach(el=>{
      el.onclick = ()=>{ state.showCatPicker = false; state.showMore = false; draw(); };
    });
    const customOk = container.querySelector('#gc-custom-ok');
    if(customOk) customOk.onclick = ()=>{
      const v = (container.querySelector('#gc-category-label-custom').value||'').trim();
      if(!v) return;
      state.form.category_label = v; state.showCustomCategory = true; state.showCatPicker = false; state.error = null;
      draw(); persistDraft();
    };
    container.querySelector('#gc-desc').oninput = (e)=>{ state.form.description = e.target.value; persistDraft(); };
    // Bỏ bàn phím số tự vẽ và cả nút cộng nhanh (Quỳnh 07/12: choán chỗ / thừa): gõ thẳng vào ô số tiền bằng bàn phím số của điện thoại.
    container.querySelector('#gc-amount').oninput = (e)=>{
      state.form.amount = onlyDigits(e.target.value);
      e.target.value = formatThousands(state.form.amount);
      // Chỉ cập nhật riêng ô gợi ý chia quỹ, KHÔNG gọi draw() lại toàn bộ — nếu không sẽ mất focus
      // ngay sau ký tự đầu tiên gõ vào (innerHTML bị thay hoàn toàn mỗi lần gõ).
      const splitEl = container.querySelector('#gc-fund-split');
      if(splitEl) splitEl.innerHTML = fundSplitHtml(state.form.amount, state.debtWarning);
      persistDraft();
    };
    container.querySelector('#gc-submit').onclick = submit;
    container.querySelectorAll('[data-delete]').forEach(el=>{
      el.onclick = async ()=>{
        const ok = await confirmModal('Xoá giao dịch này?');
        if(!ok) return;
        const delId = el.getAttribute('data-delete');
        await ctx.supabase.from('tc_finance_entries').delete().eq('id', delId);
        // Đang sửa đúng giao dịch vừa xoá thì thoát chế độ sửa — nếu không, bấm "Lưu thay đổi" sau đó
        // sẽ cập nhật 1 dòng không còn tồn tại và âm thầm không có tác dụng gì.
        if(state.editingId === delId){
          state.form = state.formBeforeEdit || blankForm();
          state.formBeforeEdit = null; state.editingId = null; state.showCustomCategory = false;
        }
        load();
      };
    });

    const remToggle = container.querySelector('[data-rem-toggle]');
    if(remToggle) remToggle.onclick = ()=>{ state.reminderOpen = !state.reminderOpen; draw(); };
    const enablePushBtn = container.querySelector('[data-action="enable-push"]');
    if(enablePushBtn) enablePushBtn.onclick = enablePush;
    const disablePushBtn = container.querySelector('[data-action="disable-push"]');
    if(disablePushBtn) disablePushBtn.onclick = disablePush;
    const testPushBtn = container.querySelector('[data-action="test-push"]');
    if(testPushBtn) testPushBtn.onclick = testPush;
    container.querySelectorAll('[data-freq]').forEach(el=>{
      el.onclick = ()=>setReminderFreq(el.getAttribute('data-freq'));
    });
    const reminderTimeEl = container.querySelector('#gc-reminder-time');
    if(reminderTimeEl) reminderTimeEl.onchange = (e)=>setReminderTime(e.target.value);
  }

  load();
  loadRecent().then(draw);
  loadDebtWarning();
  loadCategories();
  restoreDraft();
}

window.Modules = window.Modules || {};
window.Modules['ghi-chep'] = { title:'Ghi Chép Hàng Ngày', render };
})();
