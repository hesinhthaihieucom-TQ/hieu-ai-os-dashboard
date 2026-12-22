(function(){
const STEPS = [
  { key:'platform', title:'Nền tảng chính bạn đang dùng', type:'choice', options:['Facebook','TikTok'] },
  { key:'anh_dai_dien', title:'Ảnh đại diện', type:'image', helper:'Chụp màn hình ảnh đại diện hiện tại trên kênh của bạn.' },
  { key:'anh_bia', title:'Ảnh bìa', type:'image', helper:'Chụp màn hình ảnh bìa hiện tại trên kênh của bạn.' },
  { key:'profile_day_du', title:'Profile đầy đủ', type:'image', multi:true, helper:'Cần đủ 2 ảnh: 1 ảnh phần giới thiệu ngắn ở đầu trang, 1 ảnh phần công việc/liên kết/highlight bên dưới — giống 2 ảnh mẫu bên dưới.', hasExample:true },
  { key:'bio', title:'Bio', type:'text', helper:'Copy nguyên văn bio hiện tại của bạn vào đây.' },
  { key:'bai_ghim', title:'Bài ghim', type:'image', helper:'Chụp màn hình bài ghim hiện tại trên kênh (nếu có).' },
];

// Wizard đổi nội dung theo từng câu hỏi, nhưng khung DOM (progress-groups, card, nav-row) giữ
// nguyên ở mọi bước — nên tour trỏ vào khung đó, giải thích chung cho cả quy trình 6 bước.
const TOUR_STEPS = [
  { selector: '.progress-groups', title: 'Audit kênh — 6 bước', text: 'Trả lời/tải ảnh lần lượt 6 phần trên kênh của bạn: nền tảng, ảnh đại diện, ảnh bìa, profile, bio, bài ghim. Bước nào chưa có thì bấm "Bỏ qua".' },
  { selector: '.card', title: 'Từng bước 1 phần', text: 'Mỗi bước hỏi đúng 1 phần — đọc kỹ hướng dẫn nhỏ bên dưới câu hỏi trước khi trả lời/tải ảnh lên, để AI audit sát nhất.' },
  { selector: '[data-action="next"]', title: 'Hoàn tất & audit', text: 'Đi hết 6 bước, bấm nút này ở bước cuối để AI chấm điểm và audit kênh — tốn 4 lượt AI mỗi lần audit/audit lại.' },
];

function render(container, ctx){
  const state = {
    screen:'loading', qIndex:0, answers:{ platform:'Facebook' }, positioning:null, quickContext:'',
    result:null, error:null, submitting:false, coverPromptCopied:false,
  };

  // Giữ lại ảnh/câu trả lời đang làm dở (chụp màn hình lại rất mất công nếu bị mất) khi chuyển
  // trang rồi quay lại — chỉ áp dụng lúc CHƯA audit xong (đã xong thì channel_audits là nguồn thật).
  const DRAFT_KEY = 'sua-kenh-wizard';
  function persistDraft(){
    saveModuleDraft(ctx, DRAFT_KEY, { qIndex: state.qIndex, answers: state.answers, quickContext: state.quickContext });
    // Ảnh/bio cũng ghi vào kho dùng chung với Định Vị (cùng 1 bộ ảnh kênh, tải ở đâu cũng được).
    const a = state.answers; const shared = {};
    ['anh_dai_dien','anh_bia','profile_day_du','bai_ghim','bio'].forEach(k=>{ if(a[k] && (!Array.isArray(a[k]) || a[k].length)) shared[k] = a[k]; });
    if(Object.keys(shared).length) loadKenhAnh(ctx).then(old=>saveKenhAnh(ctx, { ...old, ...shared })).catch(()=>{});
  }

  function draw(){ container.innerHTML = html(); bind(); }

  async function boot(){
    draw();
    const { data: pos } = await ctx.supabase.from('positioning_results').select('*').eq('user_id', ctx.user.id).maybeSingle();
    state.positioning = (pos && pos.luot1) ? pos : null;

    const { data: audit } = await ctx.supabase.from('channel_audits').select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:false }).limit(1).maybeSingle();
    if(audit){ state.auditId = audit.id; state.answers = { ...state.answers, ...(audit.input||{}) }; state.result = audit.result; state.screen='result'; }
    else {
      state.screen='wizard';
      const draft = await loadModuleDraft(ctx, DRAFT_KEY);
      if(draft){
        state.answers = { ...state.answers, ...(draft.answers||{}) };
        state.qIndex = Math.min(draft.qIndex||0, STEPS.length-1);
        state.quickContext = draft.quickContext || '';
      }
      // Ảnh đã tải ở Định Vị (hoặc lần Sửa Kênh trước) → điền sẵn, khỏi tải lại; chỉ lấp chỗ còn trống.
      const shared = await loadKenhAnh(ctx);
      ['anh_dai_dien','anh_bia','profile_day_du','bai_ghim','bio'].forEach(k=>{
        const cur = state.answers[k]; const empty = !cur || (Array.isArray(cur) && !cur.length);
        if(empty && shared[k]) state.answers[k] = shared[k];
      });
    }
    draw();
  }

  function html(){
    if(state.screen==='loading') return `<div class="loading"><div class="spinner"></div><p>Đang tải…</p></div>`;
    if(state.screen==='wizard') return wizardHtml();
    if(state.screen==='submitting') return `<div class="loading">
      ${state.error ? '' : `<div id="progress-bar-el">${progressBarHtml(0)}</div>`}
      <p style="margin-top:14px;">Đang phân tích ảnh kênh của bạn…</p>
      <p style="color:var(--ink-soft);font-size:14.5px;margin-top:6px;">AI cần khoảng 1-2 phút để xử lý — đừng thoát trang, cứ để chờ nhé.</p>
      ${state.error?`<div class="error-box">${esc(state.error)}</div><div class="btn-row"><button class="btn" data-action="retry">Thử lại</button></div>`:''}</div>`;
    if(state.screen==='result') return resultHtml();
    return '';
  }

  function wizardHtml(){
    const step = STEPS[state.qIndex];
    const val = state.answers[step.key];

    let inputHtml = '';
    if(step.type==='choice'){
      inputHtml = `<div class="chips">${step.options.map(o=>`<div class="chip ${val===o?'selected':''}" data-choice="${esc(o)}">${esc(o)}</div>`).join('')}</div>`;
    } else if(step.type==='text'){
      inputHtml = `<textarea id="step-text" placeholder="Dán nội dung vào đây...">${esc(val||'')}</textarea>`;
    } else if(step.type==='image' && step.multi){
      const imgs = Array.isArray(val) ? val : [];
      inputHtml = `
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${imgs.map((src,i)=>`
            <div style="position:relative;">
              <img src="${src}" style="width:160px;height:160px;object-fit:cover;border-radius:8px;border:1px solid var(--line);display:block;">
              <span style="position:absolute;top:6px;right:6px;background:#fff;border-radius:999px;padding:2px 8px;font-size:13px;color:var(--danger);cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.15);" data-action="clear-image-multi" data-idx="${i}">Xoá</span>
            </div>
          `).join('')}
        </div>
        ${imgs.length < 2 ? `<input type="file" accept="image/*" id="step-upload" style="margin-top:12px;">` : `<div style="margin-top:10px;font-size:14px;color:var(--ink-soft);">Đã đủ 2 ảnh — xoá 1 ảnh nếu muốn thay.</div>`}
        ${step.hasExample ? `<div style="margin-top:14px;"><div class="k" style="font-size:13.5px;color:var(--ink-soft);margin-bottom:6px;">Ảnh mẫu nên chụp giống thế này (chụp đủ cả 2 phần: giới thiệu ngắn ở đầu trang, và phần công việc/liên kết/cộng đồng bên dưới):</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <img src="assets/sua-kenh-vi-du-1.jpg" style="width:140px;border-radius:8px;border:1px solid var(--line);">
            <img src="assets/sua-kenh-vi-du-2.jpg" style="width:140px;border-radius:8px;border:1px solid var(--line);">
          </div></div>` : ''}
      `;
    } else if(step.type==='image'){
      inputHtml = `
        <input type="file" accept="image/*" id="step-upload">
        ${val ? `<img src="${val}" style="max-width:100%;max-height:260px;border-radius:8px;border:1px solid var(--line);margin-top:12px;display:block;">
          <span style="display:inline-block;margin-top:8px;color:var(--danger);font-size:14px;cursor:pointer;" data-action="clear-image">Xoá ảnh, chọn lại</span>` : ''}
        ${step.hasExample ? `<div style="margin-top:14px;"><div class="k" style="font-size:13.5px;color:var(--ink-soft);margin-bottom:6px;">Ảnh mẫu nên chụp giống thế này (chụp đủ cả 2 phần: giới thiệu ngắn ở đầu trang, và phần công việc/liên kết/cộng đồng bên dưới):</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <img src="assets/sua-kenh-vi-du-1.jpg" style="width:140px;border-radius:8px;border:1px solid var(--line);">
            <img src="assets/sua-kenh-vi-du-2.jpg" style="width:140px;border-radius:8px;border:1px solid var(--line);">
          </div></div>` : ''}
      `;
    }

    return `
      <span class="tour-trigger" id="sk-start-tour">❓ Hướng dẫn</span>
      <div class="progress-groups" style="display:flex;gap:6px;margin-bottom:10px;">
        ${STEPS.map((s,i)=>`<span style="flex:1;height:5px;border-radius:3px;background:${i<state.qIndex?'var(--accent)':i===state.qIndex?'var(--gold)':'var(--line)'};"></span>`).join('')}
      </div>
      <div style="display:flex;justify-content:space-between;font-size:13.5px;color:var(--ink-soft);font-family:'IBM Plex Mono',monospace;margin-bottom:18px;">
        <span>SỬA KÊNH</span><span>Bước ${state.qIndex+1}/${STEPS.length}</span>
      </div>
      ${(state.qIndex===0 && !state.positioning) ? `
        <div class="hint-box" style="margin-bottom:16px;">Chưa có <a href="#dinh-vi">Định Vị</a> đã lưu — vẫn audit được bình thường, nhưng nếu làm Định Vị trước, kết quả sẽ sát hơn. Có thể điền nhanh bên dưới thay thế:</div>
        <div class="card" style="margin-bottom:16px;">
          <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Ngành/lĩnh vực &amp; đối tượng của bạn (không bắt buộc)</label>
          <textarea id="quick-context" style="min-height:auto;height:52px;" placeholder="Ví dụ: Coach tài chính cá nhân, hướng tới người mới đi làm...">${esc(state.quickContext||'')}</textarea>
        </div>
      ` : ''}
      <div class="card">
        <h2 style="font-size:21px;line-height:1.4;">${esc(step.title)}</h2>
        ${step.helper?`<div style="margin-top:10px;font-size:15px;color:var(--ink-soft);line-height:1.55;">${esc(step.helper)}</div>`:''}
        <div style="margin-top:16px;">${inputHtml}</div>
      </div>
      <div class="nav-row" style="display:flex;justify-content:space-between;align-items:center;margin-top:22px;">
        ${state.qIndex>0 ? `<span style="color:var(--ink-soft);font-size:15px;cursor:pointer;" data-action="back">← Bước trước</span>` : `<span></span>`}
        <div style="display:flex;gap:10px;">
          ${step.type!=='choice' ? `<span style="color:var(--ink-soft);font-size:15px;cursor:pointer;align-self:center;" data-action="skip">Bỏ qua</span>` : ''}
          <button class="btn" data-action="next">${state.qIndex===STEPS.length-1?'Audit kênh của tôi':'Tiếp tục'}</button>
          ${state.qIndex===STEPS.length-1?`<span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">(tốn 4 lượt AI)</span>`:''}
        </div>
      </div>
      ${state.error?`<div class="error-box" style="margin-top:16px;">${esc(state.error)}</div>`:''}
    `;
  }

  const PRIORITY_LABEL = { do:'🔴 Sửa ngay', vang:'🟡 Sửa sớm', xanh:'🟢 Cải thiện dần' };

  const PRI_CLS = { do:'red', vang:'gold', xanh:'green' };
  function scoreColor(p){ return p<40?'#EF4444':(p<65?'#F59E0B':(p<82?'#84CC16':'#22C55E')); }
  function auditHeroHtml(r, hm){
    const sc = Math.max(0, Math.min(100, Number(r.tong_diem)||0));
    const verdict = sc<40?'Cần làm lại kỹ':(sc<60?'Cần sửa nhiều':(sc<80?'Khá ổn, chỉnh thêm':'Rất tốt'));
    const L = Math.PI*80, col = scoreColor(sc);
    const n = hm.length;
    let radar = '';
    if(n>=3){
      const cx=150, cy=120, R=78, pt=(i,f)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [cx+Math.cos(a)*R*f, cy+Math.sin(a)*R*f]; };
      const ring = f=>hm.map((_,i)=>pt(i,f).map(v=>v.toFixed(1)).join(',')).join(' ');
      const poly = hm.map((h,i)=>pt(i,Math.max(.05,Math.min(1,(Number(h.diem)||0)/20))).map(v=>v.toFixed(1)).join(',')).join(' ');
      radar = `<svg class="ad-radar" viewBox="-40 0 380 250" role="img" aria-label="Biểu đồ mạng nhện 5 hạng mục">
        ${[.25,.5,.75,1].map(f=>`<polygon points="${ring(f)}" fill="none" stroke="rgba(255,255,255,.14)"/>`).join('')}
        ${hm.map((_,i)=>{ const p=pt(i,1); return `<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="rgba(255,255,255,.1)"/>`; }).join('')}
        <polygon class="ad-rpoly" points="${poly}" fill="rgba(251,146,60,.35)" stroke="#FB923C" stroke-width="2.5" stroke-linejoin="round"/>
        ${hm.map((h,i)=>{ const p=pt(i,Math.max(.05,Math.min(1,(Number(h.diem)||0)/20))); const q=pt(i,1.28); const anc=q[0]<cx-8?'end':(q[0]>cx+8?'start':'middle'); const nm=String(h.ten||'').replace(/\s*[\/(].*$/,'').slice(0,16);
          return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5" fill="#fff" stroke="#EA580C" stroke-width="2"/><text x="${q[0].toFixed(1)}" y="${(q[1]+4).toFixed(1)}" text-anchor="${anc}" font-size="12.5" font-weight="700" fill="#E5E7EB">${esc(nm)}</text><text x="${q[0].toFixed(1)}" y="${(q[1]+19).toFixed(1)}" text-anchor="${anc}" font-size="12" font-weight="800" fill="#FB923C">${Number(h.diem)||0}/20</text>`; }).join('')}
      </svg>`;
    }
    return `<div class="ad-hero">
      <div class="ad-gwrap"><svg viewBox="0 0 200 118" class="ad-gauge"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="16" stroke-linecap="round"/><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(L*sc/100).toFixed(1)} ${L.toFixed(1)}" class="ad-garc"/></svg>
      <div class="ad-gnum"><b data-count="${sc}">${sc}</b><small>/100</small></div></div>
      <div class="ad-verdict" style="color:${col}">${verdict}</div>
      ${radar}
    </div>`;
  }
  // Thẻ vuốt ngang có hình minh hoạ; bấm thẻ → mở trang đọc riêng (có ← Quay lại, ‹ › sang thẻ khác) như Kho Content & Định Vị (chị Quỳnh 22/12).
  const AD_ILLO = [
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.2 4-6.5 8-6.5s7.2 2.3 8 6.5"/>',
    '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M21 16l-5-4-7 7"/>',
    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2.2"/><path d="M5.5 17c.5-2 2-3 3.5-3s3 1 3.5 3M14 9h4M14 13h4"/>',
    '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19z"/><path d="M14 7l3 3"/>',
    '<path d="M12 17v5M8 3h8l-1 6 3 3v2H6v-2l3-3z"/>',
  ];
  const AD_PAL = [['#9A3412','#C2410C'],['#C2410C','#EA580C'],['#B45309','#D97706'],['#7C2D12','#9A3412'],['#D97706','#F59E0B']];
  const AD_EXTRA = {
    manh:{ pal:['#B45309','#D97706'], p:'<path d="M5 13l4 4L19 7"/>' },
    nghen:{ pal:['#7C2D12','#9A3412'], p:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>' },
    thutu:{ pal:['#2A1D14','#5B3A12'], p:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6h.5M4 12h.5M4 18h.5" stroke-width="3"/>' },
    bia:{ pal:['#D97706','#F59E0B'], p:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 15l5-4 4 3 3-2 6 4"/>' },
  };
  function adScene(pal, p, big){
    const id = 'adg'+Math.random().toString(36).slice(2,7);
    return `<svg class="ad-scene" viewBox="0 0 300 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs>
      <rect width="300" height="140" fill="url(#${id})"/>
      <circle cx="262" cy="22" r="58" fill="#fff" opacity=".1"/><circle cx="30" cy="128" r="46" fill="#fff" opacity=".08"/>
      <circle cx="60" cy="30" r="4" fill="#fff" opacity=".5"/><circle cx="238" cy="104" r="3" fill="#fff" opacity=".5"/>
      <path d="M0 112 C60 92 110 130 170 108 C220 90 260 110 300 98 L300 140 L0 140Z" fill="#fff" opacity=".12"/>
      <circle cx="150" cy="68" r="42" fill="#fff" opacity=".18"/><circle cx="150" cy="68" r="32" fill="#fff" opacity=".95"/>
      <svg x="126" y="44" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="${pal[1]}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>
    </svg>`;
  }
  function adClip(t,n){ t=String(t||''); return t.length>n ? t.slice(0,n-1).replace(/[\s,;:–-]+\S*$/,'')+'…' : t; }
  function adItems(r, hangMuc){
    const items = [];
    hangMuc.forEach((hm,i)=>{
      const pt = Math.max(0,Math.min(20,Number(hm.diem)||0));
      items.push({ id:'hm'+i, kind:'hm', title:hm.ten||('Hạng mục '+(i+1)), pal:AD_PAL[i%5], p:AD_ILLO[i%5], hm, pt,
        main: hm.hien_tai, sub: PRIORITY_LABEL[hm.uu_tien]||'' });
    });
    const manh = (Array.isArray(r.top_diem_manh)?r.top_diem_manh:[]).filter(Boolean);
    const nghen = (Array.isArray(r.top_diem_nghen)?r.top_diem_nghen:[]).filter(Boolean);
    const thutu = (Array.isArray(r.thu_tu_uu_tien)?r.thu_tu_uu_tien:[]).filter(Boolean);
    if(manh.length) items.push({ id:'manh', kind:'list', title:'Điểm mạnh', pal:AD_EXTRA.manh.pal, p:AD_EXTRA.manh.p, list:manh, main:manh[0] });
    if(nghen.length) items.push({ id:'nghen', kind:'list', title:'Điểm nghẽn', pal:AD_EXTRA.nghen.pal, p:AD_EXTRA.nghen.p, list:nghen, main:nghen[0] });
    if(thutu.length) items.push({ id:'thutu', kind:'list', ordered:true, title:'Làm theo thứ tự này', pal:AD_EXTRA.thutu.pal, p:AD_EXTRA.thutu.p, list:thutu, main:thutu[0] });
    const cv = r.goi_y_anh_bia || {};
    if(cv.prompt_anh_bia) items.push({ id:'bia', kind:'cover', title:'Gợi ý ảnh bìa', pal:AD_EXTRA.bia.pal, p:AD_EXTRA.bia.p, cv, main:cv.ly_do||'' });
    return items;
  }
  function auditDeckHtml(r, hangMuc){
    const items = adItems(r, hangMuc);
    state._adItems = items;
    if(!items.length) return '';
    const cards = items.map((it,i)=>`<div class="ad-card" data-ad-open="${it.id}">
      ${adScene(it.pal, it.p)}
      ${it.kind==='hm'?`<span class="ad-pt">${it.pt}/20</span>`:''}
      <div class="ad-card-b"><div class="ad-card-eye">THẺ ${i+1}/${items.length} · ${esc(it.title).toUpperCase()}</div>
        <div class="ad-card-main">${esc(adClip(it.main,120))}</div>
        ${it.sub?`<div class="ad-card-sub">${esc(it.sub)}</div>`:''}
        <span class="ad-card-more">Đọc đầy đủ →</span></div></div>`).join('');
    return `<div class="ad-title">🃏 Xem nhanh theo thẻ <small>— ${items.length} thẻ · vuốt ngang, bấm để đọc</small></div><div class="ad-cards">${cards}</div>`;
  }
  function adSheetHtml(){
    const items = state._adItems || []; const i = items.findIndex(x=>x.id===state.adOpen); if(i<0) return '';
    const it = items[i]; let body = '';
    if(it.kind==='hm'){
      const hm = it.hm, col = scoreColor(it.pt*5);
      body = `<div class="ad-sh-score"><b>${it.pt}</b><small>/20 điểm</small>${it.sub?`<span>${esc(it.sub)}</span>`:''}</div>
        <div class="ad-split"><div class="ad-sp l"><div class="ad-sp-h">HIỆN TẠI</div><p>${esc(hm.hien_tai)}</p></div><span class="ad-vs">→</span><div class="ad-sp r"><div class="ad-sp-h">VIẾT LẠI</div><p>${esc(hm.viet_lai)}</p></div></div>
        <div class="ad-mini"><div><span>⚠️ Lệch định vị</span><p>${esc(hm.lech_dinh_vi)}</p></div><div><span>🛠️ Cần sửa</span><p>${esc(hm.can_sua)}</p></div></div>`;
    } else if(it.kind==='list'){
      body = `<${it.ordered?'ol':'ul'} class="ad-sh-list">${it.list.map(x=>`<li>${esc(x)}</li>`).join('')}</${it.ordered?'ol':'ul'}>`;
    } else {
      body = `<p>${esc(it.cv.ly_do||'')}</p><div class="ad-new"><div class="ad-lbl">Prompt dán vào ChatGPT</div><p style="white-space:pre-wrap;">${esc(breakSentences(it.cv.prompt_anh_bia))}</p></div>
        <div class="btn-row" style="justify-content:flex-start;"><button class="btn btn-sm" data-action="copy-cover-prompt">${state.coverPromptCopied?'Đã copy ✓':'Copy prompt'}</button><a class="btn-ghost btn btn-sm" href="https://chatgpt.com" target="_blank" rel="noopener">Mở ChatGPT →</a></div>
        <p style="font-size:13.5px;color:var(--ink-soft);">Nhớ tải ảnh chân dung của bạn lên ChatGPT trước khi dán prompt.</p>`;
    }
    return `<div class="ad-sheet" role="dialog">
      <div class="ad-sheet-bar"><span class="ad-sheet-back" data-ad-close>← Quay lại</span><span class="ad-sheet-nav">${i>0?`<span data-ad-open="${items[i-1].id}">‹</span>`:'<span class="off">‹</span>'}<small>${i+1}/${items.length}</small>${i<items.length-1?`<span data-ad-open="${items[i+1].id}">›</span>`:'<span class="off">›</span>'}</span></div>
      ${adScene(it.pal, it.p)}
      <div class="ad-sheet-b"><div class="ad-card-eye">${esc(it.title).toUpperCase()}</div>${body}</div></div>`;
  }
  function openAd(id){
    if(!state.adOpen){ state.adScroll = window.scrollY; state.adHs = hscrollSave(container); try{ history.pushState({ adDeck:true }, ''); }catch(e){} }
    state.adOpen = id; draw();
    const sh = container.querySelector('.ad-sheet'); if(sh) sh.scrollTop = 0;
  }
  function closeAd(fromPop){
    if(!state.adOpen) return;
    state.adOpen = null; draw(); hscrollRestore(container, state.adHs); window.scrollTo(0, state.adScroll||0);
    if(!fromPop && history.state && history.state.adDeck){ try{ history.back(); }catch(e){} }
  }
  window.addEventListener('popstate', ()=>{ if(state.adOpen && document.body.contains(container)) closeAd(true); });
  function flipCardHtml(hm,i,n){
    const p = Math.max(0,Math.min(20,Number(hm.diem)||0)), col = scoreColor(p*5), C = 2*Math.PI*26;
    return `<div class="ad-flip" data-flip>
      <div class="ad-in">
        <div class="ad-face front">
          <div class="ad-top"><span class="ad-no">${i+1}/${n}</span><span class="ad-pri ${PRI_CLS[hm.uu_tien]||''}">${PRIORITY_LABEL[hm.uu_tien]||''}</span></div>
          <div class="ad-ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="#E5E7EB" stroke-width="7"/><circle cx="32" cy="32" r="26" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C*p/20).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/></svg><b>${p}<small>/20</small></b></div>
          <h4>${esc(hm.ten)}</h4>
          <div class="ad-lbl">Hiện tại</div><p>${esc(hm.hien_tai)}</p>
          <div class="ad-hint">Chạm để lật xem cách sửa ↻</div>
        </div>
        <div class="ad-face back">
          <div class="ad-top"><span class="ad-no">${esc(hm.ten)}</span><span class="ad-hint2">↻ lật lại</span></div>
          <div class="ad-lbl">Lệch định vị</div><p>${esc(hm.lech_dinh_vi)}</p>
          <div class="ad-lbl">Cần sửa</div><p>${esc(hm.can_sua)}</p>
          <div class="ad-new"><div class="ad-lbl">✍️ Viết lại</div><p>${esc(hm.viet_lai)}</p></div>
        </div>
      </div>
    </div>`;
  }

  function resultHtml(){
    const r = state.result;
    // AI đôi khi bỏ sót 1 field dù schema đánh dấu required (API không ép buộc điều này), hoặc trả về
    // sai kiểu (string thay vì mảng) — Array.isArray chịu được cả 2 trường hợp thay vì để cả trang
    // crash vì undefined.ly_do/.map trên 1 field thiếu hoặc ".map is not a function" trên field sai kiểu.
    const cover = r.goi_y_anh_bia || {};
    const hangMuc = (Array.isArray(r.hang_muc) ? r.hang_muc : []).filter(Boolean);
    return `
      <div class="page-head"><div class="tag">Bước 2 · Sửa Kênh</div><div style="display:flex;align-items:center;gap:14px;"><h1>Kết quả audit kênh</h1>${pageIconHtml('sua-kenh')}</div></div>
      <div class="chip-links">
        <a class="chip-link" href="#dinh-vi">🎯 Định Vị</a>
        <a class="chip-link" href="#tao-anh">🖼️ Tạo Ảnh Thương Hiệu</a>
        <a class="chip-link" href="#lich-dang">🗓️ Lịch Đăng Bài</a>
      </div>
      ${auditHeroHtml(r, hangMuc)}
      <div class="ad-pair">
        <div class="ad-box ok" data-ad-open="manh"><div class="ad-h"><span>✓</span>Điểm mạnh</div><ul>${(Array.isArray(r.top_diem_manh)?r.top_diem_manh:[]).map(x=>`<li>${esc(adClip(x,64))}</li>`).join('')}</ul></div>
        <span class="ad-vs">VS</span>
        <div class="ad-box bad" data-ad-open="nghen"><div class="ad-h"><span>!</span>Điểm nghẽn</div><ul>${(Array.isArray(r.top_diem_nghen)?r.top_diem_nghen:[]).map(x=>`<li>${esc(adClip(x,64))}</li>`).join('')}</ul></div>
      </div>
      ${auditDeckHtml(r, hangMuc)}
      <div class="ad-title">🧭 Làm theo thứ tự này</div>
      <div class="section"><ol>${(Array.isArray(r.thu_tu_uu_tien)?r.thu_tu_uu_tien:[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>
      ${cover.prompt_anh_bia ? `
        <div class="section">
          <h3>Gợi ý ảnh bìa phù hợp</h3>
          <div class="body" style="margin-bottom:12px;">${esc(cover.ly_do)}</div>
          <div class="hint-box" style="margin-bottom:12px;">Ảnh bìa này dùng chính <b>ảnh thật của bạn</b> làm gốc, không phải ảnh người lạ AI tự vẽ — làm đúng thứ tự: <b>① Tải lên 1 ảnh chân dung rõ mặt của bạn vào ChatGPT trước</b>, sau đó <b>② dán nguyên văn prompt bên dưới</b> để AI biến ảnh đó thành ảnh bìa mới, có sẵn chữ tiêu đề luôn — không cần tự ghép chữ thêm.</div>
          <div class="body" style="background:var(--accent-soft);padding:12px;border-radius:8px;font-family:'IBM Plex Mono',monospace;font-size:14px;white-space:pre-wrap;">${esc(breakSentences(cover.prompt_anh_bia))}</div>
          <div class="btn-row" style="margin-top:14px;justify-content:flex-start;">
            <button class="btn btn-sm" data-action="copy-cover-prompt">${state.coverPromptCopied?'Đã copy ✓':'Copy prompt'}</button>
            <a class="btn-ghost btn btn-sm" href="https://chatgpt.com" target="_blank" rel="noopener">Mở ChatGPT →</a>
          </div>
          <div style="margin-top:6px;font-size:13px;color:var(--ink-soft);">Nhớ tải ảnh chân dung của bạn lên ChatGPT trước khi dán prompt.</div>
        </div>
      ` : ''}
      <div class="btn-row no-print">
        <button class="btn-ghost btn" data-action="redo">Audit lại</button> <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">(tốn 4 lượt AI)</span>
        <a class="btn" href="#dinh-dang-content">Tiếp tục: Dạng Content →</a>
      </div>
      ${adSheetHtml()}
    `;
  }

  function bind(){
    container.querySelectorAll('[data-flip]').forEach(c=>{ c.onclick=()=>c.classList.toggle('flipped'); });
    container.querySelectorAll('[data-ad-open]').forEach(el=>{ el.onclick = ()=>openAd(el.getAttribute('data-ad-open')); });
    container.querySelectorAll('[data-ad-close]').forEach(el=>{ el.onclick = ()=>closeAd(false); });
    const step = STEPS[state.qIndex];

    const tourBtn = container.querySelector('#sk-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(TOUR_STEPS);

    container.querySelectorAll('[data-choice]').forEach(el=>{
      el.onclick = ()=>{ state.answers[step.key] = el.getAttribute('data-choice'); draw(); persistDraft(); };
    });
    const textInput = container.querySelector('#step-text');
    if(textInput) textInput.oninput = ()=>{ state.answers[step.key] = textInput.value; persistDraft(); };
    const quickContext = container.querySelector('#quick-context');
    if(quickContext) quickContext.oninput = ()=>{ state.quickContext = quickContext.value; persistDraft(); };
    const upload = container.querySelector('#step-upload');
    if(upload) upload.onchange = ()=>{
      const file = upload.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = ()=>{
        const img = new Image();
        img.onload = ()=>{
          const maxW = 1000;
          const scale = Math.min(1, maxW / img.width);
          const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          const dataUrl = c.toDataURL('image/jpeg', 0.82);
          if(step.multi){
            const imgs = Array.isArray(state.answers[step.key]) ? state.answers[step.key] : [];
            state.answers[step.key] = [...imgs, dataUrl].slice(0, 2);
          } else {
            state.answers[step.key] = dataUrl;
          }
          draw();
          persistDraft();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
    const clearImg = container.querySelector('[data-action="clear-image"]');
    if(clearImg) clearImg.onclick = ()=>{ state.answers[step.key] = null; draw(); persistDraft(); };
    container.querySelectorAll('[data-action="clear-image-multi"]').forEach(el=>{
      el.onclick = ()=>{
        const idx = Number(el.getAttribute('data-idx'));
        const imgs = Array.isArray(state.answers[step.key]) ? state.answers[step.key] : [];
        state.answers[step.key] = imgs.filter((_,i)=>i!==idx);
        draw();
        persistDraft();
      };
    });

    const backLink = container.querySelector('[data-action="back"]');
    if(backLink) backLink.onclick = ()=>{ state.qIndex = Math.max(0, state.qIndex-1); draw(); persistDraft(); };
    const skipLink = container.querySelector('[data-action="skip"]');
    if(skipLink) skipLink.onclick = ()=> onNext();
    const nextBtn = container.querySelector('[data-action="next"]');
    if(nextBtn) nextBtn.onclick = onNext;

    const retryBtn = container.querySelector('[data-action="retry"]');
    if(retryBtn) retryBtn.onclick = submit;
    const redoBtn = container.querySelector('[data-action="redo"]');
    if(redoBtn) redoBtn.onclick = ()=>{ state.screen='wizard'; state.qIndex=0; draw(); };
    const copyPromptBtn = container.querySelector('[data-action="copy-cover-prompt"]');
    if(copyPromptBtn) copyPromptBtn.onclick = async ()=>{
      try{ await navigator.clipboard.writeText(state.result.goi_y_anh_bia.prompt_anh_bia); } catch(e){}
      state.coverPromptCopied = true; draw();
    };
  }

  function onNext(){
    if(state.qIndex < STEPS.length-1){ state.qIndex++; state.error=null; draw(); persistDraft(); }
    else submit();
  }

  async function submit(){
    state.screen='submitting'; state.error=null; draw();
    const stopProgress = animateProgressBar(container.querySelector('#progress-bar-el'), 90);
    acquireWakeLock();
    try{
      const data = await callApi('/api/sua-kenh', {
        positioning: state.positioning ? { luot1: state.positioning.luot1, luot2: state.positioning.luot2 } : null,
        quick_context: state.quickContext,
        channel: state.answers,
      }, 280000);
      state.result = data.result;
      const payload = { user_id: ctx.user.id, input: state.answers, result: data.result };
      if(state.auditId){
        await ctx.supabase.from('channel_audits').update(payload).eq('id', state.auditId);
      } else {
        const { data: inserted } = await ctx.supabase.from('channel_audits').insert(payload).select().single();
        if(inserted) state.auditId = inserted.id;
      }
      stopProgress(); releaseWakeLock();
      clearModuleDraft(ctx, DRAFT_KEY);
      state.screen='result'; draw();
    } catch(e){
      stopProgress(); releaseWakeLock();
      state.error = e.message; state.screen='wizard'; state.qIndex = STEPS.length-1; draw();
    }
  }

  boot();
}

window.Modules = window.Modules || {};
window.Modules['sua-kenh'] = { title:'Sửa Kênh', render };
})();
