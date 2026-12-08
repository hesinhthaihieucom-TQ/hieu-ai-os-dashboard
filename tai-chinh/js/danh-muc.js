(function(){
// "Quản Lý Danh Mục" — màn thiết lập danh mục thu/chi 1 LẦN, KHÔNG hiện trong sidebar (giống
// trang-chu/tai-khoan, xem NAV ở app-shell.js) — vào qua link "Quản lý danh mục →" ở Ghi Chép Hàng
// Ngày và ở Ngân sách (Mục Tiêu & Cam Kết). 2026-08-24, góp ý Quỳnh: "muốn danh mục là thiết lập ban
// đầu, không phải chọn lúc ghi — để làm ngân sách thì theo đúng cái của người ta luôn". Mỗi danh mục
// CHI TIÊU gắn sẵn CP cố định/CP biến đổi (không ép Tài sản/Tiêu sản, xem lý do ở util.js
// SUGGESTED_EXPENSE_CLASSIFICATION) để ghi-chep.js tự điền sẵn "Phân loại (kế toán)" khi chọn danh
// mục đó, đỡ phải chọn lại mỗi lần.
const CLASSIFICATION_OPTIONS = [
  { key:'cp_co_dinh', label:'CP cố định' },
  { key:'cp_bien_doi', label:'CP biến đổi' },
];

function render(container, ctx){
  const state = {
    loading: true,
    categories: [],
    tab: 'expense', // 'expense' | 'income'
    newLabel: '',
    newClassification: 'cp_bien_doi',
    saving: false,
    error: null,
    sheetId: null, adding: false,
    renameVal: '', mv: null, // mv = đang hỏi chuyển giao dịch của danh mục sắp xoá sang đâu
  };

  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function load(){
    state.loading = true; draw();
    await ensureCategoriesSeeded(ctx);
    const { data } = await ctx.supabase.from('tc_categories').select('*')
      .eq('user_id', ctx.user.id).order('type').order('label');
    state.categories = data || [];
    state.loading = false;
    draw();
  }

  async function addCategory(){
    const label = state.newLabel.trim();
    if(!label){ state.error = 'Nhập tên danh mục trước.'; draw(); return; }
    if(state.categories.some(c=>c.type===state.tab && c.label.toLowerCase()===label.toLowerCase())){
      state.error = 'Danh mục này đã có rồi.'; draw(); return;
    }
    state.saving = true; state.error = null; draw();
    const { error } = await ctx.supabase.from('tc_categories').insert({
      user_id: ctx.user.id, type: state.tab, label,
      default_classification: state.tab==='expense' ? state.newClassification : null,
    });
    state.saving = false;
    if(error){ state.error = 'Không lưu được — thử lại.'; draw(); return; }
    state.newLabel = '';
    await load();
  }

  async function updateClassification(id, classification){
    await ctx.supabase.from('tc_categories').update({ default_classification: classification }).eq('id', id);
    await load();
  }

  // Khoản cố định (khoan-co-dinh.js) lưu nhãn danh mục trong module_drafts nên cũng phải đổi theo, không thì "Ghi" ra mục đã xoá.
  async function remapRecurring(oldLabel, newLabel, type){
    try{
      const d = await loadModuleDraft(ctx, 'khoan-co-dinh');
      if(!d || !Array.isArray(d.items)) return;
      let ch = false;
      d.items.forEach(it=>{ if(it.label===oldLabel && it.type===type){ it.label = newLabel || ''; ch = true; } });
      if(ch) await saveModuleDraft(ctx, 'khoan-co-dinh', d);
    }catch(e){}
  }
  // Ngân sách (tc_budgets) theo tên mục: chuyển hạn mức sang mục mới nếu mục đó chưa có hạn mức tháng ấy, rồi bỏ dòng cũ.
  async function remapBudgets(oldLabel, newLabel){
    const { data: olds } = await ctx.supabase.from('tc_budgets').select('month,limit_amount').eq('user_id', ctx.user.id).eq('category_label', oldLabel);
    if(!olds || !olds.length) return;
    if(newLabel){
      const { data: have } = await ctx.supabase.from('tc_budgets').select('month').eq('user_id', ctx.user.id).eq('category_label', newLabel);
      const taken = new Set((have||[]).map(x=>x.month));
      const rows = olds.filter(o=>!taken.has(o.month)).map(o=>({ user_id: ctx.user.id, month:o.month, category_label:newLabel, limit_amount:o.limit_amount }));
      if(rows.length) await ctx.supabase.from('tc_budgets').insert(rows);
    }
    await ctx.supabase.from('tc_budgets').delete().eq('user_id', ctx.user.id).eq('category_label', oldLabel);
  }

  async function renameCategory(id, newLabelRaw){
    const c = state.categories.find(x=>x.id===id); if(!c) return;
    const label = (newLabelRaw||'').trim();
    if(!label || label===c.label) return;
    if(state.categories.some(x=>x.type===c.type && x.id!==c.id && x.label.toLowerCase()===label.toLowerCase())){ state.error = 'Tên này đã có rồi.'; state.sheetId = id; draw(); return; }
    const { error } = await ctx.supabase.from('tc_categories').update({ label }).eq('id', id);
    if(error){ state.error = 'Không đổi được tên — thử lại.'; state.sheetId = id; draw(); return; }
    // Các giao dịch đã ghi mang tên cũ phải đổi theo, không thì tách ra thành 1 mục "ma" không còn trong danh sách.
    await ctx.supabase.from('tc_finance_entries').update({ category_label: label }).eq('user_id', ctx.user.id).eq('type', c.type).eq('category_label', c.label);
    await remapBudgets(c.label, label); await remapRecurring(c.label, label, c.type);
    state.error = null; state.sheetId = null; await load();
  }

  async function deleteCategory(id, label){
    const c = state.categories.find(x=>x.id===id); if(!c) return;
    const { count } = await ctx.supabase.from('tc_finance_entries').select('id', { count:'exact', head:true }).eq('user_id', ctx.user.id).eq('type', c.type).eq('category_label', c.label);
    if(!count){
      const ok = await confirmModal(`Xoá danh mục "${label}"? Chưa có giao dịch nào dùng mục này.`);
      if(!ok) return;
      await remapBudgets(c.label, ''); await remapRecurring(c.label, '', c.type);
      await ctx.supabase.from('tc_categories').delete().eq('id', id);
      await load(); return;
    }
    // Có giao dịch đã chọn mục này → hỏi chuyển sang đâu (Quỳnh 08/12), không để chúng mồ côi.
    state.mv = { id, label:c.label, type:c.type, count, custom:false, busy:false };
    draw();
  }
  async function moveAndDelete(target){
    const m = state.mv; if(!m || m.busy) return;
    m.busy = true; draw();
    if(target){
      const { error } = await ctx.supabase.from('tc_finance_entries').update({ category_label: target }).eq('user_id', ctx.user.id).eq('type', m.type).eq('category_label', m.label);
      if(error){ m.busy = false; state.error = 'Không chuyển được — thử lại.'; draw(); return; }
      if(!state.categories.some(x=>x.type===m.type && x.label===target)){
        await ctx.supabase.from('tc_categories').insert({ user_id: ctx.user.id, type: m.type, label: target, default_classification: m.type==='expense' ? 'cp_bien_doi' : null });
      }
    }
    await remapBudgets(m.label, target||''); await remapRecurring(m.label, target||'', m.type);
    await ctx.supabase.from('tc_categories').delete().eq('id', m.id);
    state.mv = null; state.error = null; await load();
  }

  function bubbleHtml(c){
    const col = categoryColor(c.label);
    const ic = categoryIcon(c.label, c.type);
    const inner = ic==='🧾' ? `<span style="color:#fff;font-weight:900;font-size:26px;">${esc(String(c.label).trim().charAt(0).toUpperCase())}</span>` : ic;
    const badge = c.type==='expense' ? (c.default_classification==='cp_co_dinh' ? '🔒' : c.default_classification==='cp_bien_doi' ? '🔄' : '') : '';
    return `<div class="gc-bub" data-cat="${c.id}" style="flex:none;position:relative;"><i style="background:${ic==='🧾'?col:col+'26'};">${inner}</i>${badge?`<span style="position:absolute;top:-2px;right:6px;font-size:16px;">${badge}</span>`:''}<b>${esc(c.label)}</b></div>`;
  }

  function html(){
    const list = state.categories.filter(c=>c.type===state.tab);
    const sel = state.categories.find(c=>c.id===state.sheetId);
    return `
      <div class="seg">${[['expense','💸'],['income','💰'],['tich_luy','🏦']].map(([k,ic])=>`<div class="${state.tab===k?'on':''}" data-tab="${k}">${ic}</div>`).join('')}</div>
      ${state.tab==='tich_luy' ? `<div id="dm-tich-luy-sub" style="margin-bottom:20px;"></div>` : state.loading ? `<div class="loading"><div class="spinner"></div></div>` : `
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px 6px;">
          ${list.map(bubbleHtml).join('')}
          <div class="gc-bub" id="dm-open-add" style="flex:none;"><i style="background:var(--line);color:var(--ink-soft);">➕</i><b>Thêm</b></div>
        </div>
        ${state.tab==='expense' ? `<div style="text-align:center;font-size:16px;color:var(--ink-soft);margin-top:18px;">🔒 cố định · 🔄 biến đổi</div>` : ''}
      `}

      <div class="gc-sheet ${sel?'open':''}"><div class="gc-sheet-in">
        <div class="gc-sheet-head"><b>${sel?esc(categoryIcon(sel.label, sel.type))+' '+esc(sel.label):''}</b><span class="gc-x" data-close="1">✕</span></div>
        ${sel && sel.type==='expense' ? `<div class="step-tiles" style="margin-bottom:12px;">${CLASSIFICATION_OPTIONS.map(o=>`<div class="step-tile v ${sel.default_classification===o.key?'selected':''}" data-set-class="${o.key}"><i>${o.key==='cp_co_dinh'?'🔒':'🔄'}</i><span>${o.label}</span></div>`).join('')}</div>` : ''}
        ${sel ? `<div style="display:flex;gap:8px;margin-bottom:12px;"><input type="text" id="dm-rename" value="${esc(state.renameVal)}" placeholder="Tên danh mục" autocomplete="off" class="step-text" style="flex:1;min-width:0;font-weight:700;"><button class="btn" id="dm-rename-ok" style="margin:0;flex:none;">✓ Đổi tên</button></div>` : ''}
        ${sel && state.error ? `<div class="error-box" style="margin:0 0 10px;">${esc(state.error)}</div>` : ''}
        <button class="btn-ghost btn btn-full" id="dm-del" style="margin:0;font-size:20px;color:var(--danger);">🗑️ Xoá</button>
      </div></div>

      ${state.mv ? (()=>{ const m = state.mv; const others = state.categories.filter(c=>c.type===m.type && c.id!==m.id).map(c=>c.label); if(m.type==='expense' && !others.includes('Khác')) others.push('Khác'); if(m.type==='income' && !others.includes('Khác')) others.push('Khác');
        return `<div class="gc-sheet open"><div class="gc-sheet-in">
          <div class="gc-sheet-head"><b style="font-size:20px;">Xoá "${esc(m.label)}"</b><span class="gc-x" data-mv-close="1">✕</span></div>
          <div style="font-size:17px;line-height:1.5;margin:0 0 14px;">Có <b>${m.count}</b> giao dịch đang ở mục này. Chuyển chúng sang mục nào?</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px 4px;">
            ${others.map(l=>{ const col = categoryColor(l); return `<div class="gc-bub" data-mv-to="${esc(l)}" style="flex:none;"><i style="background:${col}26;">${categoryIcon(l,m.type)}</i><b>${esc(l)}</b></div>`; }).join('')}
          </div>
          ${state.error ? `<div class="error-box" style="margin:12px 0 0;">${esc(state.error)}</div>` : ''}
          <button class="btn btn-ghost btn-full" id="mv-keep" style="margin:16px 0 0;" ${m.busy?'disabled':''}>Không chuyển, giữ nguyên tên cũ trên giao dịch</button>
        </div></div>`; })() : ''}

      <div class="gc-sheet ${state.adding?'open':''}"><div class="gc-sheet-in">
        <div class="gc-sheet-head"><b>➕</b><span class="gc-x" data-close="1">✕</span></div>
        <input type="text" id="dm-new-label" value="${esc(state.newLabel)}" placeholder="Tên danh mục mới" class="step-text" style="margin-bottom:12px;font-weight:700;">
        ${state.tab==='expense' ? `<div class="step-tiles" style="margin-bottom:12px;">${CLASSIFICATION_OPTIONS.map(o=>`<div class="step-tile v ${state.newClassification===o.key?'selected':''}" data-new-class="${o.key}"><i>${o.key==='cp_co_dinh'?'🔒':'🔄'}</i><span>${o.label}</span></div>`).join('')}</div>` : ''}
        ${state.error ? `<div class="error-box" style="margin:0 0 10px;">${esc(state.error)}</div>` : ''}
        <button class="btn btn-full" id="dm-add" style="margin:0;" ${state.saving?'disabled':''}>${state.saving?'…':'✓ Thêm'}</button>
      </div></div>
    `;
  }

  function bind(){
    container.querySelectorAll('[data-tab]').forEach(el=>{
      el.onclick = ()=>{ state.tab = el.getAttribute('data-tab'); state.error = null; draw(); };
    });
    // "Tích Lũy" là 1 tab TẠI ĐÂY (module key tên "tich-luy", state.tab/DB dùng "tich_luy" khớp check constraint).
    const tichLuySub = container.querySelector('#dm-tich-luy-sub');
    if(tichLuySub && window.Modules && window.Modules['tich-luy']) window.Modules['tich-luy'].render(tichLuySub, ctx);
    container.querySelectorAll('[data-cat]').forEach(el=>{ el.onclick = ()=>{ state.sheetId = el.getAttribute('data-cat'); const c = state.categories.find(x=>x.id===state.sheetId); state.renameVal = c ? c.label : ''; state.error = null; draw(); }; });
    const rn = container.querySelector('#dm-rename'); if(rn) rn.oninput = e=>{ state.renameVal = e.target.value; };
    const rnOk = container.querySelector('#dm-rename-ok'); if(rnOk) rnOk.onclick = ()=>renameCategory(state.sheetId, state.renameVal);
    container.querySelectorAll('[data-mv-to]').forEach(el=>{ el.onclick = ()=>moveAndDelete(el.getAttribute('data-mv-to')); });
    const mvKeep = container.querySelector('#mv-keep'); if(mvKeep) mvKeep.onclick = ()=>moveAndDelete(null);
    container.querySelectorAll('[data-mv-close]').forEach(el=>{ el.onclick = ()=>{ state.mv = null; state.error = null; draw(); }; });
    const openAdd = container.querySelector('#dm-open-add');
    if(openAdd) openAdd.onclick = ()=>{ state.adding = true; state.error = null; draw(); };
    container.querySelectorAll('[data-close]').forEach(el=>{ el.onclick = ()=>{ state.sheetId = null; state.adding = false; draw(); }; });
    container.querySelectorAll('[data-set-class]').forEach(el=>{
      el.onclick = async ()=>{ const id = state.sheetId; state.sheetId = null; await updateClassification(id, el.getAttribute('data-set-class')); };
    });
    const del = container.querySelector('#dm-del');
    if(del) del.onclick = async ()=>{ const c = state.categories.find(x=>x.id===state.sheetId); state.sheetId = null; if(c) await deleteCategory(c.id, c.label); else draw(); };
    container.querySelectorAll('[data-new-class]').forEach(el=>{ el.onclick = ()=>{ state.newClassification = el.getAttribute('data-new-class'); draw(); }; });
    const newLabelEl = container.querySelector('#dm-new-label');
    if(newLabelEl) newLabelEl.oninput = (e)=>{ state.newLabel = e.target.value; };
    const addBtn = container.querySelector('#dm-add');
    if(addBtn) addBtn.onclick = async ()=>{ await addCategory(); if(!state.error) state.adding = false; draw(); };
  }

  load();
}

window.Modules = window.Modules || {};
window.Modules['danh-muc'] = { title:'Danh Mục', render };
})();
