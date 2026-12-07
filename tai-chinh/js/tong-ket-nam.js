(function(){
// "Tổng Kết Năm" (2026-08-26, góp ý Quỳnh: thêm tổng kết năm, liên kết với Chấm Điểm Nghiệp Tiền +
// Hạt Giống Phước - Nghiệp). KHÔNG tính lại từ đầu — gộp lại đúng dữ liệu đã có sẵn của cả năm:
// - Số liệu tài chính: tc_finance_entries (thu/chi cả năm) + tc_networth_snapshots (tài sản ròng/
//   tích lũy đầu năm so với cuối năm, dùng CHUNG công thức với tich-luy.js).
// - Điểm Nghiệp cuối năm: trung bình mọi lần "💾 Lưu kết quả này" trong năm ở tc_karma_history
//   (KHÔNG bắt làm lại 1 bài chấm điểm riêng cho tổng kết năm — dùng thẳng lịch sử đã lưu).
// - Hạt Giống trong năm: tc_core_beliefs tạo trong năm, tách đã chuyển hoá (still_active=false)/
//   còn active.
// Chỉ lưu MỚI đúng phần không suy ra được: 1 đoạn nhìn lại năm qua + lời cam kết cho năm tới theo
// từng Trụ Cột (tc_yearly_reflections, xem schema_tai_chinh.sql) — cùng tinh thần "không lưu số suy
// ra được" đã áp dụng xuyên suốt app này.
const TICH_LUY_ASSET_FIELDS = ['asset_savings', 'asset_gold_fx', 'asset_stocks'];
function tichLuyStockOf(row){
  return TICH_LUY_ASSET_FIELDS.reduce((s,k)=> s + Number((row && row[k]) || 0), 0);
}
function netWorthOf(row){
  if(!row) return 0;
  const assets = Number(row.asset_cash||0)+Number(row.asset_savings||0)+Number(row.asset_gold_fx||0)+Number(row.asset_stocks||0)+Number(row.asset_realestate||0)+Number(row.asset_other||0);
  const debts = Number(row.debt_credit_card||0)+Number(row.debt_installment||0)+Number(row.debt_bank_loan||0)+Number(row.debt_other||0);
  return assets - debts;
}

function render(container, ctx){
  const state = {
    loading: true, year: new Date().getFullYear(),
    totalIncome: 0, totalExpense: 0,
    netWorthStart: null, netWorthEnd: null, tichLuyStart: null, tichLuyEnd: null,
    karmaAvg: null, karmaCount: 0,
    beliefsResolved: [], beliefsActive: [],
    reflectionSummary: '', nextYearGoals: {}, saving: false, savedMsg: '',
    months: [],   // thu/chi từng tháng trong năm (12 dòng) để xem lại
    nwSeries: [], // tài sản ròng từng tháng đã lưu (vẽ đường)
  };

  function draw(){ container.innerHTML = html(); bind(); }

  async function load(){
    state.loading = true; draw();
    const yStart = `${state.year}-01-01`;
    const yEndExclusive = `${state.year+1}-01-01`;
    const [entriesRes, snapshotsRes, karmaRes, beliefsRes, yearlyRes] = await Promise.all([
      ctx.supabase.from('tc_finance_entries').select('type, amount, category_label, entry_date')
        .eq('user_id', ctx.user.id).gte('entry_date', yStart).lt('entry_date', yEndExclusive),
      ctx.supabase.from('tc_networth_snapshots').select('*')
        .eq('user_id', ctx.user.id).gte('snapshot_month', `${state.year}-01`).lte('snapshot_month', `${state.year}-12`).order('snapshot_month', { ascending:true }),
      ctx.supabase.from('tc_karma_history').select('*')
        .eq('user_id', ctx.user.id).gte('taken_at', yStart).lt('taken_at', yEndExclusive),
      ctx.supabase.from('tc_core_beliefs').select('*')
        .eq('user_id', ctx.user.id).gte('created_at', yStart).lt('created_at', yEndExclusive),
      ctx.supabase.from('tc_yearly_reflections').select('*')
        .eq('user_id', ctx.user.id).eq('year', state.year).maybeSingle(),
    ]);

    const entries = entriesRes.data || [];
    state.totalIncome = entries.filter(e=>e.type==='income').reduce((s,e)=>s+Number(e.amount),0);
    // Tiền chuyển vào Tích Lũy không phải chi tiêu thật — loại khỏi tổng chi để Tỷ lệ tích lũy không bị
    // trừ 2 lần (cùng quy ước tong-ket-thang.js/tong-ket-tuan.js, xem TICH_LUY_CATEGORY_LABEL ở util.js).
    state.totalExpense = entries.filter(e=>e.type==='expense' && e.category_label!==TICH_LUY_CATEGORY_LABEL).reduce((s,e)=>s+Number(e.amount),0);
    state.months = Array.from({length:12}, (_,i)=>{
      const mk = `${state.year}-${String(i+1).padStart(2,'0')}`;
      const rows = entries.filter(e=>String(e.entry_date).slice(0,7)===mk);
      const income = rows.filter(e=>e.type==='income').reduce((s,e)=>s+Number(e.amount),0);
      const expense = rows.filter(e=>e.type==='expense' && e.category_label!==TICH_LUY_CATEGORY_LABEL).reduce((s,e)=>s+Number(e.amount),0);
      return { n:i+1, income, expense, rate: income>0 ? Math.round((income-expense)/income*100) : null };
    });

    const snapshots = snapshotsRes.data || [];
    state.nwSeries = snapshots.map(r=>({ m:Number(String(r.snapshot_month).slice(5,7)), v:netWorthOf(r) }));
    state.netWorthStart = snapshots.length ? netWorthOf(snapshots[0]) : null;
    state.netWorthEnd = snapshots.length ? netWorthOf(snapshots[snapshots.length-1]) : null;
    state.tichLuyStart = snapshots.length ? tichLuyStockOf(snapshots[0]) : null;
    state.tichLuyEnd = snapshots.length ? tichLuyStockOf(snapshots[snapshots.length-1]) : null;

    const karmaRows = karmaRes.data || [];
    state.karmaCount = karmaRows.length;
    if(karmaRows.length > 0){
      state.karmaAvg = {};
      HOUSES.forEach(h=>{
        const vals = karmaRows.map(r=>r[h.key]).filter(v=>v!=null);
        state.karmaAvg[h.key] = vals.length ? Math.round(vals.reduce((s,v)=>s+v,0)/vals.length) : null;
      });
    } else {
      state.karmaAvg = null;
    }

    const beliefs = beliefsRes.data || [];
    state.beliefsResolved = beliefs.filter(b=>!b.still_active);
    state.beliefsActive = beliefs.filter(b=>b.still_active);

    const y = yearlyRes.data;
    state.reflectionSummary = (y && y.reflection_summary) || '';
    state.nextYearGoals = (y && y.next_year_goals) || {};

    state.loading = false;
    draw();
  }

  async function save(){
    state.saving = true; draw();
    await ctx.supabase.from('tc_yearly_reflections').upsert({
      user_id: ctx.user.id, year: state.year,
      reflection_summary: state.reflectionSummary.trim() || null,
      next_year_goals: Object.keys(state.nextYearGoals).some(k=>(state.nextYearGoals[k]||'').trim()) ? state.nextYearGoals : null,
      updated_at: new Date().toISOString(),
    }, { onConflict:'user_id,year' });
    state.saving = false;
    state.savedMsg = 'Đã lưu ✓';
    draw();
    setTimeout(()=>{ state.savedMsg=''; const el = container.querySelector('#tn-saved'); if(el) el.textContent=''; }, 1800);
  }

  function nwLineHtml(){
    const pts = state.nwSeries;
    if(pts.length < 2) return '';
    const W=320,H=110,pad=14;
    const vs = pts.map(p=>p.v), mn=Math.min(...vs), mx=Math.max(...vs), span=(mx-mn)||1;
    const x = m => pad + (m-1)/11*(W-2*pad);
    const y = v => H-pad - (v-mn)/span*(H-2*pad);
    const path = pts.map((p,i)=>`${i?'L':'M'}${x(p.m).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;">
      <path d="${path}" fill="none" stroke="var(--accent)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${pts.map(p=>`<circle cx="${x(p.m).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="4" fill="var(--gold)"/>`).join('')}
    </svg>`;
  }

  function html(){
    const savingsRate = state.totalIncome>0 ? Math.round((state.totalIncome-state.totalExpense)/state.totalIncome*1000)/10 : 0;
    const netWorthChange = (state.netWorthStart!=null && state.netWorthEnd!=null) ? state.netWorthEnd - state.netWorthStart : null;
    const tichLuyChange = (state.tichLuyStart!=null && state.tichLuyEnd!=null) ? state.tichLuyEnd - state.tichLuyStart : null;
    const navBtn = 'width:40px;height:40px;border-radius:50%;background:var(--panel);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:16px;cursor:pointer;';
    const grew = netWorthChange!=null && netWorthChange>0;
    const tree = netWorthChange==null ? '🌱' : (netWorthChange>0 ? '🌳' : netWorthChange===0 ? '🌿' : '🌰');
    const tile = (icon, val, color, bg, title, cap)=>`<div style="background:${bg};border-radius:18px;padding:12px 2px;text-align:center;" title="${esc(title)}"><div style="font-size:26px;line-height:1;">${icon}</div><div style="font-size:15px;font-weight:800;color:${color};margin-top:4px;">${val}</div>${cap?`<div style="font-size:14px;color:var(--ink-soft);">${cap}</div>`:''}</div>`;
    const signed = n => n==null ? '—' : (n>=0?'+':'−')+fmtMoneyShort(Math.abs(n));
    const maxM = Math.max(1, ...state.months.map(m=>Math.max(m.income,m.expense)));

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <span data-year-nav="-1" style="${navBtn}">◀</span>
        <span style="font-size:18px;font-weight:800;">🏆 ${state.year}</span>
        <span data-year-nav="1" style="${navBtn}">▶</span>
      </div>

      ${state.loading ? `<div class="loading"><div class="spinner"></div></div>` : `
        <div class="section dark" style="text-align:center;padding:22px 16px;">
          <div style="font-size:15px;color:#9CA396;">Tài sản ròng tăng/giảm cả năm</div>
          <div style="font-size:52px;line-height:1;margin-top:4px;">${tree}</div>
          <div style="font-size:38px;font-weight:900;color:#fff;line-height:1.15;margin-top:6px;">${signed(netWorthChange)}</div>
          <div style="font-size:15px;color:rgba(255,255,255,.75);margin-top:2px;" title="Tài sản ròng đầu năm → cuối năm">🌳 ${state.netWorthStart==null?'—':fmtMoneyShort(state.netWorthStart)} → ${state.netWorthEnd==null?'—':fmtMoneyShort(state.netWorthEnd)}</div>
          ${state.nwSeries.length>1 ? `<div style="margin-top:12px;">${nwLineHtml()}</div>` : ''}
        </div>

        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px;">
          ${tile('💰', fmtMoneyShort(state.totalIncome), 'var(--accent-dark)', 'var(--accent-soft)', 'Tổng thu cả năm', 'Thu')}
          ${tile('💸', fmtMoneyShort(state.totalExpense), 'var(--danger)', 'var(--danger-soft)', 'Tổng chi cả năm', 'Chi')}
          ${tile('🏦', savingsRate+'%', 'var(--gold-dark)', 'var(--gold-soft)', 'Tỷ lệ tích lũy', 'Giữ lại')}
        </div>

        <div class="section">
          <h3>📅 💰 💸</h3>
          <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:3px;align-items:end;height:120px;">
            ${state.months.map(m=>`<div title="Tháng ${m.n}" style="display:flex;gap:1px;align-items:end;height:100%;"><div style="flex:1;background:var(--accent);border-radius:3px 3px 0 0;height:${Math.round(m.income/maxM*100)}%;min-height:${m.income?2:0}px;"></div><div style="flex:1;background:var(--danger);opacity:.8;border-radius:3px 3px 0 0;height:${Math.round(m.expense/maxM*100)}%;min-height:${m.expense?2:0}px;"></div></div>`).join('')}
          </div>
          <div style="display:grid;grid-template-columns:repeat(12,1fr);gap:3px;font-size:13px;color:var(--ink-soft);text-align:center;margin-top:4px;">${state.months.map(m=>`<span>${m.n}</span>`).join('')}</div>
          <details style="margin-top:10px;">
            <summary style="cursor:pointer;font-size:15px;color:var(--ink-soft);text-align:center;list-style:none;">⋯</summary>
            <div style="margin-top:8px;">
              ${state.months.map(m=>`<div style="display:flex;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);font-size:16px;"><b style="width:34px;">T${m.n}</b><span style="flex:1;">${m.income===0 && m.expense===0 ? '—' : `💰 ${fmtMoneyShort(m.income)} · 💸 ${fmtMoneyShort(m.expense)}${m.rate!=null?` · 🏦 ${m.rate}%`:''}`}</span></div>`).join('')}
            </div>
          </details>
        </div>

        <div class="section">
          <h3>🔥 ${state.karmaAvg===null?'':`<span style="font-size:16px;color:var(--ink-soft);font-weight:600;">×${state.karmaCount}</span>`}</h3>
          ${state.karmaAvg === null
            ? `<div style="text-align:center;padding:8px 0;"><div style="font-size:48px;line-height:1;">🔥</div><a href="#thiet-lap-nhanh" class="btn btn-sm" style="display:inline-block;margin-top:12px;text-decoration:none;">➕</a></div>`
            : `<div style="display:flex;flex-direction:column;gap:10px;">
              ${HOUSES.map(h=>{
                const v = state.karmaAvg[h.key];
                const pct = v==null?0:Math.max(0,Math.min(100,v));
                const color = pct>=70?'var(--accent)':pct>=40?'var(--gold)':'var(--danger)';
                return `<div style="display:flex;align-items:center;gap:10px;" title="${esc(h.label)}">
                  <div style="width:112px;font-size:16px;font-weight:700;line-height:1.25;flex-shrink:0;white-space:nowrap;">${(HOUSE_SHORT[h.key]||['',h.label]).join(' ')}</div>
                  <div style="flex:1;height:12px;border-radius:999px;background:var(--line);overflow:hidden;"><div style="height:100%;width:${pct}%;background:${color};border-radius:999px;"></div></div>
                  <b style="min-width:30px;text-align:right;font-size:15px;color:${color};">${v==null?'—':v}</b>
                </div>`;
              }).join('')}
            </div>`}
        </div>

        <div class="section">
          <h3>🌱</h3>
          ${(state.beliefsResolved.length + state.beliefsActive.length) === 0
            ? `<div style="text-align:center;padding:8px 0;"><div style="font-size:48px;line-height:1;">🌰</div><a href="#tang-thuc" class="btn btn-sm" style="display:inline-block;margin-top:12px;text-decoration:none;">➕</a></div>`
            : `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
                ${tile('🌳', state.beliefsResolved.length, 'var(--accent-dark)', 'var(--accent-soft)', 'Đã chuyển hoá', 'Đã chuyển hoá')}
                ${tile('🌱', state.beliefsActive.length, 'var(--gold-dark)', 'var(--gold-soft)', 'Còn đang active', 'Đang làm')}
              </div>`}
        </div>

        <div class="section">
          <h3>✍️ ${state.year}</h3>
          <textarea id="tn-summary" rows="3" placeholder="Năm nay dòng tiền của bạn thay đổi thế nào? Điều đáng nhớ nhất?">${esc(state.reflectionSummary)}</textarea>
        </div>

        <div class="section">
          <h3>🎯 ${state.year+1}</h3>
          <details ${Object.keys(state.nextYearGoals).some(k=>(state.nextYearGoals[k]||'').trim())?'open':''}>
            <summary style="cursor:pointer;font-size:16px;font-weight:700;color:var(--ink-soft);text-align:center;list-style:none;">⋯ ✍️</summary>
            ${HOUSES.map(h=>`
              <div style="margin-top:10px;">
                <label style="display:block;font-size:16px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">${esc(h.label)}</label>
                <textarea data-nextyear-goal="${h.key}" placeholder="${esc(HOUSE_GOAL_ANCHOR[h.key])}">${esc(state.nextYearGoals[h.key] || '')}</textarea>
              </div>
            `).join('')}
          </details>
        </div>
        <button class="btn btn-full" style="font-size:24px;padding:12px;" id="tn-save" ${state.saving?'disabled':''}>${state.saving?'…':(state.savedMsg||'✓')}</button>
      `}
    `;
  }

  function bind(){
    container.querySelectorAll('[data-year-nav]').forEach(el=>{
      el.onclick = ()=>{ state.year += Number(el.getAttribute('data-year-nav')); load(); };
    });
    const summaryEl = container.querySelector('#tn-summary');
    if(summaryEl) summaryEl.oninput = (e)=>{ state.reflectionSummary = e.target.value; };
    container.querySelectorAll('[data-nextyear-goal]').forEach(el=>{
      el.oninput = ()=>{ state.nextYearGoals[el.getAttribute('data-nextyear-goal')] = el.value; };
    });
    const saveBtn = container.querySelector('#tn-save');
    if(saveBtn) saveBtn.onclick = save;
  }

  load();
}
window.Modules = window.Modules || {};
window.Modules['tong-ket-nam'] = { title:'Tổng Kết Năm', render };
})();
