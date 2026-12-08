(function(){
// "Hạt Giống Phước - Nghiệp" (trước gọi "Tàng Thức", đổi tên 2026-08-22) — Sổ Niềm Tin Cũ Về Tiền,
// ứng với tầng Tàng Thức trong triết lý 4 tầng Tàng Thức -> Tâm Thức -> Tiềm Thức -> Ý Thức (xem
// glossaryWrap 'tang_thuc' ở util.js) — mỗi niềm tin cũ là 1 "hạt giống" Phước hoặc Nghiệp đã gieo
// từ ký ức/tuổi thơ. KHÔNG dùng AI để đoán/gợi ý niềm tin thay thế — người dùng tự viết cả niềm tin
// cũ lẫn niềm tin mới, đúng tinh thần "tự nhận diện" xuyên suốt app (giống Tiếng Lòng, Nhật Ký Rắc Rối).
const TOUR_STEPS = [
  { selector: '.seg', title: '2 phần', text: '➕ Ghi 1 niềm tin cũ về tiền (3 bước ngắn) · 🌳 Sổ niềm tin đã ghi — đánh dấu "đã chuyển hoá" khi không còn bị nó chi phối.' },
];

const REFRAME_PROMPTS = [
  'Niềm tin này đã từng bảo vệ bạn thế nào trong quá khứ — dù giờ có thể không còn cần thiết nữa?',
  'Nếu niềm tin này KHÔNG đúng, hôm nay bạn sẽ hành xử với tiền khác đi thế nào?',
  'Niềm tin này có thật sự LÀ BẠN, hay chỉ là thứ bạn học được từ người khác lúc còn nhỏ?',
  'Bạn có sẵn sàng thử sống 1 tuần NHƯ THỂ niềm tin mới bên dưới là đúng, xem điều gì thay đổi?',
];
const NUT_CHAN_LABELS = {
  1: 'Nút Chặn #1 — Khi thấy người khác nhận tiền',
  2: 'Nút Chặn #2 — Khi chính mình nhận tiền',
  3: 'Nút Chặn #3 — Khi chính mình chi tiền',
  4: 'Nút Chặn #4 — Khi thấy người khác chi tiền',
};
// Gợi ý sự kiện gốc thường gặp + PHÂN TÍCH SẴN (không bắt người dùng tự chẩn đoán "đứa trẻ nào bị
// tổn thương" — góp ý 2026-08-22: app phải là bên phân tích, người dùng chỉ cần chọn/mô tả đúng sự
// kiện họ nhớ). Bấm 1 gợi ý sẽ điền sẵn vào ô sự kiện (sửa lại được) + hiện luôn phân tích tương ứng.
const ORIGIN_EVENT_PATTERNS = [
  { key:'cai_nhau', icon:'👂', short:'Bố mẹ cãi nhau vì tiền', label:'Nghe bố mẹ cãi nhau/than thở về tiền', seed:'Hồi nhỏ hay nghe bố mẹ cãi nhau hoặc than thở vì thiếu tiền.', analysis:'Bạn học được rằng tiền gắn liền với xung đột, bất an trong gia đình — lớn lên dễ né tránh nói chuyện tiền bạc thẳng thắn, hoặc thấy căng thẳng mỗi khi phải bàn chuyện tài chính với người thân.' },
  { key:'so_sanh_ngheo', icon:'😔', short:'Bị so sánh vì nghèo', label:'Bị so sánh/chê bai vì gia đình nghèo hơn người khác', seed:'Bị so sánh hoặc chê bai vì nhà mình nghèo hơn bạn bè/họ hàng.', analysis:'Bạn học được rằng thiếu tiền đồng nghĩa với xấu hổ, kém cỏi — lớn lên dễ tích tiền hoặc mua sắm để chứng minh giá trị bản thân, thay vì vì nhu cầu hay mục đích thật.' },
  { key:'vo_no', icon:'💥', short:'Người thân vỡ nợ', label:'Chứng kiến người thân vỡ nợ/mất trắng vì tiền', seed:'Chứng kiến người thân trong nhà vỡ nợ hoặc mất trắng tài sản.', analysis:'Bạn học được rằng tiền có thể biến mất bất cứ lúc nào — lớn lên dễ ôm giữ quá mức, sợ chi tiêu, khó tin vào sự an toàn tài chính dù hiện tại đang ổn định.' },
  { key:'bi_trach_mang', icon:'😠', short:'Bị mắng vì tiêu tiền', label:'Bị trách mắng/phạt vì tiêu tiền sai ý người lớn', seed:'Từng bị trách mắng hoặc phạt vì tiêu tiền không đúng ý bố mẹ.', analysis:'Bạn học được rằng chi tiền dễ bị phán xét hoặc trừng phạt — lớn lên dễ thấy tội lỗi mỗi khi chi cho bản thân, dù đó là nhu cầu chính đáng.' },
  { key:'phai_nhin', icon:'🍚', short:'Phải nhịn nhường người khác', label:'Phải nhịn/thiếu thốn để nhường cho người khác trong nhà', seed:'Từng phải nhịn hoặc thiếu thốn để nhường phần cho anh chị em/người khác trong nhà.', analysis:'Bạn học được rằng nhu cầu của mình không quan trọng bằng người khác — lớn lên dễ hy sinh tài chính bản thân quá mức, hoặc áy náy khi giữ tiền lại cho chính mình.' },
  { key:'tien_dieu_kien', icon:'🔗', short:'Cho tiền kèm điều kiện', label:'Được cho tiền đi kèm điều kiện/áp lực phải nghe lời', seed:'Được cho tiền nhưng luôn đi kèm điều kiện hoặc áp lực phải nghe lời.', analysis:'Bạn học được rằng tiền gắn liền với sự kiểm soát — lớn lên dễ khó chịu khi phải phụ thuộc tài chính vào ai, hoặc ngược lại, dùng tiền để kiểm soát người khác.' },
];

function render(container, ctx){
  const state = {
    loading: true,
    beliefs: [],
    form: { belief_text:'', origin_note:'', linked_nut_chan:null },
    selectedOriginPattern: null,
    saving: false,
    lastReframe: '',
    justAddedId: null,
    newBeliefDraft: '',
    incomingContext: null,
    tab: 'add', step: 0, newBeliefId: null, openId: null,
    editId: null, editForm: { belief_text:'', origin_note:'', linked_nut_chan:null }, // sửa niềm tin đã ghi (Quỳnh 08/12: chỗ cần sửa phải cho sửa)
  };
  const DRAFT_KEY = 'tang-thuc';
  function persistDraft(){ saveModuleDraft(ctx, DRAFT_KEY, { form: state.form, selectedOriginPattern: state.selectedOriginPattern }); }

  // Đến từ nút "Ghi niềm tin gốc..." ở kết quả Chấm Điểm Nghiệp Tiền — 1 điều hướng chủ động luôn
  // thắng, nên đọc và xoá ngay window.Pending* (đúng quy ước dùng ở nhan-hieu/js/cham-diem-hook.js).
  // Điều hướng chủ động này LUÔN thắng draft cũ (xem load() bên dưới) — đúng quy ước chung của app.
  if(window.PendingTangThucContext){
    state.incomingContext = window.PendingTangThucContext;
    state.form.linked_nut_chan = state.incomingContext.nutChan;
    if(state.incomingContext.justSaved) state.tab = 'book';
    window.PendingTangThucContext = null;
  }

  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function load(){
    state.loading = true; draw();
    const { data } = await ctx.supabase.from('tc_core_beliefs')
      .select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:false });
    state.beliefs = data || [];
    // Đang gõ dở 1 niềm tin mà lỡ bấm sang màn khác thì không được mất — trừ khi vừa đến từ 1 điều
    // hướng chủ động (Pending* ở trên), lúc đó ngữ cảnh mới luôn thắng draft cũ (góp ý Quỳnh 2026-08-22).
    if(!state.incomingContext){
      const draft = await loadModuleDraft(ctx, DRAFT_KEY);
      if(draft){
        if(draft.form) Object.assign(state.form, draft.form);
        if(draft.selectedOriginPattern) state.selectedOriginPattern = draft.selectedOriginPattern;
      }
    }
    state.loading = false;
    draw();
  }

  async function submitBelief(){
    const text = state.form.belief_text.trim();
    if(!text) return;
    state.saving = true; draw();
    const { data } = await ctx.supabase.from('tc_core_beliefs').insert({
      user_id: ctx.user.id,
      belief_text: text,
      origin_note: state.form.origin_note.trim() || null,
      linked_nut_chan: state.form.linked_nut_chan,
    }).select().maybeSingle();
    state.lastReframe = REFRAME_PROMPTS[Math.floor(Math.random()*REFRAME_PROMPTS.length)];
    state.justAddedId = data ? data.id : null;
    state.newBeliefDraft = '';
    state.form = { belief_text:'', origin_note:'', linked_nut_chan:null };
    state.selectedOriginPattern = null;
    state.saving = false;
    state.step = 0;
    state.newBeliefId = state.justAddedId; // sang màn viết niềm tin MỚI ngay
    await clearModuleDraft(ctx, DRAFT_KEY);
    await load();
  }

  async function saveNewBelief(id){
    const text = state.newBeliefDraft.trim();
    if(!text) return;
    await ctx.supabase.from('tc_core_beliefs').update({ new_belief: text, updated_at: new Date().toISOString() }).eq('id', id);
    state.justAddedId = null; state.newBeliefId = null; state.tab = 'book';
    state.newBeliefDraft = '';
    await load();
  }

  // Bấm lại để bỏ "đã chuyển hoá" — trước bấm nhầm ✅ là không lấy lại được (điểm Trụ 4 ở Chấm Điểm đọc cột này).
  async function markResolved(id, resolved){
    await ctx.supabase.from('tc_core_beliefs').update({ still_active: !resolved, updated_at: new Date().toISOString() }).eq('id', id);
    await load();
  }
  async function saveEditBelief(){
    const f = state.editForm, text = f.belief_text.trim(); if(!state.editId || !text) return;
    await ctx.supabase.from('tc_core_beliefs').update({ belief_text: text, origin_note: f.origin_note.trim() || null, linked_nut_chan: f.linked_nut_chan, updated_at: new Date().toISOString() }).eq('id', state.editId);
    state.editId = null; await load();
  }

  async function deleteBelief(id){
    const ok = await confirmModal('Xoá niềm tin này khỏi sổ?');
    if(!ok) return;
    await ctx.supabase.from('tc_core_beliefs').delete().eq('id', id);
    await load();
  }

  const NUT_ICONS = { 1:['👀','Thấy người khác nhận tiền'], 2:['🤲','Chính mình nhận tiền'], 3:['💸','Chính mình chi tiền'], 4:['🛍️','Thấy người khác chi tiền'] };

  function beliefEditHtml(b){
    const f = state.editForm;
    const inp = 'width:100%;box-sizing:border-box;padding:12px 14px;border:1px solid var(--line);border-radius:14px;font-size:17px;font-family:inherit;background:var(--input-bg);color:var(--ink);';
    const lab = t=>`<div style="font-size:15px;font-weight:800;color:var(--ink-soft);margin:12px 0 6px;">${t}</div>`;
    return `
      <div class="card" style="margin-bottom:10px;padding:14px;outline:2px solid var(--accent);">
        ${lab('🌰 Niềm tin cũ')}<textarea id="tt-ed-belief" rows="3" style="${inp}">${esc(f.belief_text)}</textarea>
        ${lab('💭 Chuyện khiến bạn tin vậy')}<textarea id="tt-ed-origin" rows="2" placeholder="Không bắt buộc" style="${inp}">${esc(f.origin_note)}</textarea>
        ${lab('📍 Hiện rõ nhất khi nào')}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">${[1,2,3,4].map(n=>`<div data-tt-ed-nut="${n}" style="cursor:pointer;padding:10px 8px;border-radius:14px;font-size:15px;text-align:center;border:2px solid ${f.linked_nut_chan===n?'var(--accent)':'var(--line)'};background:${f.linked_nut_chan===n?'var(--accent-soft)':'var(--panel)'};">${NUT_ICONS[n][0]} ${NUT_ICONS[n][1]}</div>`).join('')}</div>
        <div style="display:flex;gap:8px;margin-top:14px;"><button class="btn btn-ghost" id="tt-ed-cancel" style="margin:0;flex:none;">✕ Huỷ</button><button class="btn btn-full" id="tt-ed-save" style="margin:0;">✓ Lưu</button></div>
      </div>`;
  }

  function beliefCardHtml(b){
    if(state.editId === b.id) return beliefEditHtml(b);
    const open = state.openId === b.id;
    const act = (attr, ic, t, col)=>`<div class="btn-ghost btn" ${attr}="${b.id}" style="margin:0;padding:8px 0;text-align:center;line-height:1.2;"><div style="font-size:22px;">${ic}</div><div style="font-size:14px;font-weight:700;color:${col||'var(--ink-soft)'};">${t}</div></div>`;
    return `
      <div class="card" style="margin-bottom:10px;padding:14px;">
        <div style="display:flex;gap:10px;align-items:flex-start;">
          <div style="font-size:30px;flex-shrink:0;">${b.still_active?'🌰':'🌳'}</div>
          <div style="flex:1;min-width:0;font-size:17px;font-weight:700;line-height:1.4;">“${esc(b.belief_text)}”
            ${b.new_belief?`<div style="font-weight:500;color:var(--accent-dark);font-size:16px;margin-top:6px;">🌱 ${esc(b.new_belief)}</div>`:''}
          </div>
          ${b.linked_nut_chan?`<span title="${esc(NUT_CHAN_LABELS[b.linked_nut_chan])}" style="font-size:24px;">${NUT_ICONS[b.linked_nut_chan][0]}</span>`:''}
        </div>
        <div style="text-align:center;margin-top:8px;"><span style="color:var(--accent);font-size:16px;font-weight:700;cursor:pointer;" data-open-belief="${b.id}">${open?'▾':'▸'} Tuỳ chọn</span></div>
        ${open ? `
          ${b.origin_note?`<div style="font-size:16px;color:var(--ink-soft);margin-top:8px;">💭 ${esc(b.origin_note)}</div>`:''}
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
            ${act('data-write-new','🌱', b.new_belief?'Sửa niềm tin mới':'Viết niềm tin mới')}
            ${act('data-edit-belief','✏️','Sửa')}
            ${b.still_active ? act('data-resolve','✅','Đã chuyển hoá') : act('data-unresolve','↩','Chưa chuyển hoá')}
            ${act('data-delete-belief','🗑️','Xoá','var(--danger)')}
          </div>` : ''}
      </div>`;
  }

  function addStepHtml(){
    const base = { id:'tt-step', index:state.step, total:3, onBack: state.step>0 };
    if(state.step === 0){
      const ctxLine = state.incomingContext && !state.incomingContext.justSaved ? `<div class="step-sub">Khâu yếu nhất: <b>${esc(state.incomingContext.areaLabel)}</b></div>` : '';
      return stepShellHtml({ ...base,
        body: `<div class="step-ico sm">🌰</div><div class="step-q">Niềm tin cũ về tiền của bạn?</div>${ctxLine}
          <textarea class="step-text" id="tt2-belief" rows="4" placeholder="VD: Tiền là thứ khó kiếm, phải vất vả cả đời...">${esc(state.form.belief_text)}</textarea>`,
        footer: `<button class="btn" id="tt-next">Tiếp ▶</button>` });
    }
    if(state.step === 1){
      return stepShellHtml({ ...base,
        body: `<div class="step-ico sm">💭</div><div class="step-q">Chuyện gì đã khiến bạn tin vậy?</div>
          <div class="step-tiles">${ORIGIN_EVENT_PATTERNS.map(p=>`<div class="step-tile v wrap ${state.selectedOriginPattern===p.key?'selected':''}" data-origin-pattern="${p.key}" title="${esc(p.analysis)}"><i>${p.icon}</i><span>${esc(p.short)}</span></div>`).join('')}</div>`,
        footer: `<button class="btn" id="tt-next">${state.form.origin_note.trim()?'Tiếp ▶':'Bỏ qua ▶'}</button>` });
    }
    return stepShellHtml({ ...base,
      body: `<div class="step-ico sm">📍</div><div class="step-q">Hiện rõ nhất khi nào?</div>
        <div class="step-tiles">${[1,2,3,4].map(n=>`<div class="step-tile v wrap ${state.form.linked_nut_chan===n?'selected':''}" data-nutchan="${n}"><i>${NUT_ICONS[n][0]}</i><span>${NUT_ICONS[n][1]}</span></div>`).join('')}</div>`,
      footer: `<button class="btn" id="tt2-submit" ${state.saving?'disabled':''}>${state.saving?'…':'✓ Ghi lại'}</button>` });
  }

  function newBeliefHtml(){
    const b = state.beliefs.find(x=>x.id===state.newBeliefId);
    return stepShellHtml({ id:'tt-new', index:0, total:1, onBack:true,
      body: `<div class="step-ico sm">🌱</div><div class="step-q">Niềm tin MỚI muốn thay vào?</div>
        <div class="step-sub">💛 ${esc(state.lastReframe || REFRAME_PROMPTS[0])}</div>
        <textarea class="step-text" id="tt-newbelief" rows="3" placeholder="VD: Tiền đến với tôi dễ dàng khi tôi tạo ra giá trị thật...">${esc(state.newBeliefDraft)}</textarea>`,
      footer: `<button class="btn" id="tt-save-new">✓ Lưu</button><button class="btn btn-ghost" id="tt-skip-new" style="flex:0 0 auto;padding:14px 18px;">Để sau</button>` });
  }

  function html(){
    const tour = `<span class="tour-trigger" id="tt2-start-tour">❓</span>`;
    if(state.loading) return tour + `<div class="loading"><div class="spinner"></div></div>`;
    if(state.newBeliefId) return tour + newBeliefHtml();
    return `${tour}
      <div class="seg">${[['add','➕'],['book','🌳']].map(([k,ic])=>`<div class="${state.tab===k?'on':''}" data-tt-tab="${k}">${ic}${k==='book'?` <span style="font-size:16px;font-weight:800;">${state.beliefs.length}</span>`:''}</div>`).join('')}</div>
      ${state.tab==='add' ? addStepHtml() : (state.incomingContext && state.incomingContext.justSaved ? `<div class="hint-box" style="margin-top:0;margin-bottom:12px;">✓ Đã lưu 1 hạt giống về <b>${esc(state.incomingContext.areaLabel)}</b> — sửa lại cho đúng cảm nhận của bạn.</div>` : '') + (state.beliefs.length ? state.beliefs.map(beliefCardHtml).join('') : `<div style="text-align:center;padding:40px 0;"><div style="font-size:64px;">🌰</div></div>`)}`;
  }

  function bind(){
    const tourBtn = container.querySelector('#tt2-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(TOUR_STEPS);
    container.querySelectorAll('[data-tt-tab]').forEach(el=>{ el.onclick = ()=>{ state.tab = el.getAttribute('data-tt-tab'); draw(); }; });
    const back = container.querySelector('#st-back');
    if(back) back.onclick = ()=>{ if(state.newBeliefId){ state.newBeliefId = null; state.tab = 'book'; } else state.step--; draw(); };

    const beliefEl = container.querySelector('#tt2-belief');
    if(beliefEl) beliefEl.oninput = (e)=>{ state.form.belief_text = e.target.value; persistDraft(); };
    const nextBtn = container.querySelector('#tt-next');
    if(nextBtn) nextBtn.onclick = ()=>{ if(state.step === 0 && !state.form.belief_text.trim()) return; state.step++; draw(); };
    container.querySelectorAll('[data-origin-pattern]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-origin-pattern');
        state.selectedOriginPattern = key;
        state.form.origin_note = ORIGIN_EVENT_PATTERNS.find(p=>p.key===key).seed;
        persistDraft(); state.step++; draw();
      };
    });
    container.querySelectorAll('[data-nutchan]').forEach(el=>{
      el.onclick = ()=>{ const n = Number(el.getAttribute('data-nutchan')); state.form.linked_nut_chan = state.form.linked_nut_chan===n ? null : n; draw(); persistDraft(); };
    });
    const submitBtn = container.querySelector('#tt2-submit');
    if(submitBtn) submitBtn.onclick = submitBelief;

    const nb = container.querySelector('#tt-newbelief');
    if(nb) nb.oninput = (e)=>{ state.newBeliefDraft = e.target.value; };
    const saveNew = container.querySelector('#tt-save-new');
    if(saveNew) saveNew.onclick = ()=>{ saveNewBelief(state.newBeliefId); };
    const skipNew = container.querySelector('#tt-skip-new');
    if(skipNew) skipNew.onclick = ()=>{ state.newBeliefId = null; state.tab = 'book'; draw(); };

    container.querySelectorAll('[data-open-belief]').forEach(el=>{
      el.onclick = ()=>{ const id = el.getAttribute('data-open-belief'); state.openId = state.openId===id ? null : id; draw(); };
    });
    container.querySelectorAll('[data-write-new]').forEach(el=>{
      el.onclick = ()=>{ const id = el.getAttribute('data-write-new'); const b = state.beliefs.find(x=>x.id===id); state.newBeliefDraft = (b && b.new_belief) || ''; state.newBeliefId = id; draw(); };
    });
    container.querySelectorAll('[data-resolve]').forEach(el=>{ el.onclick = ()=>{ markResolved(el.getAttribute('data-resolve'), true); }; });
    container.querySelectorAll('[data-unresolve]').forEach(el=>{ el.onclick = ()=>{ markResolved(el.getAttribute('data-unresolve'), false); }; });
    container.querySelectorAll('[data-edit-belief]').forEach(el=>{ el.onclick = ()=>{
      const b = state.beliefs.find(x=>x.id===el.getAttribute('data-edit-belief')); if(!b) return;
      state.editId = b.id; state.editForm = { belief_text: b.belief_text||'', origin_note: b.origin_note||'', linked_nut_chan: b.linked_nut_chan||null }; draw();
    }; });
    const eb = container.querySelector('#tt-ed-belief'); if(eb) eb.oninput = e=>{ state.editForm.belief_text = e.target.value; };
    const eo = container.querySelector('#tt-ed-origin'); if(eo) eo.oninput = e=>{ state.editForm.origin_note = e.target.value; };
    container.querySelectorAll('[data-tt-ed-nut]').forEach(el=>{ el.onclick = ()=>{ const n = Number(el.getAttribute('data-tt-ed-nut')); state.editForm.linked_nut_chan = state.editForm.linked_nut_chan===n ? null : n; draw(); }; });
    const es = container.querySelector('#tt-ed-save'); if(es) es.onclick = saveEditBelief;
    const ec = container.querySelector('#tt-ed-cancel'); if(ec) ec.onclick = ()=>{ state.editId = null; draw(); };
    container.querySelectorAll('[data-delete-belief]').forEach(el=>{ el.onclick = ()=>{ deleteBelief(el.getAttribute('data-delete-belief')); }; });
  }

  load();
}

window.Modules = window.Modules || {};
window.Modules['tang-thuc'] = { title:'Hạt Giống Phước - Nghiệp', render };
})();
