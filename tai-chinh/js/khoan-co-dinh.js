(function(){
// Khoản cố định (tiền nhà, học phí, trả góp…): khai báo 1 lần, mỗi tháng tới ngày thì app nhắc "Ghi" 1 chạm — KHÔNG tự ghi ngầm
// (ghi nhầm/ghi trùng giữa nhiều thiết bị sẽ làm sai sổ). Danh sách lưu ở module_drafts (jsonb) để khỏi cần chạy thêm schema.
const KEY = 'khoan-co-dinh';
const TOUR_STEPS = [
  { selector: '#kc-list', title: 'Khoản cố định', text: 'Các khoản tháng nào cũng có (tiền nhà, học phí, trả góp…). Tới ngày, bấm "Ghi" là xong — không phải nhập lại từ đầu.' },
  { selector: '#kc-add', title: 'Thêm khoản mới', text: 'Chọn Chi hoặc Thu, gõ tên, số tiền và ngày trong tháng. Khoản nào đã ghi tháng này sẽ hiện ✓.' },
];

function render(container, ctx){
  const now = new Date();
  const month = isoDate(now).slice(0,7);
  const pad = n => String(n).padStart(2,'0');
  const state = {
    loading:true, items:[], done:{}, cats:[], busy:false, error:null,
    form:{ type:'expense', name:'', amount:'', label:'', day:'' }, optOpen:{}, editId:null,
  };
  const dkey = it => it.type + '|' + it.name;
  const isDue = it => Number(it.day) <= now.getDate();
  const money = n => fmtMoneyShort(n);
  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function load(){
    const [draft, ents, cats] = await Promise.all([
      loadModuleDraft(ctx, KEY),
      ctx.supabase.from('tc_finance_entries').select('description,type').eq('user_id', ctx.user.id).gte('entry_date', month + '-01'),
      ctx.supabase.from('tc_categories').select('type,label').eq('user_id', ctx.user.id).order('label'),
    ]);
    state.items = (draft && draft.items) || [];
    state.done = {}; ((ents.data)||[]).forEach(e=>{ state.done[e.type + '|' + e.description] = true; });
    state.cats = cats.data || [];
    state.loading = false; draw();
  }
  const saveItems = ()=>saveModuleDraft(ctx, KEY, { items: state.items });

  async function addItem(){
    const f = state.form; const amount = parseInt(String(f.amount).replace(/\D/g,''),10); const day = parseInt(f.day,10);
    if(!f.name.trim()){ state.error = '👆 Gõ tên khoản (vd: Tiền nhà).'; draw(); return; }
    if(!amount){ state.error = '👆 Nhập số tiền.'; draw(); return; }
    if(!(day>=1 && day<=31)){ state.error = '👆 Nhập ngày trong tháng (1–31).'; draw(); return; }
    // Đang sửa thì ghi đè đúng khoản đó (giữ id); các giao dịch ĐÃ ghi từ khoản này không đổi — chỉ khoản mẫu cho các lần ghi sau.
    const cur = state.editId && state.items.find(x=>x.id===state.editId);
    if(cur){ Object.assign(cur, { name: f.name.trim(), type: f.type, amount, label: f.label || '', day }); }
    else state.items.push({ id: Date.now().toString(36), name: f.name.trim(), type: f.type, amount, label: f.label || '', day });
    state.items.sort((a,b)=>a.day-b.day);
    state.editId = null;
    state.form = { type:f.type, name:'', amount:'', label:'', day:'' }; state.error = null;
    await saveItems(); draw();
  }
  function startEdit(id){
    const it = state.items.find(x=>x.id===id); if(!it) return;
    state.editId = id; state.error = null;
    state.form = { type:it.type, name:it.name, amount:String(it.amount), label:it.label||'', day:String(it.day) };
    draw(); const a = container.querySelector('#kc-add'); if(a) a.scrollIntoView({ behavior:'smooth', block:'start' });
  }
  function cancelEdit(){ state.editId = null; state.error = null; state.form = { type:'expense', name:'', amount:'', label:'', day:'' }; draw(); }
  async function removeItem(id){
    const it = state.items.find(x=>x.id===id); if(!it) return;
    if(!(await confirmModal(`Xóa khoản cố định “${it.name}”? Các giao dịch đã ghi vẫn giữ nguyên.`, 'Xóa'))) return;
    state.items = state.items.filter(x=>x.id!==id); await saveItems(); draw();
  }
  async function record(list){
    if(state.busy || !list.length) return;
    state.busy = true; state.error = null; draw();
    const rows = list.map(it=>({
      user_id: ctx.user.id, entry_date: `${month}-${pad(Math.min(Number(it.day), now.getDate()))}`, type: it.type, amount: it.amount,
      description: it.name, category: null, category_label: it.label || null, vibe: 'gray', vibe_reason: null,
    }));
    const { error } = await ctx.supabase.from('tc_finance_entries').insert(rows);
    state.busy = false;
    if(error){ state.error = 'Không ghi được — thử lại.'; draw(); return; }
    list.forEach(it=>{ state.done[dkey(it)] = true; }); draw();
  }

  function itemHtml(it){
    const done = !!state.done[dkey(it)]; const due = isDue(it);
    const col = it.type==='income' ? 'var(--accent)' : 'var(--danger)';
    const right = done ? `<span style="font-size:16px;font-weight:800;color:var(--accent);">✓ Đã ghi</span>`
      : due ? `<button class="btn btn-sm" data-kc-rec="${it.id}" style="margin:0;" ${state.busy?'disabled':''}>Ghi</button>`
      : `<span style="font-size:15px;color:var(--ink-soft);">chưa tới ngày</span>`;
    return `<div style="padding:12px 0;border-bottom:1px solid var(--line);">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:44px;height:44px;border-radius:14px;background:var(--accent-soft);display:flex;align-items:center;justify-content:center;font-size:25px;flex:none;">${categoryIcon(it.label||it.name, it.type)}</div>
        <div style="flex:1;min-width:0;"><div style="font-size:17px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(it.name)}</div>
          <div style="font-size:15px;color:var(--ink-soft);">Ngày ${it.day} · <b style="color:${col};">${it.type==='income'?'+':'−'}${esc(money(it.amount))}</b></div></div>
        ${right}
      </div>
      <div style="text-align:right;margin-top:4px;"><span data-kc-opt="${it.id}" style="font-size:15px;color:var(--ink-soft);cursor:pointer;">▾ Tuỳ chọn</span></div>
      ${state.optOpen[it.id] ? `<div style="text-align:right;margin-top:6px;display:flex;gap:8px;justify-content:flex-end;"><button class="btn btn-ghost btn-sm" data-kc-edit="${it.id}" style="margin:0;">✎ Sửa</button><button class="btn btn-ghost btn-sm" data-kc-del="${it.id}" style="margin:0;color:var(--danger);">🗑 Xóa</button></div>` : ''}
    </div>`;
  }

  function html(){
    if(state.loading) return `<div class="loading"><div class="spinner"></div></div>`;
    const todo = state.items.filter(it=>isDue(it) && !state.done[dkey(it)]);
    const f = state.form;
    const catList = state.cats.filter(c=>c.type===f.type).map(c=>c.label);
    const inp = 'width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font-size:17px;font-family:inherit;background:var(--input-bg);color:var(--ink);box-sizing:border-box;';
    return `
      <span class="tour-trigger" id="kc-start-tour">❓</span>
      <div style="text-align:center;margin:4px 0 14px;"><div style="font-size:44px;line-height:1;">🔁</div><div style="font-size:22px;font-weight:900;margin-top:6px;">Khoản cố định</div><div style="font-size:16px;color:var(--ink-soft);">Tháng ${esc(month.slice(5))}/${esc(month.slice(0,4))}</div></div>
      ${state.error ? `<div class="error-box" style="margin-bottom:10px;">${esc(state.error)}</div>` : ''}
      ${todo.length>1 ? `<button class="btn btn-full" id="kc-all" style="margin-bottom:12px;" ${state.busy?'disabled':''}>✓ Ghi hết ${todo.length} khoản tới hạn</button>` : ''}
      <div class="section" id="kc-list" style="padding:6px 16px;">
        ${state.items.length ? state.items.map(itemHtml).join('') : `<div style="text-align:center;padding:22px 0;color:var(--ink-soft);font-size:17px;">Chưa có khoản nào — thêm bên dưới.</div>`}
      </div>
      <div class="section" id="kc-add">
        <div style="font-size:18px;font-weight:800;margin-bottom:10px;">${state.editId?'✎ Sửa khoản':'➕ Thêm khoản'}</div>
        <div class="chips" style="margin-bottom:10px;">
          <div class="chip ${f.type==='expense'?'selected':''}" data-kc-type="expense">💸 Chi</div>
          <div class="chip ${f.type==='income'?'selected':''}" data-kc-type="income">💰 Thu</div>
        </div>
        <input type="text" id="kc-name" placeholder="Tên (vd: Tiền nhà)" value="${esc(f.name)}" style="${inp}margin-bottom:8px;">
        <div style="display:grid;grid-template-columns:1fr 110px;gap:8px;margin-bottom:8px;">
          <input type="text" inputmode="numeric" id="kc-amount" placeholder="Số tiền" value="${esc(f.amount)}" style="${inp}">
          <input type="text" inputmode="numeric" id="kc-day" placeholder="Ngày" value="${esc(f.day)}" style="${inp}">
        </div>
        <select id="kc-label" style="${inp}margin-bottom:12px;">
          <option value="">Mục (không bắt buộc)</option>
          ${catList.map(l=>`<option value="${esc(l)}" ${f.label===l?'selected':''}>${esc(l)}</option>`).join('')}
        </select>
        <button class="btn btn-full" id="kc-save" style="margin:0;">${state.editId?'✓ Lưu':'✓ Thêm'}</button>
        ${state.editId ? `<button class="btn btn-ghost btn-full" id="kc-cancel" style="margin:8px 0 0;">✕ Huỷ sửa</button>` : ''}
      </div>`;
  }

  function bind(){
    const q = s=>container.querySelector(s);
    const tour = q('#kc-start-tour'); if(tour) tour.onclick = ()=>window.startPageTour(TOUR_STEPS);
    container.querySelectorAll('[data-kc-type]').forEach(el=>{ el.onclick = ()=>{ state.form.type = el.getAttribute('data-kc-type'); state.form.label = ''; draw(); }; });
    container.querySelectorAll('[data-kc-rec]').forEach(el=>{ el.onclick = ()=>record(state.items.filter(x=>x.id===el.getAttribute('data-kc-rec'))); });
    container.querySelectorAll('[data-kc-opt]').forEach(el=>{ el.onclick = ()=>{ const id = el.getAttribute('data-kc-opt'); state.optOpen[id] = !state.optOpen[id]; draw(); }; });
    container.querySelectorAll('[data-kc-edit]').forEach(el=>{ el.onclick = ()=>startEdit(el.getAttribute('data-kc-edit')); });
    const kcc = q('#kc-cancel'); if(kcc) kcc.onclick = cancelEdit;
    container.querySelectorAll('[data-kc-del]').forEach(el=>{ el.onclick = ()=>removeItem(el.getAttribute('data-kc-del')); });
    const all = q('#kc-all'); if(all) all.onclick = ()=>record(state.items.filter(it=>isDue(it) && !state.done[dkey(it)]));
    const bindIn = (sel, k)=>{ const el = q(sel); if(el) el.oninput = e=>{ state.form[k] = e.target.value; }; };
    bindIn('#kc-name','name'); bindIn('#kc-amount','amount'); bindIn('#kc-day','day');
    const lab = q('#kc-label'); if(lab) lab.onchange = e=>{ state.form.label = e.target.value; };
    const sv = q('#kc-save'); if(sv) sv.onclick = addItem;
  }

  load();
}

window.Modules = window.Modules || {};
window.Modules['khoan-co-dinh'] = { title:'Khoản cố định', render };
})();
