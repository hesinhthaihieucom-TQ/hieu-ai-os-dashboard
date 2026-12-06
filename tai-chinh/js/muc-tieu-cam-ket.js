(function(){
// HOUSES/HOUSE_GOAL_ANCHOR/RESISTANCE_PATTERNS dùng chung, định nghĩa ở util.js (để
// kien-thuc-nen-tang.js dùng lại đúng nội dung, không lệch nhau).
// Phản chiếu lại ngay khi ghi 1 rắc rối — cố định trong code (không phải AI), xoay vòng ngẫu
// nhiên để không lặp lại nhàm chán. Ý tưởng gốc từ tài liệu "Cách Đặt Mục Tiêu..." nhưng KHÔNG
// dùng ký hiệu "A''" trong UI (thuật ngữ độc quyền của bên dạy) — dùng lại hình ảnh "Quy luật Hình
// Sin" (lên xuống tự nhiên) từ chính tài liệu để phản chiếu, không phải để doạ hay hù.
const REFRAME_MESSAGES = [
  'Đây có thể là bài kiểm tra xem gốc rễ quyết tâm của bạn đã đủ vững chưa — không phải dấu hiệu bạn sẽ thất bại.',
  'Rắc rối này không phải để vùi dập bạn. Nó là màng lọc để xem bạn có thực sự sẵn sàng đón nhận điều mình đang hướng tới.',
  'Bạn vẫn đang đi đúng hướng. Ghi lại được chuyện này nghĩa là bạn đang đối diện, không né tránh — đó đã là một bước tiến.',
  'Mọi thứ đều có lúc lên lúc xuống — đây chỉ là một điểm trũng tạm thời, không phải bản án. Bạn không cần chống lại nó, chỉ cần bình tĩnh đi tiếp.',
];

// Chỉ trỏ vào bước 'goal' (state.step mặc định) — 'reaction'/'summary' chỉ hiện SAU khi đã lưu mục
// tiêu lần đầu, không phải màn hình mọi người luôn thấy khi mới vào trang.
const TOUR_STEPS = [
  { selector: '[data-goal="goal_income"]', title: 'Đặt mục tiêu tháng này', text: 'Điền mục tiêu thu nhập/tích lũy/giảm nợ/tài sản mới — đặt TRƯỚC khi ghi chép, không phải chuyện cuối tháng mới nghĩ tới.' },
  { selector: '#mt-house-chips', title: 'Gắn vào Trụ Cột', text: 'Chọn mục tiêu này phục vụ Trụ Cột nào — giúp mục tiêu có ý nghĩa cảm xúc thật, không chỉ là con số khô khan.' },
  { selector: '#mt-save-goal', title: 'Lưu Lời Cam Kết', text: 'Sau khi lưu, bạn sẽ được hỏi Tiếng Lòng — cảm xúc thật ngay lúc vừa đặt mục tiêu, dù đó là hoài nghi hay sợ hãi.' },
  { selector: '#mt-obstacle-input', title: 'Nhật Ký Rắc Rối', text: 'Có chuyện gì vừa cản trở bạn trên đường tới mục tiêu? Ghi lại ngay lúc vừa xảy ra, app sẽ phản chiếu lại 1 góc nhìn khác ngay bên dưới.' },
];

function hasAnyGoal(g){ return !!(Number(g.goal_income) || Number(g.goal_savings) || Number(g.goal_debt_reduction) || Number(g.goal_new_asset) || (g.goal_new_asset_type||'').trim()); }

function render(container, ctx){
  const month = new Date().toISOString().slice(0,7);
  const state = {
    loading: true,
    step: 'goal', // 'goal' | 'reaction' | 'summary'
    goal: { goal_income:'', goal_savings:'', goal_debt_reduction:'', goal_new_asset:'', goal_new_asset_type:'', goal_houses:[], goal_house_reasons:{} },
    goal_first_reaction: '',
    selectedResistance: null,
    saving: false,
    obstacles: [],
    obstacleInput: '',
    lastReframe: '',
    savingObstacle: false,
    // Ngân sách chi tiêu tháng này — DI CHUYỂN nguyên từ tong-ket-thang.js (2026-08-24, góp ý Quỳnh
    // "ngân sách phải ở phần mục tiêu chứ"): đặt hạn mức là 1 việc làm TRƯỚC khi tiêu, giống hệt lý
    // do goal_* đã chuyển sang đây trước đó — không phải việc nhìn lại cuối tháng.
    budgetActuals: {},
    budgetForm: {},
    savingBudget: false,
    savedBudget: {},   // bản ngân sách ĐÃ lưu trên server (category -> số) — để biết form đang "đã lưu" hay "chưa lưu"
    expenseCategories: [],
    // Thu nhập thật đã ghi tháng này — dùng làm mốc cân đối ngân sách khi chưa đặt mục tiêu thu nhập.
    incomeActual: 0,
    // Mục tiêu các tháng trước (chỉ đọc) — so sánh với thực tế nằm ở Tổng Kết Tháng.
    pastGoals: [],
  };
  // Hiện ĐỦ mọi danh mục chi tiêu đã thiết lập (xem danh-muc.js) — không chỉ danh mục đã có chi
  // tiêu/hạn mức như trước (2026-08-24, góp ý Quỳnh "để làm ngân sách thì theo đúng cái của người
  // ta luôn"), để đặt hạn mức được ngay cả cho danh mục chưa tiêu đồng nào tháng này.
  // Các danh mục tính là "giảm nợ": trả nợ (Quản Lý Nợ tự ghi vào đây) + trả góp nhà/xe.
  const DEBT_CATEGORY_LABELS = ['Trả nợ', 'Trả góp nhà / xe'];
  function budgetCategoryKeys(){
    const fromCategories = state.expenseCategories.map(c=>c.label);
    return [...new Set([...fromCategories, ...Object.keys(state.budgetActuals), ...Object.keys(state.budgetForm)])]
      .sort((a,b)=> (state.budgetActuals[b]||0) - (state.budgetActuals[a]||0));
  }
  // Tổng ngân sách + cân đối với thu nhập/mục tiêu — tính lại NGAY mỗi lần gõ hạn mức (chị Quỳnh
  // 2026-10-04: "tính tổng ra cho mình mỗi khi nhập số liệu để cân đối ngân sách cho hợp lý").
  // Danh mục Tích Lũy KHÔNG tính là chi tiêu (cùng quy ước TICH_LUY_CATEGORY_LABEL ở Tổng Kết
  // Tháng — tiền chuyển vào Tích Lũy, không phải tiêu mất), nên loại khỏi cả tổng hạn mức lẫn tổng
  // đã tiêu. Mốc thu nhập: ưu tiên Mục tiêu thu nhập đã đặt, chưa đặt thì dùng thu nhập thật đã ghi.
  function budgetTotals(){
    const keys = budgetCategoryKeys().filter(k=>k !== TICH_LUY_CATEGORY_LABEL);
    const totalLimit = keys.reduce((s,k)=> s + (Number(state.budgetForm[k])||0), 0);
    const totalSpent = keys.reduce((s,k)=> s + (state.budgetActuals[k]||0), 0);
    const goalIncome = Number(state.goal.goal_income) || 0;
    const incomeRef = goalIncome > 0 ? goalIncome : state.incomeActual;
    // Hạn mức Tích Lũy ĐÃ đặt trong ngân sách = phần đóng góp cho Mục tiêu tích lũy; hạn mức Trả nợ +
    // Trả góp ĐÃ đặt = phần đóng góp cho Mục tiêu giảm nợ (chị Quỳnh 2026-10-04: giảm nợ chính là
    // tổng trả nợ + trả góp). Chỉ phần CÒN THIẾU so với mục tiêu mới phải lấy từ tiền chưa phân bổ.
    const savingsBudget = Number(state.budgetForm[TICH_LUY_CATEGORY_LABEL]) || 0;
    const debtBudget = DEBT_CATEGORY_LABELS.reduce((s,k)=> s + (Number(state.budgetForm[k])||0), 0);
    const savingsGoal = Number(state.goal.goal_savings) || 0;
    const debtGoal = Number(state.goal.goal_debt_reduction) || 0;
    const savingsGap = Math.max(0, savingsGoal - savingsBudget);
    const debtGap = Math.max(0, debtGoal - debtBudget);
    const remaining = incomeRef - totalLimit;   // sau chi tiêu (đã gồm trả nợ/trả góp), còn trước tích lũy
    return {
      totalLimit, totalSpent, incomeRef,
      incomeRefLabel: goalIncome > 0 ? 'Mục tiêu thu nhập' : 'Thu nhập đã ghi tháng này',
      savingsBudget, debtBudget, savingsGoal, debtGoal, savingsGap, debtGap,
      needExtra: savingsGap + debtGap,
      remaining,
      unallocated: remaining - savingsBudget,
    };
  }
  function budgetSummaryInnerHtml(){
    const t = budgetTotals();
    const fmt = n => n.toLocaleString('vi-VN') + 'đ';
    const row = (label, value, color)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:5px 0;font-size:15px;"><span>${label}</span><b${color?` style="color:${color};"`:''}>${value}</b></div>`;
    let verdict;
    const hasGoals = t.savingsGoal > 0 || t.debtGoal > 0;
    if(t.incomeRef <= 0){
      verdict = 'Chưa có thu nhập để cân đối — đặt Mục tiêu thu nhập ở trên, hoặc ghi khoản thu ở Ghi Chép Hàng Ngày.';
    } else if(t.remaining < 0){
      verdict = `⚠️ Ngân sách đang VƯỢT thu nhập ${fmt(-t.remaining)} — cần cắt giảm bớt ở 1-2 danh mục.`;
    } else if(t.unallocated < 0){
      verdict = `⚠️ Hạn mức Tích Lũy ${fmt(t.savingsBudget)} lớn hơn số tiền còn lại sau chi tiêu (${fmt(t.remaining)}) — thiếu ${fmt(-t.unallocated)}.`;
    } else if(hasGoals && t.unallocated < t.needExtra){
      verdict = `⚠️ Mục tiêu tích lũy + giảm nợ còn thiếu ${fmt(t.needExtra)} so với hạn mức đã đặt, nhưng chỉ còn ${fmt(t.unallocated)} chưa phân bổ — đang thiếu ${fmt(t.needExtra - t.unallocated)}.`;
    } else if(hasGoals){
      verdict = `✅ Đủ để thực hiện mục tiêu tích lũy + giảm nợ, còn dư ${fmt(t.unallocated - t.needExtra)} chưa phân bổ.`;
    } else {
      verdict = `Còn ${fmt(t.unallocated)} chưa phân bổ — có thể dành cho tích lũy hoặc giảm nợ.`;
    }
    return `
      ${row('Tổng ngân sách chi tiêu đã đặt', fmt(t.totalLimit))}
      ${t.incomeRef > 0 ? row(esc(t.incomeRefLabel), fmt(t.incomeRef)) : ''}
      ${t.incomeRef > 0 ? row('Còn lại sau chi tiêu', fmt(t.remaining), t.remaining >= 0 ? 'var(--accent)' : 'var(--danger)') : ''}
      ${t.savingsBudget > 0 ? row('Hạn mức Tích Lũy đã đặt', fmt(t.savingsBudget)) : ''}
      ${t.savingsGoal > 0 ? row('Mục tiêu tích lũy', `${fmt(t.savingsBudget)} / ${fmt(t.savingsGoal)}`, t.savingsGap > 0 ? 'var(--gold)' : 'var(--accent)') : ''}
      ${t.debtGoal > 0 ? row('Mục tiêu giảm nợ (Trả nợ + Trả góp)', `${fmt(t.debtBudget)} / ${fmt(t.debtGoal)}`, t.debtGap > 0 ? 'var(--gold)' : 'var(--accent)') : ''}
      ${t.totalLimit > 0 ? row('Đã tiêu / ngân sách', `${fmt(t.totalSpent)} / ${fmt(t.totalLimit)}`, t.totalSpent > t.totalLimit ? 'var(--danger)' : '') : ''}
      <div style="margin-top:8px;font-size:15px;line-height:1.55;font-weight:600;">${verdict}</div>
      <div style="margin-top:6px;font-size:13.5px;color:var(--ink-soft);">Danh mục Tích Lũy không tính là chi tiêu (đó là tiền để dành). Trả nợ + Trả góp tính là chi tiêu bắt buộc và cũng được đếm vào mục tiêu giảm nợ.</div>
    `;
  }
  function budgetSummaryBlockHtml(){
    return `<div class="hint-box mt-budget-summary" style="text-align:left;margin:12px 0;">${budgetSummaryInnerHtml()}</div>`;
  }
  // Trạng thái lưu ngân sách hiện BỀN (không tự biến mất sau vài giây) và đổi sang "chưa lưu" ngay khi
  // gõ lại — chị Quỳnh 2026-10-04: lưu xong phải thấy "đã lưu", để khỏi bấm lưu đi lưu lại vì không chắc.
  function normBudget(o){
    return JSON.stringify(Object.keys(o).filter(k=>k.trim() && Number(o[k])>0).sort().map(k=>[k, Number(o[k])]));
  }
  function budgetStatusHtml(){
    if(state.savingBudget) return '';
    if(normBudget(state.budgetForm) !== normBudget(state.savedBudget)){
      return '<span style="color:var(--gold);">● Có thay đổi chưa lưu</span>';
    }
    return Object.keys(state.savedBudget).length ? '✓ Đã lưu ngân sách' : '';
  }
  // Ngân sách ĐÃ lưu → hiện luôn cách chia theo tuần ngay tại đây (chị Quỳnh 2026-10-04: lưu xong phải
  // tự chia ngân sách tuần). Chỉ là bản xem trước chia đều theo số tuần (Thứ Hai) của tháng — Tổng Kết
  // Tuần (tong-ket-tuan.js) mới là nơi tính lại sát thực tế (dồn/bớt phần dư-thiếu từ các tuần trước).
  // Đọc từ state.savedBudget (đã lưu) chứ không phải form đang gõ, và ẩn khi còn thay đổi chưa lưu.
  // Số tuần (tính theo Thứ Hai) CHẠM vào tháng — khớp cách Tổng Kết Tuần chia ngân sách (gồm cả tuần
  // đầu tháng bắt đầu từ cuối tháng trước).
  function weeksInMonth(){
    const [y, m] = month.split('-').map(Number);
    const d = startOfWeek(new Date(y, m-1, 1));
    let n = 0;
    while(d.getFullYear() < y || (d.getFullYear() === y && d.getMonth() <= m-1)){ n++; d.setDate(d.getDate()+7); }
    return Math.max(1, n);
  }
  function budgetWeeklyHtml(){
    const dirty = normBudget(state.budgetForm) !== normBudget(state.savedBudget);
    const keys = Object.keys(state.savedBudget).filter(k=>Number(state.savedBudget[k]) > 0 && k !== TICH_LUY_CATEGORY_LABEL);
    if(dirty || !keys.length) return '';
    const weeks = weeksInMonth();
    const fmt = n => Math.round(n).toLocaleString('vi-VN') + 'đ';
    const total = keys.reduce((a,k)=> a + Number(state.savedBudget[k]), 0);
    return `
      <div class="hint-box" style="text-align:left;margin:12px 0;">
        <div style="font-size:15px;font-weight:700;margin-bottom:6px;">📅 Ngân sách đã tự chia theo tuần — tháng này có ${weeks} tuần</div>
        <div style="display:flex;justify-content:space-between;gap:12px;font-size:15px;padding:4px 0;"><span>Tổng mỗi tuần</span><b style="color:var(--accent);">≈ ${fmt(total/weeks)}</b></div>
        <details style="margin-top:4px;">
          <summary style="cursor:pointer;font-size:14.5px;color:var(--ink-soft);">▾ Xem từng danh mục</summary>
          ${keys.map(k=>`<div style="display:flex;justify-content:space-between;gap:12px;font-size:15px;padding:4px 0;"><span>${esc(k)}</span><span>≈ ${fmt(Number(state.savedBudget[k])/weeks)} / tuần</span></div>`).join('')}
        </details>
        <div style="margin-top:8px;font-size:14px;color:var(--ink-soft);line-height:1.5;">Con số chia đều để xem trước. Sang <a href="#tong-ket-tuan" style="color:var(--accent);font-weight:600;">Tổng Kết Tuần →</a> app tự tính lại mỗi tuần theo thực tế đã tiêu (tuần nào tiêu dư/thiếu thì dồn sang các tuần sau).</div>
      </div>`;
  }
  function updateBudgetSummary(){
    const wk = container.querySelector('#mt-budget-weekly');
    if(wk) wk.innerHTML = budgetWeeklyHtml();
    container.querySelectorAll('.mt-budget-summary').forEach(el=>{ el.innerHTML = budgetSummaryInnerHtml(); });
    const st = container.querySelector('#mt-budget-saved');
    if(st) st.innerHTML = budgetStatusHtml();
  }
  const DRAFT_KEY = 'muc-tieu-' + month;
  function persistDraft(){ saveModuleDraft(ctx, DRAFT_KEY, { goal: state.goal, goal_first_reaction: state.goal_first_reaction, selectedResistance: state.selectedResistance, obstacleInput: state.obstacleInput, step: state.step, budgetForm: state.budgetForm }); }

  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function load(){
    state.loading = true; draw();
    await ensureCategoriesSeeded(ctx);
    const monthStart = `${month}-01`;
    const [y, mo] = month.split('-').map(Number);
    const monthEndExclusive = `${new Date(y, mo, 1).getFullYear()}-${String(new Date(y, mo, 1).getMonth()+1).padStart(2,'0')}-01`;
    const [reflRes, obstaclesRes, entriesRes, budgetsRes, categoriesRes, pastGoalsRes] = await Promise.all([
      ctx.supabase.from('tc_monthly_reflections').select('*').eq('user_id', ctx.user.id).eq('month', month).maybeSingle(),
      ctx.supabase.from('tc_obstacle_log').select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:false }).limit(20),
      // Lấy cả thu lẫn chi (trước chỉ lấy chi) — khoản thu để cân đối ngân sách khi chưa đặt mục tiêu thu nhập.
      ctx.supabase.from('tc_finance_entries').select('type, amount, category_label')
        .eq('user_id', ctx.user.id).gte('entry_date', monthStart).lt('entry_date', monthEndExclusive),
      ctx.supabase.from('tc_budgets').select('*').eq('user_id', ctx.user.id).eq('month', month),
      ctx.supabase.from('tc_categories').select('*').eq('user_id', ctx.user.id).eq('type', 'expense').order('label'),
      ctx.supabase.from('tc_monthly_reflections')
        .select('month, goal_income, goal_savings, goal_debt_reduction, goal_new_asset, goal_new_asset_type')
        .eq('user_id', ctx.user.id).lt('month', month).order('month', { ascending:false }).limit(12),
    ]);
    state.pastGoals = (pastGoalsRes.data || []).filter(hasAnyGoal);
    state.expenseCategories = categoriesRes.data || [];
    const r = reflRes.data;
    if(r){
      state.goal = {
        goal_income: r.goal_income!=null?String(r.goal_income):'', goal_savings: r.goal_savings!=null?String(r.goal_savings):'',
        goal_debt_reduction: r.goal_debt_reduction!=null?String(r.goal_debt_reduction):'', goal_new_asset: r.goal_new_asset!=null?String(r.goal_new_asset):'',
        goal_new_asset_type: r.goal_new_asset_type||'',
        // Cho chọn NHIỀU trụ thay vì đúng 1 (2026-08-26, góp ý Quỳnh) — cột mới goal_houses (jsonb
        // array). Dữ liệu CŨ chỉ có goal_house (1 giá trị) thì seed thành mảng 1 phần tử để không
        // mất lựa chọn cũ đã lưu trước khi đổi sang chọn nhiều.
        goal_houses: Array.isArray(r.goal_houses) ? r.goal_houses : (r.goal_house ? [r.goal_house] : []),
        goal_house_reasons: r.goal_house_reasons || {},
      };
      state.goal_first_reaction = r.goal_first_reaction || '';
      state.step = hasAnyGoal(state.goal) ? 'summary' : 'goal';
    }
    state.budgetActuals = {};
    state.incomeActual = 0;
    (entriesRes.data||[]).forEach(e=>{
      if(e.type === 'income'){ state.incomeActual += Number(e.amount); return; }
      // type='tich_luy' là tiền để dành, không phải chi tiêu — gộp về khoá "Tích Lũy" để so với hạn mức
      // Tích Lũy trong ngân sách (không cộng vào tổng đã tiêu, budgetTotals đã loại khoá này).
      const key = e.type === 'tich_luy' ? TICH_LUY_CATEGORY_LABEL : (e.type === 'expense' ? (e.category_label || 'Khác') : null);
      if(!key) return;
      state.budgetActuals[key] = (state.budgetActuals[key]||0) + Number(e.amount);
    });
    state.budgetForm = {};
    state.savedBudget = {};
    (budgetsRes.data||[]).forEach(b=>{ state.budgetForm[b.category_label] = String(b.limit_amount); state.savedBudget[b.category_label] = String(b.limit_amount); });
    // Draft (đang gõ dở, chưa bấm Lưu) đè lên SAU dữ liệu đã lưu — draft luôn là bản mới hơn.
    const draft = await loadModuleDraft(ctx, DRAFT_KEY);
    if(draft){
      if(draft.goal) Object.assign(state.goal, draft.goal);
      if(draft.goal_first_reaction) state.goal_first_reaction = draft.goal_first_reaction;
      if(draft.selectedResistance) state.selectedResistance = draft.selectedResistance;
      if(draft.obstacleInput) state.obstacleInput = draft.obstacleInput;
      if(draft.step) state.step = draft.step;
      if(draft.budgetForm) Object.assign(state.budgetForm, draft.budgetForm);
    }
    state.obstacles = obstaclesRes.data || [];
    state.loading = false;
    draw();
  }

  async function saveBudget(){
    state.savingBudget = true; draw();
    const rows = Object.keys(state.budgetForm)
      .filter(key => key.trim() && Number(state.budgetForm[key]) > 0)
      .map(key => ({ user_id: ctx.user.id, month, category_label: key, limit_amount: Number(state.budgetForm[key]) }));
    if(rows.length > 0){
      await ctx.supabase.from('tc_budgets').upsert(rows, { onConflict:'user_id,month,category_label' });
    }
    // Danh mục từng có hạn mức đã lưu mà giờ để trống/0 → xoá khỏi DB, nếu không xoá số trong ô rồi
    // bấm Lưu sẽ im lặng giữ lại hạn mức cũ (reload là hiện lại).
    const kept = new Set(rows.map(r=>r.category_label));
    const removed = Object.keys(state.savedBudget).filter(k=>!kept.has(k));
    if(removed.length > 0){
      await ctx.supabase.from('tc_budgets').delete().eq('user_id', ctx.user.id).eq('month', month).in('category_label', removed);
    }
    state.savingBudget = false;
    await load();
  }

  async function saveGoal(){
    state.saving = true; draw();
    await ctx.supabase.from('tc_monthly_reflections').upsert({
      user_id: ctx.user.id, month,
      goal_income: Number(state.goal.goal_income)||0, goal_savings: Number(state.goal.goal_savings)||0,
      goal_debt_reduction: Number(state.goal.goal_debt_reduction)||0, goal_new_asset: Number(state.goal.goal_new_asset)||0,
      goal_new_asset_type: state.goal.goal_new_asset_type.trim() || null,
      goal_houses: state.goal.goal_houses.length ? state.goal.goal_houses : null,
      goal_house_reasons: Object.keys(state.goal.goal_house_reasons||{}).length ? state.goal.goal_house_reasons : null,
      updated_at: new Date().toISOString(),
    }, { onConflict:'user_id,month' });
    state.saving = false;
    state.step = 'reaction';
    draw();
    persistDraft();
  }

  async function saveReaction(){
    state.saving = true; draw();
    await ctx.supabase.from('tc_monthly_reflections').upsert({
      user_id: ctx.user.id, month, goal_first_reaction: state.goal_first_reaction.trim() || null,
      updated_at: new Date().toISOString(),
    }, { onConflict:'user_id,month' });
    // Cả Lời Cam Kết lẫn Tiếng Lòng đều đã lưu xong — draft không còn ý nghĩa cho tháng này nữa.
    await clearModuleDraft(ctx, DRAFT_KEY);
    state.saving = false;
    state.step = 'summary';
    draw();
  }

  async function submitObstacle(){
    const desc = state.obstacleInput.trim();
    if(!desc) return;
    state.savingObstacle = true; draw();
    await ctx.supabase.from('tc_obstacle_log').insert({ user_id: ctx.user.id, description: desc });
    state.lastReframe = REFRAME_MESSAGES[Math.floor(Math.random()*REFRAME_MESSAGES.length)];
    state.obstacleInput = '';
    state.savingObstacle = false;
    persistDraft();
    await load();
  }

  async function deleteObstacle(id){
    const ok = await confirmModal('Xoá dòng nhật ký này?');
    if(!ok) return;
    await ctx.supabase.from('tc_obstacle_log').delete().eq('id', id);
    await load();
  }

  function goalFormHtml(){
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
        <div>
          <label style="display:block;font-size:14px;color:var(--ink-soft);margin-bottom:4px;">Mục tiêu thu nhập (đ)</label>
          <input type="text" inputmode="numeric" data-goal="goal_income" data-money value="${esc(formatThousands(state.goal.goal_income))}" style="width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:15.5px;background:var(--input-bg);color:var(--ink);">
        </div>
        <div>
          <label style="display:block;font-size:14px;color:var(--ink-soft);margin-bottom:4px;">Mục tiêu tích lũy (đ)</label>
          <input type="text" inputmode="numeric" data-goal="goal_savings" data-money value="${esc(formatThousands(state.goal.goal_savings))}" style="width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:15.5px;background:var(--input-bg);color:var(--ink);">
        </div>
        <div>
          <label style="display:block;font-size:14px;color:var(--ink-soft);margin-bottom:4px;">Mục tiêu giảm nợ (đ)</label>
          <input type="text" inputmode="numeric" data-goal="goal_debt_reduction" data-money value="${esc(formatThousands(state.goal.goal_debt_reduction))}" style="width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:15.5px;background:var(--input-bg);color:var(--ink);">
        </div>
        <div>
          <label style="display:block;font-size:14px;color:var(--ink-soft);margin-bottom:4px;">Mục tiêu tài sản mới (đ)</label>
          <input type="text" inputmode="numeric" data-goal="goal_new_asset" data-money value="${esc(formatThousands(state.goal.goal_new_asset))}" style="width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:15.5px;background:var(--input-bg);color:var(--ink);">
        </div>
      </div>
      <label style="display:block;font-size:14px;color:var(--ink-soft);margin:12px 0 4px;">Loại tài sản sẽ mua/đầu tư</label>
      <input type="text" data-goal="goal_new_asset_type" value="${esc(state.goal.goal_new_asset_type)}" placeholder="VD: vàng, cổ phiếu, gửi tiết kiệm..." style="width:100%;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:15.5px;background:var(--input-bg);color:var(--ink);">

      <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:16px 0 8px;">${glossaryWrap('Mục tiêu này phục vụ Trụ Cột nào?', 'ngoi_nha')} <span style="font-weight:400;">(không bắt buộc, chọn được nhiều trụ)</span></label>
      <div class="chips" id="mt-house-chips">
        ${HOUSES.map(h=>`<div class="chip ${state.goal.goal_houses.includes(h.key)?'selected':''}" data-house="${h.key}">${h.label}</div>`).join('')}
      </div>
      <div class="hint-box" id="mt-house-anchor" style="margin-top:10px;">${state.goal.goal_houses.length ? state.goal.goal_houses.map(k=>esc(HOUSE_GOAL_ANCHOR[k])).join('<br><br>') : 'Chọn 1 hoặc nhiều Trụ Cột để xem mục tiêu này thật sự phục vụ điều gì.'}</div>

      ${state.goal.goal_houses.length ? `
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:20px 0 6px;">Vì sao trụ này quan trọng với bạn? <span style="font-weight:400;">(không bắt buộc, nhưng viết ra giúp mục tiêu có cảm xúc thật, không chỉ là con số)</span></label>
        ${state.goal.goal_houses.map(key=>{
          const h = HOUSES.find(x=>x.key===key);
          return `
            <div style="margin-top:10px;">
              <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">${esc(h.label)}</label>
              <textarea data-house-reason="${h.key}" placeholder="${esc(HOUSE_REASON_SUGGESTION[h.key] || '')}">${esc((state.goal.goal_house_reasons||{})[h.key] || '')}</textarea>
            </div>
          `;
        }).join('')}
      ` : ''}

      <button class="btn btn-full" style="margin-top:18px;" id="mt-save-goal" ${state.saving?'disabled':''}>${state.saving?'Đang lưu…':'Lưu Lời Cam Kết →'}</button>
    `;
  }

  function summaryCardHtml(){
    const rows = [
      state.goal.goal_income && ['Mục tiêu thu nhập', Number(state.goal.goal_income).toLocaleString('vi-VN')+'đ'],
      state.goal.goal_savings && ['Mục tiêu tích lũy', Number(state.goal.goal_savings).toLocaleString('vi-VN')+'đ'],
      state.goal.goal_debt_reduction && ['Mục tiêu giảm nợ', Number(state.goal.goal_debt_reduction).toLocaleString('vi-VN')+'đ'],
      state.goal.goal_new_asset && ['Mục tiêu tài sản mới', Number(state.goal.goal_new_asset).toLocaleString('vi-VN')+'đ' + (state.goal.goal_new_asset_type?` (${esc(state.goal.goal_new_asset_type)})`:'')],
    ].filter(Boolean);
    return `
      <div class="card">
        <div style="font-family:'Be Vietnam Pro',sans-serif;font-size:13.5px;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-soft);margin-bottom:10px;">Lời Cam Kết tháng ${month.slice(5)}/${month.slice(0,4)}</div>
        ${rows.map(([label,val])=>`
          <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line);font-size:15.5px;">
            <span>${esc(label)}</span><b>${val}</b>
          </div>
        `).join('')}
        ${state.goal.goal_houses.length?`<div style="margin-top:10px;font-size:14.5px;color:var(--ink-soft);">Phục vụ: ${state.goal.goal_houses.map(k=>houseLabel(k)).join(', ')}</div>`:''}
        ${Object.entries(state.goal.goal_house_reasons||{}).filter(([,v])=>v && v.trim()).map(([key,val])=>`
          <div class="hint-box" style="margin-top:10px;"><b>${esc(houseLabel(key))}</b>: "${esc(val)}"</div>
        `).join('')}
        ${state.goal_first_reaction?`<div class="hint-box" style="margin-top:14px;">💛 Tiếng Lòng lúc đặt mục tiêu: "${esc(state.goal_first_reaction)}"</div>`:''}
        <button class="btn-ghost btn btn-sm" style="margin-top:14px;" id="mt-edit-goal">Sửa lại</button>
      </div>
    `;
  }

  // Mục tiêu các tháng trước — chỉ ĐỌC, gập sẵn (quy tắc nội dung dài gập mặc định). Việc so sánh
  // mục tiêu với kết quả thực tế đạt được nằm ở Tổng Kết Tháng (chị Quỳnh chốt 2026-10-04), trang
  // này chỉ để xem lại mình đã từng cam kết điều gì.
  function pastGoalsHtml(){
    if(!state.pastGoals.length) return '';
    const fmt = n => Number(n).toLocaleString('vi-VN') + 'đ';
    return `
      <details style="margin-top:16px;">
        <summary style="cursor:pointer;font-weight:600;font-size:15px;color:var(--ink-soft);">Mục tiêu các tháng trước (${state.pastGoals.length})</summary>
        <div style="margin-top:10px;">
          ${state.pastGoals.map(g=>{
            const parts = [
              Number(g.goal_income) && `Thu nhập ${fmt(g.goal_income)}`,
              Number(g.goal_savings) && `Tích lũy ${fmt(g.goal_savings)}`,
              Number(g.goal_debt_reduction) && `Giảm nợ ${fmt(g.goal_debt_reduction)}`,
              (Number(g.goal_new_asset) || (g.goal_new_asset_type||'').trim()) && `Tài sản mới${Number(g.goal_new_asset)?' '+fmt(g.goal_new_asset):''}${(g.goal_new_asset_type||'').trim()?' ('+esc(g.goal_new_asset_type)+')':''}`,
            ].filter(Boolean);
            return `<div style="padding:8px 0;border-bottom:1px solid var(--line);font-size:15px;line-height:1.55;"><b>Tháng ${esc(g.month.slice(5))}/${esc(g.month.slice(0,4))}</b><br>${parts.join(' · ')}</div>`;
          }).join('')}
          <div style="margin-top:10px;font-size:14.5px;"><a href="#tong-ket-thang" style="color:var(--accent);font-weight:600;">So sánh với thực tế ở Tổng Kết Tháng →</a></div>
        </div>
      </details>
    `;
  }

  function html(){
    return `
      <span class="tour-trigger" id="mt-start-tour">❓ Hướng dẫn</span>
      <div class="page-head">
        <h1>Mục Tiêu & Cam Kết</h1>
        <p>Đặt mục tiêu TRƯỚC khi ghi chép — đây là nghi thức mở đầu, không phải 1 ô nhập số cuối tháng. Chưa rõ các khái niệm dưới đây? Xem <a href="#kien-thuc" style="color:var(--accent);font-weight:600;">Kiến Thức Nền Tảng →</a> trước.</p>
      </div>

      ${state.loading ? `<div class="loading"><div class="spinner"></div></div>` : `
        <div class="section">
          <h3>Lời Cam Kết tháng này</h3>
          ${state.step === 'goal' ? goalFormHtml() : ''}
          ${state.step === 'reaction' ? `
            ${summaryCardHtml()}
            <div style="margin-top:16px;">
              <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Ngay lúc này, Tiếng Lòng bạn đang nói gì?</label>
              <div class="hint-box" style="margin-bottom:10px;">Đừng cố viết cho hay hay tích cực — viết đúng cảm xúc thật đang có, dù đó là hoài nghi, mệt mỏi hay sợ hãi. Nhận diện được nó là bước quan trọng nhất.</div>

              <div style="font-size:14px;color:var(--ink-soft);margin-bottom:6px;">Không biết diễn tả sao? Xem thử cảm xúc của bạn có giống 1 trong 4 dạng thường gặp này không (chỉ để tham khảo):</div>
              <div class="chips" id="mt-resistance-chips" style="margin-bottom:10px;">
                ${RESISTANCE_PATTERNS.map(p=>`<div class="chip ${state.selectedResistance===p.key?'selected':''}" data-resistance="${p.key}">${p.t}</div>`).join('')}
              </div>
              ${state.selectedResistance ? `<div class="hint-box" style="margin-bottom:10px;">${esc((RESISTANCE_PATTERNS.find(p=>p.key===state.selectedResistance)||{}).d)}</div>` : ''}

              <textarea id="mt-reaction" placeholder="VD: Nghe hay đấy nhưng không biết có làm được không...">${esc(state.goal_first_reaction)}</textarea>
              <button class="btn btn-full" style="margin-top:14px;" id="mt-save-reaction" ${state.saving?'disabled':''}>${state.saving?'Đang lưu…':'Lưu Tiếng Lòng'}</button>
            </div>
          ` : ''}
          ${state.step === 'summary' ? summaryCardHtml() : ''}
          ${pastGoalsHtml()}
        </div>

        <div class="section">
          <h3>Ngân sách chi tiêu tháng này</h3>
          <p style="color:var(--ink-soft);font-size:15px;margin-bottom:12px;">Đặt hạn mức từng danh mục TRƯỚC khi tiêu — cùng tinh thần với Lời Cam Kết ở trên. Danh sách dưới đây đúng theo <a href="#danh-muc" style="color:var(--accent);font-weight:600;">danh mục đã thiết lập →</a>. Xem chi tiêu thật đã tiêu vào đâu ở <a href="#tong-ket-thang" style="color:var(--accent);font-weight:600;">Tổng Kết Tháng →</a>.</p>
          ${budgetCategoryKeys().length===0 ? `<div style="color:var(--ink-soft);font-size:15.5px;">Chưa có danh mục chi tiêu nào — <a href="#danh-muc" style="color:var(--accent);font-weight:600;">thiết lập ngay →</a></div>` : budgetCategoryKeys().map(key=>{
            const actual = state.budgetActuals[key]||0;
            const limit = Number(state.budgetForm[key])||0;
            const pct = limit>0 ? Math.min(100, Math.round(actual/limit*100)) : 0;
            const over = limit>0 && actual>limit;
            return `
              <div style="margin-bottom:14px;">
                <div style="display:flex;justify-content:space-between;font-size:15px;margin-bottom:4px;">
                  <span>${esc(key)}</span>
                  <span>${actual.toLocaleString('vi-VN')}đ${limit>0?` / ${limit.toLocaleString('vi-VN')}đ`:''}</span>
                </div>
                <div style="display:flex;align-items:center;gap:10px;">
                  <div style="flex:1;height:8px;border-radius:999px;background:var(--line);overflow:hidden;">
                    <div style="height:100%;width:${limit>0?pct:0}%;background:${over?'var(--danger)':'var(--accent)'};border-radius:999px;"></div>
                  </div>
                  <input type="text" inputmode="numeric" data-budget="${esc(key)}" data-money value="${esc(formatThousands(state.budgetForm[key]||''))}" placeholder="Hạn mức" style="width:110px;padding:6px 8px;border:1px solid var(--line);border-radius:8px;font-size:14px;background:var(--input-bg);color:var(--ink);">
                </div>
                ${over?`<div style="font-size:13px;color:var(--danger);margin-top:2px;">Đã vượt hạn mức ${(actual-limit).toLocaleString('vi-VN')}đ</div>`:''}
              </div>
            `;
          }).join('')}
          <div style="display:flex;gap:8px;align-items:center;margin-top:10px;">
            <input type="text" id="mt-new-budget-category" list="mt-budget-category-datalist" placeholder="+ Thêm danh mục ngân sách..." style="flex:1;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font-size:14.5px;background:var(--input-bg);color:var(--ink);">
            <datalist id="mt-budget-category-datalist">
              ${state.expenseCategories.map(c=>`<option value="${esc(c.label)}">`).join('')}
            </datalist>
            <input type="text" inputmode="numeric" id="mt-new-budget-amount" data-money placeholder="Hạn mức" style="width:110px;padding:8px 10px;border:1px solid var(--line);border-radius:8px;font-size:14.5px;background:var(--input-bg);color:var(--ink);">
            <span class="btn-ghost btn btn-sm" id="mt-add-budget-category">+ Thêm</span>
          </div>
          ${budgetSummaryBlockHtml()}
          <div id="mt-budget-weekly">${budgetWeeklyHtml()}</div>
          <button class="btn btn-sm" style="margin-top:14px;" id="mt-save-budget" ${state.savingBudget?'disabled':''}>${state.savingBudget?'Đang lưu…':'Lưu ngân sách'}</button>
          <span id="mt-budget-saved" style="margin-left:10px;color:var(--accent);font-weight:600;font-size:15px;">${budgetStatusHtml()}</span>
        </div>

        <div class="section">
          <h3>Nhật Ký Rắc Rối</h3>
          <p style="color:var(--ink-soft);font-size:15px;margin-bottom:12px;">Có chuyện gì vừa cản trở bạn trên đường tới mục tiêu? Ghi lại ngay lúc vừa xảy ra — app sẽ phản chiếu lại 1 góc nhìn khác ngay bên dưới, để chuyện này không âm thầm khiến bạn bỏ cuộc. Chỉ để bạn tự nhìn lại, không tính vào Điểm Nghiệp hay điểm số nào.</p>
          <input type="text" id="mt-obstacle-input" value="${esc(state.obstacleInput)}" placeholder="Vừa có chuyện gì cản trở bạn?" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;background:var(--input-bg);color:var(--ink);">
          <button class="btn btn-sm" style="margin-top:10px;" id="mt-submit-obstacle" ${state.savingObstacle?'disabled':''}>${state.savingObstacle?'Đang lưu…':'Ghi lại'}</button>

          ${state.lastReframe ? `<div class="hint-box" style="margin-top:14px;">💛 ${esc(state.lastReframe)}</div>` : ''}

          ${state.obstacles.length>0 ? `
            <div style="margin-top:20px;">
              ${state.obstacles.map(o=>`
                <div class="list-item">
                  <div class="txt">
                    <div class="meta">${new Date(o.created_at).toLocaleDateString('vi-VN')}</div>
                    ${esc(o.description)}
                  </div>
                  <span class="btn-ghost btn btn-sm" data-delete-obstacle="${o.id}" style="padding:5px 10px;font-size:13.5px;">Xoá</span>
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      `}
    `;
  }

  function bind(){
    const tourBtn = container.querySelector('#mt-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>{ if(state.step!=='goal'){ state.step='goal'; draw(); } window.startPageTour(TOUR_STEPS); };

    const houseChips = container.querySelector('#mt-house-chips');
    if(houseChips) houseChips.querySelectorAll('[data-house]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-house');
        const idx = state.goal.goal_houses.indexOf(key);
        if(idx>=0) state.goal.goal_houses.splice(idx,1); else state.goal.goal_houses.push(key);
        draw(); persistDraft();
      };
    });
    container.querySelectorAll('[data-house-reason]').forEach(el=>{
      el.oninput = ()=>{
        state.goal.goal_house_reasons = state.goal.goal_house_reasons || {};
        state.goal.goal_house_reasons[el.getAttribute('data-house-reason')] = el.value;
        persistDraft();
      };
    });
    const resistanceChips = container.querySelector('#mt-resistance-chips');
    if(resistanceChips) resistanceChips.querySelectorAll('[data-resistance]').forEach(el=>{
      el.onclick = ()=>{ state.selectedResistance = el.getAttribute('data-resistance'); draw(); persistDraft(); };
    });
    container.querySelectorAll('[data-goal]').forEach(el=>{
      el.oninput = ()=>{
        if(el.hasAttribute('data-money')){ el.value = formatThousands(el.value); state.goal[el.getAttribute('data-goal')] = onlyDigits(el.value); }
        else state.goal[el.getAttribute('data-goal')] = el.value;
        updateBudgetSummary(); // mục tiêu thu nhập/tích lũy/giảm nợ là mốc cân đối của ngân sách ở dưới
        persistDraft();
      };
    });
    const saveGoalBtn = container.querySelector('#mt-save-goal');
    if(saveGoalBtn) saveGoalBtn.onclick = saveGoal;

    const reactionEl = container.querySelector('#mt-reaction');
    if(reactionEl) reactionEl.oninput = (e)=>{ state.goal_first_reaction = e.target.value; persistDraft(); };
    const saveReactionBtn = container.querySelector('#mt-save-reaction');
    if(saveReactionBtn) saveReactionBtn.onclick = saveReaction;

    const editBtn = container.querySelector('#mt-edit-goal');
    if(editBtn) editBtn.onclick = ()=>{ state.step = 'goal'; draw(); persistDraft(); };

    container.querySelectorAll('[data-budget]').forEach(el=>{
      el.oninput = ()=>{ el.value = formatThousands(el.value); state.budgetForm[el.getAttribute('data-budget')] = onlyDigits(el.value); updateBudgetSummary(); persistDraft(); };
    });
    const newBudgetAmountEl = container.querySelector('#mt-new-budget-amount');
    if(newBudgetAmountEl) newBudgetAmountEl.oninput = ()=>{ newBudgetAmountEl.value = formatThousands(newBudgetAmountEl.value); };
    const addBudgetCategoryBtn = container.querySelector('#mt-add-budget-category');
    if(addBudgetCategoryBtn) addBudgetCategoryBtn.onclick = async ()=>{
      const nameEl = container.querySelector('#mt-new-budget-category');
      const amountEl = container.querySelector('#mt-new-budget-amount');
      const name = nameEl.value.trim();
      const amountDigits = onlyDigits(amountEl.value);
      if(!name || !Number(amountDigits)) return;
      state.budgetActuals[name] = state.budgetActuals[name] || 0;
      state.budgetForm[name] = amountDigits;
      // Gõ danh mục mới ngay đây (chưa có trong Quản Lý Danh Mục) — lưu luôn vào tc_categories để
      // Ghi Chép Hàng Ngày/Quản Lý Danh Mục cũng thấy đúng 1 danh sách, không lệch nhau.
      if(!state.expenseCategories.some(c=>c.label===name)){
        await ctx.supabase.from('tc_categories').insert({ user_id: ctx.user.id, type:'expense', label:name, default_classification:'cp_bien_doi' });
        state.expenseCategories.push({ label:name, type:'expense', default_classification:'cp_bien_doi' });
      }
      draw();
      persistDraft();
    };
    const saveBudgetBtn = container.querySelector('#mt-save-budget');
    if(saveBudgetBtn) saveBudgetBtn.onclick = saveBudget;

    const obstacleInput = container.querySelector('#mt-obstacle-input');
    if(obstacleInput) obstacleInput.oninput = (e)=>{ state.obstacleInput = e.target.value; persistDraft(); };
    const submitObstacleBtn = container.querySelector('#mt-submit-obstacle');
    if(submitObstacleBtn) submitObstacleBtn.onclick = submitObstacle;
    container.querySelectorAll('[data-delete-obstacle]').forEach(el=>{
      el.onclick = ()=>{ deleteObstacle(el.getAttribute('data-delete-obstacle')); };
    });
  }

  load();
}

window.Modules = window.Modules || {};
window.Modules['muc-tieu'] = { title:'Mục Tiêu & Cam Kết', render };
})();
