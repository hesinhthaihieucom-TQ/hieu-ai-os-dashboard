(function(){
const TOUR_STEPS = [
  { selector: '#gen-topic', title: 'Nhập chủ đề', text: 'Gõ chủ đề muốn viết hook vào đây.' },
  { selector: '.chips', title: 'Chọn mục tiêu & loại hook', text: 'Chọn mục tiêu content này là gì (tò mò, cảnh báo...), rồi chọn loại hook phù hợp — hệ thống tự lọc sẵn các loại hợp với mục tiêu đã chọn.' },
  { selector: '[data-action="generate-hooks"]', title: 'Tạo 5 hook', text: 'AI sinh ngay 5 hook + gợi ý tiêu đề thumbnail đúng chủ đề (tốn 1 lượt AI) — lưu vào Kho của tôi để dùng dần, hoặc viết content ngay từ hook vừa tạo.' },
];

const CATEGORIES = {
  noi_dau: 'Nỗi đau', su_that_nguoc: 'Sự thật ngược', canh_bao: 'Cảnh báo',
  ket_qua_mong_muon: 'Kết quả mong muốn', tu_khoa_kich_hoat: 'Từ khoá kích hoạt chú ý',
  // Quote/châm ngôn hoàn chỉnh (đọc là hiểu hết ý, không mở ra gì thêm) — KHÁC hook thật (tạo tò mò/
  // khoảng trống khiến người đọc muốn đọc tiếp). Thêm 2026-08-31 sau khi rà lại kho hook sức khoẻ
  // nạp từ Google Keep: ~36/58 câu thực chất là caption/quote (đúng nhãn Keep "CAP SỨC KHOẺ" — CAP =
  // caption đè ảnh, không phải hook mở bài) bị gộp nhầm vào Kho Hook — theo yêu cầu chị Quỳnh: giữ
  // nguyên trong Kho Hook, chỉ đổi nhãn category cho đúng bản chất thay vì gán ép vào 1 kiểu hook.
  quote: 'Quote / Câu trích dẫn',
};

const HOOK_GEN_CATEGORIES = [
  { key:'to_mo_bo_ngo', label:'Tò mò bỏ ngỏ' },
  { key:'canh_bao_mat_mat', label:'Cảnh báo / mất mát' },
  { key:'nghich_ly', label:'Nghịch lý / phản trực giác' },
  { key:'cau_hoi_goi_mo', label:'Câu hỏi gợi mở' },
  { key:'con_so_cu_the', label:'Con số cụ thể' },
  { key:'bi_mat_noi_bo', label:'Bí mật / nội bộ ngành' },
  { key:'truoc_sau', label:'So sánh trước - sau' },
  { key:'khan_hiem_thoi_han', label:'Khan hiếm / thời hạn' },
  { key:'thu_nhan_ca_nhan', label:'Thú nhận cá nhân' },
  { key:'loi_sai_pho_bien', label:'Lỗi sai phổ biến' },
  { key:'ket_qua_gay_soc', label:'Kết quả gây sốc / bằng chứng xã hội' },
  { key:'lat_nguoc_niem_tin', label:'Lật ngược niềm tin' },
  { key:'chi_dich_danh', label:'Chỉ đích danh / hiệu ứng gương' },
  { key:'kich_ban_gia_dinh', label:'Kịch bản giả định' },
  { key:'su_that_phu_phang', label:'Sự thật phũ phàng' },
];
const HOOK_GEN_LABEL_BY_KEY = Object.fromEntries(HOOK_GEN_CATEGORIES.map(c=>[c.key, c.label]));

// Trục nội dung (content pillar) để lọc Kho chung theo chủ đề thay vì lướt hết cả kho — cùng
// nhóm với Kho Content, xem thêm supabase/schema_full.sql (backfill tags cho hook cũ).
const HOOK_PILLARS = [
  { key:'tai_chinh', label:'Tài chính' },
  { key:'tam_linh', label:'Tâm linh' },
  { key:'hon_nhan_gia_dinh', label:'Hôn nhân & Gia đình' },
  { key:'phat_trien_ban_than', label:'Phát triển bản thân' },
  { key:'kinh_doanh', label:'Kinh doanh' },
  { key:'suc_khoe_lam_dep', label:'Sức khoẻ & Làm đẹp' },
  { key:'xay_kenh', label:'Xây kênh & Content' },
];

const CONTENT_GOALS = [
  { key:'viral', label:'Viral (tối đa lượt xem)', desc:'Ưu tiên giật mắt, gây tò mò hoặc gây sốc mạnh để nhiều người dừng lại xem.' },
  { key:'uy_tin', label:'Uy tín (xây thẩm quyền)', desc:'Ưu tiên hook cho thấy bạn hiểu sâu, đáng tin — không câu view rẻ tiền.' },
  { key:'case_study', label:'Case study (chứng minh kết quả)', desc:'Ưu tiên hook dẫn vào 1 kết quả/số liệu/câu chuyện thật cụ thể.' },
];
const GOAL_RECOMMENDED_CATS = {
  viral: ['to_mo_bo_ngo','nghich_ly','canh_bao_mat_mat','ket_qua_gay_soc','khan_hiem_thoi_han','chi_dich_danh'],
  uy_tin: ['bi_mat_noi_bo','su_that_phu_phang','lat_nguoc_niem_tin','loi_sai_pho_bien','con_so_cu_the'],
  case_study: ['ket_qua_gay_soc','truoc_sau','con_so_cu_the','thu_nhan_ca_nhan'],
};
function categoryLabel(key){
  return HOOK_GEN_LABEL_BY_KEY[key] || CATEGORIES[key] || key || '';
}

// "tất cả những câu nào dài trên 2 dòng đều là quote đó, a tách riêng ra đi" (chị Quỳnh 2026-09-01) —
// quote hoàn chỉnh (đọc là hiểu hết ý) thường dài hẳn so với 1 hook thật (câu ngắn, cố tình bỏ lửng để
// tạo tò mò). Ước lượng "2 dòng" bằng số ký tự (~50 ký tự/dòng trên thẻ hiển thị hook, không đo pixel
// thật vì không có canvas ở module này) — không cần chính xác tuyệt đối, chỉ cần tách được đoạn văn rõ
// ràng dài khỏi câu hook ngắn. Dùng RAW KEY 'quote' (không phải categoryLabel('quote')) khi ghi đè —
// pickUnusedQuote() ở api/cron/auto-fill-schedule.js so khớp đúng chuỗi 'quote' trong cột category.
const HOOK_QUOTE_LENGTH_THRESHOLD = 100;
function isLongHook(text){
  return String(text || '').trim().length > HOOK_QUOTE_LENGTH_THRESHOLD;
}

function render(container, ctx){
  const isAdmin = !!(ctx.profile && ctx.profile.role==='admin');
  const state = {
    tab:'tao-hook', personal:[], shared:[], sharedContent:[], error:null, positioning:null,
    newEntry:{ hook_text:'', note:'', isViral:null, viralViews:'', viralLikes:'' }, addingHook:false, addError:null,
    sharePromptFor:null, shareSubmitting:false, shareDoneFor:null,
    writeFor:null, copiedFor:null,
    genTopic:'', genGoal:CONTENT_GOALS[0].key, genCategory:GOAL_RECOMMENDED_CATS[CONTENT_GOALS[0].key][0], genQuickContext:'',
    genShowAllCats:false,
    genLoading:false, genError:null, genResult:null, genThumbTitles:null, genSavedIdx:{}, genThumbSavedIdx:{},
    chungPillar:'all', khoToiPillar:'all', limit:{ khotoi:12, chung:12 }, showAddForm:false, posts:[], khoToiSearch:'', chungSearch:'',
    // "cho e quyền được chọn nhiều ở mỗi kho... ví dụ như xóa" (chị Quỳnh 2026-09-14) — cùng pattern
    // đã thêm ở kho-content.js.
    selectedPersonal:new Set(), bulkDeleteError:null,
    promotingId:null, promoteErrorFor:null, promoteError:null,
    // "các tác vụ đều có nút bấm vào mới hiện chứ ko liệt kê hết ra... quy tắc bắt buộc cho tất cả
    // các app" (chị Quỳnh 2026-09-14) — cùng pattern "▾ Tuỳ chọn" đã có ở kho-content.js.
    expandedOptionsIds:new Set(),
    adminMenuFor:null,
  };

  // Giữ lại hook vừa tạo (tab "Tạo Hook") khi chuyển sang tab/trang khác rồi quay lại — trước đây
  // mất trắng vì không lưu gì cả, phải bấm tạo lại tốn thêm lượt AI oan.
  const DRAFT_KEY = 'kho-hook-tao-hook';
  function draftPayload(){
    return {
      genTopic: state.genTopic, genGoal: state.genGoal, genCategory: state.genCategory, genQuickContext: state.genQuickContext,
      genResult: state.genResult, genThumbTitles: state.genThumbTitles, genSavedIdx: state.genSavedIdx, genThumbSavedIdx: state.genThumbSavedIdx,
    };
  }
  function persistGenDraft(){ saveModuleDraft(ctx, DRAFT_KEY, draftPayload()); }

  // Cùng lưới an toàn đã thêm ở kho-content.js (2026-09-15, chị Quỳnh báo Kho Content "quay quay hoài
  // ko hiện") — draw()/boot() trước đây không có try/catch, lỗi ở bất kỳ đâu trong html() sẽ khiến
  // màn "Đang tải…" kẹt vĩnh viễn không có thông báo gì.
  function draw(){
    try{
      container.innerHTML = html();
      bind();
    } catch(e){
      container.innerHTML = `<div class="loading">
        <p style="color:var(--danger);padding:0 20px 18px;">${esc((e && e.message) || 'Có lỗi khi hiển thị trang, thử tải lại.')}</p>
        <button class="btn" onclick="location.reload()">Tải lại trang</button>
      </div>`;
    }
  }

  async function boot(){
    container.innerHTML = `<div class="loading"><div class="spinner"></div><p>Đang tải…</p></div>`;
    try{
      const { data: pos } = await ctx.supabase.from('positioning_results').select('*').eq('user_id', ctx.user.id).maybeSingle();
      state.positioning = pos || null;
      await Promise.all([loadPersonal(), loadShared(), loadSharedContent(), loadPosts()]);
      // Đi tới từ Lịch Đăng Bài khi slot đó chưa có bài viết sẵn — mở thẳng đúng trục nội dung trong
      // Kho Hook Viral thay vì bắt người dùng tự lọc lại từ đầu (khớp cách kho-content.js đã làm).
      if(window.PendingPillar){
        state.tab = 'kho-chung';
        state.chungPillar = window.PendingPillar;
        window.PendingPillar = null;
      } else {
        const draft = await loadModuleDraft(ctx, DRAFT_KEY);
        if(draft) Object.assign(state, draft);
      }
      draw();
    } catch(e){
      container.innerHTML = `<div class="loading">
        <p style="color:var(--danger);padding:0 20px 18px;">${esc((e && e.message) || 'Lỗi mạng hoặc lỗi tải dữ liệu không rõ nguyên nhân.')}</p>
        <button class="btn" onclick="location.reload()">Tải lại trang</button>
      </div>`;
    }
  }
  async function loadPersonal(){
    const { data, error } = await ctx.supabase.from('hooks_bank_personal').select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:false });
    if(error) state.error = error.message;
    state.personal = data || [];
  }
  // Chỉ cần source_table/source_id để đếm "✓ Đã dùng viết bài N lần" cho từng hook — không cần load
  // cả nội dung bài.
  async function loadPosts(){
    const { data } = await ctx.supabase.from('posts').select('id,source_table,source_id').eq('user_id', ctx.user.id);
    state.posts = data || [];
  }
  async function loadShared(){
    const { data, error } = await ctx.supabase.from('hooks_bank_shared').select('*').order('created_at', { ascending:false });
    if(error) state.error = error.message;
    state.shared = data || [];
  }
  // Tiêu đề trong Kho Content chung thường CHÍNH LÀ 1 câu hook/headline đã viral — gộp vào Kho Hook
  // chung để không phải mở 2 kho mới tìm được hết hook, không tạo bảng mới, chỉ đọc thêm cột có sẵn.
  async function loadSharedContent(){
    const { data, error } = await ctx.supabase.from('content_bank_shared').select('id,title,tags,created_at').order('created_at', { ascending:false });
    if(error){ state.sharedContent = []; return; }
    state.sharedContent = data || [];
  }

  // Kho chung hiển thị gộp cả 2 nguồn — đánh dấu nguồn gốc (_src) để biết bảng nào cần thao tác khi
  // xem/viết bài từ đúng item, vì 2 bảng gốc (hooks_bank_shared / content_bank_shared) khác cột.
  function combinedShared(){
    return [
      ...state.shared.map(h=>({ id:h.id, hook_text:h.hook_text, category:h.category, note:h.note, tags:h.tags, _src:'shared' })),
      ...state.sharedContent.map(c=>({ id:c.id, hook_text:c.title, category:null, note:null, tags:c.tags, _src:'content' })),
    ];
  }

  function findSourceText(key){
    if(!key) return '';
    const [kind, id] = key.split(':');
    if(kind==='personal') return (state.personal.find(h=>h.id===id)||{}).hook_text || '';
    if(kind==='shared') return (state.shared.find(h=>h.id===id)||{}).hook_text || '';
    if(kind==='content') return (state.sharedContent.find(c=>c.id===id)||{}).title || '';
    return '';
  }

  // Bảng gốc thật trong DB ứng với từng loại key — dùng để ghi lại "bài mới viết từ đâu" khi lưu ở
  // Viết Content (posts.source_table/source_id), rồi đếm ngược lại ở đây để hiện "✓ Đã dùng N lần".
  const SOURCE_TABLE_BY_KIND = { personal:'hooks_bank_personal', shared:'hooks_bank_shared', content:'content_bank_shared' };
  function sourceRefForKey(key){
    if(!key) return null;
    const [kind, id] = key.split(':');
    const table = SOURCE_TABLE_BY_KIND[kind];
    return table ? { table, id } : null;
  }
  function usageCountFor(key){
    const ref = sourceRefForKey(key);
    if(!ref) return 0;
    return state.posts.filter(p=>p.source_table===ref.table && p.source_id===ref.id).length;
  }
  function usageBadgeHtml(key){
    const n = usageCountFor(key);
    return n>0 ? `<span style="color:var(--accent);font-size:13.5px;font-weight:600;">✓ Đã dùng viết bài ${n} lần</span>` : '';
  }
  // Hook đã dùng viết bài rồi thì đẩy xuống cuối danh sách — hook chưa dùng nổi lên trên để dễ chọn
  // tiếp (theo phản hồi chị Quỳnh 21/8), giữ nguyên thứ tự tương đối trong từng nhóm. keyFn nhận 1
  // item, trả về đúng key dùng cho usageCountFor (khác nhau giữa personal/shared/content).
  function sortUnusedFirst(items, keyFn){
    return items
      .map((item,i)=>({ item, i, used: usageCountFor(keyFn(item)) > 0 }))
      .sort((a,b)=> a.used===b.used ? a.i-b.i : (a.used?1:-1))
      .map(x=>x.item);
  }

  function html(){
    if(state.error) return `
      <div class="page-head"><h1>Kho Hook</h1></div>
      <div class="error-box">Chưa dùng được mục này: ${esc(state.error)}. Cần chạy file supabase/schema_full.sql trong Supabase SQL Editor trước.</div>`;
    return `
      <span class="tour-trigger" id="kh-start-tour">❓ Hướng dẫn</span>
      <div class="page-head"><div style="display:flex;align-items:center;gap:14px;">${pageIconHtml('kho-hook')}<h1>Kho Hook</h1></div><p>Nhập chủ đề, chọn loại hook, AI sinh ngay ví dụ đúng chủ đề — hoặc tra cứu kho có sẵn.</p></div>
      <div class="tab-row">
        <div class="tab-btn ${state.tab==='tao-hook'?'active':''}" data-tab="tao-hook">Tạo Hook</div>
        <div class="tab-btn ${state.tab==='kho-toi'?'active':''}" data-tab="kho-toi">Kho của tôi (${state.personal.length})</div>
        <div class="tab-btn ${state.tab==='kho-chung'?'active':''}" data-tab="kho-chung">Kho Hook Viral (${state.shared.length + state.sharedContent.length})</div>
      </div>
      ${state.tab==='tao-hook' ? taoHookTab() : state.tab==='kho-toi' ? khoToiTab() : khoChungTab()}
    `;
  }

  function taoHookTab(){
    const hasPositioning = !!(state.positioning && state.positioning.luot1);
    return `
      <div class="hint-box" style="margin-bottom:14px;">Câu hook (câu mở đầu) quyết định người xem có dừng lại đọc tiếp hay lướt qua — quan trọng ngang bài viết. Nhập chủ đề + chọn đúng mục tiêu, AI sinh ngay 5 hook phù hợp, lưu lại vào <b>Kho của tôi</b> để dùng dần.</div>
      <div class="card">
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Chủ đề muốn viết hook</label>
        <textarea id="gen-topic" style="min-height:auto;height:52px;" placeholder="Ví dụ: sai lầm khiến dòng tiền cá nhân bị nghẽn">${esc(state.genTopic)}</textarea>

        ${!hasPositioning ? `
          <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Ngành/đối tượng (không bắt buộc)</label>
          <textarea id="gen-quick-context" style="min-height:auto;height:44px;" placeholder="Ví dụ: Coach tài chính cá nhân, hướng tới người mới đi làm...">${esc(state.genQuickContext)}</textarea>
        ` : ''}

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Mục tiêu content này là gì?</label>
        <div class="chips">
          ${CONTENT_GOALS.map(g=>`<div class="chip ${state.genGoal===g.key?'selected':''}" data-gen-goal="${g.key}">${esc(g.label)}</div>`).join('')}
        </div>
        <div style="margin-top:6px;font-size:14px;color:var(--ink-soft);">${esc((CONTENT_GOALS.find(g=>g.key===state.genGoal)||{}).desc||'')}</div>

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Loại hook phù hợp mục tiêu này</label>
        <div class="chips">
          ${(state.genShowAllCats ? HOOK_GEN_CATEGORIES : HOOK_GEN_CATEGORIES.filter(c=>(GOAL_RECOMMENDED_CATS[state.genGoal]||[]).includes(c.key)))
            .map(c=>`<div class="chip ${state.genCategory===c.key?'selected':''}" data-gen-cat="${c.key}">${esc(c.label)}</div>`).join('')}
        </div>
        <div style="margin-top:6px;">
          <span style="font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="toggle-all-cats">${state.genShowAllCats?'Chỉ xem loại phù hợp mục tiêu này':'Xem tất cả 15 loại hook →'}</span>
        </div>

        <div class="btn-row" style="margin-top:14px;"><button class="btn" data-action="generate-hooks" ${state.genLoading?'disabled':''}>${state.genLoading?'Đang sinh hook…':'Tạo 5 hook'}</button> <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">(tốn 1 lượt AI)</span></div>
        <div class="hint-box" style="margin-top:10px;">AI cần khoảng 30-40 giây để ra 5 hook + 3 tiêu đề thumbnail.</div>
        ${state.genError?`<div class="error-box">${esc(state.genError)}</div>`:''}
      </div>

      ${state.genResult ? `
        <div style="margin-top:20px;display:flex;flex-direction:column;gap:10px;">
          ${state.genResult.map((h,i)=>`
            <div class="section">
              <div class="body" style="font-weight:600;">${esc(h)}</div>
              <div class="btn-row" style="margin-top:10px;justify-content:flex-start;">
                <button class="btn btn-sm" data-save-gen="${i}" ${state.genSavedIdx[i]?'disabled':''}>${state.genSavedIdx[i]?'Đã lưu ✓':'Lưu vào Kho của tôi'}</button>
                <span class="btn-ghost btn btn-sm" data-write-gen="${i}">Viết content từ hook này →</span>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${state.genThumbTitles ? `
        <h3 style="font-family:'IBM Plex Mono',monospace;font-size:14.5px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;margin:22px 0 12px;">Gợi ý tiêu đề ghi lên thumbnail</h3>
        <div style="display:flex;flex-direction:column;gap:10px;">
          ${state.genThumbTitles.map((t,i)=>`
            <div class="section">
              <div class="body" style="font-weight:700;text-transform:uppercase;">${esc(t)}</div>
              <div class="btn-row" style="margin-top:10px;justify-content:flex-start;">
                <span class="btn-ghost btn btn-sm" data-use-thumb="${i}">Dùng làm tiêu đề ảnh →</span>
                <button class="btn btn-sm" data-save-thumb="${i}" ${state.genThumbSavedIdx[i]?'disabled':''}>${state.genThumbSavedIdx[i]?'Đã lưu ✓':'Lưu vào Kho Hook'}</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
  }

  function writeActionHtml(key){
    const isOpen = state.writeFor === key;
    return `
      <div class="kh-actions">
        <span class="kh-primary" data-write-toggle="${key}">${isOpen?'✕ Đóng':'✍️ Viết bài'}</span>
      </div>
      ${isOpen ? writePanelHtml() : ''}
    `;
  }

  // Trước đây có thêm nút "Tạo 5 ý tưởng mới từ đây" gọi AI (api/goi-y-tu-nguon) — bỏ vì bước AI
  // phụ này làm người dùng phải chờ thêm 1 lần nữa (sau khi vẫn còn phải chờ AI viết bài ở Viết
  // Content), tốn thêm lượt oan cho 1 bước không bắt buộc. Giờ chỉ còn 2 lối đơn giản, không tốn
  // lượt, không phải chờ: chuyển thẳng sang Viết Content với hook này, hoặc copy để tự dán ở đâu
  // cũng được (kể cả ngoài app).
  function writePanelHtml(){
    return `
      <div class="hint-box" style="margin-top:10px;">Bấm "Copy hook này" rồi sang <a href="#viet-content">Viết Content</a>, dán vào ô ý tưởng bài viết — hoặc bấm "Viết bài ngay" để tự động chuyển sang đó với hook này luôn.</div>
      <div class="btn-row" style="margin-top:10px;justify-content:flex-start;">
        <button class="btn btn-sm" data-write-keep="1">Viết bài ngay →</button>
        <button class="btn-ghost btn btn-sm" data-copy-hook="1">${state.copiedFor===state.writeFor?'Đã copy ✓':'Copy hook này'}</button>
      </div>`;
  }

  // Thanh chip lọc theo trục — LUÔN hiển thị cùng danh sách đầy đủ ngay bên dưới, không còn là
  // màn hình chặn phải chọn trục xong mới thấy item.
  // Thanh công cụ gọn + "Xem thêm" dùng chung (cùng mẫu với kho-content.js): 1 hàng = ô tìm + lọc loại hook,
  // dính dưới thanh tab; hiện 12 hook/lần thay vì xổ cả trăm thẻ (chị Quỳnh 22/12: dễ tìm, đừng dài dòng).
  const KH_PAGE = 12;
  function khToolbarHtml(searchAttr, searchVal, selectsHtml){
    return `<div class="kh-toolbar"><input type="text" ${searchAttr} value="${esc(searchVal)}" placeholder="🔍 Tìm theo câu hook hoặc ghi chú…">${selectsHtml||''}</div>`;
  }
  function khCountHtml(shown, total){ return `<div class="kh-count"><b>${total}</b> hook · xếp theo thứ tự A → Z</div>`; }
  function khMoreHtml(kind, shown, total){
    if(shown >= total) return '';
    const rest = total - shown;
    return `<div class="kh-more" data-kh-more="${kind}">Xem thêm ${Math.min(KH_PAGE, rest)} hook <span>(còn ${rest})</span> ▾</div>`;
  }
  // Xếp A→Z + dải chữ cái (cùng mẫu kho-content.js).
  function khClean(t){ return (t||'').replace(/^[^\p{L}\p{N}]+/u, '').trim(); }
  function khSortAbc(items, fn){ return items.slice().sort((a,b)=>khClean(fn(a)).localeCompare(khClean(fn(b)), 'vi', { numeric:true, sensitivity:'base' })); }
  function khLetter(t){
    const c = khClean(t).charAt(0).toUpperCase();
    if(!c) return '0-9';
    if(c==='Đ') return 'Đ';
    const base = c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    return /[A-Z]/.test(base) ? base : '0-9';
  }
  function khAbc(items, fn, render){
    return items.map((it,i)=>{
      const L = khLetter(fn(it)), prev = i ? khLetter(fn(items[i-1])) : null;
      return (L!==prev ? `<div class="kh-letter">${L}</div>` : '') + render(it,i);
    }).join('');
  }
  function khChip(t, cls){ return `<span class="kh-chip ${cls||''}">${t}</span>`; }
  function khFold(innerHtml){
    return `<details class="kh-hint"><summary>ℹ️ Kho này dùng để làm gì?</summary><div class="hint-box" style="margin:8px 0 0;">${innerHtml}</div></details>`;
  }
  function pillarSelectHtml(items, currentKey, dataAttr){
    const opts = HOOK_PILLARS.map(p=>{
      const count = items.filter(h=>(h.tags||[]).includes(p.key)).length;
      return count ? `<option value="${p.key}" ${currentKey===p.key?'selected':''}>${esc(p.label)} (${count})</option>` : '';
    }).join('');
    const noneCount = items.filter(h=>!(h.tags||[]).length).length;
    return `<select data-${dataAttr} style="width:auto;min-width:150px;margin-top:0;padding:8px 30px 8px 12px;font-size:14.5px;border-radius:999px;">
      <option value="all" ${currentKey==='all'?'selected':''}>Tất cả loại (${items.length})</option>
      ${opts}${noneCount?`<option value="none" ${currentKey==='none'?'selected':''}>Chưa phân loại (${noneCount})</option>`:''}
    </select>`;
  }
  function pillarChipsHtml(items, currentKey, dataAttr){
    const chips = HOOK_PILLARS.map(p=>{
      const count = items.filter(h=>(h.tags||[]).includes(p.key)).length;
      if(count===0) return '';
      return `<div class="chip ${currentKey===p.key?'selected':''}" data-${dataAttr}="${p.key}">${esc(p.label)} (${count})</div>`;
    }).join('');
    const noneCount = items.filter(h=>!(h.tags||[]).length).length;
    const noneChip = noneCount ? `<div class="chip ${currentKey==='none'?'selected':''}" data-${dataAttr}="none">Chưa phân loại (${noneCount})</div>` : '';
    return `<div class="chips" style="margin-bottom:16px;">
      <div class="chip ${currentKey==='all'?'selected':''}" data-${dataAttr}="all">Tất cả (${items.length})</div>
      ${chips}${noneChip}
    </div>`;
  }
  function filterByPillar(items, key){
    return key==='all' ? items : key==='none' ? items.filter(h=>!(h.tags||[]).length) : items.filter(h=>(h.tags||[]).includes(key));
  }

  function sharePromptHtml(){
    return `
      <div class="hint-box" style="margin-top:14px;display:flex;flex-direction:column;gap:10px;">
        <div>Bạn vừa thêm 1 hook từ content viral — muốn đề xuất đẩy lên <b>Kho Hook Viral</b> để mọi người cùng dùng không? Admin sẽ xem qua rồi mới duyệt hiển thị công khai.</div>
        <div class="btn-row" style="margin-top:0;justify-content:flex-start;">
          <button class="btn btn-sm" data-share-yes="1" ${state.shareSubmitting?'disabled':''}>${state.shareSubmitting?'Đang gửi…':'Có, đề xuất lên Kho chung'}</button>
          <span class="btn-ghost btn btn-sm" data-share-no="1">Không, giữ riêng</span>
        </div>
      </div>
    `;
  }

  function khoToiTab(){
    const hint = khFold(`Hook hay của riêng bạn — tự nghĩ ra hoặc lưu lại từ hook AI vừa sinh. <b>Đặc biệt nên cập nhật cả hook từ content đang viral bạn tự tìm thấy ở nơi khác</b> — AI sẽ tự chọn đúng trục nội dung và loại hook giúp bạn, không cần tự chọn nữa.`);
    const addOpen = state.showAddForm || !!(state.newEntry.hook_text || state.newEntry.note || state.addError);
    return hint + `
      <div class="kh-add-toggle ${addOpen?'open':''}" data-action="toggle-add-form">${addOpen?'✕ Đóng khung thêm hook':'＋ Thêm hook vào kho của tôi'}</div>
      ${addOpen ? `<div class="card">
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Câu hook</label>
        <textarea id="ne-hook" style="min-height:auto;height:56px;">${esc(state.newEntry.hook_text)}</textarea>
        <div style="margin-top:6px;font-size:13.5px;color:var(--ink-soft);">Không cần chọn loại hook — hệ thống tự nhận diện khi bạn lưu.</div>
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Ghi chú (tuỳ chọn)</label>
        <textarea id="ne-note" style="min-height:auto;height:44px;">${esc(state.newEntry.note)}</textarea>

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Đây có phải hook từ content đang viral bạn tìm thấy ở nơi khác không?</label>
        <div class="chips">
          <div class="chip ${state.newEntry.isViral===true?'selected':''}" data-ne-viral="yes">Có, từ content viral tôi sưu tầm</div>
          <div class="chip ${state.newEntry.isViral===false?'selected':''}" data-ne-viral="no">Không, hook tôi tự nghĩ</div>
        </div>
        ${state.newEntry.isViral===true ? `
          <div style="display:flex;gap:12px;margin-top:12px;flex-wrap:wrap;">
            <div style="flex:1;min-width:140px;">
              <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Số lượt xem (view) — nếu biết</label>
              <input id="ne-views" type="text" value="${esc(state.newEntry.viralViews)}" placeholder="VD: 500k" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;background:#FDFCF8;">
            </div>
            <div style="flex:1;min-width:140px;">
              <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Số lượt thích (like) — nếu biết</label>
              <input id="ne-likes" type="text" value="${esc(state.newEntry.viralLikes)}" placeholder="VD: 20k" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;background:#FDFCF8;">
            </div>
          </div>
        ` : ''}

        <div class="btn-row" style="margin-top:14px;"><button class="btn" data-action="add" ${state.addingHook?'disabled':''}>${state.addingHook?'Đang nhận diện…':'Thêm vào kho của tôi'}</button></div>
        ${state.addError?`<div class="error-box">${esc(state.addError)}</div>`:''}
      </div>` : ''}
      ${state.sharePromptFor ? sharePromptHtml() : ''}
      ${state.shareDoneFor ? `<div class="hint-box" style="margin-top:14px;">${esc(state.shareDoneFor)}</div>` : ''}
      <div style="margin-top:20px;">
        ${khoToiListHtml()}
      </div>
    `;
  }

  // Thanh thao tác hàng loạt — cùng pattern đã thêm ở kho-content.js (bulkBarHtml).
  // "mục chọn tất cả của các kho đâu??" (chị Quỳnh 2026-09-15) — luôn hiện "Chọn tất cả" phía trên
  // danh sách, khối xoá chỉ hiện thêm khi đã chọn từ 1 mục. allIds là id các mục ĐANG HIỂN THỊ sau
  // lọc/tìm kiếm (khớp cách đã làm ở kho-content.js).
  function bulkBarHtml(selectedSet, listKey, allIds){
    const allSelected = allIds.length > 0 && allIds.every(id=>selectedSet.has(id));
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <label style="display:flex;align-items:center;gap:6px;font-size:14px;color:var(--ink-soft);cursor:pointer;">
          <input type="checkbox" data-select-all="${listKey}" data-select-all-ids="${allIds.join(',')}" ${allSelected?'checked':''}>
          Chọn tất cả (${allIds.length})
        </label>
        ${selectedSet.size > 0 ? `
        <div class="btn-row" style="margin-top:0;align-items:center;">
          <span style="font-size:14px;color:var(--ink-soft);">Đã chọn <b>${selectedSet.size}</b></span>
          <span style="color:var(--danger);cursor:pointer;font-size:14.5px;font-weight:600;" data-bulk-delete="${listKey}">Xoá tất cả đã chọn</span>
          <span class="btn-ghost btn btn-sm" data-bulk-clear="${listKey}">Bỏ chọn</span>
        </div>
        ` : ''}
      </div>
      ${state.bulkDeleteError?`<div class="error-box" style="margin-bottom:12px;">${esc(state.bulkDeleteError)}</div>`:''}
    `;
  }

  function khoToiListHtml(){
    if(state.personal.length===0) return `<div style="color:var(--ink-soft);font-size:15.5px;">Kho của bạn đang trống.</div>`;

    let items = filterByPillar(state.personal, state.khoToiPillar);
    const q = state.khoToiSearch.trim().toLowerCase();
    if(q) items = items.filter(h=>((h.hook_text||'')+' '+(h.note||'')).toLowerCase().includes(q));
    items = khSortAbc(items, h=>h.hook_text);
    const toolbar = khToolbarHtml('data-khotoi-search', state.khoToiSearch, pillarSelectHtml(state.personal, state.khoToiPillar, 'khotoi-pillar'));
    if(items.length===0) return toolbar + `<div style="color:var(--ink-soft);font-size:15.5px;">Không có hook nào khớp tìm kiếm.</div>`;
    const kTotal = items.length;
    return toolbar + khCountHtml(items.length, kTotal) + bulkBarHtml(state.selectedPersonal, 'hooks_bank_personal', items.map(h=>h.id)) + khAbc(items, h=>h.hook_text, h=>{
      const vv = (h.viral_views||h.viral_likes) ? [h.viral_views&&('view '+h.viral_views), h.viral_likes&&('like '+h.viral_likes)].filter(Boolean).map(esc).join(', ') : '';
      const sh = h.share_status==='approved' ? khChip('✓ Đã lên Kho chung','ok') : (h.share_status==='pending' ? khChip('Đang chờ duyệt','warn') : '');
      const used = usageCountFor('personal:'+h.id);
      return `
      <div class="section kh-card">
        <label class="kh-card-head" style="cursor:pointer;"><span style="display:flex;gap:10px;align-items:flex-start;min-width:0;"><input type="checkbox" data-select-personal="${h.id}" ${state.selectedPersonal.has(h.id)?'checked':''} style="margin-top:5px;flex-shrink:0;"><h3>${esc(khClean(h.hook_text))}</h3></span></label>
        <div class="kh-chips">${khChip(esc(categoryLabel(h.category)),'src')}${h.is_viral?khChip('VIRAL','hot'):''}${vv?khChip(vv):''}${sh}${used>0?khChip('Đã dùng '+used+' lần','ok'):''}</div>
        ${h.note?`<div class="kh-body expanded" style="color:var(--ink-soft);font-size:14.5px!important;">${esc(h.note)}</div>`:''}
        ${(()=>{ const k='personal:'+h.id, isOpen=state.expandedOptionsIds.has(h.id);
          return `<div class="kh-foot"><span class="kh-primary" data-write-toggle="${k}">${state.writeFor===k?'✕ Đóng':'✍️ Viết bài'}</span><span class="kh-opts-btn" data-toggle-options="${h.id}">⚙️ Tuỳ chọn ${isOpen?'▴':'▾'}</span></div>`
            + (state.writeFor===k ? writePanelHtml() : '') + (isOpen ? `<div class="kh-opts">${khoToiOptionsBodyHtml(h)}</div>` : ''); })()}
      </div>`;
    });
  }

  // "các tác vụ đều có nút bấm vào mới hiện chứ ko liệt kê hết ra như này, từ giờ nó là quy tắc bắt
  // buộc cho tất cả các app" (chị Quỳnh 2026-09-14) — cùng đúng pattern "▾ Tuỳ chọn" đã có ở
  // kho-content.js (postOptionsPanelHtml).
  function khoToiOptionsPanelHtml(h){
    const isOpen = state.expandedOptionsIds.has(h.id);
    return `
      <div class="kh-opts">
        <span class="kh-opts-btn" data-toggle-options="${h.id}">⚙️ Tuỳ chọn ${isOpen?'▴':'▾'}</span>
        ${isOpen ? khoToiOptionsBodyHtml(h) : ''}
      </div>
    `;
  }
  function khoToiOptionsBodyHtml(h){
    return `
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:12px;">
        <!-- "cho kho hook cũng thế luôn" (chị Quỳnh 2026-09-14) — y hệt "Đẩy vào Bài đã viết"/"Thêm
        vào lịch luôn" ở kho-content.js: đẩy THẲNG hook (không qua AI) thành 1 bài trong "Bài đã viết"
        — dùng làm điểm bắt đầu để tự viết tiếp/sửa, không phải bài hoàn chỉnh. -->
        <div class="btn-row" style="margin-top:0;justify-content:flex-start;">
          <span class="btn-ghost btn btn-sm" ${state.promotingId===h.id?'disabled':''} data-promote-post="${h.id}">${state.promotingId===h.id?'Đang đẩy…':'→ Đẩy vào Bài đã viết'}</span>
          <span class="btn-ghost btn btn-sm" ${state.promotingId===h.id?'disabled':''} data-promote-schedule="${h.id}">${state.promotingId===h.id?'Đang xử lý…':'→ Thêm vào lịch luôn'}</span>
        </div>
        ${state.promoteErrorFor===h.id?`<div class="error-box">${esc(state.promoteError)}</div>`:''}
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--line);">
          ${h.share_status==='pending'?'<span style="font-size:13.5px;color:var(--gold);">Đang chờ admin duyệt lên Kho chung</span>'
            :h.share_status==='approved'?'<span style="font-size:13.5px;color:var(--accent);">Đã lên Kho chung ✓</span>'
            // "bài trong kho của tôi cũng phải có nút bấm đóng góp vào kho viral chứ" (chị Quỳnh
            // 2026-09-07) — cùng lý do đã sửa ở kho-content.js: trước đây chỉ mời đóng góp 1 LẦN DUY
            // NHẤT ngay lúc thêm hook mới, bỏ lỡ là hết cách đóng góp lại.
            :`<span class="btn-ghost btn btn-sm" data-contribute-personal="${h.id}">Đóng góp vào Kho Viral</span>`}
          <span style="color:var(--danger);cursor:pointer;font-size:13.5px;" data-del="${h.id}">Xoá</span>
        </div>
      </div>
    `;
  }

  // Đẩy nguyên văn 1 hook Kho của tôi thành 1 bài trong "Bài đã viết" (posts) — KHÔNG gọi AI, dùng
  // làm điểm bắt đầu để tự viết tiếp/sửa (khác hẳn hook chỉ là câu mở đầu, chưa phải bài hoàn chỉnh) —
  // cùng cơ chế với kho-content.js (source_table/source_id, window.PendingPost khi cần xếp lịch luôn).
  async function promoteToPersonalPost(id, alsoSchedule){
    const h = state.personal.find(x=>x.id===id);
    if(!h || state.promotingId) return;
    state.promotingId = id; state.promoteErrorFor = null; state.promoteError = null; draw();
    const content = h.hook_text + (h.note ? `\n\n${h.note}` : '');
    const { data, error } = await ctx.supabase.from('posts').insert({
      user_id: ctx.user.id, title: excerpt(h.hook_text, 60), content, tags: h.tags || null,
      source_table: 'hooks_bank_personal', source_id: h.id,
    }).select().single();
    state.promotingId = null;
    if(error){ state.promoteErrorFor = id; state.promoteError = error.message; draw(); return; }
    if(alsoSchedule){
      window.PendingPost = data;
      location.hash = 'lich-dang';
      return;
    }
    // "Bài đã viết" không nằm trong module này (kho-content.js mới có) — nhảy sang đó, dùng luôn
    // window.PendingViewPostId đã có (xem kho-content.js: mở đúng tab, bung nội dung, cuộn tới bài).
    window.PendingViewPostId = data.id;
    location.hash = 'kho-content';
  }

  // "cho e quyền đc xóa ở kho hook luôn. và quyền đc chuyển trụ nội dung ở các kho khi e thấy phân
  // loại chưa chuẩn. các quyền này gộp thành dấu ... cho gọn" (chị Quỳnh 2026-09-01) — gộp 2 quyền
  // admin (xoá + đổi trục) vào 1 nút "⋯" duy nhất, mở ra mới thấy, đỡ chiếm chỗ trên mỗi thẻ khi
  // phần lớn người dùng (không phải admin) không thấy gì cả. Item có thể từ 2 bảng gốc khác nhau
  // (combinedShared() gộp hooks_bank_shared + content_bank_shared) — dispatch đúng bảng theo _src.
  function adminMenuParts(h){
    if(!isAdmin) return { btn:'', body:'' };
    const key = h._src+':'+h.id;
    const isOpen = state.adminMenuFor === key;
    const currentPillar = (h.tags && h.tags[0]) || '';
    return {
      btn: `<span class="kh-opts-btn" data-admin-menu-toggle="${key}">⚙️ Tuỳ chọn ${isOpen?'▴':'▾'}</span>`,
      body: `${isOpen ? `
          <div style="margin-top:8px;padding:10px;border:1px solid var(--line);border-radius:8px;display:flex;flex-direction:column;gap:8px;background:var(--panel);">
            <div>
              <label style="display:block;font-size:12.5px;color:var(--ink-soft);margin-bottom:4px;">Đổi trục nội dung (khi thấy phân loại chưa chuẩn)</label>
              <select data-admin-pillar-select="${key}" style="width:100%;font-size:14px;padding:4px;">
                <option value="" ${!currentPillar?'selected':''}>— Chưa phân loại —</option>
                ${HOOK_PILLARS.map(p=>`<option value="${p.key}" ${currentPillar===p.key?'selected':''}>${esc(p.label)}</option>`).join('')}
              </select>
            </div>
            <span style="color:var(--danger);cursor:pointer;font-size:14px;" data-admin-del="${key}">Xoá khỏi Kho chung</span>
          </div>
        ` : ''}`
    };
  }
  function adminMenuHtml(h){ const q = adminMenuParts(h); return q.btn ? `<div>${q.btn}${q.body}</div>` : ''; }

  function khoChungTab(){
    const all = combinedShared();
    const hint = khFold(`Hook <b>đã được kiểm chứng viral</b> — câu mở đầu đã khiến rất nhiều người dừng lại xem — do đội ngũ tuyển chọn và cập nhật liên tục.<br><br>Dùng làm <b>mẫu</b> để viết hook riêng cho chủ đề của bạn, <b>không phải để copy nguyên văn</b>.`);
    if(all.length===0) return hint + `<div class="card" style="color:var(--ink-soft);">Kho Hook Viral chưa có hook nào — sẽ được cập nhật từ đội ngũ.</div>`;

    let items = filterByPillar(all, state.chungPillar);
    const q = state.chungSearch.trim().toLowerCase();
    if(q) items = items.filter(h=>((h.hook_text||'')+' '+(h.note||'')).toLowerCase().includes(q));
    items = khSortAbc(items, h=>h.hook_text);
    const toolbar = khToolbarHtml('data-chung-search', state.chungSearch, pillarSelectHtml(all, state.chungPillar, 'chung-pillar'));
    if(items.length===0) return hint + toolbar + `<div style="color:var(--ink-soft);font-size:15.5px;">Không có hook nào khớp tìm kiếm.</div>`;
    const cTotal = items.length;
    return hint + toolbar + khCountHtml(items.length, cTotal) + khAbc(items, h=>h.hook_text, h=>{
      const used = usageCountFor(h._src+':'+h.id);
      return `
      <div class="section kh-card">
        <div class="kh-card-head"><h3>${esc(khClean(h.hook_text))}</h3></div>
        <div class="kh-chips">${khChip(h._src==='content' ? 'Từ Kho Content' : esc(categoryLabel(h.category)),'src')}${used>0?khChip('Đã dùng '+used+' lần','ok'):''}</div>
        ${h.note?`<div class="kh-body expanded" style="color:var(--ink-soft);font-size:14.5px!important;">${esc(h.note)}</div>`:''}
        ${(()=>{ const k=h._src+':'+h.id, q=adminMenuParts(h);
          return `<div class="kh-foot"><span class="kh-primary" data-write-toggle="${k}">${state.writeFor===k?'✕ Đóng':'✍️ Viết bài'}</span>${q.btn}</div>`
            + (state.writeFor===k ? writePanelHtml() : '') + (q.body ? `<div class="kh-opts">${q.body}</div>` : ''); })()}
      </div>`;
    });
  }

  function bind(){
    const tourBtn = container.querySelector('#kh-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>{ if(state.tab!=='tao-hook'){ state.tab='tao-hook'; draw(); } window.startPageTour(TOUR_STEPS); };

    container.querySelectorAll('[data-tab]').forEach(el=>{ el.onclick = ()=>{ state.tab = el.getAttribute('data-tab'); draw(); }; });
    container.querySelectorAll('[data-toggle-options]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-toggle-options');
        if(state.expandedOptionsIds.has(id)) state.expandedOptionsIds.delete(id); else state.expandedOptionsIds.add(id);
        draw();
      };
    });
    container.querySelectorAll('[data-chung-pillar]').forEach(el=>{
      el.onchange = ()=>{ state.chungPillar = el.value; state.limit.chung = KH_PAGE; draw(); };
    });
    container.querySelectorAll('[data-khotoi-pillar]').forEach(el=>{
      el.onchange = ()=>{ state.khoToiPillar = el.value; state.limit.khotoi = KH_PAGE; draw(); };
    });
    container.querySelectorAll('[data-kh-more]').forEach(el=>{
      el.onclick = ()=>{ const k = el.getAttribute('data-kh-more'); state.limit[k] += KH_PAGE; draw(); };
    });
    container.querySelectorAll('[data-action="toggle-add-form"]').forEach(el=>{
      el.onclick = ()=>{ state.showAddForm = !(state.showAddForm || !!(state.newEntry.hook_text || state.newEntry.note || state.addError)); if(!state.showAddForm){ state.newEntry.hook_text=''; state.newEntry.note=''; state.addError=null; } draw(); };
    });
    const khoToiSearchInput = container.querySelector('[data-khotoi-search]');
    if(khoToiSearchInput) khoToiSearchInput.oninput = ()=>{
      state.khoToiSearch = khoToiSearchInput.value; state.limit.khotoi = KH_PAGE;
      const pos = khoToiSearchInput.selectionStart;
      draw();
      const newEl = container.querySelector('[data-khotoi-search]');
      if(newEl){ newEl.focus(); newEl.setSelectionRange(pos, pos); }
    };
    const chungSearchInput = container.querySelector('[data-chung-search]');
    if(chungSearchInput) chungSearchInput.oninput = ()=>{
      state.chungSearch = chungSearchInput.value; state.limit.chung = KH_PAGE;
      const pos = chungSearchInput.selectionStart;
      draw();
      const newEl = container.querySelector('[data-chung-search]');
      if(newEl){ newEl.focus(); newEl.setSelectionRange(pos, pos); }
    };

    container.querySelectorAll('[data-ne-viral]').forEach(el=>{
      el.onclick = ()=>{
        state.newEntry.isViral = el.getAttribute('data-ne-viral')==='yes';
        draw();
      };
    });

    const gt = container.querySelector('#gen-topic'); if(gt) gt.oninput = ()=>{ state.genTopic = gt.value; persistGenDraft(); };
    const gqc = container.querySelector('#gen-quick-context'); if(gqc) gqc.oninput = ()=>{ state.genQuickContext = gqc.value; persistGenDraft(); };
    container.querySelectorAll('[data-gen-goal]').forEach(el=>{
      el.onclick = ()=>{
        state.genGoal = el.getAttribute('data-gen-goal');
        const recommended = GOAL_RECOMMENDED_CATS[state.genGoal] || [];
        if(!state.genShowAllCats && recommended.length) state.genCategory = recommended[0];
        draw();
      };
    });
    const toggleAllCats = container.querySelector('[data-action="toggle-all-cats"]');
    if(toggleAllCats) toggleAllCats.onclick = ()=>{ state.genShowAllCats = !state.genShowAllCats; draw(); };
    container.querySelectorAll('[data-gen-cat]').forEach(el=>{
      el.onclick = ()=>{ state.genCategory = el.getAttribute('data-gen-cat'); draw(); };
    });
    const genHooksBtn = container.querySelector('[data-action="generate-hooks"]');
    if(genHooksBtn) genHooksBtn.onclick = generateHooksByTopic;
    container.querySelectorAll('[data-save-gen]').forEach(el=>{
      el.onclick = ()=>{ saveGeneratedHook(Number(el.getAttribute('data-save-gen'))); };
    });
    container.querySelectorAll('[data-write-gen]').forEach(el=>{
      el.onclick = ()=>{
        const i = Number(el.getAttribute('data-write-gen'));
        window.PendingTopic = state.genResult[i];
        // Đây đã là 1 hook hoàn chỉnh (không phải ý tưởng thô) — Viết Content phải giữ nguyên câu
        // này làm hook mở đầu, không được viết lại (theo phản hồi chị Quỳnh 21/8: "chỉ hook có số
        // mới được đổi số, không phải đổi cả hook").
        window.PendingIsHook = true;
        location.hash = 'viet-content';
      };
    });
    container.querySelectorAll('[data-use-thumb]').forEach(el=>{
      el.onclick = ()=>{
        const i = Number(el.getAttribute('data-use-thumb'));
        window.PendingImageTitle = state.genThumbTitles[i];
        location.hash = 'tao-anh';
      };
    });
    container.querySelectorAll('[data-save-thumb]').forEach(el=>{
      el.onclick = ()=>{ saveThumbTitleAsHook(Number(el.getAttribute('data-save-thumb'))); };
    });

    const h = container.querySelector('#ne-hook'); if(h) h.oninput = ()=>state.newEntry.hook_text = h.value;
    const n = container.querySelector('#ne-note'); if(n) n.oninput = ()=>state.newEntry.note = n.value;
    const v1 = container.querySelector('#ne-views'); if(v1) v1.oninput = ()=>state.newEntry.viralViews = v1.value;
    const v2 = container.querySelector('#ne-likes'); if(v2) v2.oninput = ()=>state.newEntry.viralLikes = v2.value;
    const addBtn = container.querySelector('[data-action="add"]');
    if(addBtn) addBtn.onclick = addHook;
    container.querySelectorAll('[data-del]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-del');
        if(!(await confirmModal('Xoá vĩnh viễn hook này khỏi Kho của tôi? Không khôi phục được.'))) return;
        await ctx.supabase.from('hooks_bank_personal').delete().eq('id', id);
        await loadPersonal(); draw();
      };
    });
    container.querySelectorAll('[data-select-personal]').forEach(el=>{
      el.onchange = ()=>{
        const id = el.getAttribute('data-select-personal');
        if(el.checked) state.selectedPersonal.add(id); else state.selectedPersonal.delete(id);
        draw();
      };
    });
    container.querySelectorAll('[data-bulk-clear]').forEach(el=>{
      el.onclick = ()=>{ state.selectedPersonal.clear(); draw(); };
    });
    container.querySelectorAll('[data-select-all]').forEach(el=>{
      el.onchange = ()=>{
        const ids = el.getAttribute('data-select-all-ids').split(',').filter(Boolean);
        if(el.checked) ids.forEach(id=>state.selectedPersonal.add(id)); else ids.forEach(id=>state.selectedPersonal.delete(id));
        draw();
      };
    });
    container.querySelectorAll('[data-bulk-delete]').forEach(el=>{
      el.onclick = async ()=>{
        const ids = Array.from(state.selectedPersonal);
        if(!ids.length) return;
        if(!(await confirmModal(`Xoá vĩnh viễn ${ids.length} hook đã chọn khỏi Kho của tôi? Không khôi phục được.`))) return;
        // "e ko xóa được content khi chọn nhiều content" (chị Quỳnh 2026-09-15) — cùng lỗi đã sửa ở
        // kho-content.js: trước đây bỏ qua hẳn {error}, xoá thất bại vẫn âm thầm coi như thành công.
        state.bulkDeleteError = null;
        const { error } = await ctx.supabase.from('hooks_bank_personal').delete().in('id', ids);
        if(error){ state.bulkDeleteError = error.message; draw(); return; }
        state.selectedPersonal.clear();
        await loadPersonal(); draw();
      };
    });
    container.querySelectorAll('[data-contribute-personal]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-contribute-personal');
        if(!(await confirmModal('Đề xuất hook này lên Kho Hook Viral để mọi người cùng dùng? Admin sẽ xem qua rồi mới duyệt hiển thị công khai.', 'Đề xuất'))) return;
        await ctx.supabase.from('hooks_bank_personal').update({ share_status:'pending' }).eq('id', id);
        await loadPersonal(); draw();
      };
    });
    container.querySelectorAll('[data-promote-post]').forEach(el=>{
      el.onclick = ()=>{ promoteToPersonalPost(el.getAttribute('data-promote-post'), false); };
    });
    container.querySelectorAll('[data-promote-schedule]').forEach(el=>{
      el.onclick = ()=>{ promoteToPersonalPost(el.getAttribute('data-promote-schedule'), true); };
    });

    const shareYes = container.querySelector('[data-share-yes]');
    if(shareYes) shareYes.onclick = ()=>confirmShare(true);
    const shareNo = container.querySelector('[data-share-no]');
    if(shareNo) shareNo.onclick = ()=>confirmShare(false);

    container.querySelectorAll('[data-write-toggle]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-write-toggle');
        state.writeFor = state.writeFor===key ? null : key;
        state.copiedFor = null;
        draw();
      };
    });
    const keepBtn = container.querySelector('[data-write-keep]');
    if(keepBtn) keepBtn.onclick = ()=>{
      window.PendingTopic = findSourceText(state.writeFor);
      window.PendingSourceRef = sourceRefForKey(state.writeFor);
      window.PendingIsHook = true;
      location.hash = 'viet-content';
    };
    const copyBtn = container.querySelector('[data-copy-hook]');
    if(copyBtn) copyBtn.onclick = async ()=>{
      try{ await navigator.clipboard.writeText(findSourceText(state.writeFor)); state.copiedFor = state.writeFor; draw(); } catch(e){}
    };

    container.querySelectorAll('[data-admin-menu-toggle]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-admin-menu-toggle');
        state.adminMenuFor = state.adminMenuFor===key ? null : key;
        draw();
      };
    });
    container.querySelectorAll('[data-admin-pillar-select]').forEach(el=>{
      el.onchange = async ()=>{
        const key = el.getAttribute('data-admin-pillar-select');
        const [src, id] = key.split(':');
        const newTag = el.value || null;
        const table = src==='content' ? 'content_bank_shared' : 'hooks_bank_shared';
        await ctx.supabase.from(table).update({ tags: newTag ? [newTag] : [] }).eq('id', id);
        if(src==='content') await loadSharedContent(); else await loadShared();
        draw();
      };
    });
    container.querySelectorAll('[data-admin-del]').forEach(el=>{
      el.onclick = async ()=>{
        const key = el.getAttribute('data-admin-del');
        const [src, id] = key.split(':');
        if(!(await confirmModal('Xoá vĩnh viễn mục này khỏi Kho chung? Mọi khách đang dùng chung kho này sẽ không còn thấy nữa. Không khôi phục được.'))) return;
        const table = src==='content' ? 'content_bank_shared' : 'hooks_bank_shared';
        await ctx.supabase.from(table).delete().eq('id', id);
        if(src==='content') await loadSharedContent(); else await loadShared();
        state.adminMenuFor = null;
        draw();
      };
    });
  }

  async function generateHooksByTopic(){
    if(!state.genTopic.trim()) return;
    state.genLoading = true; state.genError = null; state.genResult = null; state.genThumbTitles = null; state.genSavedIdx = {}; state.genThumbSavedIdx = {};
    draw();
    const stopProgress = animateProgressButton(container.querySelector('[data-action="generate-hooks"]'), 35, 'Đang sinh hook');
    try{
      const data = await callApi('/api/goi-y-hook-theo-chu-de', {
        topic: state.genTopic,
        category: state.genCategory,
        goal: state.genGoal,
        positioning: (state.positioning && state.positioning.luot1) ? { luot1: state.positioning.luot1, luot2: state.positioning.luot2 } : null,
        quick_context: state.genQuickContext,
      });
      state.genResult = data.result.hooks;
      state.genThumbTitles = data.result.tieu_de_thumbnail;
      persistGenDraft();
    } catch(e){ state.genError = e.message; }
    stopProgress();
    state.genLoading = false; draw();
  }

  async function saveThumbTitleAsHook(i){
    const title = (state.genThumbTitles[i] || '').replace(/\*\*/g, ''); // bỏ dấu ** đánh dấu màu nhấn (chỉ dùng khi ghi lên ảnh), giữ hook sạch chữ
    await ctx.supabase.from('hooks_bank_personal').insert({
      user_id: ctx.user.id, hook_text: title, note: 'Tiêu đề ghi lên ảnh/thumbnail',
    });
    state.genThumbSavedIdx[i] = true; draw();
    persistGenDraft();
  }

  async function saveGeneratedHook(i){
    const hookText = state.genResult[i];
    const catLabel = (HOOK_GEN_CATEGORIES.find(c=>c.key===state.genCategory)||{}).label || state.genCategory;
    await ctx.supabase.from('hooks_bank_personal').insert({
      user_id: ctx.user.id, hook_text: hookText, category: isLongHook(hookText) ? 'quote' : catLabel, note: `Chủ đề: ${state.genTopic}`,
    });
    state.genSavedIdx[i] = true; draw();
    persistGenDraft();
  }

  async function addHook(){
    if(!state.newEntry.hook_text.trim() || state.addingHook) return;
    state.addingHook = true; state.addError = null; state.sharePromptFor = null; state.shareDoneFor = null; draw();
    const entry = state.newEntry;
    let category = null;
    let tags = [];
    let classifyWarning = null;
    // 2 lệnh phân loại (loại hook + trục nội dung) độc lập nhau — chạy song song thay vì chờ lần
    // lượt từng cái, giảm gần một nửa thời gian chờ khi thêm hook.
    const [hookResult, trucResult] = await Promise.allSettled([
      callApi('/api/phan-loai-hook', { hook_text: entry.hook_text }),
      callApi('/api/phan-loai-truc', { title: entry.hook_text, content: entry.note || '' }),
    ]);
    if(hookResult.status==='fulfilled'){
      category = categoryLabel(hookResult.value.result.category);
    } else {
      // Không phân loại được (vd lỗi mạng) — vẫn lưu hook, chỉ thiếu nhãn loại, không chặn người dùng.
      classifyWarning = `Không tự nhận diện được loại hook (${hookResult.reason.message}) — đã lưu hook, bạn có thể bỏ qua.`;
    }
    if(isLongHook(entry.hook_text)) category = 'quote';
    if(trucResult.status==='fulfilled' && trucResult.value.result && trucResult.value.result.truc){
      tags = [trucResult.value.result.truc];
    }

    const { data: row, error } = await ctx.supabase.from('hooks_bank_personal').insert({
      user_id: ctx.user.id, hook_text: entry.hook_text,
      category, note: entry.note || null, tags,
      is_viral: entry.isViral===true, viral_views: entry.isViral===true ? (entry.viralViews||null) : null,
      viral_likes: entry.isViral===true ? (entry.viralLikes||null) : null,
    }).select().single();

    state.addingHook = false;
    if(error){
      state.addError = `Không lưu được: ${error.message}`;
      draw();
      return;
    }
    const wasViral = entry.isViral===true;
    state.newEntry = { hook_text:'', note:'', isViral:null, viralViews:'', viralLikes:'' };
    state.addError = classifyWarning;
    await loadPersonal();
    if(wasViral) state.sharePromptFor = row.id;
    draw();
  }

  async function confirmShare(yes){
    if(!state.sharePromptFor || state.shareSubmitting) return;
    const id = state.sharePromptFor;
    if(yes){
      state.shareSubmitting = true; draw();
      await ctx.supabase.from('hooks_bank_personal').update({ share_status:'pending' }).eq('id', id);
      state.shareSubmitting = false;
      state.shareDoneFor = 'Đã gửi đề xuất — chờ admin duyệt trước khi hiển thị ở Kho chung.';
      await loadPersonal();
    }
    state.sharePromptFor = null;
    draw();
  }

  boot();
}
window.Modules = window.Modules || {};
window.Modules['kho-hook'] = { title:'Kho Hook', render };
})();
