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
  { selector: '#gc-type-chips', title: 'Thu nhập hay chi tiêu', text: 'Chọn đúng loại giao dịch trước — form bên dưới sẽ đổi theo (thu nhập hỏi chia quỹ, chi tiêu hỏi Tài sản/Tiêu sản).' },
  { selector: '#gc-vibe-chips', title: 'Vibe Check — bước quan trọng nhất', text: 'Chọn cảm nhận thật của bạn lúc tiền vào/ra. Đây là dữ liệu gốc cho toàn bộ tâm thức tài chính của cuốn sổ này, không phải lựa chọn cho có.' },
  { selector: '#gc-submit', title: 'Lưu giao dịch', text: 'Ghi chân thật mỗi ngày, dù khoản nhỏ nhất — đây là dữ liệu gốc mà Tổng Kết Tuần/Tháng và các tính năng khác đều dựa vào.' },
  { selector: '[data-action="enable-push"], #gc-reminder-time', title: 'Nhắc ghi chép theo giờ của bạn', text: 'Bấm "Bật thông báo" một lần là đủ — sau đó app hiện rõ "Đã bật" và cho chọn tần suất (hằng ngày/hằng tuần/tạm dừng) cùng giờ nhắc riêng. Muốn tắt hẳn thì có nút "Tắt thông báo" ngay bên dưới.' },
  { selector: '[data-toggle-options]', title: 'Ghi nhầm thì sửa được', text: 'Bấm "Tuỳ chọn" ở từng giao dịch đã ghi → Sửa để chỉnh lại số tiền, nội dung, danh mục, ngày hay cảm nhận (không cần xoá rồi ghi lại), hoặc Xoá nếu muốn bỏ hẳn.' },
];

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
    categories: [],
    showCustomCategory: false,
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
      state.pushError = e.message || 'Không bật được thông báo — thử lại giúp mình.';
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

  async function submit(){
    const amt = Number(state.form.amount);
    if(!amt || amt <= 0){ state.error = 'Vui lòng nhập số tiền hợp lệ.'; draw(); return; }
    if(!state.form.description.trim()){ state.error = 'Vui lòng nhập nội dung.'; draw(); return; }
    if(!state.form.vibe){ state.error = 'Vui lòng chọn cảm nhận của bạn trước khi lưu — đây là bước quan trọng nhất để nâng cao tâm thức tài chính.'; draw(); return; }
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
      state.form = blankForm(state.form.type);
      await clearModuleDraft(ctx, DRAFT_KEY);
    }
    state.showCustomCategory = false;
    await load();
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
      <span class="tour-trigger" id="gc-start-tour">❓ Hướng dẫn</span>
      <div class="page-head">
        <h1>Ghi Chép Hàng Ngày</h1>
        <p>Ghi thật, dù khoản nhỏ nhất ✍️</p>
      </div>

      <div class="card" id="gc-form-card" style="margin-bottom:20px;${state.editingId?'border-color:var(--accent);':''}">
        ${state.editingId ? `<div class="hint-box" style="margin-bottom:14px;">✏️ Đang <b>sửa</b> 1 giao dịch đã ghi — chỉnh xong bấm "Lưu thay đổi". Đổi ngày ở ô dưới sẽ chuyển giao dịch này sang ngày mới.</div>` : ''}
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:8px;">Ngày</label>
        <input type="date" id="gc-date" value="${esc(state.date)}" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;font-family:'Be Vietnam Pro',sans-serif;background:var(--input-bg);color:var(--ink);">
        <div style="font-size:13.5px;color:var(--ink-soft);margin-top:6px;">Ghi bù được — chọn lại đúng ngày.</div>

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:16px 0 8px;">Loại giao dịch</label>
        <div class="chips" id="gc-type-chips">
          <div class="chip ${isIncome?'selected':''}" data-type="income">💰 Thu nhập</div>
          <div class="chip ${state.form.type==='expense'?'selected':''}" data-type="expense">💸 Chi tiêu</div>
          <div class="chip ${isTichLuy?'selected':''}" data-type="tich_luy">🏦 Tích Lũy</div>
        </div>

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:16px 0 8px;">${isIncome?'Nguồn thu (Lương, thưởng, thu nhập phụ...)':isTichLuy?'Chuyển vào đâu?':'Nội dung chi (Mua gì? Ở đâu?)'}</label>
        <input type="text" id="gc-desc" placeholder="${isIncome?'VD: Lương tháng 8':isTichLuy?'VD: Mua vàng tích lũy':'VD: Ăn trưa, đổ xăng...'}" value="${esc(state.form.description)}" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;font-family:'Be Vietnam Pro',sans-serif;background:var(--input-bg);color:var(--ink);">

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:16px 0 8px;">Số tiền (đồng)</label>
        <input type="text" inputmode="numeric" id="gc-amount" placeholder="0" value="${esc(formatThousands(state.form.amount))}" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:14px;font-size:34px;font-weight:800;text-align:center;font-family:'Be Vietnam Pro',sans-serif;background:var(--input-bg);color:var(--ink);">
        <div id="gc-keypad" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px;">
          ${['1','2','3','4','5','6','7','8','9','000','0','⌫'].map(k=>`<div data-key-pad="${k}" style="cursor:pointer;user-select:none;text-align:center;padding:12px 0;border-radius:14px;background:var(--panel);border:1px solid var(--line);font-size:22px;font-weight:700;">${k}</div>`).join('')}
        </div>

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:16px 0 8px;">${glossaryWrap('Bạn đang cảm nhận gì lúc này?', 'dong_tien_xanh', 'dong_tien_do')}</label>
        <div id="gc-vibe-chips" style="display:flex;justify-content:center;gap:16px;margin:10px 0 4px;">
          ${[['green','😊'],['red','😰'],['gray','😶']].map(([k,face])=>`<div data-vibe="${k}" title="${esc(VIBE_INFO[k].label.replace(/^\S+\s/,''))}" style="cursor:pointer;width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:40px;
            background:${state.form.vibe===k?(k==='green'?'var(--accent-soft)':k==='red'?'var(--danger-soft)':'var(--line)'):'var(--panel)'};border:3px solid ${state.form.vibe===k?(k==='green'?'var(--accent)':k==='red'?'var(--danger)':'var(--ink-mute)'):'var(--line)'};${state.form.vibe&&state.form.vibe!==k?'opacity:.5;':''}">${face}</div>`).join('')}
        </div>
        <div class="hint-box" id="gc-vibe-explain" style="margin-top:10px;">${state.form.vibe ? esc(VIBE_INFO[state.form.vibe].explain) : '👆 Chọn 1 cảm nhận — bước quan trọng nhất.'}</div>

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Vì sao bạn cảm thấy vậy? <span style="font-weight:400;">(viết ra giúp bạn hiểu chính mình hơn, không bắt buộc)</span></label>
        <textarea id="gc-vibe-reason" placeholder="VD: Vì đây là tiền dành dụm bao lâu mới có...">${esc(state.form.vibe_reason)}</textarea>

        ${isIncome ? `
          <div class="hint-box" id="gc-fund-split" style="margin-top:14px;">${fundSplitHtml(state.form.amount, state.debtWarning)}</div>
        ` : state.form.type==='expense' ? `
          <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:16px 0 8px;">${glossaryWrap('Khoản này là Tài sản hay Tiêu sản?', 'tai_san', 'tieu_san')} <span style="font-weight:400;">(không bắt buộc)</span></label>
          <div class="chips" id="gc-category-chips">
            ${EXPENSE_CATEGORIES.map(c=>`<div class="chip ${state.form.category===c.key?'selected':''}" data-category="${c.key}" title="${esc(c.hint)}">${esc(c.label)}</div>`).join('')}
          </div>
        ` : ''}

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:16px 0 8px;">${isIncome?'Danh mục nguồn thu':isTichLuy?'Tích Lũy vào đâu':'Danh mục chi tiêu'} <span style="font-weight:400;">(<a href="#danh-muc" style="color:var(--accent);font-weight:600;">quản lý danh mục →</a>)</span></label>
        <div id="gc-cat-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px;">
          ${state.categories.filter(c=>c.type===state.form.type).map(c=>{
            const sel = state.form.category_label===c.label && !state.showCustomCategory;
            return `<div data-cat-tile="${esc(c.label)}" style="cursor:pointer;text-align:center;padding:12px 6px 10px;border-radius:16px;border:2px solid ${sel?'var(--accent)':'var(--line)'};background:${sel?'var(--accent-soft)':'var(--panel)'};">
              <div style="font-size:30px;line-height:1;margin-bottom:6px;">${categoryIcon(c.label, state.form.type)}</div>
              <div style="font-size:13.5px;font-weight:${sel?800:600};line-height:1.25;color:var(--ink);word-break:break-word;">${esc(c.label)}</div>
            </div>`;
          }).join('')}
          <div data-cat-tile="__custom__" style="cursor:pointer;text-align:center;padding:12px 6px 10px;border-radius:16px;border:2px dashed ${state.showCustomCategory?'var(--accent)':'var(--line)'};background:${state.showCustomCategory?'var(--accent-soft)':'transparent'};">
            <div style="font-size:30px;line-height:1;margin-bottom:6px;">➕</div>
            <div style="font-size:13.5px;font-weight:600;color:var(--ink-soft);">Khác</div>
          </div>
        </div>
        ${state.showCustomCategory ? `
          <input type="text" id="gc-category-label-custom" value="${esc(state.form.category_label)}" placeholder="${isIncome?'VD: Cho thuê nhà...':isTichLuy?'VD: Vàng, Cổ phiếu...':'VD: Tiền điện nước...'}" style="width:100%;margin-top:8px;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;font-family:'Be Vietnam Pro',sans-serif;background:var(--input-bg);color:var(--ink);">
        ` : ''}

        ${state.error ? `<div class="error-box">${esc(state.error)}</div>` : ''}
        <button class="btn btn-full" id="gc-submit" ${state.saving?'disabled':''}>${state.saving?'Đang lưu…':(state.editingId?'Lưu thay đổi':'+ Thêm giao dịch')}</button>
        ${state.editingId ? `<button class="btn-ghost btn btn-full" id="gc-cancel-edit" style="margin-top:10px;">Huỷ sửa</button>` : ''}
      </div>

      <div class="source-grid" style="margin-bottom:16px;">
        <div class="source-card"><div style="font-size:30px;line-height:1;margin-bottom:6px;">💰</div><div class="ic" style="font-size:18px;color:var(--accent);margin-bottom:2px;">${totalIncome.toLocaleString('vi-VN')}đ</div><div class="label">Thu</div></div>
        <div class="source-card"><div style="font-size:30px;line-height:1;margin-bottom:6px;">💸</div><div class="ic" style="font-size:18px;color:var(--danger);margin-bottom:2px;">${totalExpense.toLocaleString('vi-VN')}đ</div><div class="label">Chi</div></div>
        <div class="source-card"><div style="font-size:30px;line-height:1;margin-bottom:6px;">🏦</div><div class="ic" style="font-size:18px;color:var(--gold-dark);margin-bottom:2px;">${totalTichLuy.toLocaleString('vi-VN')}đ</div><div class="label">Tích lũy</div></div>
      </div>

      ${state.loading ? `<div class="loading"><div class="spinner"></div></div>` : (state.entries.length===0 ? `<div style="color:var(--ink-soft);font-size:15.5px;">Chưa có giao dịch nào cho ngày này.</div>` : state.entries.map(e=>{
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
            ${e.vibe_reason ? `<div style="font-size:13.5px;color:var(--ink-soft);font-style:italic;margin-top:4px;">"${esc(e.vibe_reason)}"</div>` : ''}
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex-shrink:0;">
            <div style="font-weight:700;color:${amountColor};">${e.type==='income'?'+':'-'}${Number(e.amount).toLocaleString('vi-VN')}đ</div>
            <span style="color:var(--accent);font-size:14px;font-weight:600;cursor:pointer;" data-toggle-options="${e.id}">${optionsOpen?'▾':'▸'} Tuỳ chọn</span>
            ${optionsOpen ? `
              <div style="display:flex;gap:8px;">
                <span class="btn-ghost btn btn-sm" data-edit="${e.id}" style="padding:5px 12px;font-size:13.5px;">Sửa</span>
                <span class="btn-ghost btn btn-sm" data-delete="${e.id}" style="padding:5px 12px;font-size:13.5px;">Xoá</span>
              </div>` : ''}
          </div>
        </div>
      `;}).join(''))}

      <div class="section" style="margin-top:20px;">
        <h3>Nhắc ghi chép</h3>
        ${!state.pushSubscribed ? `<div class="hint-box" style="margin-bottom:14px;">Bật để được nhắc ghi thu chi, tự chọn tần suất và giờ nhắc theo thói quen của bạn. Trên iPhone: cần <b>"Thêm vào Màn hình chính"</b> trước khi bật được (Safari không hỗ trợ thông báo cho tab trình duyệt thường) — mở bằng Safari thật, không mở trong Facebook/Zalo/Instagram.</div>` : ''}
        ${!state.pushSupported ? `
          <div class="error-box">Trình duyệt/thiết bị này không hỗ trợ thông báo đẩy.</div>
        ` : !state.pushChecked ? `
          <div class="hint-box">Đang kiểm tra trạng thái thông báo…</div>
        ` : state.pushSubscribed ? `
          <div style="background:var(--accent-soft);border:1px solid var(--accent);border-radius:12px;padding:14px 16px;">
            <div style="font-weight:700;font-size:16px;color:var(--accent);">✅ Đã bật thông báo nhắc ghi chép</div>
            <div style="font-size:15px;margin-top:4px;">${esc(reminderSummary())}</div>
            <div style="font-size:13.5px;color:var(--ink-soft);margin-top:4px;">Áp dụng cho thiết bị này — bật 1 lần là đủ, không cần bật lại mỗi lần vào app.</div>
          </div>

          <div style="margin-top:16px;">
            <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:8px;">Tần suất nhắc</label>
            <div class="chips">
              <div class="chip ${state.reminderFreq==='daily'?'selected':''}" data-freq="daily">Hằng ngày</div>
              <div class="chip ${state.reminderFreq==='weekly'?'selected':''}" data-freq="weekly">Hằng tuần (Chủ Nhật)</div>
              <div class="chip ${state.reminderFreq==='off'?'selected':''}" data-freq="off">Tạm dừng nhắc</div>
            </div>
          </div>

          ${state.reminderFreq !== 'off' ? `
            <div style="margin-top:16px;">
              <label for="gc-reminder-time" style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:8px;">Giờ nhắc (giờ Việt Nam)</label>
              <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
                <input type="time" id="gc-reminder-time" value="${esc(effectiveReminderTime())}" ${state.savingTime?'disabled':''} style="padding:10px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;font-family:'Be Vietnam Pro',sans-serif;background:var(--input-bg);color:var(--ink);">
                <span id="gc-time-msg" style="font-size:14.5px;font-weight:600;color:${state.timeMsg && !state.timeMsg.ok ? 'var(--danger)' : 'var(--accent)'};">${state.savingTime ? 'Đang lưu…' : (state.timeMsg ? esc(state.timeMsg.text) : '')}</span>
              </div>
              <div style="font-size:13.5px;color:var(--ink-soft);margin-top:6px;">Thông báo sẽ tới trong vòng khoảng 15 phút kể từ giờ bạn chọn.</div>
            </div>
          ` : ''}

          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
            <span class="btn-ghost btn btn-sm" data-action="test-push" ${state.testPushBusy?'disabled':''}>${state.testPushBusy?'Đang gửi…':'Gửi thử thông báo'}</span>
          </div>
          ${state.testPushResult ? `<div class="${state.testPushResult.ok?'hint-box':'error-box'}" style="margin-top:8px;">${esc(state.testPushResult.message)}</div>` : ''}

          <div style="margin-top:20px;padding-top:14px;border-top:1px solid var(--line);">
            <div style="font-size:14px;color:var(--ink-soft);margin-bottom:8px;">Chỉ muốn nghỉ nhắc một thời gian? Chọn <b>Tạm dừng nhắc</b> ở trên. Muốn tắt hẳn thông báo trên thiết bị này thì bấm nút dưới — sau này bật lại bất cứ lúc nào.</div>
            <button class="btn-ghost btn btn-sm" data-action="disable-push" ${state.pushBusy?'disabled':''}>${state.pushBusy?'Đang tắt…':'🔕 Tắt thông báo trên thiết bị này'}</button>
          </div>
        ` : `
          <button class="btn btn-sm" data-action="enable-push" ${state.pushBusy?'disabled':''}>${state.pushBusy?'Đang bật…':'Bật thông báo'}</button>
        `}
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
    container.querySelectorAll('#gc-type-chips [data-type]').forEach(el=>{
      el.onclick = ()=>{ state.form.type = el.getAttribute('data-type'); state.error = null; draw(); persistDraft(); };
    });
    const catChips = container.querySelector('#gc-category-chips');
    if(catChips) catChips.querySelectorAll('[data-category]').forEach(el=>{
      el.onclick = ()=>{ state.form.category = el.getAttribute('data-category'); draw(); persistDraft(); };
    });
    const vibeChips = container.querySelector('#gc-vibe-chips');
    if(vibeChips) vibeChips.querySelectorAll('[data-vibe]').forEach(el=>{
      el.onclick = ()=>{ state.form.vibe = el.getAttribute('data-vibe'); state.error = null; draw(); persistDraft(); };
    });
    container.querySelector('#gc-vibe-reason').oninput = (e)=>{ state.form.vibe_reason = e.target.value; persistDraft(); };
    container.querySelectorAll('[data-cat-tile]').forEach(el=>{
      el.onclick = ()=>{
        const val = el.getAttribute('data-cat-tile');
        if(val === '__custom__'){
          state.showCustomCategory = true;
          state.form.category_label = '';
        } else {
          state.form.category_label = val;
          state.showCustomCategory = false;
          // KHÔNG tự điền Tài sản/Tiêu sản từ default_classification của danh mục — 2 trục khác nhau
          // (xem comment ở EXPENSE_CATEGORIES).
        }
        draw();
        persistDraft();
      };
    });
    const customInput = container.querySelector('#gc-category-label-custom');
    if(customInput) customInput.oninput = (e)=>{ state.form.category_label = e.target.value; persistDraft(); };
    container.querySelector('#gc-desc').oninput = (e)=>{ state.form.description = e.target.value; persistDraft(); };
    container.querySelectorAll('[data-key-pad]').forEach(el=>{
      el.onclick = ()=>{
        const k = el.getAttribute('data-key-pad');
        const inp = container.querySelector('#gc-amount');
        let cur = state.form.amount || '';
        cur = k==='⌫' ? cur.slice(0,-1) : (cur + k).replace(/^0+(?=\d)/,'');
        if(cur.length > 12) return;
        inp.value = formatThousands(cur);
        inp.dispatchEvent(new Event('input'));
      };
    });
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
  loadDebtWarning();
  loadCategories();
  restoreDraft();
}

window.Modules = window.Modules || {};
window.Modules['ghi-chep'] = { title:'Ghi Chép Hàng Ngày', render };
})();
