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
const TOUR_STEPS_WIZARD = [
  { selector: '.step-prog', title: 'Từng bước một', text: 'Mỗi bước chỉ 1 câu hỏi — nhập xong bấm ✓ là tự sang bước tiếp. Để trống rồi bấm ✓ nếu muốn bỏ qua.' },
  { selector: '.step-foot', title: 'Bàn phím số', text: 'Bấm số rồi ✓. Phím ⌫ xoá từng số.' },
];
const TOUR_STEPS_HUB = [
  { selector: '.seg', title: '3 phần', text: '🚩 Mục tiêu tháng này · 💸 Ngân sách từng danh mục · 📝 Nhật ký rắc rối.' },
];

function hasAnyGoal(g){ return !!(Number(g.goal_income) || Number(g.goal_savings) || Number(g.goal_debt_reduction) || Number(g.goal_new_asset) || (g.goal_new_asset_type||'').trim()); }

// Câu hỏi "Tiếng Lòng" (06/12/2026, Quỳnh: "nghe chưa hiểu, câu hỏi rõ hơn, thêm cả tiếng lòng vui vẻ"): hỏi cảm giác
// NGAY SAU khi viết mục tiêu, mỗi lựa chọn là 1 câu người ta thật sự nghĩ trong đầu; 4 nặng lòng + 4 nhẹ lòng.
const FEELINGS = [
  ['hoai_nghi','🤔','Lấy đâu ra tiền?','heavy'], ['co_the','😴','Thấy mệt, buồn ngủ','heavy'],
  ['tui_than','😔','Tủi thân, thấy khổ','heavy'], ['so_hai','😰','Sợ, muốn né tránh','heavy'],
  ['hao_hung','🤩','Hào hứng, làm ngay!','light'], ['nhe_nhom','😌','Nhẹ nhõm','light'],
  ['tu_tin','💪','Tin mình làm được','light'], ['biet_on','🙏','Biết ơn cơ hội này','light'],
];

function render(container, ctx){
  const month = new Date().toISOString().slice(0,7);
  const state = {
    loading: true,
    step: 'goal', // 'goal' (các bước hỏi lần lượt, sub = bước hiện tại) | 'summary' (3 tab)
    sub: 0, tab: 'goal', bi: 0,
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
    single: null, singleSnap: null, // đang sửa đúng 1 ô mục tiêu (chạm vào ô) — ✓ là lưu và quay lại, không đi lại từ đầu
    obsOpt: {}, obsEdit: null, obsEditVal: '', obsAll: false,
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
    const fmt = n => fmtMoneyShort(n);
    const hasGoals = t.savingsGoal > 0 || t.debtGoal > 0;
    let verdict, vcolor = 'var(--ink)';
    if(t.incomeRef <= 0){ verdict = '💡 Chưa có thu nhập để cân đối'; }
    else if(t.remaining < 0){ verdict = `⚠️ Vượt thu nhập ${fmt(-t.remaining)}`; vcolor = 'var(--danger)'; }
    else if(t.unallocated < 0){ verdict = `⚠️ Tích lũy đặt quá tay, thiếu ${fmt(-t.unallocated)}`; vcolor = 'var(--danger)'; }
    else if(hasGoals && t.unallocated < t.needExtra){ verdict = `⚠️ Chưa đủ cho mục tiêu, thiếu ${fmt(t.needExtra - t.unallocated)}`; vcolor = 'var(--gold-dark)'; }
    else if(hasGoals){ verdict = `✅ Đủ cho mục tiêu, dư ${fmt(t.unallocated - t.needExtra)}`; vcolor = 'var(--accent)'; }
    else { verdict = `💡 Còn ${fmt(t.unallocated)} chưa phân bổ`; }
    const tile = (ic,val,col,bg)=>`<div style="background:${bg};border-radius:18px;padding:12px 2px;text-align:center;"><div style="font-size:26px;line-height:1;">${ic}</div><div style="font-size:16px;font-weight:800;color:${col};margin-top:4px;">${val}</div></div>`;
    return `
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%;">
        ${tile('💸', fmt(t.totalLimit), 'var(--danger)', 'var(--danger-soft)')}
        ${tile('💰', t.incomeRef>0?fmt(t.incomeRef):'—', 'var(--accent-dark)', 'var(--accent-soft)')}
        ${tile('🧮', t.incomeRef>0?fmt(t.remaining):'—', t.remaining>=0?'var(--gold-dark)':'var(--danger)', 'var(--gold-soft)')}
      </div>
      <div style="font-size:18px;font-weight:800;color:${vcolor};line-height:1.35;">${verdict}</div>`;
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
    const total = keys.reduce((a,k)=> a + Number(state.savedBudget[k]), 0);
    return `<div style="font-size:16px;color:var(--ink-soft);">📅 ≈ <b style="color:var(--accent);">${fmtMoneyShort(total/weeks)}</b> / tuần</div>`;
  }
  const DRAFT_KEY = 'muc-tieu-' + month;
  function persistDraft(){ saveModuleDraft(ctx, DRAFT_KEY, { goal: state.goal, goal_first_reaction: state.goal_first_reaction, selectedResistance: state.selectedResistance, obstacleInput: state.obstacleInput, step: state.step, sub: state.sub, tab: state.tab, bi: state.bi, budgetForm: state.budgetForm }); }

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
      if(draft.step) state.step = draft.step === 'reaction' ? 'goal' : draft.step;
      if(draft.sub != null && state.step === 'goal') state.sub = draft.sub;
      if(draft.tab) state.tab = draft.tab;
      if(draft.bi != null) state.bi = draft.bi;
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
    state.sub++;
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
    state.step = 'summary'; state.tab = 'goal';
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

  async function saveObstacleEdit(){
    const id = state.obsEdit, desc = state.obsEditVal.trim(); if(!id || !desc) return;
    await ctx.supabase.from('tc_obstacle_log').update({ description: desc }).eq('id', id).eq('user_id', ctx.user.id);
    state.obsEdit = null; state.obsOpt = {}; await load();
  }

  // Sửa 1 ô mục tiêu: lưu đúng các cột mục tiêu (không đụng Tiếng Lòng) rồi về màn tổng.
  async function finishSingle(){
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
    state.saving = false; state.single = null; state.singleSnap = null; state.step = 'summary'; state.tab = 'goal';
    draw(); persistDraft();
  }
  function startSingle(kind){
    const i = goalStepList().indexOf(kind); if(i < 0) return;
    state.single = kind; state.singleSnap = JSON.parse(JSON.stringify(state.goal));
    state.step = 'goal'; state.sub = i; draw();
  }
  function cancelSingle(){
    if(state.singleSnap) state.goal = state.singleSnap;
    state.single = null; state.singleSnap = null; state.step = 'summary'; draw(); persistDraft();
  }

  async function deleteObstacle(id){
    const ok = await confirmModal('Xoá dòng nhật ký này?');
    if(!ok) return;
    await ctx.supabase.from('tc_obstacle_log').delete().eq('id', id);
    await load();
  }

  // ---- Phần "Lời Cam Kết": hỏi lần lượt từng câu, mỗi câu vừa 1 màn hình (quy tắc 06/12/2026) ----
  const MONEY_STEPS = {
    income: { key:'goal_income', icon:'💰', q:'Tháng này muốn thu bao nhiêu?', chips:[10e6,20e6,30e6,50e6] },
    savings: { key:'goal_savings', icon:'🏦', q:'Muốn để dành bao nhiêu?', chips:[1e6,3e6,5e6,10e6] },
    debt: { key:'goal_debt_reduction', icon:'💳', q:'Muốn trả bớt nợ bao nhiêu?', chips:[1e6,3e6,5e6,10e6] },
    asset: { key:'goal_new_asset', icon:'🏠', q:'Muốn thêm tài sản trị giá?', chips:[5e6,10e6,20e6,50e6] },
  };
  const ASSET_TYPES = [['🥇','Vàng'],['📈','Cổ phiếu'],['🏦','Tiết kiệm'],['🏠','Bất động sản'],['📦','Khác']];
  function goalStepList(){
    const l = ['income','savings','debt','asset'];
    if(Number(state.goal.goal_new_asset) > 0) l.push('assetType');
    l.push('houses','reaction');
    return l;
  }
  function goToNext(){
    if(state.single){
      // Sửa ô Tài sản mà có số → hỏi tiếp loại tài sản rồi mới lưu.
      const kind = goalStepList()[state.sub];
      if(kind === 'asset' && Number(state.goal.goal_new_asset) > 0){ state.sub++; draw(); return; }
      finishSingle(); return;
    }
    state.sub++; draw(); persistDraft();
  }
  function chipsRow(list, attr){
    return `<div class="step-chips">${list.map(n=>`<div class="chip" ${attr}="${n}">${fmtMoneyShort(n)}</div>`).join('')}</div>`;
  }
  function goalStepHtml(){
    const list = goalStepList();
    if(state.sub >= list.length) state.sub = list.length - 1;
    if(state.sub < 0) state.sub = 0;
    const kind = list[state.sub];
    const base = state.single
      ? { id:'mt-step', index:0, total:1, onBack:true }
      : { id:'mt-step', index:state.sub, total:list.length, onBack: state.sub>0 };
    if(MONEY_STEPS[kind]){
      const m = MONEY_STEPS[kind];
      return stepShellHtml({ ...base, footClass:'kp',
        body: `<div class="step-ico sm">${m.icon}</div><div class="step-q">${m.q}</div>${moneyEntryHtml(state.goal[m.key])}${chipsRow(m.chips,'data-chip')}`,
        footer: keypadHtml() });
    }
    if(kind === 'assetType'){
      return stepShellHtml({ ...base,
        body: `<div class="step-ico sm">🏠</div><div class="step-q">Loại tài sản nào?</div>
          <div class="step-tiles">${ASSET_TYPES.map(([ic,t])=>`<div class="step-tile ${state.goal.goal_new_asset_type===t?'selected':''}" data-asset-type="${t}">${ic} ${t}</div>`).join('')}</div>`,
        footer: `<button class="btn" id="mt-next">Tiếp ▶</button>` });
    }
    if(kind === 'houses'){
      return stepShellHtml({ ...base,
        body: `<div class="step-ico sm">🏛️</div><div class="step-q">Phục vụ Trụ Cột nào?</div>
          <div class="step-tiles" id="mt-house-chips">${HOUSES.map(h=>{ const m = h.label.match(/^(\S+)\s(.*)$/); return `<div class="step-tile v wrap ${state.goal.goal_houses.includes(h.key)?'selected':''}" data-house="${h.key}"><i>${m?m[1]:''}</i><span>${esc(m?m[2]:h.label)}</span></div>`; }).join('')}</div>`,
        footer: `<button class="btn" id="mt-next" ${state.saving?'disabled':''}>${state.saving?'…':(state.single?'✓ Lưu':(state.goal.goal_houses.length?'Tiếp ▶':'Bỏ qua ▶'))}</button>` });
    }
    // reaction
    return stepShellHtml({ ...base,
      body: `<div class="step-q" style="margin-top:0;">Vừa đặt mục tiêu xong, trong lòng bạn thấy sao?</div>
        <div class="step-sub">Chạm 1 câu giống bạn nhất</div>
        <div class="step-tiles two" id="mt-resistance-chips">${FEELINGS.map(([k,ic,t,tone])=>`<div class="step-tile v wrap ${state.selectedResistance===k?'selected':''}" data-resistance="${k}" style="${state.selectedResistance===k?'':`background:var(${tone==='light'?'--accent-soft':'--danger-soft'});`}padding:10px 6px;"><i>${ic}</i><span>${esc(t)}</span></div>`).join('')}</div>`,
      footer: `<button class="btn" id="mt-save-reaction" ${state.saving?'disabled':''}>${state.saving?'…':'✓ Xong'}</button>` });
  }

  function goalTilesHtml(){
    const g = state.goal;
    // Chạm vào ô nào thì sửa thẳng ô đó (Quỳnh 08/12: chỗ cần sửa phải cho sửa) — trước phải đi lại từ câu đầu.
    const tile = (kind, ic, name, val, bg, col)=>`<div data-mt-single="${kind}" style="cursor:pointer;background:${bg};border-radius:20px;padding:14px 6px 10px;text-align:center;min-width:0;"><div style="font-size:32px;line-height:1;">${ic}</div><div style="font-size:14px;font-weight:700;color:var(--ink-soft);margin-top:4px;">${name}</div><div style="font-size:19px;font-weight:900;color:${col};margin-top:2px;">${val}</div><div style="font-size:14px;color:var(--ink-soft);margin-top:2px;">✏️ sửa</div></div>`;
    const dash = '<span style="opacity:.4;">—</span>';
    return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
      ${tile('income','💰','Thu nhập', Number(g.goal_income)?fmtMoneyShort(g.goal_income):dash, 'var(--accent-soft)', 'var(--accent-dark)')}
      ${tile('savings','🏦','Để dành', Number(g.goal_savings)?fmtMoneyShort(g.goal_savings):dash, 'var(--gold-soft)', 'var(--gold-dark)')}
      ${tile('debt','💳','Trả bớt nợ', Number(g.goal_debt_reduction)?fmtMoneyShort(g.goal_debt_reduction):dash, 'var(--danger-soft)', 'var(--danger)')}
      ${tile('asset','🏠','Tài sản mới', Number(g.goal_new_asset)?fmtMoneyShort(g.goal_new_asset)+(g.goal_new_asset_type?`<div style="font-size:16px;font-weight:600;">${esc(g.goal_new_asset_type)}</div>`:''):dash, 'var(--accent-soft)', 'var(--accent-dark)')}
    </div>`;
  }

  // Mục tiêu các tháng trước — chỉ ĐỌC, gập sẵn. Việc so sánh với thực tế nằm ở Tổng Kết Tháng.
  function pastGoalsHtml(){
    if(!state.pastGoals.length) return '';
    return `
      <details style="margin-top:14px;">
        <summary style="cursor:pointer;font-weight:700;font-size:16px;color:var(--ink-soft);list-style:none;text-align:center;">📚 ${state.pastGoals.length} ⋯</summary>
        <div style="margin-top:8px;">
          ${state.pastGoals.map(g=>`<div style="display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);font-size:16px;"><b style="width:44px;">T${esc(g.month.slice(5))}</b><span style="flex:1;">${[Number(g.goal_income)&&'💰 '+fmtMoneyShort(g.goal_income),Number(g.goal_savings)&&'🏦 '+fmtMoneyShort(g.goal_savings),Number(g.goal_debt_reduction)&&'💳 '+fmtMoneyShort(g.goal_debt_reduction),Number(g.goal_new_asset)&&'🏠 '+fmtMoneyShort(g.goal_new_asset)].filter(Boolean).join(' · ')}</span></div>`).join('')}
          <div style="margin-top:8px;font-size:16px;text-align:center;"><a href="#tong-ket-thang" style="color:var(--accent);font-weight:700;">📊 Tổng Kết Tháng →</a></div>
        </div>
      </details>`;
  }

  function goalTabHtml(){
    const g = state.goal;
    return `
      ${goalTilesHtml()}
      <div data-mt-single="houses" style="cursor:pointer;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin-top:14px;">${g.goal_houses.length ? g.goal_houses.map(k=>`<span class="chip selected" style="margin:0;">${esc(houseLabel(k))}</span>`).join('') : `<span style="font-size:15px;color:var(--ink-soft);">🏛️ Chưa chọn Trụ Cột</span>`}<span style="font-size:14px;color:var(--ink-soft);">✏️</span></div>
      ${state.goal_first_reaction ? `<div class="hint-box" style="margin-top:14px;">💛 “${esc(state.goal_first_reaction)}”</div>` : ''}
      <button class="btn-ghost btn btn-full" id="mt-edit-goal" style="font-size:17px;">✏️ Làm lại từ đầu</button>
      ${pastGoalsHtml()}`;
  }

  // ---- Ngân sách: mỗi danh mục 1 màn, ✓ là sang danh mục kế; cuối cùng là màn tổng + lưu ----
  function budgetTabHtml(){
    const keys = budgetCategoryKeys();
    const n = keys.length;
    const total = n + 2;
    if(state.bi > n+1) state.bi = n+1;
    if(state.bi < 0) state.bi = 0;
    const base = { id:'mt-bstep', index:state.bi, total, onBack: state.bi>0 };
    if(state.bi < n){
      const key = keys[state.bi];
      const actual = state.budgetActuals[key]||0;
      const col = categoryColor(key);
      const ic = categoryIcon(key, 'expense');
      return stepShellHtml({ ...base, footClass:'kp',
        body: `<div class="step-bubble" style="background:${col}26;">${ic}</div><div class="step-q" style="font-size:19px;">${esc(key)}</div>
          <div class="step-sub">${actual>0?`Đã tiêu ${fmtMoneyShort(actual)}`:'Chưa tiêu'}</div>${moneyEntryHtml(state.budgetForm[key])}`,
        footer: keypadHtml() });
    }
    if(state.bi === n){
      return stepShellHtml({ ...base,
        body: `<div class="step-bubble" style="background:var(--line);">➕</div>
          <input type="text" id="mt-new-budget-category" list="mt-budget-category-datalist" placeholder="Tên danh mục mới" class="step-text" style="text-align:center;font-weight:700;">
          <datalist id="mt-budget-category-datalist">${state.expenseCategories.map(c=>`<option value="${esc(c.label)}">`).join('')}</datalist>`,
        footer: `<button class="btn" id="mt-add-budget-category">➕ Thêm</button><button class="btn btn-ghost" id="mt-bnext" style="flex:0 0 auto;padding:14px 20px;">Bỏ qua ▶</button>` });
    }
    return stepShellHtml({ ...base,
      body: `${budgetSummaryInnerHtml()}<div id="mt-budget-weekly">${budgetWeeklyHtml()}</div><div id="mt-budget-saved" style="font-size:16px;font-weight:700;color:var(--accent);">${budgetStatusHtml()}</div>
        <details style="width:100%;"><summary style="cursor:pointer;list-style:none;text-align:center;font-size:16px;font-weight:700;color:var(--ink-soft);">✏️ Sửa hạn mức 1 mục ▾</summary>
          <div style="max-height:34vh;overflow:auto;margin-top:8px;display:flex;flex-direction:column;gap:6px;">${keys.map((k,i)=>`<div data-mt-bjump="${i}" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:14px;cursor:pointer;font-size:16px;"><span>${categoryIcon(k,'expense')}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;">${esc(k)}</span><b>${Number(state.budgetForm[k])?fmtMoneyShort(state.budgetForm[k]):'—'}</b></div>`).join('')}</div>
        </details>`,
      footer: `<button class="btn" id="mt-save-budget" ${state.savingBudget?'disabled':''}>${state.savingBudget?'…':'💾 Lưu'}</button>` });
  }

  function obstacleTabHtml(){
    return `
      <div style="text-align:center;font-size:48px;line-height:1;">📝</div>
      <input type="text" id="mt-obstacle-input" value="${esc(state.obstacleInput)}" placeholder="Vừa có chuyện gì cản trở bạn?" class="step-text" style="margin-top:14px;">
      <button class="btn btn-full" id="mt-submit-obstacle" style="font-size:20px;" ${state.savingObstacle?'disabled':''}>${state.savingObstacle?'…':'✓ Ghi lại'}</button>
      ${state.lastReframe ? `<div class="hint-box" style="margin-top:14px;">💛 ${esc(state.lastReframe)}</div>` : ''}
      ${state.obstacles.length>0 ? `
        <div style="margin-top:14px;">
          ${(state.obsAll ? state.obstacles : state.obstacles.slice(0,3)).map(o=>`
            <div class="list-item" style="display:block;">
              ${state.obsEdit===o.id ? `
                <input type="text" id="mt-obs-edit" value="${esc(state.obsEditVal)}" class="step-text" style="margin:0 0 8px;">
                <div style="display:flex;gap:8px;justify-content:flex-end;"><button class="btn btn-ghost btn-sm" id="mt-obs-cancel" style="margin:0;">✕ Huỷ</button><button class="btn btn-sm" id="mt-obs-save" style="margin:0;">✓ Lưu</button></div>` : `
                <div class="txt"><div class="meta">${new Date(o.created_at).toLocaleDateString('vi-VN')}</div>${esc(o.description)}</div>
                <div style="text-align:right;margin-top:4px;"><span data-obs-opt="${o.id}" style="font-size:15px;color:var(--ink-soft);cursor:pointer;">▾ Tuỳ chọn</span></div>
                ${state.obsOpt[o.id] ? `<div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px;"><button class="btn btn-ghost btn-sm" data-obs-edit="${o.id}" style="margin:0;">✎ Sửa</button><button class="btn btn-ghost btn-sm" data-delete-obstacle="${o.id}" style="margin:0;color:var(--danger);">🗑 Xoá</button></div>` : ''}`}
            </div>`).join('')}
          ${state.obstacles.length>3 ? `<div style="text-align:center;margin-top:8px;"><span id="mt-obs-all" style="cursor:pointer;font-size:16px;font-weight:700;color:var(--accent);">${state.obsAll?'▴ Thu gọn':`▾ Xem thêm ${state.obstacles.length-3} dòng`}</span></div>` : ''}
        </div>` : ''}`;
  }

  function html(){
    if(state.loading) return `<span class="tour-trigger" id="mt-start-tour">❓</span><div class="loading"><div class="spinner"></div></div>`;
    if(state.step === 'goal') return `<span class="tour-trigger" id="mt-start-tour">❓</span>${goalStepHtml()}`;
    return `
      <span class="tour-trigger" id="mt-start-tour">❓</span>
      <div class="seg">${[['goal','🚩'],['budget','💸'],['obstacle','📝']].map(([k,ic])=>`<div class="${state.tab===k?'on':''}" data-mt-tab="${k}">${ic}</div>`).join('')}</div>
      ${state.tab==='goal' ? goalTabHtml() : state.tab==='budget' ? budgetTabHtml() : obstacleTabHtml()}`;
  }

  function nextBudget(){ state.bi++; draw(); persistDraft(); }

  function bind(){
    const tourBtn = container.querySelector('#mt-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(state.step==='goal' ? TOUR_STEPS_WIZARD : TOUR_STEPS_HUB);

    const back = container.querySelector('#st-back');
    if(back) back.onclick = ()=>{
      if(state.step==='goal' && state.single){
        // Đang sửa Tài sản và đã sang câu loại tài sản → lùi về ô số tiền; còn lại là huỷ, về màn tổng.
        if(goalStepList()[state.sub]==='assetType' && state.single==='asset'){ state.sub--; draw(); return; }
        cancelSingle(); return;
      }
      if(state.step==='goal') state.sub--; else state.bi--;
      draw(); persistDraft();
    };
    container.querySelectorAll('[data-mt-tab]').forEach(el=>{
      el.onclick = ()=>{ state.tab = el.getAttribute('data-mt-tab'); draw(); persistDraft(); };
    });

    if(state.step === 'goal' && !state.loading){
      const kind = goalStepList()[state.sub];
      if(MONEY_STEPS[kind]){
        const m = MONEY_STEPS[kind];
        bindMoneyEntry(container, ()=>state.goal[m.key], v=>{ state.goal[m.key] = v; persistDraft(); }, goToNext);
        container.querySelectorAll('[data-chip]').forEach(el=>{
          el.onclick = ()=>{ state.goal[m.key] = el.getAttribute('data-chip'); goToNext(); };
        });
      }
      container.querySelectorAll('[data-asset-type]').forEach(el=>{
        el.onclick = ()=>{ state.goal.goal_new_asset_type = el.getAttribute('data-asset-type'); if(state.single) finishSingle(); else goToNext(); };
      });
      const nextBtn = container.querySelector('#mt-next');
      if(nextBtn) nextBtn.onclick = ()=>{ if(state.single && (kind==='houses' || kind==='assetType')) finishSingle(); else if(kind==='houses') saveGoal(); else goToNext(); };
      container.querySelectorAll('[data-house]').forEach(el=>{
        el.onclick = ()=>{
          const key = el.getAttribute('data-house');
          const idx = state.goal.goal_houses.indexOf(key);
          if(idx>=0) state.goal.goal_houses.splice(idx,1); else state.goal.goal_houses.push(key);
          draw(); persistDraft();
        };
      });
      container.querySelectorAll('[data-resistance]').forEach(el=>{
        el.onclick = ()=>{
          const k = el.getAttribute('data-resistance'); state.selectedResistance = k;
          const f = FEELINGS.find(x=>x[0]===k); if(f) state.goal_first_reaction = f[2]; // lưu đúng câu người dùng chọn (cột goal_first_reaction là text)
          draw(); persistDraft();
        };
      });
      const reactionEl = container.querySelector('#mt-reaction');
      if(reactionEl) reactionEl.oninput = (e)=>{ state.goal_first_reaction = e.target.value; persistDraft(); };
      const saveReactionBtn = container.querySelector('#mt-save-reaction');
      if(saveReactionBtn) saveReactionBtn.onclick = saveReaction;
    }

    container.querySelectorAll('[data-mt-single]').forEach(el=>{ el.onclick = ()=>startSingle(el.getAttribute('data-mt-single')); });
    container.querySelectorAll('[data-mt-bjump]').forEach(el=>{ el.onclick = ()=>{ state.bi = Number(el.getAttribute('data-mt-bjump')); draw(); persistDraft(); }; });
    container.querySelectorAll('[data-obs-opt]').forEach(el=>{ el.onclick = ()=>{ const id = el.getAttribute('data-obs-opt'); state.obsOpt[id] = !state.obsOpt[id]; draw(); }; });
    container.querySelectorAll('[data-obs-edit]').forEach(el=>{ el.onclick = ()=>{ const id = el.getAttribute('data-obs-edit'); const o = state.obstacles.find(x=>x.id===id); state.obsEdit = id; state.obsEditVal = o ? o.description : ''; draw(); const i = container.querySelector('#mt-obs-edit'); if(i) i.focus(); }; });
    const oe = container.querySelector('#mt-obs-edit'); if(oe) oe.oninput = e=>{ state.obsEditVal = e.target.value; };
    const os = container.querySelector('#mt-obs-save'); if(os) os.onclick = saveObstacleEdit;
    const oc = container.querySelector('#mt-obs-cancel'); if(oc) oc.onclick = ()=>{ state.obsEdit = null; draw(); };
    const oa = container.querySelector('#mt-obs-all'); if(oa) oa.onclick = ()=>{ state.obsAll = !state.obsAll; draw(); };
    const editBtn = container.querySelector('#mt-edit-goal');
    if(editBtn) editBtn.onclick = ()=>{ state.step = 'goal'; state.sub = 0; draw(); persistDraft(); };

    if(state.step === 'summary' && state.tab === 'budget'){
      const keys = budgetCategoryKeys();
      if(state.bi < keys.length){
        const key = keys[state.bi];
        bindMoneyEntry(container, ()=>state.budgetForm[key], v=>{ state.budgetForm[key] = v; persistDraft(); }, nextBudget);
      }
      const addBtn = container.querySelector('#mt-add-budget-category');
      if(addBtn) addBtn.onclick = async ()=>{
        const name = (container.querySelector('#mt-new-budget-category').value||'').trim();
        if(!name) return;
        state.budgetActuals[name] = state.budgetActuals[name] || 0;
        if(state.budgetForm[name] == null) state.budgetForm[name] = '';
        // Gõ danh mục mới ngay đây (chưa có trong Quản Lý Danh Mục) — lưu luôn vào tc_categories để
        // Ghi Chép Hàng Ngày/Quản Lý Danh Mục cũng thấy đúng 1 danh sách, không lệch nhau.
        if(!state.expenseCategories.some(c=>c.label===name)){
          await ctx.supabase.from('tc_categories').insert({ user_id: ctx.user.id, type:'expense', label:name, default_classification:'cp_bien_doi' });
          state.expenseCategories.push({ label:name, type:'expense', default_classification:'cp_bien_doi' });
        }
        // Nhảy thẳng tới danh mục vừa thêm để nhập hạn mức.
        state.bi = Math.max(0, budgetCategoryKeys().indexOf(name));
        draw(); persistDraft();
      };
      const bnext = container.querySelector('#mt-bnext');
      if(bnext) bnext.onclick = nextBudget;
      const saveBudgetBtn = container.querySelector('#mt-save-budget');
      if(saveBudgetBtn) saveBudgetBtn.onclick = saveBudget;
    }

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
