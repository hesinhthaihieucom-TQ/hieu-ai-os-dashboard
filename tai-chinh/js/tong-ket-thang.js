(function(){
const TOUR_STEPS = [
  { selector: '#tk-tiles', title: 'Dòng tiền tháng', text: 'Tổng thu, tổng chi, tỷ lệ tích lũy, và DTI (tỷ lệ nợ/thu nhập nếu có khai ở Quản Lý Nợ) của tháng đang xem.' },
  { selector: '#tk-goal-compare', title: 'Mục tiêu vs thực tế', text: 'So Lời Cam Kết đã đặt đầu tháng với số thật đạt được: thu nhập, tích lũy, giảm nợ (tự tính), còn tài sản mới thì bạn tự đánh dấu đã đạt hay chưa.' },
  { selector: '#tk-edit-networth', title: 'Cân đối Tài Sản Ròng', text: 'Điền tài sản/tiêu sản-nợ để ra Tài Sản Ròng — con số QUAN TRỌNG NHẤT của trang này. Bấm lưu để cộng điểm cho Trụ Thân Tâm Bản Thể ở Điểm Nghiệp.' },
  { selector: '#tk-save-reflection', title: 'Bài học nhìn lại tháng qua', text: 'Trả lời vài câu ngắn về khoản chi hối tiếc/xứng đáng, thói quen tốt/xấu, rồi lưu lại — muốn đặt mục tiêu tháng tới thì sang Mục Tiêu & Cam Kết.' },
];

const ASSET_FIELDS = [
  { key:'asset_cash', label:'Tiền mặt & Tiền gửi TK' },
  { key:'asset_savings', label:'Tiết kiệm có kỳ hạn' },
  { key:'asset_gold_fx', label:'Vàng / Ngoại tệ' },
  { key:'asset_stocks', label:'Cổ phiếu / Quỹ đầu tư' },
  { key:'asset_realestate', label:'Bất động sản' },
  { key:'asset_other', label:'Khác' },
];
const DEBT_FIELDS = [
  { key:'debt_credit_card', label:'Nợ thẻ tín dụng' },
  { key:'debt_installment', label:'Vay trả góp (xe, đồ dùng...)' },
  { key:'debt_bank_loan', label:'Vay ngân hàng' },
  { key:'debt_other', label:'Nợ bạn bè / Khác' },
];
const EMPTY_NETWORTH = Object.fromEntries([...ASSET_FIELDS, ...DEBT_FIELDS].map(f=>[f.key, '']));
// Chỉ còn "Bài học nhìn lại tháng qua" (retrospective) ở đây — phần đặt mục tiêu (goal_*, prospective)
// đã chuyển hẳn sang module "Mục Tiêu & Cam Kết" (tai-chinh/js/muc-tieu-cam-ket.js), theo đúng góp ý
// Quỳnh 2026-08-21: đặt mục tiêu phải là 1 khoảnh khắc riêng TRƯỚC khi ghi chép, không gộp chung
// với việc nhìn lại cuối tháng. Cùng lý do đó, KHOẢN NGÂN SÁCH (đặt hạn mức, cũng là 1 việc làm
// TRƯỚC khi tiêu) chuyển sang muc-tieu-cam-ket.js luôn (2026-08-24, góp ý Quỳnh "ngân sách phải ở
// phần mục tiêu chứ") — ở đây chỉ còn XEM chi tiêu thật đã tiêu vào đâu (mục A1), không còn đặt/sửa
// hạn mức.
const EMPTY_REFLECTION = {
  reflection_regret:'', reflection_worth:'', reflection_blocker:'', reflection_good_habit:'', reflection_bad_habit:'',
};

function nextMonthKey(m){
  const [y, mo] = m.split('-').map(Number);
  const d = new Date(y, mo, 1);
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0');
}
function monthLabel(m){
  const [y, mo] = m.split('-').map(Number);
  return `Tháng ${mo}/${y}`;
}
function sumFields(row, fields){
  return fields.reduce((s,f)=> s + Number((row && row[f.key]) || 0), 0);
}
// "Xu hướng" kiểu Money Lover — chia tháng thành các khoảng 7 ngày (1-7, 8-14...) thay vì vẽ 28-31
// cột riêng lẻ (quá dày, khó đọc trên điện thoại). entries cần có entry_date 'YYYY-MM-DD'.
function groupByDayRange(entries, month){
  const [y, mo] = month.split('-').map(Number);
  const daysInMonth = new Date(y, mo, 0).getDate();
  const buckets = [];
  for(let start=1; start<=daysInMonth; start+=7){
    const end = Math.min(start+6, daysInMonth);
    buckets.push({ start, end, label: start===end ? `${start}` : `${start}-${end}`, amount:0 });
  }
  entries.forEach(e=>{
    const day = Number(e.entry_date.slice(8,10));
    const b = buckets.find(b=>day>=b.start && day<=b.end);
    if(b) b.amount += Number(e.amount);
  });
  return buckets;
}

// Biểu đồ cột tài sản ròng theo tháng — tự vẽ SVG thô, không thêm thư viện. Hỗ trợ cả trường hợp
// tài sản ròng ÂM (đang nợ nhiều hơn tài sản) bằng cách neo mốc 0 linh động thay vì cố định đáy.
function networthChartHtml(historyRows){
  if(historyRows.length < 2) return '';
  const w = 680, h = 180, padTop = 16, padBottom = 28, padSide = 12;
  const innerW = w - padSide*2, innerH = h - padTop - padBottom;
  const n = historyRows.length;
  const maxVal = Math.max(0, ...historyRows.map(r=>r.net));
  const minVal = Math.min(0, ...historyRows.map(r=>r.net));
  const range = Math.max(1, maxVal - minVal);
  const zeroY = padTop + innerH * (maxVal / range);
  const slot = innerW / n;
  const barW = Math.max(10, Math.min(40, slot * 0.6));

  const parts = historyRows.map((r,i)=>{
    const x = padSide + slot*i + (slot-barW)/2;
    const valueY = padTop + innerH * ((maxVal - r.net) / range);
    const y = r.net >= 0 ? valueY : zeroY;
    const barH = Math.max(1, Math.abs(valueY - zeroY));
    const color = r.net >= 0 ? 'var(--accent)' : 'var(--danger)';
    const [yy, mm] = r.month.split('-');
    return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" fill="${color}" rx="2"/><text x="${(x+barW/2).toFixed(1)}" y="${h-8}" text-anchor="middle" font-size="9" fill="var(--ink-soft)" font-family="'Be Vietnam Pro',sans-serif">${mm}/${yy.slice(2)}</text>`;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:${h}px;margin-top:10px;">
    <line x1="${padSide}" y1="${zeroY.toFixed(1)}" x2="${w-padSide}" y2="${zeroY.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>
    ${parts}
  </svg>`;
}

function render(container, ctx){
  const state = {
    loading: true,
    month: new Date().toISOString().slice(0,7),
    cashFlow: { income:0, expense:0 },
    networth: { ...EMPTY_NETWORTH },
    networthCarriedForward: false,
    networthHistory: [],
    reflection: { ...EMPTY_REFLECTION },
    budgetActuals: {},
    totalMinPayments: 0,
    goalRow: null,   // dòng tc_monthly_reflections của tháng đang xem (chứa goal_*)
    debtPaid: 0,     // Trả nợ + Trả góp trong tháng (xem load())
    goalAssetError: '',
    monthHistory: [],   // 6 tháng ngay trước tháng đang xem (để xem lại nhanh)
    savingNetworth: false,
    nwStep: null, // đang nhập tài sản/nợ từng ô (1 ô 1 màn hình), null = không nhập
    savingReflection: false,
    savedNetworthMsg: '',
    savedReflectionMsg: '',
    expenseEntries: [],
    // Tab "Chi tiết" (donut theo danh mục) / "Xu hướng" (cột theo từng khoảng ngày trong tháng) —
    // kiểu Money Lover, 2026-08-24 góp ý Quỳnh. Không lưu draft — chỉ là cách xem, không phải dữ liệu.
    breakdownTab: 'chi-tiet',
  };
  // Draft khoá riêng theo TỪNG THÁNG (giống tong-ket-tuan.js) — đổi tháng (Tháng trước/sau) không
  // được dán nhầm bản nháp của tháng khác vào (góp ý Quỳnh 2026-08-22: gõ dở bị mất khi rời trang).
  function draftKey(){ return 'tong-ket-thang-' + state.month; }
  function persistDraft(){ saveModuleDraft(ctx, draftKey(), { networth: state.networth, reflection: state.reflection }); }
  // Không gọi clearModuleDraft() sau mỗi lần lưu — 2 khối (tài sản/bài học) lưu ĐỘC LẬP, xoá cả draft
  // khi chỉ 1 khối vừa lưu sẽ mất nháp đang gõ dở của khối còn lại. Vô hại nếu để draft tồn tại sau
  // khi đã lưu: load() luôn merge draft ĐÈ SAU dữ liệu thật, nên khối đã lưu chỉ bị ghi đè lại đúng
  // giá trị vừa lưu (không đổi gì).

  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function load(){
    state.loading = true; draw();
    const monthStart = `${state.month}-01`;
    const monthEndExclusive = `${nextMonthKey(state.month)}-01`;
    const [hy, hm] = state.month.split('-').map(Number);
    const histStartD = new Date(hy, hm-1-6, 1);
    const histStart = histStartD.getFullYear() + '-' + String(histStartD.getMonth()+1).padStart(2,'0') + '-01';
    const [entriesRes, snapshotRes, historyRes, reflectionRes, debtsRes, debtPaymentsRes, histEntriesRes] = await Promise.all([
      ctx.supabase.from('tc_finance_entries').select('type, amount, category_label, entry_date, vibe')
        .eq('user_id', ctx.user.id).gte('entry_date', monthStart).lt('entry_date', monthEndExclusive),
      ctx.supabase.from('tc_networth_snapshots').select('*')
        .eq('user_id', ctx.user.id).eq('snapshot_month', state.month).maybeSingle(),
      ctx.supabase.from('tc_networth_snapshots').select('*')
        .eq('user_id', ctx.user.id).order('snapshot_month', { ascending:true }),
      ctx.supabase.from('tc_monthly_reflections').select('*')
        .eq('user_id', ctx.user.id).eq('month', state.month).maybeSingle(),
      ctx.supabase.from('tc_debts').select('minimum_payment')
        .eq('user_id', ctx.user.id).eq('is_paid_off', false),
      // Tổng đã trả nợ trong tháng (ghi ở Quản Lý Nợ) — "thực tế" để so với Mục tiêu giảm nợ.
      ctx.supabase.from('tc_debt_payments').select('amount')
        .eq('user_id', ctx.user.id).gte('payment_date', monthStart).lt('payment_date', monthEndExclusive),
      ctx.supabase.from('tc_finance_entries').select('type, amount, category_label, entry_date')
        .eq('user_id', ctx.user.id).gte('entry_date', histStart).lt('entry_date', monthStart),
    ]);
    // Tóm tắt 6 tháng trước tháng đang xem — cùng quy ước tỷ lệ tích lũy (loại danh mục Tích Lũy khỏi chi).
    const byMonth = {};
    (histEntriesRes.data||[]).forEach(e=>{
      const mk = String(e.entry_date).slice(0,7);
      const m = byMonth[mk] || (byMonth[mk] = { income:0, expense:0 });
      if(e.type==='income') m.income += Number(e.amount);
      else if(e.type==='expense' && e.category_label !== TICH_LUY_CATEGORY_LABEL) m.expense += Number(e.amount);
    });
    state.monthHistory = Array.from({length:6}, (_,i)=>{
      const d = new Date(hy, hm-1-(i+1), 1);
      const mk = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0');
      const m = byMonth[mk] || { income:0, expense:0 };
      return { month: mk, income:m.income, expense:m.expense, rate: m.income>0 ? Math.round((m.income-m.expense)/m.income*100) : null };
    });
    const debtPaymentsTotal = (debtPaymentsRes.data||[]).reduce((s,p)=>s+Number(p.amount||0),0);
    state.goalRow = reflectionRes.data || null;
    const entries = entriesRes.data || [];
    state.monthList = entries;
    state.cashFlow = {
      income: entries.filter(e=>e.type==='income').reduce((s,e)=>s+Number(e.amount),0),
      // Tiền chuyển vào Tích Lũy không tính vào "chi tiêu thật" — loại khỏi tổng để Tỷ lệ tích lũy
      // không bị trừ 2 lần (xem comment TICH_LUY_CATEGORY_LABEL ở util.js).
      expense: entries.filter(e=>e.type==='expense' && e.category_label!==TICH_LUY_CATEGORY_LABEL).reduce((s,e)=>s+Number(e.amount),0),
    };
    state.expenseEntries = entries.filter(e=>e.type==='expense');
    // Giảm nợ = tổng Trả nợ + Trả góp (chị Quỳnh 2026-10-04). Ghi 1 khoản trả ở Quản Lý Nợ đã TỰ tạo
    // 1 dòng chi "Trả nợ" (quan-ly-no.js) nên lấy từ dòng chi để KHÔNG cộng trùng với tc_debt_payments;
    // lấy max với tc_debt_payments để không mất các khoản trả cũ ghi trước khi có dòng chi tự động.
    const sumCat = label => state.expenseEntries.filter(e=>e.category_label===label).reduce((s,e)=>s+Number(e.amount||0),0);
    state.debtPaid = Math.max(sumCat('Trả nợ'), debtPaymentsTotal) + sumCat('Trả góp nhà / xe');
    state.budgetActuals = {};
    state.expenseEntries.forEach(e=>{
      const key = e.category_label || 'Khác';
      state.budgetActuals[key] = (state.budgetActuals[key]||0) + Number(e.amount);
    });
    state.totalMinPayments = (debtsRes.data||[]).reduce((s,d)=>s+Number(d.minimum_payment||0),0);
    const snap = snapshotRes.data;
    state.networthHistory = historyRes.data || [];
    if(snap){
      state.networth = Object.fromEntries([...ASSET_FIELDS, ...DEBT_FIELDS].map(f=>[f.key, snap[f.key]!=null ? String(snap[f.key]) : '']));
      state.networthCarriedForward = false;
    } else {
      // Tự nhảy số từ tháng gần nhất đã có, không bắt gõ lại từ đầu mỗi tháng — góp ý Quỳnh
      // 2026-08-26: "phần cân đối tài sản tiêu sản... có tự nhảy không hay phải điền". CHỈ áp dụng
      // khi tháng này CHƯA có snapshot nào (chưa bấm Lưu) — không đè lên dữ liệu thật đã lưu.
      const priorRows = state.networthHistory.filter(r => r.snapshot_month < state.month);
      const lastPrior = priorRows[priorRows.length - 1];
      state.networth = lastPrior
        ? Object.fromEntries([...ASSET_FIELDS, ...DEBT_FIELDS].map(f=>[f.key, lastPrior[f.key]!=null ? String(lastPrior[f.key]) : '']))
        : { ...EMPTY_NETWORTH };
      state.networthCarriedForward = !!lastPrior;
    }
    const refl = reflectionRes.data;
    state.reflection = refl
      ? Object.fromEntries(Object.keys(EMPTY_REFLECTION).map(k=>[k, refl[k]!=null ? String(refl[k]) : '']))
      : { ...EMPTY_REFLECTION };
    // Draft đè lên SAU dữ liệu đã lưu — draft luôn là bản mới hơn (đang gõ dở, chưa bấm lưu).
    const draft = await loadModuleDraft(ctx, draftKey());
    if(draft){
      if(draft.networth) Object.assign(state.networth, draft.networth);
      if(draft.reflection) Object.assign(state.reflection, draft.reflection);
    }
    state.loading = false;
    draw();
  }

  async function saveNetworth(){
    state.savingNetworth = true; draw();
    const payload = { user_id: ctx.user.id, snapshot_month: state.month, updated_at: new Date().toISOString() };
    [...ASSET_FIELDS, ...DEBT_FIELDS].forEach(f=>{ payload[f.key] = Number(state.networth[f.key]) || 0; });
    await ctx.supabase.from('tc_networth_snapshots').upsert(payload, { onConflict: 'user_id,snapshot_month' });
    state.savingNetworth = false;
    state.savedNetworthMsg = 'Đã lưu ✓';
    await load();
    setTimeout(()=>{ state.savedNetworthMsg=''; const el = container.querySelector('#tk-networth-saved'); if(el) el.textContent=''; }, 1800);
  }

  async function saveReflection(){
    state.savingReflection = true; draw();
    const payload = { user_id: ctx.user.id, month: state.month, updated_at: new Date().toISOString(), ...state.reflection };
    await ctx.supabase.from('tc_monthly_reflections').upsert(payload, { onConflict: 'user_id,month' });
    state.savingReflection = false;
    state.savedReflectionMsg = 'Đã lưu ✓';
    draw();
    setTimeout(()=>{ state.savedReflectionMsg=''; const el = container.querySelector('#tk-reflection-saved'); if(el) el.textContent=''; }, 1800);
  }

  const NW_META = { asset_cash:['💵','Tiền mặt / TK'], asset_savings:['🏦','Tiết kiệm'], asset_gold_fx:['🥇','Vàng / ngoại tệ'], asset_stocks:['📈','Cổ phiếu / quỹ'], asset_realestate:['🏠','Bất động sản'], asset_other:['📦','Tài sản khác'],
    debt_credit_card:['💳','Thẻ tín dụng'], debt_installment:['🏍️','Trả góp'], debt_bank_loan:['🏛️','Vay ngân hàng'], debt_other:['🤝','Nợ khác'] };
  function nwFields(){ return [...ASSET_FIELDS, ...DEBT_FIELDS]; }
  function nwStepHtml(){
    const list = nwFields();
    const i = Math.max(0, Math.min(list.length-1, state.nwStep));
    const f = list[i];
    const isDebt = f.key.startsWith('debt_');
    return stepShellHtml({ id:'tk-nw-step', index:i, total:list.length, onBack:true, footClass:'kp',
      body: `<div class="step-ico sm">${NW_META[f.key][0]}</div><div class="step-q">${esc(NW_META[f.key][1])}</div><div class="step-sub">${isDebt?'💳 Nợ':'🏦 Tài sản'}</div>${moneyEntryHtml(state.networth[f.key])}`,
      footer: keypadHtml() });
  }
  function bindNwStep(){
    const list = nwFields();
    const i = Math.max(0, Math.min(list.length-1, state.nwStep));
    const f = list[i];
    const back = container.querySelector('#st-back');
    if(back) back.onclick = ()=>{ if(state.nwStep > 0) state.nwStep--; else state.nwStep = null; draw(); };
    bindMoneyEntry(container, ()=>state.networth[f.key], v=>{ state.networth[f.key] = v; persistDraft(); }, async ()=>{
      if(i >= list.length - 1){ state.nwStep = null; await saveNetworth(); }
      else { state.nwStep++; draw(); }
    });
  }

  function html(){
    if(state.nwStep != null) return nwStepHtml();
    const totalAssets = sumFields(state.networth, ASSET_FIELDS);
    const totalDebts = sumFields(state.networth, DEBT_FIELDS);
    const netWorth = totalAssets - totalDebts;
    const savingsRate = state.cashFlow.income>0 ? Math.round(((state.cashFlow.income-state.cashFlow.expense)/state.cashFlow.income)*100) : 0;

    const historyRows = state.networthHistory.map(s=>({
      month: s.snapshot_month,
      net: sumFields(s, ASSET_FIELDS) - sumFields(s, DEBT_FIELDS),
    }));

    const dti = state.cashFlow.income>0 ? Math.round(state.totalMinPayments/state.cashFlow.income*100) : null;
    const dtiColor = dti==null ? 'var(--ink)' : dti<36 ? 'var(--accent)' : dti<43 ? 'var(--gold)' : 'var(--danger)';

    const expenseByCategory = Object.entries(state.budgetActuals).map(([label,amount])=>({label,amount})).sort((a,b)=>b.amount-a.amount);
    const expenseByDayRange = groupByDayRange(state.expenseEntries, state.month);

    const prevRow = historyRows.filter(r=>r.month < state.month).pop();
    const netDelta = prevRow ? netWorth - prevRow.net : null;
    const assetPct = (totalAssets+totalDebts)>0 ? Math.round(totalAssets/(totalAssets+totalDebts)*100) : 50;
    const navBtn = 'width:40px;height:40px;border-radius:50%;background:var(--panel);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:16px;cursor:pointer;';
    const ring = (pct, color, track, icon)=>`
      <div style="background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:12px 6px;text-align:center;box-shadow:var(--shadow-card);">
        <svg viewBox="0 0 64 64" style="width:70px;height:70px;"><circle cx="32" cy="32" r="26" fill="none" stroke="${track}" stroke-width="9"/><circle cx="32" cy="32" r="26" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(Math.max(0,Math.min(100,pct))/100*163.4).toFixed(1)} 163.4" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-size="15" font-weight="800" fill="${color}" font-family="'Be Vietnam Pro',sans-serif">${pct}%</text></svg>
        <div style="font-size:24px;line-height:1;">${icon}</div>
      </div>`;
    return `
      <span class="tour-trigger" id="tk-start-tour">❓</span>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <span class="no-print" id="tk-prev" style="${navBtn}">◀</span>
        <span style="font-size:18px;font-weight:800;">📊 ${esc(monthLabel(state.month))}</span>
        <span class="no-print" id="tk-next" style="${navBtn}">▶</span>
      </div>

      ${state.loading ? `<div class="loading"><div class="spinner"></div></div>` : `
        <div class="section dark" style="text-align:center;padding:22px 16px;">
          <div style="font-size:15px;color:#9CA396;">Tài sản ròng (tài sản − nợ)</div>
          <div style="font-size:44px;line-height:1;margin-top:6px;">${netWorth>=0?'🌳':'🌰'}</div>
          <div style="font-size:38px;font-weight:900;color:#fff;line-height:1.15;margin-top:6px;">${fmtMoneyShort(netWorth)}</div>
          ${netDelta!=null?`<div style="display:inline-block;margin-top:8px;background:${netDelta>=0?'var(--accent)':'var(--danger)'};color:#fff;border-radius:999px;padding:3px 14px;font-size:15px;font-weight:700;">${netDelta>=0?'▲':'▼'} ${fmtMoneyShort(Math.abs(netDelta))}</div>`:''}
          <div style="display:flex;height:14px;border-radius:999px;overflow:hidden;margin:16px 4px 6px;"><div style="width:${assetPct}%;background:#4C9585;"></div><div style="width:${100-assetPct}%;background:#E0875F;"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:17px;color:#fff;padding:0 4px;"><span>🏦 Tài sản ${fmtMoneyShort(totalAssets)}</span><span>💳 Nợ ${fmtMoneyShort(totalDebts)}</span></div>
        </div>

        <div id="tk-tiles" style="display:grid;grid-template-columns:repeat(${dti!=null?4:3},1fr);gap:8px;margin-bottom:16px;">
          <div style="background:var(--accent-soft);border-radius:18px;padding:12px 2px;text-align:center;"><div style="font-size:26px;line-height:1;">💰</div><div style="font-size:15px;font-weight:800;color:var(--accent-dark);margin-top:4px;">${fmtMoneyShort(state.cashFlow.income)}</div><div style="font-size:14px;color:var(--ink-soft);">Thu</div></div>
          <div style="background:var(--danger-soft);border-radius:18px;padding:12px 2px;text-align:center;"><div style="font-size:26px;line-height:1;">💸</div><div style="font-size:15px;font-weight:800;color:var(--danger);margin-top:4px;">${fmtMoneyShort(state.cashFlow.expense)}</div><div style="font-size:14px;color:var(--ink-soft);">Chi</div></div>
          <div style="background:var(--gold-soft);border-radius:18px;padding:12px 2px;text-align:center;" title="Tỷ lệ tích lũy"><div style="font-size:26px;line-height:1;">🏦</div><div style="font-size:15px;font-weight:800;color:var(--gold-dark);margin-top:4px;">${savingsRate}%</div><div style="font-size:14px;color:var(--ink-soft);">Giữ lại</div></div>
          ${dti!=null ? `<div style="background:${dti>=43?'var(--danger-soft)':dti>=36?'var(--gold-soft)':'var(--accent-soft)'};border-radius:18px;padding:12px 2px;text-align:center;" title="Tỷ lệ nợ/thu nhập (DTI)"><div style="font-size:26px;line-height:1;">⚖️</div><div style="font-size:15px;font-weight:800;color:${dtiColor};margin-top:4px;">${dti}%</div><div style="font-size:14px;color:var(--ink-soft);">Nợ/thu</div></div>` : ''}
        </div>

        ${tamThucCardHtml(state.monthList, state.month === new Date().toISOString().slice(0,7) ? 'tháng này' : 'tháng ' + state.month.slice(5))}

        <div class="section">
          <h3>💸</h3>
          ${expenseByCategory.length ? breakdownToggleHtml('expense', state.breakdownTab, expenseByCategory, expenseByDayRange, 'var(--danger)') : `<div style="text-align:center;padding:14px 0;"><div style="font-size:52px;line-height:1;">🧾</div><a href="#ghi-chep" class="btn btn-sm" style="display:inline-block;margin-top:12px;text-decoration:none;">➕</a></div>`}
        </div>

        <div class="section" id="tk-goal-compare">
          <h3>🚩</h3>
          ${goalVsActualHtml()}
        </div>

        <div class="section">
          <h3>🏦 💳</h3>
          ${state.networthCarriedForward ? `<div style="font-size:16px;color:var(--ink-soft);margin-bottom:6px;">🔄 Số tháng trước — bấm ✏️ để chỉnh lại.</div>` : ''}
          <div id="tk-networth-preview" style="margin-top:16px;">${networthPreviewHtml(totalAssets, totalDebts, netWorth)}</div>

          <button class="btn btn-full no-print" style="font-size:22px;padding:12px;" id="tk-edit-networth" ${state.savingNetworth?'disabled':''}>${state.savingNetworth?'…':'✏️ Nhập tài sản · nợ'}</button>
          <div class="no-print" id="tk-networth-saved" style="text-align:center;margin-top:8px;color:var(--accent);font-weight:700;">${state.savedNetworthMsg}</div>

          ${historyRows.length>1 ? `<div style="margin-top:16px;">${networthChartHtml(historyRows)}</div>` : ''}
        </div>

        <div class="section">
          <h3>💭 ✍️</h3>
          <details ${(state.reflection.reflection_regret||state.reflection.reflection_worth||state.reflection.reflection_blocker||state.reflection.reflection_good_habit||state.reflection.reflection_bad_habit)?'open':''}>
            <summary style="cursor:pointer;font-size:16px;font-weight:700;color:var(--ink-soft);text-align:center;list-style:none;">⋯ ✍️</summary>
            <div style="display:flex;flex-direction:column;gap:2px;">
              <textarea data-reflection="reflection_regret" placeholder="😣 Khoản chi hối tiếc nhất? Lần sau xử lý thế nào?">${esc(state.reflection.reflection_regret)}</textarea>
              <textarea data-reflection="reflection_worth" placeholder="💎 Khoản chi/đầu tư xứng đáng nhất?">${esc(state.reflection.reflection_worth)}</textarea>
              <textarea data-reflection="reflection_blocker" placeholder="🧱 Điều gì ngăn bạn tích lũy nhiều hơn?">${esc(state.reflection.reflection_blocker)}</textarea>
              <textarea data-reflection="reflection_good_habit" placeholder="👍 Thói quen tốt đã xây được?">${esc(state.reflection.reflection_good_habit)}</textarea>
              <textarea data-reflection="reflection_bad_habit" placeholder="👎 Thói quen xấu cần bỏ?">${esc(state.reflection.reflection_bad_habit)}</textarea>
            </div>
          </details>
          <button class="btn btn-full no-print" style="font-size:24px;padding:12px;" id="tk-save-reflection" ${state.savingReflection?'disabled':''}>${state.savingReflection?'…':'✓'}</button>
          <div class="no-print" id="tk-reflection-saved" style="text-align:center;margin-top:8px;color:var(--accent);font-weight:700;">${state.savedReflectionMsg}</div>
        </div>

        <details class="section" style="padding:16px 20px;">
          <summary style="cursor:pointer;font-size:16px;font-weight:700;color:var(--ink-soft);list-style:none;">📚 ◀ ◀ ◀</summary>
          <div style="margin-top:10px;">
            ${state.monthHistory.map(h=>{
              const snap = historyRows.find(r=>r.month===h.month);
              return `
              <div data-goto-month="${h.month}" style="display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);cursor:pointer;flex-wrap:wrap;">
                <span style="flex:1;font-weight:600;font-size:15px;">${esc(monthLabel(h.month))}</span>
                <span style="font-size:16px;">${h.income===0 && h.expense===0 ? '—' : `💰 ${fmtMoneyShort(h.income)} · 💸 ${fmtMoneyShort(h.expense)}${h.rate!=null?` · 🏦 ${h.rate}%`:''}`}${snap ? ` · 🌳 ${fmtMoneyShort(snap.net)}` : ''}</span>
              </div>`;
            }).join('')}
          </div>
        </details>
        <div class="btn-row no-print" style="margin-top:6px;"><span class="btn-ghost btn btn-sm" id="tk-print">🖨️</span></div>
      `}
    `;
  }

  // So Lời Cam Kết tháng này (đặt ở Mục Tiêu & Cam Kết) với thực tế đạt được — chị Quỳnh chốt
  // 2026-10-04 đặt phần so sánh ở Tổng Kết Tháng thay vì trang riêng. Thực tế: thu nhập = tổng thu
  // đã ghi; tích lũy = thu − chi (cùng công thức "Tỷ lệ tích lũy" ở mục A); giảm nợ = tổng các
  // khoản đã trả ghi ở Quản Lý Nợ trong tháng. "Tài sản mới" mang tính chủ quan (không có con số
  // tự động nào để đối chiếu) nên để người dùng tự đánh dấu đã đạt hay chưa.
  function goalVsActualHtml(){
    const g = state.goalRow;
    const fmt = n => fmtMoneyShort(n);
    const hasAssetGoal = g && (Number(g.goal_new_asset) || (g.goal_new_asset_type||'').trim());
    const hasAnyGoal = g && (Number(g.goal_income) || Number(g.goal_savings) || Number(g.goal_debt_reduction) || hasAssetGoal);
    if(!hasAnyGoal){
      return `<div style="text-align:center;padding:10px 0;"><div style="font-size:48px;line-height:1;">🚩</div><a href="#muc-tieu" class="btn btn-sm" style="display:inline-block;margin-top:12px;text-decoration:none;">➕</a></div>`;
    }
    const items = [
      { icon:'💰', label:'Thu nhập', goal:Number(g.goal_income)||0, actual:state.cashFlow.income },
      { icon:'🏦', label:'Tích lũy (thu − chi)', goal:Number(g.goal_savings)||0, actual:state.cashFlow.income - state.cashFlow.expense },
      { icon:'💳', label:'Giảm nợ (Trả nợ + Trả góp trong tháng)', goal:Number(g.goal_debt_reduction)||0, actual:state.debtPaid },
    ].filter(i=>i.goal > 0);
    let achieved = 0;
    const rows = items.map(i=>{
      const pct = i.actual > 0 ? Math.round(i.actual / i.goal * 100) : 0;
      if(pct >= 100) achieved++;
      const color = pct >= 100 ? 'var(--accent)' : pct >= 60 ? 'var(--gold)' : 'var(--danger)';
      return `
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;" title="${esc(i.label)}">
          <div style="width:42px;height:42px;border-radius:13px;background:var(--accent-soft);display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0;">${i.icon}</div>
          <div style="flex:1;min-width:0;">
            <div style="height:12px;border-radius:999px;background:var(--line);overflow:hidden;"><div style="height:100%;width:${Math.min(100,Math.max(0,pct))}%;background:${color};border-radius:999px;"></div></div>
            <div style="font-size:14.5px;color:var(--ink-soft);margin-top:3px;">${fmt(i.actual)} / ${fmt(i.goal)}</div>
          </div>
          <b style="min-width:46px;text-align:right;font-size:15px;color:${color};">${pct>=100?'✅':pct+'%'}</b>
        </div>`;
    }).join('');
    let total = items.length;
    let assetRow = '';
    if(hasAssetGoal){
      total++;
      const done = !!g.goal_new_asset_achieved;
      if(done) achieved++;
      assetRow = `
        <label style="display:flex;align-items:center;gap:10px;cursor:pointer;" title="Tài sản mới${(g.goal_new_asset_type||'').trim()?` (${esc(g.goal_new_asset_type)})`:''} — tick khi đã đạt">
          <div style="width:42px;height:42px;border-radius:13px;background:var(--accent-soft);display:flex;align-items:center;justify-content:center;font-size:24px;flex-shrink:0;">🏠</div>
          <span style="flex:1;font-size:16px;">${(g.goal_new_asset_type||'').trim()?esc(g.goal_new_asset_type):''}${Number(g.goal_new_asset)?` · ${fmt(g.goal_new_asset)}`:''}</span>
          <input type="checkbox" id="tk-goal-asset-achieved" ${done?'checked':''} style="width:26px;height:26px;">
        </label>
        ${state.goalAssetError ? `<div style="font-size:16px;color:var(--danger);margin-top:4px;">${esc(state.goalAssetError)}</div>` : ''}`;
    }
    const allDone = achieved === total;
    return `
      <div style="text-align:center;font-size:22px;font-weight:800;margin-bottom:14px;color:${allDone?'var(--accent)':'var(--ink)'};">${allDone?'🎉 ':''}${achieved}/${total}</div>
      ${rows}${assetRow}`;
  }

  function networthPreviewHtml(totalAssets, totalDebts, netWorth){
    return `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
      <div style="background:var(--accent-soft);border-radius:16px;padding:10px 2px;"><div style="font-size:22px;">🏦</div><div style="font-weight:800;color:var(--accent-dark);font-size:15px;">${fmtMoneyShort(totalAssets)}</div></div>
      <div style="background:var(--danger-soft);border-radius:16px;padding:10px 2px;"><div style="font-size:22px;">💳</div><div style="font-weight:800;color:var(--danger);font-size:15px;">${fmtMoneyShort(totalDebts)}</div></div>
      <div style="background:${netWorth>=0?'var(--black)':'var(--danger)'};border-radius:16px;padding:10px 2px;"><div style="font-size:22px;">${netWorth>=0?'🌳':'🌰'}</div><div style="font-weight:800;color:#fff;font-size:15px;">${fmtMoneyShort(netWorth)}</div></div>
    </div>`;
  }

  function recomputeNetworthPreview(){
    const totalAssets = sumFields(state.networth, ASSET_FIELDS);
    const totalDebts = sumFields(state.networth, DEBT_FIELDS);
    const el = container.querySelector('#tk-networth-preview');
    if(el) el.innerHTML = networthPreviewHtml(totalAssets, totalDebts, totalAssets-totalDebts);
  }

  function bind(){
    if(state.nwStep != null){ bindNwStep(); return; }
    const tourBtn = container.querySelector('#tk-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(TOUR_STEPS);

    const printBtn = container.querySelector('#tk-print');
    if(printBtn) printBtn.onclick = ()=>window.print();
    container.querySelectorAll('[data-breakdown-tab]').forEach(el=>{
      el.onclick = ()=>{
        const [, tab] = el.getAttribute('data-breakdown-tab').split(':');
        state.breakdownTab = tab;
        draw();
      };
    });
    const prevEl = container.querySelector('#tk-prev');
    if(prevEl) prevEl.onclick = ()=>{
      const [y,mo] = state.month.split('-').map(Number);
      const d = new Date(y, mo-2, 1);
      state.month = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
      load();
    };
    container.querySelectorAll('[data-goto-month]').forEach(el=>{
      el.onclick = ()=>{ state.month = el.getAttribute('data-goto-month'); load(); window.scrollTo({ top:0, behavior:'smooth' }); };
    });
    const nextEl = container.querySelector('#tk-next');
    if(nextEl) nextEl.onclick = ()=>{ state.month = nextMonthKey(state.month); load(); };

    container.querySelectorAll('[data-networth]').forEach(el=>{
      el.oninput = ()=>{
        el.value = formatThousands(el.value);
        state.networth[el.getAttribute('data-networth')] = onlyDigits(el.value);
        recomputeNetworthPreview(); persistDraft();
      };
    });
    const editNwBtn = container.querySelector('#tk-edit-networth');
    if(editNwBtn) editNwBtn.onclick = ()=>{ state.nwStep = 0; draw(); };

    container.querySelectorAll('[data-reflection]').forEach(el=>{
      el.oninput = ()=>{ state.reflection[el.getAttribute('data-reflection')] = el.value; persistDraft(); };
    });
    const saveReflectionBtn = container.querySelector('#tk-save-reflection');
    if(saveReflectionBtn) saveReflectionBtn.onclick = saveReflection;

    const assetChk = container.querySelector('#tk-goal-asset-achieved');
    if(assetChk) assetChk.onchange = async ()=>{
      const checked = assetChk.checked;
      state.goalAssetError = '';
      // Chỉ UPDATE (không upsert) — ô này chỉ hiện khi tháng này đã có dòng Lời Cam Kết rồi.
      const { error } = await ctx.supabase.from('tc_monthly_reflections')
        .update({ goal_new_asset_achieved: checked, updated_at: new Date().toISOString() })
        .eq('user_id', ctx.user.id).eq('month', state.month);
      if(error) state.goalAssetError = 'Chưa lưu được đánh dấu này — thử lại sau ít phút nhé.';
      else state.goalRow = { ...state.goalRow, goal_new_asset_achieved: checked };
      draw();
    };
  }

  load();
}

window.Modules = window.Modules || {};
window.Modules['tong-ket-thang'] = { title:'Tổng Kết Tháng', render };
})();
