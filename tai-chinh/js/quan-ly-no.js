(function(){
const TOUR_STEPS_HUB = [
  { selector: '.seg', title: '3 phần', text: '🛟 Quỹ khẩn cấp (đặt trước) · 💳 Các khoản nợ · ⚔️ Chiến lược trả nợ (tự tính thứ tự và số tháng).' },
];
const TOUR_STEPS_FLOW = [
  { selector: '.step-prog', title: 'Từng bước một', text: 'Mỗi bước 1 câu hỏi, nhập xong bấm ✓ để sang bước tiếp. Nút ◀ để quay lại.' },
];

const MAX_MONTHS = 600; // trần mô phỏng (50 năm) — vượt mốc này coi như "chưa xác định" (trả tối
// thiểu + dư không đủ bù lãi, nợ sẽ không bao giờ hết theo cách trả hiện tại).

// Mô phỏng trả nợ theo tháng: mỗi tháng cộng lãi rồi trả tối thiểu mọi khoản + dồn hết phần dư
// vào ĐÚNG 1 khoản đang ưu tiên (nhỏ nhất = snowball, lãi cao nhất = avalanche), khoản đó hết thì
// dồn tiếp sang khoản kế (hiệu ứng "lăn tuyết"). Trả về số tháng hết nợ + tổng lãi phải trả.
// Trả về thêm THỨ TỰ hết nợ (payoffOrder) — góp ý Quỳnh 2026-08-26: "chiến lược trả nợ cần làm kỹ
// và cụ thể hơn", không chỉ nói tổng tháng/tổng lãi mà phải nói RÕ khoản nào hết trước, tháng thứ
// mấy — để người dùng biết chính xác nên nhìn vào đâu tiếp theo, không chỉ 1 con số tổng khô khan.
function simulateStrategy(debts, extraPerMonth, strategy){
  // Khoản tính PHÍ CỐ ĐỊNH (phí đáo thẻ/trả góp, flat_fee) có interest_rate = 0 nên trước đây bị coi là
  // "không tốn gì" — mô phỏng bỏ sót phí mỗi tháng (chị Quỳnh 2026-10-04: phải gồm cả lãi và phí đáo).
  // Phí cộng vào dư nợ mỗi tháng như lãi; `rate` quy đổi tương đương %/năm CHỈ để xếp thứ tự "Diệt Lãi
  // Cao" cho công bằng với khoản tính lãi %.
  let working = debts.map(d => {
    const balance = Number(d.current_balance)||0;
    const fee = d.cost_type === 'flat_fee' ? (Number(d.flat_fee_amount)||0) : 0;
    const rate = fee > 0 && balance > 0 ? fee * 12 / balance * 100 : (Number(d.interest_rate)||0);
    return { id:d.id, name:d.creditor_name, balance, rate, fee, minPayment: Number(d.minimum_payment)||0 };
  }).filter(d => d.balance > 0);
  if(working.length === 0) return { months: 0, totalInterest: 0, converged: true, payoffOrder: [] };

  let months = 0, totalInterest = 0;
  const payoffOrder = [];
  while(working.length > 0 && months < MAX_MONTHS){
    months++;
    working.forEach(d => {
      const interest = d.fee > 0 ? d.fee : d.balance * (d.rate/100) / 12;
      totalInterest += interest;
      d.balance += interest;
    });
    working.sort((a,b) => strategy === 'snowball' ? a.balance - b.balance : b.rate - a.rate);
    working.forEach(d => { d.balance = Math.max(0, d.balance - Math.min(d.minPayment, d.balance)); });
    let pool = Number(extraPerMonth) || 0;
    for(let i=0; i<working.length && pool > 0; i++){
      const pay = Math.min(pool, working[i].balance);
      working[i].balance -= pay;
      pool -= pay;
    }
    const justPaidOff = working.filter(d => d.balance <= 0.5);
    justPaidOff.forEach(d => payoffOrder.push({ name: d.name, month: months }));
    working = working.filter(d => d.balance > 0.5);
  }
  const converged = working.length === 0;
  return { months: converged ? months : null, totalInterest: converged ? totalInterest : null, converged, payoffOrder };
}

function render(container, ctx){
  const state = {
    loading: true,
    emergencyFund: { target_amount:'', current_amount:'' },
    debts: [],
    newDebt: { creditor_name:'', current_balance:'', cost_type:'percent', interest_rate:'', flat_fee_amount:'', minimum_payment:'', due_day:'', crit_legit_source:false, crit_real_value:false, crit_clear_plan:false },
    editingId: null,
    editForm: {},
    paymentOpenId: null,
    paymentForm: { amount:'', date: isoDate(new Date()) },
    gratitudeOpenId: null,
    gratitudeForm: '',
    extraPerMonth: '',
    savingEmergency: false,
    savingDebt: false,
    error: null,
    tab: 'debts', view: null, wiz: null, efField: null, openId: null,
    paidOff: [], showPaid: false,
    hist: null, // { debtId, rows, loading, edit:{ id, amount, date, oldAmount, oldDate, busy, err } } — lịch sử trả của 1 khoản
  };
  const DRAFT_KEY = 'quan-ly-no-new-debt';
  function persistDraft(){ saveModuleDraft(ctx, DRAFT_KEY, { newDebt: state.newDebt }); }

  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function load(){
    state.loading = true; draw();
    const [efRes, debtsRes, paidRes] = await Promise.all([
      ctx.supabase.from('tc_emergency_fund').select('*').eq('user_id', ctx.user.id).maybeSingle(),
      ctx.supabase.from('tc_debts').select('*').eq('user_id', ctx.user.id).eq('is_paid_off', false).order('created_at', { ascending:true }),
      // Khoản đã bấm "trả hết" trước đây biến mất hẳn — bấm nhầm là không lấy lại được (Quỳnh 08/12: chỗ cần sửa phải cho sửa).
      ctx.supabase.from('tc_debts').select('*').eq('user_id', ctx.user.id).eq('is_paid_off', true).order('created_at', { ascending:false }),
    ]);
    state.paidOff = paidRes.data || [];
    state.emergencyFund = efRes.data
      ? { target_amount: String(efRes.data.target_amount||0), current_amount: String(efRes.data.current_amount||0) }
      : { target_amount:'', current_amount:'' };
    state.debts = debtsRes.data || [];
    // Đang gõ dở form "+ Thêm khoản nợ" mà lỡ rời trang thì không được mất (góp ý Quỳnh 2026-08-22).
    const draft = await loadModuleDraft(ctx, DRAFT_KEY);
    if(draft && draft.newDebt) Object.assign(state.newDebt, draft.newDebt);
    state.loading = false;
    draw();
  }

  async function saveEmergencyFund(){
    state.savingEmergency = true; draw();
    await ctx.supabase.from('tc_emergency_fund').upsert({
      user_id: ctx.user.id,
      target_amount: Number(state.emergencyFund.target_amount)||0,
      current_amount: Number(state.emergencyFund.current_amount)||0,
      updated_at: new Date().toISOString(),
    }, { onConflict:'user_id' });
    state.savingEmergency = false;
    draw();
  }

  async function addDebt(){
    const d = state.newDebt;
    if(!d.creditor_name.trim()){ state.error = 'Vui lòng nhập tên chủ nợ/khoản vay.'; draw(); return; }
    if(!d.current_balance || Number(d.current_balance) <= 0){ state.error = 'Vui lòng nhập số dư nợ hợp lệ.'; draw(); return; }
    state.savingDebt = true; state.error = null; draw();
    const { error } = await ctx.supabase.from('tc_debts').insert({
      user_id: ctx.user.id,
      creditor_name: d.creditor_name.trim(),
      current_balance: Number(d.current_balance)||0,
      cost_type: d.cost_type,
      interest_rate: d.cost_type==='percent' ? (Number(d.interest_rate)||0) : 0,
      flat_fee_amount: d.cost_type==='flat_fee' ? (Number(d.flat_fee_amount)||0) : null,
      minimum_payment: Number(d.minimum_payment)||0,
      due_day: d.due_day ? Number(d.due_day) : null,
      crit_legit_source: !!d.crit_legit_source,
      crit_real_value: !!d.crit_real_value,
      crit_clear_plan: !!d.crit_clear_plan,
    });
    state.savingDebt = false;
    if(error){ state.error = 'Không lưu được — thử lại. (' + error.message + ')'; draw(); return; }
    state.newDebt = { creditor_name:'', current_balance:'', cost_type:'percent', interest_rate:'', flat_fee_amount:'', minimum_payment:'', due_day:'', crit_legit_source:false, crit_real_value:false, crit_clear_plan:false };
    await clearModuleDraft(ctx, DRAFT_KEY);
    await load();
  }

  async function saveEdit(id){
    const f = state.editForm;
    await ctx.supabase.from('tc_debts').update({
      creditor_name: f.creditor_name.trim(),
      current_balance: Number(f.current_balance)||0,
      cost_type: f.cost_type,
      interest_rate: f.cost_type==='percent' ? (Number(f.interest_rate)||0) : 0,
      flat_fee_amount: f.cost_type==='flat_fee' ? (Number(f.flat_fee_amount)||0) : null,
      minimum_payment: Number(f.minimum_payment)||0,
      due_day: f.due_day ? Number(f.due_day) : null,
      crit_legit_source: !!f.crit_legit_source,
      crit_real_value: !!f.crit_real_value,
      crit_clear_plan: !!f.crit_clear_plan,
    }).eq('id', id);
    state.editingId = null;
    await load();
  }

  async function deleteDebt(id){
    const ok = await confirmModal('Xoá khoản nợ này? Lịch sử thanh toán liên quan cũng sẽ bị xoá.');
    if(!ok) return;
    await ctx.supabase.from('tc_debts').delete().eq('id', id);
    await load();
  }

  async function markPaidOff(id){
    const ok = await confirmModal('Đánh dấu khoản nợ này đã trả hết? 🎉');
    if(!ok) return;
    await ctx.supabase.from('tc_debts').update({ current_balance:0, is_paid_off:true }).eq('id', id);
    await load();
  }

  async function submitPayment(debt){
    const amount = Number(state.paymentForm.amount);
    if(!amount || amount <= 0){ state.error = 'Vui lòng nhập số tiền thanh toán hợp lệ.'; draw(); return; }
    if(!/^\d{4}-\d{2}-\d{2}$/.test(state.paymentForm.date||'')) state.paymentForm.date = isoDate(new Date());
    const newBalance = Math.max(0, Number(debt.current_balance) - amount);
    await Promise.all([
      ctx.supabase.from('tc_debt_payments').insert({ user_id: ctx.user.id, debt_id: debt.id, payment_date: state.paymentForm.date, amount }),
      ctx.supabase.from('tc_debts').update({ current_balance: newBalance }).eq('id', debt.id),
      ctx.supabase.from('tc_finance_entries').insert({
        user_id: ctx.user.id, entry_date: state.paymentForm.date, type:'expense', amount,
        description: `Trả nợ - ${debt.creditor_name}`, category_label:'Trả nợ', vibe:'gray',
      }),
    ]);
    state.paymentOpenId = null;
    state.paymentForm = { amount:'', date: isoDate(new Date()) };
    state.error = null;
    await load();
  }

  async function submitGratitude(debtId){
    await ctx.supabase.from('tc_debts').update({ gratitude_note: state.gratitudeForm.trim() }).eq('id', debtId);
    state.gratitudeOpenId = null;
    state.gratitudeForm = '';
    await load();
  }

  async function restoreDebt(id){
    await ctx.supabase.from('tc_debts').update({ is_paid_off:false }).eq('id', id);
    state.tab = 'debts'; await load();
  }

  // ---- Lịch sử trả nợ: xem / sửa / xoá từng lần trả ----
  // Mỗi lần trả ghi 3 chỗ (tc_debt_payments, số dư tc_debts, 1 dòng chi "Trả nợ" trong Ghi Chép) mà không có khoá nối
  // dòng chi với lần trả → tìm dòng chi theo đúng ngày + số tiền + mục "Trả nợ" (ưu tiên đúng mô tả) để sửa/xoá cùng lúc.
  async function findPayEntry(debt, date, amount){
    const base = ()=>ctx.supabase.from('tc_finance_entries').select('id').eq('user_id', ctx.user.id).eq('type','expense')
      .eq('category_label','Trả nợ').eq('entry_date', date).eq('amount', amount).limit(1);
    let { data } = await base().eq('description', `Trả nợ - ${debt.creditor_name}`);
    if(!data || !data.length) ({ data } = await base());
    return data && data[0] ? data[0].id : null;
  }
  function allDebts(){ return state.debts.concat(state.paidOff); }
  async function openHistory(debtId){
    state.hist = { debtId, rows:[], loading:true, edit:null }; draw();
    const { data } = await ctx.supabase.from('tc_debt_payments').select('id,payment_date,amount').eq('user_id', ctx.user.id).eq('debt_id', debtId).order('payment_date', { ascending:false });
    if(!state.hist || state.hist.debtId !== debtId) return;
    state.hist.rows = data || []; state.hist.loading = false; draw();
  }
  // Số dư mới của khoản nợ sau khi 1 lần trả đổi từ oldAmt → newAmt (xoá = newAmt 0). Còn dư > 0 thì không còn "đã trả hết".
  async function adjustBalance(debt, delta){
    const bal = Math.max(0, Number(debt.current_balance) + delta);
    const upd = { current_balance: bal }; if(bal > 0 && debt.is_paid_off) upd.is_paid_off = false;
    await ctx.supabase.from('tc_debts').update(upd).eq('id', debt.id);
  }
  async function saveHistEdit(){
    const h = state.hist, e = h && h.edit; if(!e || e.busy) return;
    const debt = allDebts().find(d=>d.id===h.debtId); if(!debt) return;
    const amt = parseInt(String(e.amount).replace(/\D/g,''),10);
    if(!amt){ e.err = '👆 Nhập số tiền.'; draw(); return; }
    if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date)){ e.err = '👆 Chọn ngày.'; draw(); return; }
    e.busy = true; e.err = null; draw();
    const { error } = await ctx.supabase.from('tc_debt_payments').update({ amount: amt, payment_date: e.date }).eq('id', e.id).eq('user_id', ctx.user.id);
    if(error){ e.busy = false; e.err = 'Không lưu được — thử lại.'; draw(); return; }
    const entryId = await findPayEntry(debt, e.oldDate, e.oldAmount);
    if(entryId) await ctx.supabase.from('tc_finance_entries').update({ amount: amt, entry_date: e.date }).eq('id', entryId);
    if(amt !== e.oldAmount) await adjustBalance(debt, e.oldAmount - amt);
    const keepId = h.debtId; await load(); await openHistory(keepId);
  }
  async function deleteHistRow(){
    const h = state.hist, e = h && h.edit; if(!e || e.busy) return;
    const debt = allDebts().find(d=>d.id===h.debtId); if(!debt) return;
    const ok = await confirmModal(`Xoá lần trả ${fmtMoneyShort(e.oldAmount)} ngày ${e.oldDate.split('-').reverse().join('/')}? Số tiền này được cộng lại vào số nợ, dòng chi "Trả nợ" tương ứng trong Ghi Chép cũng xoá theo.`, 'Xoá');
    if(!ok) return;
    e.busy = true; draw();
    const entryId = await findPayEntry(debt, e.oldDate, e.oldAmount);
    await ctx.supabase.from('tc_debt_payments').delete().eq('id', e.id).eq('user_id', ctx.user.id);
    if(entryId) await ctx.supabase.from('tc_finance_entries').delete().eq('id', entryId);
    await adjustBalance(debt, e.oldAmount);
    const keepId = h.debtId; await load(); await openHistory(keepId);
  }
  function histSheetHtml(){
    const h = state.hist; if(!h) return '';
    const debt = allDebts().find(d=>d.id===h.debtId);
    const inp = 'width:100%;box-sizing:border-box;padding:13px 14px;border:1px solid var(--line);border-radius:14px;font-size:17px;font-family:inherit;background:var(--input-bg);color:var(--ink);';
    const e = h.edit;
    let body;
    if(h.loading) body = `<div class="loading"><div class="spinner"></div></div>`;
    else if(e) body = `
      <div style="font-size:15px;font-weight:800;color:var(--ink-soft);margin:4px 0 6px;">📅 Ngày trả</div>
      <input type="date" id="qh-date" value="${esc(e.date)}" style="${inp}">
      <div style="font-size:15px;font-weight:800;color:var(--ink-soft);margin:14px 0 6px;">💵 Số tiền</div>
      <input type="text" inputmode="numeric" id="qh-amount" value="${esc(formatThousands(e.amount))}" autocomplete="off" style="${inp}font-weight:800;">
      <div style="font-size:15px;color:var(--ink-soft);margin-top:10px;line-height:1.45;">Số nợ còn lại và dòng chi "Trả nợ" trong Ghi Chép tự đổi theo.</div>
      ${e.err ? `<div class="error-box" style="margin:12px 0 0;">${esc(e.err)}</div>` : ''}
      <div style="display:flex;gap:10px;margin-top:16px;">
        <button class="btn btn-ghost" id="qh-del" style="margin:0;flex:none;color:var(--danger);" ${e.busy?'disabled':''}>🗑</button>
        <button class="btn btn-full" id="qh-save" style="margin:0;" ${e.busy?'disabled':''}>${e.busy?'…':'✓ Lưu'}</button>
      </div>
      <button class="btn btn-ghost btn-full" id="qh-back" style="margin:10px 0 0;">◀ Danh sách</button>`;
    else if(!h.rows.length) body = `<div style="text-align:center;padding:22px 0;color:var(--ink-soft);font-size:17px;">Chưa ghi lần trả nào.</div>`;
    else body = `<div style="font-size:15px;color:var(--ink-soft);margin:0 0 8px;">✎ Bấm vào 1 lần trả để sửa hoặc xoá</div>
      <div style="display:flex;flex-direction:column;gap:8px;max-height:55vh;overflow:auto;">${h.rows.map(r=>`
        <div data-qh-row="${r.id}" style="display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--panel);cursor:pointer;">
          <span style="font-size:16px;flex:1;">📅 ${esc(String(r.payment_date).split('-').reverse().join('/'))}</span>
          <b style="font-size:17px;color:var(--accent-dark);">${fmtMoneyShort(r.amount)}</b><span style="color:var(--ink-soft);">✎</span>
        </div>`).join('')}</div>`;
    return `<div class="gc-sheet open"><div class="gc-sheet-in">
      <div class="gc-sheet-head"><b>📜 ${e?'Sửa lần trả':'Lịch sử trả'} · ${esc(debt?debt.creditor_name:'')}</b><span class="gc-x" data-qh-close="1">✕</span></div>
      ${body}
    </div></div>`;
  }

  function totalDebt(){ return state.debts.reduce((s,d)=>s+Number(d.current_balance),0); }
  // Chi phí nợ mỗi tháng = lãi % (khoản tính lãi) + phí cố định (khoản tính phí đáo thẻ/trả góp).
  function debtMonthlyCost(d){
    return d.cost_type === 'flat_fee'
      ? (Number(d.flat_fee_amount)||0)
      : Number(d.current_balance) * (Number(d.interest_rate)/100) / 12;
  }
  function monthlyInterestCost(){ return state.debts.reduce((s,d)=>s + debtMonthlyCost(d), 0); }
  const isGreen = d => !!(d.crit_legit_source && d.crit_real_value && d.crit_clear_plan);

  // Nợ Hoảng Loạn LUÔN xếp trước (không vì lãi cao/thấp mà vì nguồn không lành mạnh/không có kế hoạch),
  // rồi trong Nợ Kiến Tạo xếp theo số dư nhỏ → lớn. Quy tắc rõ ràng, không phải AI.
  function sortedDebts(){
    return state.debts.slice().sort((a,b)=> (isGreen(a)-isGreen(b)) || (Number(a.current_balance)-Number(b.current_balance)));
  }

  // ---- Các màn "1 bước 1 màn hình" (ví dụ thêm nợ, quỹ khẩn cấp, ghi trả nợ) ----
  const BLANK_DEBT = ()=>({ creditor_name:'', current_balance:'', cost_type:'percent', interest_rate:'', flat_fee_amount:'', minimum_payment:'', due_day:'', crit_legit_source:false, crit_real_value:false, crit_clear_plan:false });
  const DEBT_NAMES = [['💳','Thẻ tín dụng'],['🏛️','Vay ngân hàng'],['🏍️','Trả góp'],['🤝','Vay người quen']];
  function wizSteps(f){ return ['name','balance','costType','cost','minimum','dueDay','crit']; }
  function openWizard(mode, debt){
    state.error = null;
    if(mode === 'edit'){
      state.wiz = { mode, id:debt.id, i:0, form:{
        creditor_name:debt.creditor_name, current_balance:String(debt.current_balance),
        cost_type: debt.cost_type || 'percent', interest_rate:String(debt.interest_rate||''),
        flat_fee_amount: debt.flat_fee_amount!=null ? String(debt.flat_fee_amount) : '',
        minimum_payment:String(debt.minimum_payment||''), due_day: debt.due_day?String(debt.due_day):'',
        crit_legit_source: !!debt.crit_legit_source, crit_real_value: !!debt.crit_real_value, crit_clear_plan: !!debt.crit_clear_plan,
      } };
    } else {
      state.wiz = { mode:'add', id:null, i:0, form: Object.assign(BLANK_DEBT(), state.newDebt) };
    }
    draw();
  }
  function wizPersist(){ if(state.wiz && state.wiz.mode==='add'){ state.newDebt = state.wiz.form; persistDraft(); } }
  function wizNext(){ state.wiz.i++; draw(); }

  function wizardHtml(){
    const w = state.wiz, f = w.form, steps = wizSteps(f);
    if(w.i >= steps.length) w.i = steps.length - 1;
    const kind = steps[w.i];
    const base = { id:'qln-wiz', index:w.i, total:steps.length, onBack:true };
    const err = state.error ? `<div class="gc-toast" style="position:static;margin-bottom:8px;">${esc(state.error)}</div>` : '';
    if(kind === 'name'){
      return err + stepShellHtml({ ...base,
        body: `<div class="step-ico sm">🏦</div><div class="step-q">Khoản nợ này của ai?</div>
          <div class="step-tiles two">${DEBT_NAMES.map(([ic,t])=>`<div class="step-tile v" data-name-chip="${t}"><i>${ic}</i><span>${t}</span></div>`).join('')}</div>
          <input type="text" class="step-text" id="qln-name" value="${esc(f.creditor_name)}" placeholder="Hoặc gõ tên (VD: Thẻ Vietcombank)" style="text-align:center;font-weight:700;">`,
        footer: `<button class="btn" id="qln-next">Tiếp ▶</button>` });
    }
    if(kind === 'balance'){
      return stepShellHtml({ ...base, footClass:'kp',
        body: `<div class="step-ico sm">💳</div><div class="step-q">Còn nợ bao nhiêu?</div>${moneyEntryHtml(f.current_balance)}`, footer: keypadHtml() });
    }
    if(kind === 'costType'){
      return stepShellHtml({ ...base,
        body: `<div class="step-ico sm">🧮</div><div class="step-q">Chi phí tính thế nào?</div>
          <div class="step-tiles"><div class="step-tile v ${f.cost_type==='percent'?'selected':''}" data-cost-type="percent"><i>📈</i><span>Lãi %/năm</span></div><div class="step-tile v ${f.cost_type==='flat_fee'?'selected':''}" data-cost-type="flat_fee"><i>🧾</i><span>Phí cố định/tháng</span></div></div>
          <div class="step-sub">Thẻ trả góp/đáo hạn thường tính phí cố định</div>`,
        footer: `<button class="btn" id="qln-next">Tiếp ▶</button>` });
    }
    if(kind === 'cost'){
      const isPct = f.cost_type === 'percent';
      const key = isPct ? 'interest_rate' : 'flat_fee_amount';
      return stepShellHtml({ ...base, footClass:'kp',
        body: `<div class="step-ico sm">${isPct?'📈':'🧾'}</div><div class="step-q">${isPct?'Lãi bao nhiêu %/năm?':'Phí mỗi tháng bao nhiêu?'}</div>${moneyEntryHtml(f[key])}
          ${isPct ? `<div class="step-chips">${[8,10,12,15,18,24,36].map(n=>`<div class="chip" data-chip="${n}">${n}%</div>`).join('')}</div>` : ''}`,
        footer: keypadHtml() });
    }
    if(kind === 'minimum'){
      return stepShellHtml({ ...base, footClass:'kp',
        body: `<div class="step-ico sm">📅</div><div class="step-q">Trả tối thiểu mỗi tháng?</div>${moneyEntryHtml(f.minimum_payment)}`, footer: keypadHtml() });
    }
    if(kind === 'dueDay'){
      return stepShellHtml({ ...base,
        body: `<div class="step-ico sm">⏰</div><div class="step-q">Hạn trả vào ngày mấy?</div>
          <div class="step-chips">${[1,5,10,15,20,25,30].map(n=>`<div class="chip ${String(f.due_day)===String(n)?'selected':''}" data-due="${n}">${n}</div>`).join('')}</div>`,
        footer: `<button class="btn" id="qln-next">${f.due_day?'Tiếp ▶':'Bỏ qua ▶'}</button>` });
    }
    // crit
    const crit = [['crit_legit_source','🏦','Vay từ nguồn chính thống'],['crit_real_value','📈','Tạo giá trị thật, không tiêu xài'],['crit_clear_plan','📋','Có kế hoạch trả rõ ràng']];
    const green = f.crit_legit_source && f.crit_real_value && f.crit_clear_plan;
    return stepShellHtml({ ...base,
      body: `<div class="step-ico sm">${green?'🟢':'🔴'}</div><div class="step-q">Tích những ý đúng</div>
        <div style="width:100%;display:flex;flex-direction:column;gap:10px;">${crit.map(([k,ic,t])=>`<div class="step-tile ${f[k]?'selected':''}" data-crit="${k}" style="justify-content:flex-start;gap:12px;font-size:16px;"><span style="font-size:26px;">${ic}</span><span style="flex:1;text-align:left;">${t}</span><span style="font-size:22px;">${f[k]?'✅':'⬜'}</span></div>`).join('')}</div>
        <div class="step-sub">${green?'🟢 Nợ Kiến Tạo':'🔴 Nợ Hoảng Loạn — thiếu 1 ý là Hoảng Loạn'}</div>`,
      footer: `<button class="btn" id="qln-save" ${state.savingDebt?'disabled':''}>${state.savingDebt?'…':'✓ Lưu'}</button>` });
  }

  function simpleKeypadScreen(icon, q, value, sub){
    return stepShellHtml({ id:'qln-simple', index:0, total:1, onBack:true, footClass:'kp',
      body: `<div class="step-ico sm">${icon}</div><div class="step-q">${q}</div>${sub?`<div class="step-sub">${sub}</div>`:''}${moneyEntryHtml(value)}`, footer: keypadHtml() });
  }

  function viewHtml(){
    if(state.view === 'wiz') return wizardHtml();
    if(state.view === 'ef'){
      const t = state.efField === 'target';
      return simpleKeypadScreen(t?'🎯':'🛟', t?'Mục tiêu quỹ khẩn cấp?':'Hiện có bao nhiêu?', state.emergencyFund[t?'target_amount':'current_amount'], t?'Thường 10-20 triệu để bắt đầu':'');
    }
    if(state.view === 'extra'){
      return simpleKeypadScreen('💵', 'Trả THÊM mỗi tháng?', state.extraPerMonth, 'Ngoài mức tối thiểu');
    }
    if(state.view === 'pay'){
      const d = state.debts.find(x=>x.id===state.paymentOpenId);
      // Cho chọn ngày trả (trước luôn lấy hôm nay — trả hôm qua mà quên ghi thì bị lệch ngày).
      const dateRow = `<label style="display:inline-flex;align-items:center;gap:8px;font-size:16px;">📅 Ngày trả <input type="date" id="qln-pay-date" value="${esc(state.paymentForm.date)}" max="${isoDate(new Date())}" style="padding:6px 10px;border:1px solid var(--line);border-radius:12px;font-size:16px;font-family:inherit;background:var(--input-bg);color:var(--ink);"></label>`;
      return simpleKeypadScreen('💰', `Trả ${esc(d?d.creditor_name:'')}?`, state.paymentForm.amount, (state.error?`<div style="color:var(--danger);">${esc(state.error)}</div>`:'') + dateRow);
    }
    if(state.view === 'thanks'){
      const d = state.debts.find(x=>x.id===state.gratitudeOpenId);
      return stepShellHtml({ id:'qln-simple', index:0, total:1, onBack:true,
        body: `<div class="step-ico sm">💛</div><div class="step-q">Lời tri ân gửi ${esc(d?d.creditor_name:'')}</div>
          <textarea class="step-text" id="gratitude-text" rows="4" placeholder="VD: Cảm ơn vì đã tin tưởng và đồng hành cùng mình lúc khó khăn...">${esc(state.gratitudeForm)}</textarea>`,
        footer: `<button class="btn" id="qln-thanks-save">✓ Lưu</button>` });
    }
    return null;
  }

  // ---- Hub: 3 tab (🛟 quỹ khẩn cấp · 💳 các khoản nợ · ⚔️ chiến lược) ----
  function efTabHtml(){
    const ef = state.emergencyFund;
    const efTarget = Number(ef.target_amount)||0, efCurrent = Number(ef.current_amount)||0;
    const efPct = efTarget>0 ? Math.min(100, Math.round(efCurrent/efTarget*100)) : 0;
    const R = 52, C = 2*Math.PI*R;
    return `
      <div style="text-align:center;margin:6px 0 16px;">
        <svg viewBox="0 0 140 140" style="width:170px;height:170px;"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--line)" stroke-width="16"/><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--accent)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(efPct/100*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 70 70)"/><text x="70" y="64" text-anchor="middle" font-size="36">🛟</text><text x="70" y="94" text-anchor="middle" font-size="22" font-weight="900" fill="var(--accent-dark)" font-family="'Be Vietnam Pro',sans-serif">${efPct}%</text></svg>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div data-ef="current" style="cursor:pointer;background:var(--accent-soft);border-radius:20px;padding:16px 6px;text-align:center;"><div style="font-size:28px;">🛟</div><div style="font-size:20px;font-weight:900;color:var(--accent-dark);">${efCurrent?fmtMoneyShort(efCurrent):'—'}</div><div style="font-size:16px;color:var(--ink-soft);">✏️</div></div>
        <div data-ef="target" style="cursor:pointer;background:var(--gold-soft);border-radius:20px;padding:16px 6px;text-align:center;"><div style="font-size:28px;">🎯</div><div style="font-size:20px;font-weight:900;color:var(--gold-dark);">${efTarget?fmtMoneyShort(efTarget):'—'}</div><div style="font-size:16px;color:var(--ink-soft);">✏️</div></div>
      </div>`;
  }

  function debtsTabHtml(){
    const list = sortedDebts();
    const medals = ['🥇','🥈','🥉'];
    return `
      <div class="section dark" style="text-align:center;padding:18px 14px;">
        <div style="font-size:34px;line-height:1;">${state.debts.length?'💳':'🎉'}</div>
        <div style="font-size:34px;font-weight:900;color:#fff;line-height:1.2;">${state.debts.length?fmtMoneyShort(totalDebt()):'0'}</div>
        ${state.debts.length?`<div style="font-size:16px;color:rgba(255,255,255,.8);margin-top:2px;" title="Lãi & phí mất mỗi tháng">🔥 ${fmtMoneyShort(monthlyInterestCost())}/tháng</div>`:''}
      </div>
      ${list.map((d,i)=>{
        const open = state.openId === d.id;
        const green = isGreen(d);
        const cost = d.cost_type==='flat_fee' ? `🧾 ${fmtMoneyShort(d.flat_fee_amount||0)}` : `📈 ${esc(d.interest_rate)}%`;
        return `
        <div class="card" style="margin-bottom:10px;padding:14px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="font-size:30px;flex-shrink:0;">${medals[i]||'🔹'}</div>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:800;font-size:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(d.creditor_name)}</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
                <span class="chip selected" style="margin:0;padding:3px 10px;font-size:15px;background:${green?'var(--accent)':'var(--danger)'};border-color:transparent;">${green?'🟢':'🔴'}</span>
                <span class="chip" style="margin:0;padding:3px 10px;font-size:15px;">${cost}</span>
                ${d.due_day?`<span class="chip" style="margin:0;padding:3px 10px;font-size:15px;">⏰ ${esc(d.due_day)}</span>`:''}
              </div>
            </div>
            <div style="font-size:20px;font-weight:900;color:var(--danger);flex-shrink:0;">${fmtMoneyShort(d.current_balance)}</div>
          </div>
          ${d.gratitude_note ? `<div class="hint-box" style="margin-top:10px;">💛 ${esc(d.gratitude_note)}</div>` : ''}
          <div style="text-align:center;margin-top:8px;"><span style="color:var(--accent);font-size:16px;font-weight:700;cursor:pointer;" data-open-debt="${d.id}">${open?'▾':'▸'} Tuỳ chọn</span></div>
          ${open?`<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px;">
            ${[['pay','💰','Ghi trả'],['hist','📜','Lịch sử trả'],['edit','✏️','Sửa'],['thanks','💛','Tri ân'],['paidoff','✅','Đã trả hết'],['del','🗑️','Xoá']].map(([a,ic,t])=>`<div class="btn-ghost btn" data-act="${a}" data-id="${d.id}" style="margin:0;padding:8px 0;text-align:center;line-height:1.2;"><div style="font-size:22px;">${ic}</div><div style="font-size:14px;font-weight:700;color:${a==='del'?'var(--danger)':'var(--ink-soft)'};">${t}</div></div>`).join('')}
          </div>`:''}
        </div>`;
      }).join('')}
      <button class="btn btn-full" id="add-debt" style="font-size:20px;">➕ Thêm khoản nợ</button>
      ${state.paidOff.length ? `
        <div style="text-align:center;margin-top:14px;"><span id="qln-paid-toggle" style="cursor:pointer;font-size:16px;font-weight:700;color:var(--ink-soft);">${state.showPaid?'▾':'▸'} ✅ Đã trả hết (${state.paidOff.length})</span></div>
        ${state.showPaid ? state.paidOff.map(d=>`
          <div class="card" style="margin-top:8px;padding:12px 14px;opacity:.9;">
            <div style="display:flex;align-items:center;gap:10px;"><span style="font-size:22px;">✅</span><b style="flex:1;font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(d.creditor_name)}</b></div>
            <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;flex-wrap:wrap;">
              <button class="btn btn-ghost btn-sm" data-paid-hist="${d.id}" style="margin:0;">📜 Lịch sử trả</button>
              <button class="btn btn-ghost btn-sm" data-paid-restore="${d.id}" style="margin:0;">↩ Chưa trả hết</button>
              <button class="btn btn-ghost btn-sm" data-paid-del="${d.id}" style="margin:0;color:var(--danger);">🗑</button>
            </div>
          </div>`).join('') : ''}` : ''}
      ${histSheetHtml()}`;
  }

  function planTabHtml(){
    if(state.debts.length === 0) return `<div style="text-align:center;padding:30px 0;"><div style="font-size:64px;">🎉</div></div>`;
    const extra = Number(state.extraPerMonth) || 0;
    const snow = simulateStrategy(state.debts, extra, 'snowball');
    const aval = simulateStrategy(state.debts, extra, 'avalanche');
    const panic = state.debts.filter(d=>!isGreen(d));
    const timeOf = r => { if(!r.converged) return '∞'; const y = Math.floor(r.months/12), m = r.months%12; return y>0 ? `${y}n ${m}th` : `${m} tháng`; };
    const card = (ic, name, r)=>`
      <div style="background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:14px 6px;text-align:center;box-shadow:var(--shadow-card);min-width:0;" title="${name}">
        <div style="font-size:34px;line-height:1;">${ic}</div>
        <div style="font-size:15px;font-weight:700;color:var(--ink-soft);margin-top:4px;">${name}</div>
        <div style="font-size:20px;font-weight:900;margin-top:6px;">⏱ ${timeOf(r)}</div>
        <div style="font-size:16px;font-weight:700;color:var(--danger);margin-top:2px;">🔥 ${r.converged?fmtMoneyShort(r.totalInterest):'—'}</div>
      </div>`;
    const diff = (snow.converged && aval.converged) ? Math.round(snow.totalInterest - aval.totalInterest) : null;
    return `
      <div data-extra="1" style="cursor:pointer;background:var(--accent-soft);border-radius:20px;padding:14px;display:flex;align-items:center;gap:12px;margin-bottom:12px;">
        <div style="font-size:34px;">💵</div><div style="flex:1;font-size:16px;color:var(--ink-soft);">Trả thêm / tháng</div><div style="font-size:22px;font-weight:900;color:var(--accent-dark);">${extra?fmtMoneyShort(extra):'0'} ✏️</div>
      </div>
      ${panic.length ? `<div style="background:var(--danger-soft);border-radius:16px;padding:12px 14px;font-size:16px;font-weight:700;margin-bottom:12px;">🔴 Xử lý trước: ${panic.map(d=>esc(d.creditor_name)).join(', ')}</div>` : `<div style="background:var(--accent-soft);border-radius:16px;padding:12px 14px;font-size:16px;font-weight:700;margin-bottom:12px;">🟢 Mọi khoản đều là Nợ Kiến Tạo</div>`}
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">${card('❄️','Nợ nhỏ trước',snow)}${card('🏔️','Lãi cao trước',aval)}</div>
      ${diff!=null && diff>0 ? `<div style="text-align:center;font-size:16px;margin-top:12px;">🏔️ tiết kiệm thêm <b style="color:var(--accent);">${fmtMoneyShort(diff)}</b> tiền lãi</div>` : ''}
      ${aval.converged && aval.payoffOrder.length ? `<details style="margin-top:10px;"><summary style="cursor:pointer;text-align:center;font-size:16px;font-weight:700;color:var(--ink-soft);list-style:none;">⋯ 🏔️ thứ tự</summary><div style="font-size:16px;margin-top:6px;line-height:1.7;">${aval.payoffOrder.map((p,i)=>`${i+1}) <b>${esc(p.name)}</b> · T${p.month}`).join('<br>')}</div></details>` : ''}`;
  }

  function html(){
    const tour = `<span class="tour-trigger" id="qln-start-tour">❓</span>`;
    if(state.loading) return tour + `<div class="loading"><div class="spinner"></div></div>`;
    const v = viewHtml();
    if(v) return tour + v;
    return `${tour}
      ${state.error ? `<div class="gc-toast" style="position:static;margin-bottom:10px;">${esc(state.error)}</div>` : ''}
      <div class="seg">${[['ef','🛟'],['debts','💳'],['plan','⚔️']].map(([k,ic])=>`<div class="${state.tab===k?'on':''}" data-qln-tab="${k}">${ic}</div>`).join('')}</div>
      ${state.tab==='ef' ? efTabHtml() : state.tab==='debts' ? debtsTabHtml() : planTabHtml()}`;
  }

  function closeView(){ state.view = null; state.wiz = null; state.error = null; draw(); }

  function bind(){
    const tourBtn = container.querySelector('#qln-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(state.view ? TOUR_STEPS_FLOW : TOUR_STEPS_HUB);

    const back = container.querySelector('#st-back');
    if(back) back.onclick = ()=>{
      if(state.view === 'wiz' && state.wiz.i > 0){ state.wiz.i--; draw(); return; }
      state.paymentOpenId = null; state.gratitudeOpenId = null; closeView();
    };
    container.querySelectorAll('[data-qln-tab]').forEach(el=>{ el.onclick = ()=>{ state.tab = el.getAttribute('data-qln-tab'); state.error = null; draw(); }; });

    // --- hub ---
    container.querySelectorAll('[data-ef]').forEach(el=>{ el.onclick = ()=>{ state.efField = el.getAttribute('data-ef'); state.view = 'ef'; draw(); }; });
    const addBtn = container.querySelector('#add-debt');
    if(addBtn) addBtn.onclick = ()=>{ state.view = 'wiz'; openWizard('add'); };
    container.querySelectorAll('[data-open-debt]').forEach(el=>{
      el.onclick = ()=>{ const id = el.getAttribute('data-open-debt'); state.openId = state.openId === id ? null : id; draw(); };
    });
    container.querySelectorAll('[data-act]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-id'), a = el.getAttribute('data-act');
        const d = state.debts.find(x=>x.id===id);
        if(a === 'pay'){ state.paymentOpenId = id; state.paymentForm = { amount:'', date: isoDate(new Date()) }; state.error = null; state.view = 'pay'; draw(); }
        else if(a === 'thanks'){ state.gratitudeOpenId = id; state.gratitudeForm = (d && d.gratitude_note) || ''; state.view = 'thanks'; draw(); }
        else if(a === 'edit'){ state.view = 'wiz'; openWizard('edit', d); }
        else if(a === 'hist') openHistory(id);
        else if(a === 'paidoff') markPaidOff(id);
        else if(a === 'del') deleteDebt(id);
      };
    });
    const pt = container.querySelector('#qln-paid-toggle'); if(pt) pt.onclick = ()=>{ state.showPaid = !state.showPaid; draw(); };
    container.querySelectorAll('[data-paid-restore]').forEach(el=>{ el.onclick = ()=>restoreDebt(el.getAttribute('data-paid-restore')); });
    container.querySelectorAll('[data-paid-del]').forEach(el=>{ el.onclick = ()=>deleteDebt(el.getAttribute('data-paid-del')); });
    container.querySelectorAll('[data-paid-hist]').forEach(el=>{ el.onclick = ()=>openHistory(el.getAttribute('data-paid-hist')); });
    if(state.hist){
      const h = state.hist, q = s=>container.querySelector(s);
      container.querySelectorAll('[data-qh-close]').forEach(el=>{ el.onclick = ()=>{ state.hist = null; draw(); }; });
      container.querySelectorAll('[data-qh-row]').forEach(el=>{ el.onclick = ()=>{
        const r = h.rows.find(x=>x.id===el.getAttribute('data-qh-row')); if(!r) return;
        const a = Math.round(Number(r.amount));
        h.edit = { id:r.id, amount:String(a), date:String(r.payment_date), oldAmount:a, oldDate:String(r.payment_date), busy:false, err:null }; draw();
      }; });
      const hd = q('#qh-date'); if(hd) hd.oninput = e=>{ h.edit.date = e.target.value; };
      const ha = q('#qh-amount'); if(ha) ha.oninput = e=>{ h.edit.amount = e.target.value.replace(/\D/g,''); e.target.value = formatThousands(h.edit.amount); };
      const hs = q('#qh-save'); if(hs) hs.onclick = saveHistEdit;
      const hx = q('#qh-del'); if(hx) hx.onclick = deleteHistRow;
      const hb = q('#qh-back'); if(hb) hb.onclick = ()=>{ h.edit = null; draw(); };
    }
    const pd = container.querySelector('#qln-pay-date'); if(pd) pd.oninput = e=>{ state.paymentForm.date = e.target.value; };
    const extraEl = container.querySelector('[data-extra]');
    if(extraEl) extraEl.onclick = ()=>{ state.view = 'extra'; draw(); };

    // --- màn nhập tiền chung (quỹ khẩn cấp / trả thêm / ghi trả nợ / các bước của wizard) ---
    if(container.querySelector('[data-kp]')){
      if(state.view === 'ef'){
        const key = state.efField === 'target' ? 'target_amount' : 'current_amount';
        bindMoneyEntry(container, ()=>state.emergencyFund[key], v=>{ state.emergencyFund[key] = v; }, async ()=>{ await saveEmergencyFund(); closeView(); });
      } else if(state.view === 'extra'){
        bindMoneyEntry(container, ()=>state.extraPerMonth, v=>{ state.extraPerMonth = v; }, closeView);
      } else if(state.view === 'pay'){
        bindMoneyEntry(container, ()=>state.paymentForm.amount, v=>{ state.paymentForm.amount = v; }, ()=>{
          const d = state.debts.find(x=>x.id===state.paymentOpenId);
          state.view = null; submitPayment(d);
        });
      } else if(state.view === 'wiz'){
        const f = state.wiz.form;
        const kind = wizSteps(f)[state.wiz.i];
        const key = kind==='balance' ? 'current_balance' : kind==='minimum' ? 'minimum_payment' : (f.cost_type==='percent' ? 'interest_rate' : 'flat_fee_amount');
        bindMoneyEntry(container, ()=>f[key], v=>{ f[key] = v; wizPersist(); }, wizNext);
        container.querySelectorAll('[data-chip]').forEach(el=>{ el.onclick = ()=>{ f.interest_rate = el.getAttribute('data-chip'); wizPersist(); wizNext(); }; });
      }
    }
    if(state.view === 'wiz'){
      const f = state.wiz.form;
      const nameEl = container.querySelector('#qln-name');
      if(nameEl) nameEl.oninput = ()=>{ f.creditor_name = nameEl.value; wizPersist(); };
      container.querySelectorAll('[data-name-chip]').forEach(el=>{ el.onclick = ()=>{ f.creditor_name = el.getAttribute('data-name-chip'); wizPersist(); wizNext(); }; });
      container.querySelectorAll('[data-cost-type]').forEach(el=>{ el.onclick = ()=>{ f.cost_type = el.getAttribute('data-cost-type'); wizPersist(); wizNext(); }; });
      container.querySelectorAll('[data-due]').forEach(el=>{ el.onclick = ()=>{ f.due_day = el.getAttribute('data-due'); wizPersist(); wizNext(); }; });
      container.querySelectorAll('[data-crit]').forEach(el=>{ el.onclick = ()=>{ const k = el.getAttribute('data-crit'); f[k] = !f[k]; wizPersist(); draw(); }; });
      const nextBtn = container.querySelector('#qln-next');
      if(nextBtn) nextBtn.onclick = ()=>{
        if(wizSteps(f)[state.wiz.i] === 'name' && !f.creditor_name.trim()){ state.error = 'Nhập tên khoản nợ nhé'; draw(); state.error = null; return; }
        wizNext();
      };
      const saveBtn = container.querySelector('#qln-save');
      if(saveBtn) saveBtn.onclick = async ()=>{
        if(state.wiz.mode === 'edit'){ state.editForm = { ...f }; const id = state.wiz.id; state.view = null; state.wiz = null; await saveEdit(id); }
        else {
          state.newDebt = { ...f };
          await addDebt();
          if(!state.error){ state.view = null; state.wiz = null; state.tab = 'debts'; draw(); }
          else { state.view = null; state.wiz = null; draw(); }
        }
      };
    }
    const gText = container.querySelector('#gratitude-text');
    if(gText) gText.oninput = (e)=>{ state.gratitudeForm = e.target.value; };
    const gSave = container.querySelector('#qln-thanks-save');
    if(gSave) gSave.onclick = ()=>{ state.view = null; submitGratitude(state.gratitudeOpenId); };
  }

  load();
}

window.Modules = window.Modules || {};
window.Modules['quan-ly-no'] = { title:'Quản Lý Nợ', render };
})();
