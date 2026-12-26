(function(){
// chuyen_gia_viet gộp chung nhãn với bai_mau (trùng ý — cùng là "mẫu tham khảo có sẵn", không phải
// tự viết), tai_che_viral vẫn giữ để hiển thị đúng nhãn cho bài cũ — nhưng cả 2 key này KHÔNG còn
// nằm trong danh sách người dùng tự chọn ở SOURCE_OPTIONS bên dưới, vì tai_che_viral đã được flow
// Tái Chế Viral tự gắn sẵn (xem tai-che-viral.js), không cần chọn tay.
// Tour ép về tab "kho-chung" trước khi chạy (xem trigger onclick trong bind()) — đây là tab LUÔN có
// sẵn nội dung (kho do đội ngũ tuyển chọn), không phụ thuộc user đã có bài/kho riêng hay chưa, nên
// selector [data-write-toggle] chắc chắn có ít nhất 1 phần tử để trỏ vào.
const TOUR_STEPS = [
  { selector: '.tab-row', title: '4 kho nội dung', text: '"Bài đã viết" là bài bạn tự viết ở Viết Content. "Kho của tôi" là tư liệu bạn tự sưu tầm. "Kho Content Viral" là bài mẫu đã kiểm chứng viral do đội ngũ tuyển chọn. "Case Study" là ảnh case study/ảnh cá nhân.' },
  { selector: '[data-write-toggle]', title: 'Viết bài từ bài có sẵn', text: 'Bấm để viết bài mới, giữ nguyên hook và cấu trúc của bài này (công thức đã kiểm chứng viral) nhưng đổi câu từ bằng giọng và câu chuyện của bạn — không sao chép nguyên văn.' },
];

const SOURCE_MAP = {
  ca_nhan: 'Câu chuyện cá nhân', case_hoc_vien: 'Case học viên', cau_hoi_kh: 'Câu hỏi khách hàng',
  xu_huong: 'Xu hướng thị trường', quan_diem_nguoc_dong: 'Quan điểm ngược dòng', bai_mau: 'Bài mẫu tham khảo',
  kien_thuc_nganh: 'Kiến thức ngành', cau_quote: 'Câu quote', chuyen_gia_viet: 'Bài mẫu tham khảo', tai_che_viral: 'Tái chế từ bài viral',
};
// kien_thuc_nganh (2026-08-21, theo yêu cầu chị Quỳnh): kiến thức chuyên môn/ngành người dùng tự
// gõ vào — Viết Content cho chọn 1 mục cụ thể để lồng vào bài, tạo cảm giác content có chuyên môn
// thật, không phải AI bịa kiến thức chung chung.
const SOURCE_OPTIONS = ['ca_nhan', 'case_hoc_vien', 'cau_hoi_kh', 'xu_huong', 'quan_diem_nguoc_dong', 'bai_mau', 'kien_thuc_nganh'];

// Nhãn 5 mốc lượt xem — khớp đúng MILESTONES ở api/goi-y-day-bai.js (trùng lặp nhỏ, ổn định, không
// đáng để export riêng chỉ vì 5 dòng chữ) — dùng để hiện lại bản đẩy bài ĐÃ CÓ SẴN ngay tại Kho
// Content, không bắt người dùng làm lại (xem postOptionsBodyHtml).
const DAY_BAI_MILESTONE_LABELS = { m1:'Trước 1.000 view', m2:'Đạt 10.000 view', m3:'Đạt 100.000 view', m4:'Đạt 1 triệu view', m5:'Trên 1 triệu view' };

// select mặc định trong style.css bị width:100%/padding:14px (dùng cho form nhập liệu dài) — ép lại
// gọn như 1 chip để dùng làm bộ lọc trục/trạng thái, đỡ chiếm cả hàng ngang dài như trước.
const COMPACT_SELECT_STYLE = 'width:auto;min-width:150px;margin-top:0;padding:8px 30px 8px 12px;font-size:14.5px;border-radius:999px;';
const KH_PAGE = 12;
// Thanh công cụ gọn dùng chung cho 3 danh sách (Chị Quỳnh 22/12: "sắp xếp lại cho khoa học, dễ nhìn, dễ tìm,
// đừng dài dòng"): 1 hàng = ô tìm + lọc trục (+ lọc trạng thái), dính ngay dưới thanh tab khi cuộn; dòng đếm
// "Hiện x/y" và nút "Xem thêm" thay cho việc xổ cả trăm thẻ một lúc.
function khToolbarHtml(searchAttr, searchVal, selectsHtml, placeholder){
  return `<div class="kh-toolbar"><input type="text" ${searchAttr} value="${esc(searchVal)}" placeholder="${esc(String(placeholder||'Tìm theo tiêu đề hoặc nội dung…').replace(/^🔍\s*/,''))}">${selectsHtml||''}</div>`;
}
// Xếp A→Z theo tiếng Việt (số đứng trước chữ, "10 cách" sau "9 cách"), chèn dải chữ cái A/B/C… để lướt tìm (chị Quỳnh 22/12).
// Bỏ sticker/emoji/dấu đầu tiêu đề (🔥, ✅, "…) khi xếp A→Z và khi hiển thị — chị Quỳnh 22/12: sticker đầu bài làm lệch thứ tự chữ.
function khClean(t){ return (t||'').replace(/^[^\p{L}\p{N}]+/u, '').trim(); }
function khAbcKey(t){ return khClean(t); }
function khSortAbc(items, titleFn){
  return items.slice().sort((a,b)=>khAbcKey(titleFn(a)).localeCompare(khAbcKey(titleFn(b)), 'vi', { numeric:true, sensitivity:'base' }));
}
function khLetter(t){
  const c = khAbcKey(t).charAt(0).toUpperCase();
  if(!c) return '0-9';
  if(c==='Đ') return 'Đ';
  const base = c.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  return /[A-Z]/.test(base) ? base : '0-9';
}
function khAbc(items, titleFn, renderFn){
  return items.map((it,i)=>{
    const L = khLetter(titleFn(it));
    const prev = i ? khLetter(titleFn(items[i-1])) : null;
    return (L!==prev ? `<div class="kh-letter">${L}</div>` : '') + renderFn(it, i);
  }).join('');
}
function khCountHtml(shown, total, noun){
  return `<div class="kh-count"><b>${total}</b> ${noun} · xếp theo thứ tự A → Z</div>`;
}
function khMoreHtml(kind, shown, total){
  if(shown >= total) return '';
  const rest = total - shown;
  return `<div class="kh-more" data-kh-more="${kind}">Xem thêm ${Math.min(KH_PAGE, rest)} bài <span>(còn ${rest})</span> ▾</div>`;
}
function khChip(t, cls){ return `<span class="kh-chip ${cls||''}">${t}</span>`; }
function khFold(innerHtml){
  return `<details class="kh-hint"><summary>ℹ️ Kho này dùng để làm gì?</summary><div class="hint-box" style="margin:8px 0 0;">${innerHtml}</div></details>`;
}

// Trục nội dung (content pillar) — nhóm các tag chi tiết trong data lại thành nhóm lớn dễ chọn,
// tránh người dùng bị ngộp vì phải lướt qua cả kho chung chưa lọc. Khớp key với api/_lib/pillars.js.
// LƯU Ý: mỗi pillar PHẢI có chính key của nó trong mảng tags — nhiều nơi khác (seed SQL, backfill
// tay, hooks_bank_shared...) gắn tag bằng ĐÚNG bare key (vd tags=['suc_khoe_lam_dep']), không phải
// sub-tag chi tiết. Thiếu key trong tags khiến pillarsForItem() không khớp được, item rơi vào "Chưa
// phân loại" dù đã có tag (bug thật phát hiện 2026-08-31: seed_kho_chung_v8_suc_khoe_keep.sql gắn
// đúng ARRAY['suc_khoe_lam_dep'] nhưng suc_khoe_lam_dep/hon_nhan_gia_dinh trước đây THIẾU chính key
// của mình trong tags, nên 137 dòng content sức khoẻ vừa nạp toàn hiện "Chưa phân loại").
const PILLARS = [
  { key:'tai_chinh', label:'Tài chính', tags:['tai_chinh','tich_san','tiet_kiem','tin_dung','dong_tien','no'] },
  { key:'tam_linh', label:'Tâm linh', tags:['tam_linh','phong_thuy','than_so_hoc','phuoc_khi'] },
  { key:'hon_nhan_gia_dinh', label:'Hôn nhân & Gia đình', tags:['hon_nhan_gia_dinh','hon_nhan','gia_dinh','tinh_yeu','nuoi_day_con'] },
  { key:'phat_trien_ban_than', label:'Phát triển bản thân', tags:['phat_trien_ban_than','dong_luc','tu_duy','tam_ly','loi_song'] },
  { key:'kinh_doanh', label:'Kinh doanh', tags:['kinh_doanh','ban_hang','chien_luoc'] },
  { key:'suc_khoe_lam_dep', label:'Sức khoẻ & Làm đẹp', tags:['suc_khoe_lam_dep','suc_khoe','cham_soc_da','lam_dep'] },
  { key:'dich_vu', label:'Spa & Dịch vụ', tags:['dich_vu','spa'] },
  { key:'xay_kenh', label:'Xây kênh & Content', tags:['xay_kenh','content','hook','giao_tiep','quan_diem','video','pov','listicle','series','tiktok'] },
];
function pillarsForItem(item){
  const tags = item.tags || [];
  return PILLARS.filter(p=>p.tags.some(t=>tags.includes(t))).map(p=>p.key);
}

function render(container, ctx){
  const isAdmin = !!(ctx.profile && ctx.profile.role==='admin');
  const state = {
    tab:'da-viet', posts:[], personalBank:[], sharedBank:[], positioning:null,
    newEntry:{ title:'', content:'', source_type:'', isViral:null, viralViews:'', viralLikes:'', viralScreenshot:null },
    addingPersonal:false, addPersonalError:null, sharePromptFor:null, shareSubmitting:false, shareDoneFor:null,
    writeFor:null, writeLoading:false, writeIdeas:null, writeError:null, writeQuickContext:'',
    positioningId:null, applyingVoice:null, applyVoiceError:null, applyVoiceErrorFor:null, voiceAppliedFor:null,
    chungPillar:'all', chungKind:'bai', daVietPillar:'all', khoToiPillar:'all', expandedIds:new Set(), expandedOptionsIds:new Set(), expandedDayBaiIds:new Set(),
    daVietStatus:'all', daVietSearch:'', limit:{ daviet:12, khotoi:12, chung:12 }, showAddForm:false, khoToiSearch:'', chungSearch:'', scheduledPostIds:new Set(),
    editingPostId:null, editDraft:null, editSaving:false, editSaveError:null,
    // "cho e quyền được chọn nhiều ở mỗi kho để... thao tác 1 lượt cho nhanh ví dụ như xóa" (chị
    // Quỳnh 2026-09-14) — 1 Set riêng mỗi danh sách (không dùng chung 1 Set vì id có thể trùng giữa
    // các bảng khác nhau — posts vs content_bank_personal).
    selectedPosts:new Set(), selectedPersonal:new Set(), bulkDeleteError:null,
    promotingId:null, promoteErrorFor:null, promoteError:null,
    caseStudies:[], caseStudyUploading:false, caseStudyError:null, caseStudyUploadProgress:null,
    adminMenuFor:null,
    // Ảnh cá nhân (2026-08-28, theo yêu cầu chị Quỳnh) — dùng làm NỀN ghép cùng ảnh case study khi
    // lịch Fanpage tự động viết bài (compositeCaseStudyImage ở api/_lib/image-gen.js). Sống chung
    // tab "Case Study" qua 1 sub-tab chip, không cần phân loại trục (dùng chung cho mọi bài).
    photoSubTab:'case-study', personalPhotos:[], personalPhotoUploading:false, personalPhotoError:null, personalPhotoUploadProgress:null,
  };

  // Nén 1 file ảnh về base64 JPEG (max 1000px chiều rộng) — dùng chung cho cả upload Case Study lẫn
  // Ảnh cá nhân, và cho cả luồng tải NHIỀU ảnh cùng lúc (2026-08-28, chị Quỳnh muốn tải nhanh hơn).
  function compressImageFile(file){
    return new Promise((resolve, reject)=>{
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
          resolve(c.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // "kho content cứ đang quay quay hoài ko hiện" (chị Quỳnh 2026-09-15) — draw()/boot() trước đây
  // không có try/catch: nếu html() ném lỗi ở bất kỳ đâu (dữ liệu tài khoản dạng cũ/thiếu field, hay
  // lỗi mạng lúc tải), màn hình "Đang tải…" ở boot() bị kẹt VĨNH VIỄN, không có thông báo lỗi gì cả —
  // đúng lỗi đã sửa cho dinh-vi.js/lich-dang.js trước đó (draw() try/catch, xem 2 file đó). Áp lại
  // đúng pattern này ở đây: lỗi thì hiện rõ + nút "Tải lại trang", không còn quay vô thời hạn.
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

  // Đánh dấu bài nào đã có trong Lịch Đăng Bài rồi (giống pattern đã có ở viet-content.js) — theo
  // yêu cầu chị Quỳnh 2026-08-26: "content nào đã cho vào lịch thì nút đưa vào lịch phải hiện là
  // đang trong lịch", tránh lỡ tay đưa trùng 1 bài vào lịch nhiều lần mà không hay.
  async function loadScheduledPostIds(){
    const { data } = await ctx.supabase.from('calendar_entries').select('post_id').eq('user_id', ctx.user.id).not('post_id', 'is', null);
    state.scheduledPostIds = new Set((data || []).map(e => e.post_id));
  }

  async function boot(){
    container.innerHTML = `<div class="loading"><div class="spinner"></div><p>Đang tải…</p></div>`;
    try{
    const { data: pos } = await ctx.supabase.from('positioning_results').select('*').eq('user_id', ctx.user.id).maybeSingle();
    state.positioning = pos || null;
    state.positioningId = pos ? pos.id : null;
    await Promise.all([loadPosts(), loadPersonal(), loadShared(), loadScheduledPostIds(), loadCaseStudies(), loadPersonalPhotos(), khoSeenLoad(ctx).then(s=>{ state.seen = s; })]);
    // Đi tới từ Lịch Đăng Bài khi slot đó chưa có bài viết sẵn — mở thẳng đúng trục nội dung
    // trong Kho Content Viral thay vì bắt người dùng tự chọn lại từ đầu.
    if(window.PendingPillar){
      state.tab = 'kho-chung';
      state.chungPillar = window.PendingPillar;
      window.PendingPillar = null;
    }
    // Đi tới từ Lịch Đăng Bài — "→ Tải ảnh cá nhân lên" cạnh ô tick tạo ảnh tự động ở "AI viết luôn"
    // (2026-09-03, chị Quỳnh: "phần tạo ảnh thì có nút trỏ sang chỗ để tự tải ảnh cá nhân lên") — mở
    // thẳng đúng tab Case Study (nơi thật sự quản lý personal_photos), không bắt tự tìm.
    if(window.PendingKhoContentTab){
      state.tab = window.PendingKhoContentTab;
      window.PendingKhoContentTab = null;
    }
    // "Xem bài" ở Lịch Đăng Bài giờ nhảy thẳng sang đúng bài này ở đây thay vì hiện modal riêng chỉ
    // đọc được (2026-09-14, chị Quỳnh: "nó nhảy sang bài đã viết ở kho content nó oki hơn á vì nó có
    // đủ tác vụ ở bên đó hơn") — mở đúng tab "Bài đã viết", bỏ hết bộ lọc đang set dở (đề phòng đang
    // lọc theo trục/trạng thái khác khiến bài bị ẩn mất), bung sẵn nội dung + khối "Tuỳ chọn" (Đẩy bài,
    // Sửa bài, CTA...) luôn, rồi cuộn tới đúng thẻ bài đó.
    let scrollToPostId = null;
    if(window.PendingViewPostId){
      scrollToPostId = window.PendingViewPostId;
      window.PendingViewPostId = null;
      state.tab = 'da-viet';
      state.daVietPillar = 'all'; state.daVietStatus = 'all'; state.daVietSearch = '';
      state.expandedIds.add('post:'+scrollToPostId);
      state.expandedOptionsIds.add(scrollToPostId);
    }
    draw();
    if(scrollToPostId){
      const el = document.getElementById('post-card-'+scrollToPostId);
      if(el) el.scrollIntoView({ behavior:'smooth', block:'start' });
    }
    } catch(e){
      container.innerHTML = `<div class="loading">
        <p style="color:var(--danger);padding:0 20px 18px;">${esc((e && e.message) || 'Lỗi mạng hoặc lỗi tải dữ liệu không rõ nguyên nhân.')}</p>
        <button class="btn" onclick="location.reload()">Tải lại trang</button>
      </div>`;
    }
  }
  async function loadPosts(){
    // KHÔNG select('*') — posts.image_data (ảnh case study AI ghép, vài trăm KB/ảnh) không dùng ở
    // trang này, và truy vấn này KHÔNG giới hạn số dòng (toàn bộ lịch sử bài viết) nên cộng dồn ảnh
    // theo thời gian sẽ ngày càng nặng, dễ làm trang tải chậm/timeout không cần thiết (cùng nguyên
    // nhân đã sửa ở lich-dang.js 2026-08-30, xem comment ở loadPosts() bên đó).
    const { data } = await ctx.supabase.from('posts').select('id,title,content,structure,posted,tags,source_table,source_id,day_bai_plan').eq('user_id', ctx.user.id).order('created_at', { ascending:false });
    state.posts = data || [];
  }

  async function savePostEdit(id){
    if(!state.editDraft || !state.editDraft.title.trim()){ state.editSaveError = 'Nhập tiêu đề trước khi lưu.'; draw(); return; }
    state.editSaving = true; draw();
    const { error } = await ctx.supabase.from('posts').update({ title: state.editDraft.title.trim(), content: state.editDraft.content }).eq('id', id);
    state.editSaving = false;
    if(error){ state.editSaveError = error.message; draw(); return; }
    state.editingPostId = null; state.editDraft = null; state.editSaveError = null;
    await loadPosts();
    draw();
  }
  async function loadPersonal(){
    const { data } = await ctx.supabase.from('content_bank_personal').select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:false });
    state.personalBank = data || [];
  }
  // Kho Case Study (2026-08-27, theo yêu cầu chị Quỳnh) — CHỈ ảnh, không có tiêu đề/nội dung, tách
  // hẳn khỏi content_bank_personal vì form đó bắt buộc phải điền tiêu đề+nội dung mới lưu được.
  async function loadCaseStudies(){
    const { data } = await ctx.supabase.from('case_studies').select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:false });
    state.caseStudies = data || [];
  }
  // Ảnh cá nhân (2026-08-28) — không có tags/phân loại, chỉ ảnh, dùng làm nền ghép chung mọi trục.
  async function loadPersonalPhotos(){
    const { data } = await ctx.supabase.from('personal_photos').select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:false });
    state.personalPhotos = data || [];
  }
  async function loadShared(){
    const { data } = await ctx.supabase.from('content_bank_shared').select('*')
      .order('pin_order', { ascending:true, nullsFirst:false })
      .order('created_at', { ascending:false });
    state.sharedBank = data || [];
  }

  function findSourceText(key){
    if(!key) return '';
    const [kind, id] = key.split(':');
    if(kind==='post') return (state.posts.find(p=>p.id===id)||{}).content || '';
    if(kind==='personal') return (state.personalBank.find(b=>b.id===id)||{}).content || '';
    if(kind==='shared') return (state.sharedBank.find(b=>b.id===id)||{}).content || '';
    return '';
  }

  // Bảng gốc thật trong DB ứng với từng loại key — dùng để ghi lại "bài mới viết từ đâu" khi lưu ở
  // Viết Content (posts.source_table/source_id), rồi đếm ngược lại ở đây để hiện "✓ Đã dùng N lần".
  const SOURCE_TABLE_BY_KIND = { post:'posts', personal:'content_bank_personal', shared:'content_bank_shared' };
  function sourceRefForKey(key){
    if(!key) return null;
    const [kind, id] = key.split(':');
    const table = SOURCE_TABLE_BY_KIND[kind];
    return table ? { table, id } : null;
  }
  // Đếm số bài trong "Bài đã viết" đã trỏ nguồn về đúng key này — chỉ cần đọc lại state.posts đã
  // tải sẵn, không cần gọi DB thêm.
  function usageCountFor(key){
    const ref = sourceRefForKey(key);
    if(!ref) return 0;
    return state.posts.filter(p=>p.source_table===ref.table && p.source_id===ref.id).length;
  }
  // Mục đã dùng viết bài rồi thì đẩy xuống cuối danh sách — mục chưa dùng nổi lên trên để dễ chọn
  // tiếp (theo phản hồi chị Quỳnh 21/8), giữ nguyên thứ tự tương đối trong từng nhóm.
  function sortUnusedFirst(items, kindPrefix){
    return items
      .map((item,i)=>({ item, i, used: usageCountFor(kindPrefix+':'+item.id) > 0 }))
      .sort((a,b)=> a.used===b.used ? a.i-b.i : (a.used?1:-1))
      .map(x=>x.item);
  }
  function usageBadgeHtml(key){
    const n = usageCountFor(key);
    return n>0 ? `<span style="color:var(--accent);font-size:13.5px;font-weight:600;">✓ Đã dùng viết bài ${n} lần</span>` : '';
  }

  // Tiêu đề lưu riêng cột "title" trong DB, tách khỏi "content" (thân bài) — cần lấy đúng cột này
  // khi đưa bài sang Viết Content, nếu không AI sẽ không biết đâu là tiêu đề gốc do admin đặt.
  function findSourceTitle(key){
    if(!key) return '';
    const [kind, id] = key.split(':');
    if(kind==='post') return (state.posts.find(p=>p.id===id)||{}).title || '';
    if(kind==='personal') return (state.personalBank.find(b=>b.id===id)||{}).title || '';
    if(kind==='shared') return (state.sharedBank.find(b=>b.id===id)||{}).title || '';
    return '';
  }

  // Trục nội dung của bài/tư liệu gốc — kế thừa sang bài mới viết từ đây (xem PendingKhoGoc bên
  // dưới) để "Bài đã viết" tự nhóm đúng trục, không bắt người dùng gắn tag lại từ đầu.
  function findSourceTags(key){
    if(!key) return [];
    const [kind, id] = key.split(':');
    if(kind==='post') return (state.posts.find(p=>p.id===id)||{}).tags || [];
    if(kind==='personal') return (state.personalBank.find(b=>b.id===id)||{}).tags || [];
    if(kind==='shared') return (state.sharedBank.find(b=>b.id===id)||{}).tags || [];
    return [];
  }

  // Trang đọc full riêng (chị Quỳnh 22/12): bấm "Đọc full" mở sang 1 trang chỉ có bài, bấm Quay lại (hoặc nút back của điện thoại) là về đúng chỗ đang lướt.
  function readerHtml(){
    const key = state.readerKey;
    const title = khClean(findSourceTitle(key)) || '(không tiêu đề)';
    const text = findSourceText(key);
    const isShared = key.startsWith('shared:');
    const prot = '';
    return `
      <div class="kh-reader">
        <div class="kh-reader-bar"><span class="kh-reader-back" data-reader-back>← Quay lại</span></div>
        <h2 class="kh-reader-title">${esc(title)}</h2>
        <div class="kh-reader-body${prot}">${esc(text)}</div>
        ${sourceLinkHtml(text)}
        <div class="kh-actions"><span class="kh-secondary" style="flex:1;justify-content:center;" data-copy-value="${esc(text)}">📋 Copy bài</span></div>
        ${writeActionHtml(key)}
        ${key.startsWith('post:') ? (state.posts.find(x=>x.id===key.slice(5)) ? postOptionsPanelHtml(state.posts.find(x=>x.id===key.slice(5))) : '') : key.startsWith('personal:') ? (state.personalBank.find(x=>x.id===key.slice(9)) ? khoToiOptionsPanelHtml(state.personalBank.find(x=>x.id===key.slice(9))) : '') : ''}
      </div>
    `;
  }
  function openReader(key){
    if(key.startsWith('shared:')) khoMarkSeen(ctx, [key.slice(7)]);
    state.readerScroll = window.scrollY;
    state.readerKey = key;
    try{ history.pushState({ khReader:true }, ''); }catch(e){}
    draw();
    window.scrollTo(0, 0);
  }
  function closeReader(fromPop){
    if(!state.readerKey) return;
    state.readerKey = null;
    draw();
    window.scrollTo(0, state.readerScroll || 0);
    if(!fromPop && history.state && history.state.khReader){ try{ history.back(); }catch(e){} }
  }
  window.addEventListener('popstate', ()=>{ if(state.readerKey && document.body.contains(container)) closeReader(true); });

  function html(){
    if(state.readerKey) return readerHtml();
    return `
      <span class="tour-trigger" id="kc-start-tour">❓ Hướng dẫn</span>
      <div class="page-head"><div style="display:flex;align-items:center;gap:14px;">${pageIconHtml('kho-content')}<h1>Kho Content</h1></div><p>Bài đã viết, tư liệu bạn tự sưu tầm, và Kho Content Viral do đội ngũ tuyển chọn.</p></div>
      <div class="tab-row">
        <div class="tab-btn ${state.tab==='da-viet'?'active':''}" data-tab="da-viet">Bài đã viết (${state.posts.length})</div>
        <div class="tab-btn ${state.tab==='kho-toi'?'active':''}" data-tab="kho-toi">Kho của tôi (${state.personalBank.length})</div>
        <div class="tab-btn ${state.tab==='kho-chung'?'active':''}" data-tab="kho-chung">Kho Content Viral (${state.sharedBank.length})${newCount()?` <b style="color:#DC2626;">· ${newCount()} mới</b>`:''}</div>
        <div class="tab-btn ${state.tab==='case-study'?'active':''}" data-tab="case-study">Case Study (${state.caseStudies.length})</div>
      </div>
      ${state.tab!=='kho-chung' && newCount() ? `<div class="hint-box" data-tab="kho-chung" style="cursor:pointer;margin-bottom:12px;">🆕 Có <b>${newCount()} bài mẫu mới</b> trong Kho Content Viral. Bấm để xem →</div>` : ''}
      ${state.tab==='da-viet' ? daVietTab() : state.tab==='kho-toi' ? khoToiTab() : state.tab==='kho-chung' ? khoChungTab() : caseStudyTab()}
    `;
  }

  // Danh sách chọn bài (Bài đã viết/Kho của tôi/Kho Content Viral) chỉ hiện vài dòng đầu — đọc hết
  // cả bài ngay trong lúc lướt chọn khiến trang dài dằng dặc. Bấm "Đọc full" mới xổ ra toàn bộ,
  // "Thu gọn" để đóng lại — trạng thái nhớ theo từng item qua state.expandedIds.
  // Bài mẫu có dòng "Bài gốc tham khảo (...): link" ở cuối — hiện thành nút bấm mở thẳng bài gốc, vì
  // chữ trong thẻ bị esc() nên link thường không bấm được (chị Quỳnh 26/12).
  function sourceLinkHtml(text){
    const m = String(text||'').match(/Bài gốc[^\n]*?(https:\/\/[^\s"<>]+)/);
    return m ? `<a class="kh-secondary" style="flex:1;justify-content:center;text-decoration:none;margin-top:8px;" href="${esc(m[1])}" target="_blank" rel="noopener noreferrer">🔗 Xem bài gốc</a>` : '';
  }
  function contentBodyHtml(key, content, opts){
    const isExpanded = state.expandedIds.has(key);
    const text = content || '';
    const flat = text.replace(/\n\s*\n+/g, '\n');
    const preview = excerpt(flat, 200);
    const needsToggle = text.length > preview.length;
    const isProtected = opts && opts.protected;
    const bodyClass = 'body';
    const protectAttrs = '';
    return `
      <div class="${bodyClass} kh-body${isExpanded?' expanded':''}"${protectAttrs}>${esc(isExpanded ? text : preview)}</div>
      ${needsToggle ? `<span class="kh-toggle" data-toggle-full="${key}">Đọc full →</span>` : ''}
      ${sourceLinkHtml(text)}
    `;
  }

  // Riêng "Bài đã viết" — chỉ hiện TIÊU ĐỀ, không hiện đoạn trích nào cả (khác contentBodyHtml ở
  // trên vẫn hiện 160 ký tự đầu) — theo phản hồi chị Quỳnh 2026-08-24: "chỉ cần để tiêu đề thôi là
  // được, muốn đọc hết thì bấm đọc full, cho gọn" (kho nhiều bài, mỗi bài lộ vài dòng nội dung cộng
  // dồn lại rất dài, tiêu đề đã đủ để nhận ra đúng bài cần tìm). Dùng chung state.expandedIds/
  // data-toggle-full với contentBodyHtml nên không cần thêm binding riêng.
  function titleOnlyBodyHtml(key, content){
    return `<span class="kh-toggle" data-toggle-full="${key}">Đọc full →</span>`;
  }

  // Thanh chip lọc theo trục — LUÔN hiển thị cùng danh sách đầy đủ ngay bên dưới, không còn là
  // màn hình chặn phải chọn trục xong mới thấy item (gây khó tìm khi người dùng chưa rõ trục nào).
  function pillarChipsHtml(items, currentKey, dataAttr){
    const chips = PILLARS.map(p=>{
      const count = items.filter(x=>pillarsForItem(x).includes(p.key)).length;
      if(count===0) return '';
      return `<div class="chip ${currentKey===p.key?'selected':''}" data-${dataAttr}="${p.key}">${esc(p.label)} (${count})</div>`;
    }).join('');
    const noneCount = items.filter(x=>pillarsForItem(x).length===0).length;
    const noneChip = noneCount ? `<div class="chip ${currentKey==='none'?'selected':''}" data-${dataAttr}="none">Chưa phân loại (${noneCount})</div>` : '';
    return `<div class="chips" style="margin-bottom:16px;">
      <div class="chip ${currentKey==='all'?'selected':''}" data-${dataAttr}="all">Tất cả (${items.length})</div>
      ${chips}${noneChip}
    </div>`;
  }
  function filterByPillar(items, key){
    return key==='all' ? items : key==='none' ? items.filter(x=>pillarsForItem(x).length===0) : items.filter(x=>pillarsForItem(x).includes(key));
  }

  // Bộ lọc dạng list (thay vì chip) cho "Bài đã viết" — dùng khi số bài nhiều lên, chip dễ tràn dòng
  // khó nhìn hơn hẳn 1 danh sách xổ xuống. Chỉ áp riêng tab này (2026-08-20, theo phản hồi chị Quỳnh).
  function pillarSelectHtml(items, currentKey, dataAttr){
    const options = PILLARS.map(p=>{
      const count = items.filter(x=>pillarsForItem(x).includes(p.key)).length;
      if(count===0) return '';
      return `<option value="${p.key}" ${currentKey===p.key?'selected':''}>${esc(p.label)} (${count})</option>`;
    }).join('');
    const noneCount = items.filter(x=>pillarsForItem(x).length===0).length;
    const noneOption = noneCount ? `<option value="none" ${currentKey==='none'?'selected':''}>Chưa phân loại (${noneCount})</option>` : '';
    return `<select data-${dataAttr} style="${COMPACT_SELECT_STYLE}">
      <option value="all" ${currentKey==='all'?'selected':''}>Tất cả trục (${items.length})</option>
      ${options}${noneOption}
    </select>`;
  }
  function statusSelectHtml(items, currentStatus){
    const postedCount = items.filter(p=>p.posted).length;
    return `<select data-daviet-status style="${COMPACT_SELECT_STYLE}">
      <option value="all" ${currentStatus==='all'?'selected':''}>Tất cả trạng thái (${items.length})</option>
      <option value="posted" ${currentStatus==='posted'?'selected':''}>Đã đăng (${postedCount})</option>
      <option value="not_posted" ${currentStatus==='not_posted'?'selected':''}>Chưa đăng (${items.length-postedCount})</option>
    </select>`;
  }

  // Chỉ 1 giọng mẫu áp dụng tại 1 thời điểm (chọn mới sẽ thay thế cũ) — kiểm tra đúng bài/hook này
  // có phải nguồn giọng mẫu ĐANG DÙNG không, để hiện dấu cố định thay vì nút bấm mù mờ như mọi mục.
  function isCurrentVoiceSample(key){
    const ref = sourceRefForKey(key);
    if(!ref || !state.positioning) return false;
    return state.positioning.voice_sample_source_table===ref.table && state.positioning.voice_sample_source_id===ref.id;
  }

  function writeActionHtml(key){
    const isOpen = state.writeFor === key;
    const isCurrentVoice = isCurrentVoiceSample(key);
    return `
      <div class="kh-actions">
        <span class="kh-primary" data-write-toggle="${key}">${isOpen?'✕ Đóng':'✍️ Viết bài'}</span>
        ${isCurrentVoice ? '' : `<span class="kh-secondary" data-apply-voice="${key}" ${state.applyingVoice===key?'disabled':''}>${state.applyingVoice===key?'Đang phân tích…':'Dùng làm giọng mẫu'}</span>`}
      </div>
      ${isOpen ? writePanelHtml() : ''}
      ${state.voiceAppliedFor===key?`<div class="hint-box" style="margin-top:10px;">Đã cập nhật giọng điệu &amp; ngôn ngữ vào Định Vị theo bài này — đây giờ là giọng mẫu đang dùng, thay thế giọng mẫu trước đó (nếu có).</div>`:''}
      ${state.applyVoiceErrorFor===key?`<div class="error-box" style="margin-top:10px;">${esc(state.applyVoiceError)}</div>`:''}
    `;
  }

  function writePanelHtml(){
    const hasPositioning = !!(state.positioning && state.positioning.luot1);
    if(state.writeLoading) return `<div class="btn-row" style="margin-top:10px;justify-content:flex-start;"><button class="btn-ghost btn btn-sm" data-write-generate="1" disabled>Đang sinh ý tưởng…</button></div>`;
    if(state.writeIdeas){
      return `<div style="margin-top:10px;display:flex;flex-direction:column;gap:8px;">
        ${state.writeIdeas.map((idea,i)=>`<div style="border:1px solid var(--line);border-radius:8px;padding:10px 12px;background:var(--accent-soft);">
          <div style="font-size:14.5px;">${esc(idea)}</div>
          <span style="display:inline-block;margin-top:6px;color:var(--accent);font-size:13.5px;font-weight:600;cursor:pointer;" data-use-idea="${i}">Dùng ý tưởng này →</span>
        </div>`).join('')}
      </div>`;
    }
    return `
      ${!hasPositioning ? `
        <div class="hint-box" style="margin-top:10px;">Chưa có <a href="#dinh-vi">Định Vị</a> đã lưu — điền nhanh ngành/đối tượng bên dưới để vẫn sinh được ý tưởng đúng hướng, hoặc giữ nguyên nội dung để viết luôn.</div>
        <textarea id="write-quick-context" style="min-height:auto;height:44px;margin-top:8px;" placeholder="Ví dụ: Coach tài chính cá nhân, hướng tới người mới đi làm...">${esc(state.writeQuickContext)}</textarea>
      ` : ''}
      ${state.writeError?`<div class="error-box" style="margin-top:10px;">${esc(state.writeError)}</div>`:''}
      <div class="btn-row" style="margin-top:10px;justify-content:flex-start;">
        <button class="btn btn-sm" data-write-keep="1">Viết lại bằng câu chuyện của tôi →</button>
        <button class="btn-ghost btn btn-sm" data-write-generate="1">Tạo 5 ý tưởng mới từ đây</button>
        <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">("Tạo 5 ý tưởng" tốn 1 lượt AI)</span>
      </div>
      <div style="margin-top:6px;font-size:13px;color:var(--ink-soft);">Bài trong kho là cấu trúc đã được kiểm chứng viral — giữ nguyên hook và cấu trúc/trình tự bài gốc, chỉ đổi câu từ ở các đoạn còn lại bằng giọng và câu chuyện của bạn, không sao chép nguyên văn.</div>`;
  }

  function daVietTab(){
    const hint = khFold(`Toàn bộ bài bạn đã viết và lưu lại — xem lại, sửa tiếp, hoặc đưa vào Lịch Đăng Bài từ đây. AI tự xếp đúng trục nội dung ngay khi bạn lưu bài. Tích "đã đăng thật" ở Lịch Đăng Bài sẽ tự cập nhật trạng thái đã đăng cho đúng bài này.`);
    if(state.posts.length===0) return hint + `<div class="card" style="color:var(--ink-soft);">Chưa có bài nào — sang tab <b>Kho Content Viral</b> chọn 1 bài mẫu phù hợp trục nội dung của bạn để viết bài đầu tiên.</div>`;

    const filterBar = khToolbarHtml('data-daviet-search', state.daVietSearch,
      pillarSelectHtml(state.posts, state.daVietPillar, 'daviet-pillar') + statusSelectHtml(state.posts, state.daVietStatus), '🔍 Tìm theo tên bài…');
    let items = filterByPillar(state.posts, state.daVietPillar);
    if(state.daVietStatus==='posted') items = items.filter(p=>p.posted);
    else if(state.daVietStatus==='not_posted') items = items.filter(p=>!p.posted);
    const q = state.daVietSearch.trim().toLowerCase();
    if(q) items = items.filter(p=>((p.title||'')+' '+(p.content||'')).toLowerCase().includes(q));
    items = khSortAbc(items, p=>p.title);

    if(items.length===0) return hint + filterBar + `<div style="color:var(--ink-soft);font-size:15.5px;">Không có bài nào khớp bộ lọc.</div>`;

    const dvTotal = items.length;
    return hint + filterBar + khCountHtml(items.length, dvTotal, 'bài') + bulkBarHtml(state.selectedPosts, 'posts', items.map(p=>p.id)) + khAbc(items, p=>p.title, p=>{
      const isEditing = state.editingPostId === p.id;
      return `
      <div class="section kh-card" id="post-card-${p.id}">
        ${isEditing ? '' : `<label class="kh-card-head" style="cursor:pointer;"><span style="display:flex;gap:10px;align-items:flex-start;min-width:0;"><input type="checkbox" data-select-post="${p.id}" ${state.selectedPosts.has(p.id)?'checked':''} style="margin-top:5px;flex-shrink:0;"><h3>${esc(khClean(p.title)||'(không tiêu đề)')}</h3></span></label>`}
        ${isEditing ? '' : postChipsHtml(p)}
        ${isEditing ? editPostHtml(p) : postFootHtml(p)}
      </div>
    `;});
  }

  // Kết quả thật (view/like/cmt/share) — hiện + SỬA ĐƯỢC ngay tại đây (2026-08-26, theo yêu cầu chị
  // Quỳnh: "mục view khi điền ở lịch thì cũng auto cập nhật ở kho luôn, sau này muốn sửa view cũng
  // sửa được, mục đích để theo dõi hiệu quả bài đăng") — số liệu lưu ở posts (đồng bộ 2 chiều với
  // calendar_entries.views/likes/comments/shares, xem lich-dang.js + bind() bên dưới), chỉ hiện khi
  // bài đã đăng vì số liệu chỉ có ý nghĩa sau khi đã thật sự đăng.
  function postMetricsHtml(p){
    const field = (key, label, placeholder)=>`
      <div style="flex:1;min-width:70px;">
        <label style="display:block;font-size:11.5px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.03em;margin-bottom:3px;">${esc(label)}</label>
        <input type="number" min="0" inputmode="numeric" data-post-metric-field="${key}" data-post-metric-id="${p.id}" value="${p[key]==null?'':p[key]}" placeholder="${esc(placeholder)}" style="width:100%;padding:5px 8px;border-radius:6px;border:1px solid var(--line);font-size:14px;">
      </div>
    `;
    return `
      <div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">
        ${field('views','View','0')}${field('likes','Like','0')}${field('comments','Cmt','0')}${field('shares','Share','0')}
      </div>
    `;
  }

  // Trước đây mỗi hành động (đưa vào lịch, đẩy bài, viết lại, giọng mẫu, tuỳ chọn CTA, sửa, xoá) nằm
  // rải rác thành nhiều hàng/nút riêng ngay trên card, và "Tuỳ chọn bài viết" (CTA/bình luận ghim)
  // chỉ hiện với bài CÓ dữ liệu đó — khiến các card trông khác hình dạng nhau, rối mắt khi kho có
  // nhiều bài (phản hồi chị Quỳnh 2026-08-24: "nhiều content nhìn rối mắt quá... sao vài cái có vài
  // cái không vậy"). Gộp hết vào ĐÚNG 1 khối "Tuỳ chọn ▾" duy nhất mỗi bài — mọi card giờ cùng 1
  // hình dạng ngoài (tiêu đề + preview + 1 nút Tuỳ chọn), khác nhau ở NỘI DUNG bên trong khi mở ra.
  // "Đổi trục" cho bài của chính người dùng (chị Quỳnh 22/12: Tuỳ chọn phải có phần đổi, vd bài Tâm linh/Tài chính…).
  function pillarChangeHtml(table, id, tags){
    const cur = PILLARS.find(p=>(tags||[]).includes(p.key)) || PILLARS.find(p=>p.tags.some(t=>(tags||[]).includes(t)));
    const cp = cur ? cur.key : '';
    return `
      <div>
        <label style="display:block;font-size:13px;color:var(--ink-soft);margin-bottom:4px;font-weight:600;">🏷️ Đổi trục nội dung</label>
        <select data-set-pillar="${table}:${id}" style="width:100%;font-size:15px;padding:8px;">
          <option value="" ${!cp?'selected':''}>— Chưa phân loại —</option>
          ${PILLARS.map(p=>`<option value="${p.key}" ${cp===p.key?'selected':''}>${esc(p.label)}</option>`).join('')}
        </select>
      </div>`;
  }
  // Thẻ "Bài đã viết" gọn: nhãn trạng thái + số liệu thành chip nhỏ (sửa số liệu nằm trong Tuỳ chọn), 1 hàng 2 nút Đọc full / Tuỳ chọn.
  function postChipsHtml(p){
    const pl = PILLARS.filter(x=>pillarsForItem(p).includes(x.key)).map(x=>khChip(esc(x.label))).join('');
    const nums = [['👁',p.views],['❤',p.likes],['💬',p.comments],['↗',p.shares]].filter(x=>x[1]).map(x=>x[0]+' '+esc(x[1])).join('  ');
    return `<div class="kh-chips">${p.posted?khChip('✓ Đã đăng','ok'):''}${pl}${nums?khChip(nums):''}</div>`;
  }
  function postFootHtml(p){
    const isOpen = state.expandedOptionsIds.has(p.id);
    return `
      <div class="kh-foot">
        <span class="kh-read" data-toggle-full="post:${p.id}">📖 Đọc full</span>
        <span class="kh-opts-btn" data-toggle-options="${p.id}">⚙️ Tuỳ chọn ${isOpen?'▴':'▾'}</span>
      </div>
      ${isOpen ? `<div class="kh-opts">${postOptionsBodyHtml(p)}</div>` : ''}
    `;
  }
  function postOptionsPanelHtml(p){
    const isOpen = state.expandedOptionsIds.has(p.id);
    return `
      <div class="kh-opts">
        <span class="kh-opts-btn" data-toggle-options="${p.id}">⚙️ Tuỳ chọn ${isOpen?'▴':'▾'}</span>
        ${isOpen ? postOptionsBodyHtml(p) : ''}
      </div>
    `;
  }

  // Thanh thao tác hàng loạt — luôn hiện "Chọn tất cả" phía trên danh sách (chị Quỳnh 2026-09-15:
  // "mục chọn tất cả của các kho đâu?", trước đó chỉ có checkbox từng mục, thiếu cách chọn nhanh cả
  // loạt); khối xoá chỉ hiện thêm khi đã chọn từ 1 mục trở lên. listKey khớp đúng tên bảng Supabase
  // thật (posts/content_bank_personal) — dùng thẳng trong data-bulk-delete để bind() biết xoá bảng
  // nào + Set nào. allIds là id của các mục ĐANG HIỂN THỊ sau khi lọc/tìm kiếm (không phải toàn bộ
  // kho) — "Chọn tất cả" chọn đúng những gì đang thấy trên màn hình, khớp kỳ vọng thông thường.
  function bulkBarHtml(selectedSet, listKey, allIds){
    const allSelected = allIds.length > 0 && allIds.every(id=>selectedSet.has(id));
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <label class="kh-selall">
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

  // 1 khối "nhãn + nội dung + nút Copy" dùng chung cho mọi mục copy-only trong Tuỳ chọn (CTA/bình
  // luận ghim của bài, và các mục Đẩy Bài đã có sẵn bên dưới) — data-copy-value đã có binding chung.
  function copyRowHtml(label, value){
    if(!value) return '';
    return `
      <div style="background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:8px 10px;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
        <div>
          <div style="font-size:12px;font-weight:700;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.04em;margin-bottom:3px;">${esc(label)}</div>
          <div style="font-size:14.5px;">${esc(value)}</div>
        </div>
        <span class="btn-ghost btn btn-sm" style="flex-shrink:0;padding:3px 10px;font-size:13px;" data-copy-value="${esc(value)}">Copy</span>
      </div>
    `;
  }

  // Bài ĐÃ từng làm Đẩy Bài (posts.day_bai_plan đã có, xem day-bai.js) — theo phản hồi chị Quỳnh
  // 2026-08-24: "nếu bài đó đã từng làm đẩy bài thì cái nút đấy hiện ra các mục để copy thôi chứ
  // không phải làm lại nữa". Hiện thẳng lại đúng kết quả đã lưu (5 mốc, mỗi mốc có bình luận tự
  // đăng + trả lời từ khoá CTA) để copy tại chỗ, không điều hướng sang trang Đẩy Bài/không gọi AI lại.
  function dayBaiPlanCopyHtml(p){
    const isOpen = state.expandedDayBaiIds.has(p.id);
    return `
      <div>
        <span class="btn-ghost btn btn-sm" data-toggle-daybai="${p.id}">${isOpen?'Đóng':'✓ Xem lại Đẩy Bài & CTA Comment để copy'}</span>
        ${isOpen ? dayBaiPlanBodyHtml(p) : ''}
      </div>
    `;
  }
  function dayBaiPlanBodyHtml(p){
    const plan = p.day_bai_plan;
    if(!plan || !Array.isArray(plan.moc)) return '';
    return `
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:10px;">
        ${plan.moc.map(m=>`
          <div style="border:1px solid var(--line);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;">
            <div style="font-size:12.5px;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:.03em;">${esc(DAY_BAI_MILESTONE_LABELS[m.moc]||m.moc)}</div>
            ${copyRowHtml('Bình luận tự đăng', m.cmt_tu_dang)}
            ${copyRowHtml('Trả lời từ khoá CTA', m.tra_loi_tu_khoa_cta)}
          </div>
        `).join('')}
      </div>
    `;
  }

  function postOptionsBodyHtml(p){
    const key = 'post:'+p.id;
    const s = p.structure;
    const ctaParts = [];
    if(s){
      if(s.tu_khoa_cta) ctaParts.push({ label:'Từ khoá CTA', value: s.tu_khoa_cta });
      if(s.cau_cmt_ghim) ctaParts.push({ label:'Bình luận ghim', value: s.cau_cmt_ghim });
      const cmtCtaSanPham = Array.isArray(s.cmt_cta_san_pham) ? s.cmt_cta_san_pham : [];
      cmtCtaSanPham.filter(Boolean).forEach((c,i)=>{
        ctaParts.push({ label:`Bình luận CTA sản phẩm/group${(cmtCtaSanPham.length>1)?` #${i+1}`:''}`, value: c });
      });
    }
    return `
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:12px;">
        ${p.posted ? postMetricsHtml(p) : ''}
        <div class="btn-row" style="justify-content:flex-start;margin-top:0;">
          <span class="btn-ghost btn btn-sm" data-copy-value="${esc(p.title||'')}">📋 Copy tiêu đề</span>
          <span class="btn-ghost btn btn-sm" data-copy-value="${esc(p.content||'')}">📋 Copy bài</span>
          ${!p.posted ? `<button class="btn btn-sm" data-schedule="${p.id}">${state.scheduledPostIds.has(p.id)?'✓ Đang trong lịch — Thêm nữa →':'Đưa vào lịch →'}</button>` : ''}
          ${!p.day_bai_plan ? `<span class="btn-ghost btn btn-sm" data-day-bai="${p.id}">Đẩy bài &amp; CTA Comment →</span>` : ''}
        </div>
        ${p.day_bai_plan ? dayBaiPlanCopyHtml(p) : ''}
        ${writeActionHtml(key)}
        ${pillarChangeHtml('posts', p.id, p.tags)}
        ${ctaParts.length ? `
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${ctaParts.map(part=>copyRowHtml(part.label, part.value)).join('')}
          </div>
        ` : ''}
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--line);">
          <span class="btn-ghost btn btn-sm" data-edit-post="${p.id}">Sửa bài</span>
          <span style="color:var(--danger);font-size:14px;cursor:pointer;" data-delete-post="${p.id}">Xoá bài</span>
        </div>
      </div>
    `;
  }

  function editPostHtml(p){
    const draft = state.editDraft || { title:p.title||'', content:p.content||'' };
    return `
      <div>
        <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Tiêu đề</label>
        <textarea id="edit-title" style="min-height:auto;height:40px;">${esc(draft.title)}</textarea>
        <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin:10px 0 4px;">Nội dung</label>
        <textarea id="edit-content" style="min-height:220px;">${esc(draft.content)}</textarea>
        ${state.editSaveError?`<div class="error-box" style="margin-top:8px;">${esc(state.editSaveError)}</div>`:''}
        <div class="btn-row" style="margin-top:10px;">
          <button class="btn btn-sm" data-edit-save="${p.id}" ${state.editSaving?'disabled':''}>${state.editSaving?'Đang lưu…':'Lưu'}</button>
          <span class="btn-ghost btn btn-sm" data-edit-cancel="1">Huỷ</span>
        </div>
      </div>
    `;
  }

  function sharePromptHtml(){
    return `
      <div class="hint-box" style="margin-top:14px;display:flex;flex-direction:column;gap:10px;">
        <div>Bạn vừa thêm 1 content viral — muốn đề xuất đẩy lên <b>Kho Content Viral</b> để mọi người cùng dùng không? Admin sẽ xem qua rồi mới duyệt hiển thị công khai.</div>
        <div class="btn-row" style="margin-top:0;justify-content:flex-start;">
          <button class="btn btn-sm" data-share-yes="1" ${state.shareSubmitting?'disabled':''}>${state.shareSubmitting?'Đang gửi…':'Có, đề xuất lên Kho chung'}</button>
          <span class="btn-ghost btn btn-sm" data-share-no="1">Không, giữ riêng</span>
        </div>
      </div>
    `;
  }

  function khoToiTab(){
    const hint = khFold(`Nơi lưu chất liệu của riêng bạn — câu chuyện cá nhân, case học viên, câu hỏi khách hàng hay gặp. <b>Đặc biệt nên cập nhật cả những content đang viral bạn tự tìm thấy ở nơi khác</b> (kênh khác, group khác...) — AI sẽ tự chọn đúng trục nội dung giúp bạn, không cần tự chọn nữa.<br><br>💡 Chọn loại nguồn <b>"Kiến thức ngành"</b> để lưu kiến thức/kinh nghiệm chuyên môn — sang <a href="#viet-content">Viết Content</a> sẽ chọn được lồng thẳng vào bài, giúp content có chuyên môn thật thay vì AI viết chung chung.`);
    const addOpen = state.showAddForm || !!(state.newEntry.title || state.newEntry.content || state.addPersonalError);
    return hint + `
      <div class="kh-add-toggle ${addOpen?'open':''}" data-action="toggle-add-form">${addOpen?'✕ Đóng khung thêm bài':'＋ Thêm bài vào kho của tôi'}</div>
      ${addOpen ? `<div class="card">
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Tiêu đề</label>
        <textarea id="ne-title" style="min-height:auto;height:44px;">${esc(state.newEntry.title)}</textarea>
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Nội dung</label>
        <textarea id="ne-content">${esc(state.newEntry.content)}</textarea>
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Loại nguồn</label>
        <select id="ne-source">
          <option value="">— Chọn —</option>
          ${SOURCE_OPTIONS.map(k=>`<option value="${k}" ${state.newEntry.source_type===k?'selected':''}>${esc(SOURCE_MAP[k])}</option>`).join('')}
        </select>

        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Đây có phải content đang viral bạn tìm thấy ở nơi khác không?</label>
        <div class="chips">
          <div class="chip ${state.newEntry.isViral===true?'selected':''}" data-ne-viral="yes">Có, content viral tôi sưu tầm</div>
          <div class="chip ${state.newEntry.isViral===false?'selected':''}" data-ne-viral="no">Không, câu chuyện/case của tôi</div>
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
          <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin:12px 0 4px;">Ảnh chụp màn hình chứng minh view/like (không bắt buộc, nhưng giúp admin duyệt nhanh hơn)</label>
          ${state.newEntry.viralScreenshot ? `
            <div style="display:flex;align-items:center;gap:10px;">
              <img src="${state.newEntry.viralScreenshot}" style="max-width:160px;max-height:160px;border-radius:8px;border:1px solid var(--line);">
              <span style="color:var(--danger);cursor:pointer;font-size:14px;" data-action="clear-viral-screenshot">Xoá ảnh</span>
            </div>
          ` : `<input type="file" accept="image/*" id="ne-screenshot">`}
        ` : ''}

        <div class="btn-row" style="margin-top:14px;"><button class="btn" data-action="add-personal" ${state.addingPersonal?'disabled':''}>${state.addingPersonal?'Đang phân loại…':'Thêm vào kho của tôi'}</button></div>
        ${state.addPersonalError?`<div class="error-box">${esc(state.addPersonalError)}</div>`:''}
      </div>` : ''}
      ${state.sharePromptFor ? sharePromptHtml() : ''}
      ${state.shareDoneFor ? `<div class="hint-box" style="margin-top:14px;">${esc(state.shareDoneFor)}</div>` : ''}
      <div style="margin-top:20px;">
        ${khoToiListHtml()}
      </div>
    `;
  }

  function khoToiListHtml(){
    if(state.personalBank.length===0) return `<div style="color:var(--ink-soft);font-size:15.5px;">Kho của bạn đang trống.</div>`;

    let items = filterByPillar(state.personalBank, state.khoToiPillar);
    const q = state.khoToiSearch.trim().toLowerCase();
    if(q) items = items.filter(b=>((b.title||'')+' '+(b.content||'')).toLowerCase().includes(q));
    items = khSortAbc(items, b=>b.title);
    const toolbar = khToolbarHtml('data-khotoi-search', state.khoToiSearch, pillarSelectHtml(state.personalBank, state.khoToiPillar, 'khotoi-pillar'));
    if(items.length===0) return toolbar + `<div style="color:var(--ink-soft);font-size:15.5px;">Không có bài nào khớp tìm kiếm.</div>`;
    const kTotal = items.length;
    return toolbar + khCountHtml(items.length, kTotal, 'bài') + bulkBarHtml(state.selectedPersonal, 'content_bank_personal', items.map(b=>b.id)) + khAbc(items, b=>b.title, b=>{
      const pl = PILLARS.filter(p=>pillarsForItem(b).includes(p.key)).map(p=>khChip(esc(p.label))).join('');
      const src = SOURCE_MAP[b.source_type] || b.source_type || '';
      const vv = (b.viral_views||b.viral_likes) ? [b.viral_views&&('view '+b.viral_views), b.viral_likes&&('like '+b.viral_likes)].filter(Boolean).map(esc).join(', ') : '';
      const sh = b.share_status==='approved' ? khChip('✓ Đã lên Kho chung','ok') : (b.share_status==='pending' ? khChip('Đang chờ duyệt','warn') : '');
      return `
      <div class="section kh-card">
        <label class="kh-card-head" style="cursor:pointer;"><span style="display:flex;gap:10px;align-items:flex-start;min-width:0;"><input type="checkbox" data-select-personal="${b.id}" ${state.selectedPersonal.has(b.id)?'checked':''} style="margin-top:5px;flex-shrink:0;"><h3>${esc(khClean(b.title))}</h3></span></label>
        <div class="kh-chips">${src?khChip(esc(src),'src'):''}${b.is_viral?khChip('VIRAL','hot'):''}${vv?khChip(vv):''}${pl}${sh}</div>
        ${contentBodyHtml('personal:'+b.id, b.content)}
        ${b.viral_screenshot ? `<img src="${b.viral_screenshot}" style="max-width:140px;max-height:140px;border-radius:8px;border:1px solid var(--line);margin-top:8px;">` : ''}
        ${khoToiOptionsPanelHtml(b)}
      </div>`;
    });
  }

  // "cho tất cả các kho thì các cái tác vụ đều có nút bấm vào mới hiện tác vụ chứ ko liệt kê hết ra
  // như này, từ giờ nó là quy tắc bắt buộc cho tất cả các app" (chị Quỳnh 2026-09-14) — cùng đúng
  // pattern "▾ Tuỳ chọn" đã có ở "Bài đã viết" (postOptionsPanelHtml), áp dụng lại cho "Kho của tôi".
  // Dùng key CÓ TIỀN TỐ 'personal:' trong expandedOptionsIds — Set này DÙNG CHUNG với "Bài đã viết"
  // (postOptionsPanelHtml dùng thẳng p.id không tiền tố), tránh trùng id giữa 2 bảng khác nhau.
  function khoToiOptionsPanelHtml(b){
    const key = 'personal:'+b.id;
    const isOpen = state.expandedOptionsIds.has(key);
    return `
      <div class="kh-opts">
        <span class="kh-opts-btn" data-toggle-options="${key}">⚙️ Tuỳ chọn ${isOpen?'▴':'▾'}</span>
        ${isOpen ? khoToiOptionsBodyHtml(b) : ''}
      </div>
    `;
  }
  function khoToiOptionsBodyHtml(b){
    return `
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:12px;">
        <div class="btn-row" style="margin-top:0;justify-content:flex-start;">
          <!-- "sao ko copy được bài ở mục kho của tôi" (chị Quỳnh 2026-09-14) — mục này trước giờ chỉ
          copy được bằng cách bôi đen chọn tay, không có nút bấm 1 phát như các nơi khác (data-copy-value
          dùng chung, xem bind()). -->
          <span class="btn-ghost btn btn-sm" data-copy-value="${esc(b.content||'')}">Copy nội dung</span>
          <!-- "cho e cái phần kho của tôi được có thêm mục đẩy vào bài đã viết hoặc thêm vào lịch luôn"
          (chị Quỳnh 2026-09-14) — đẩy THẲNG nguyên văn ghi chú thành 1 bài trong "Bài đã viết" (không
          qua AI viết lại, khác hẳn "Viết bài từ mục này" bên dưới — dùng khi ghi chú đã đủ tốt để dùng
          nguyên luôn, không cần AI paraphrase lại). -->
          <span class="btn-ghost btn btn-sm" ${state.promotingId===b.id?'disabled':''} data-promote-post="${b.id}">${state.promotingId===b.id?'Đang đẩy…':'→ Đẩy vào Bài đã viết'}</span>
          <span class="btn-ghost btn btn-sm" ${state.promotingId===b.id?'disabled':''} data-promote-schedule="${b.id}">${state.promotingId===b.id?'Đang xử lý…':'→ Thêm vào lịch luôn'}</span>
        </div>
        ${state.promoteErrorFor===b.id?`<div class="error-box">${esc(state.promoteError)}</div>`:''}
        ${writeActionHtml('personal:'+b.id)}
        ${pillarChangeHtml('content_bank_personal', b.id, b.tags)}
        <div style="display:flex;justify-content:space-between;align-items:center;padding-top:8px;border-top:1px solid var(--line);">
          ${(b.share_status==='pending'||b.share_status==='approved')?'<span></span>'
            // "bài nào ở kho của tôi đã đề xuất lên kho chung xong và được duyệt thì phải hiển thị là
            // đã lên kho Content chung" (chị Quỳnh 2026-09-21) — trạng thái pending/approved giờ hiện
            // NGAY cạnh tiêu đề (flat, không cần bấm Tuỳ chọn mới thấy — xem đoạn render <h3> ở trên),
            // nên bỏ khỏi đây để khỏi lặp lại 2 lần. Nút "Đóng góp vào Kho Viral" (chị Quỳnh 2026-09-07)
            // vẫn giữ nguyên ở đây cho mục CHƯA từng gửi (share_status rỗng) LẪN mục đã bị từ chối
            // (rejected — cho phép gửi lại), không đổi hành vi cũ.
            :`<span class="btn-ghost btn btn-sm" data-contribute-personal="${b.id}">Đóng góp vào Kho Viral</span>`}
          <span style="color:var(--danger);cursor:pointer;font-size:13.5px;" data-del-personal="${b.id}">Xoá</span>
        </div>
      </div>
    `;
  }

  // Đẩy nguyên văn 1 mục Kho của tôi thành 1 bài thật trong "Bài đã viết" (posts) — KHÔNG gọi AI, chỉ
  // copy title/content sang, giữ liên kết nguồn qua source_table/source_id (đúng quy ước đã có, xem
  // "Ghi lại bài viết này bắt nguồn từ mục nào trong Kho" ở schema_nhan_hieu.sql). alsoSchedule=true
  // thì tiếp tục nhảy sang Lịch Đăng Bài với bài vừa tạo làm "đang chờ xếp lịch" (window.PendingPost,
  // dùng chung đúng cơ chế với nút "Đưa vào lịch →" đã có cho bài trong "Bài đã viết").
  async function promoteToPersonalPost(id, alsoSchedule){
    const b = state.personalBank.find(x=>x.id===id);
    if(!b || state.promotingId) return;
    state.promotingId = id; state.promoteErrorFor = null; state.promoteError = null; draw();
    const { data, error } = await ctx.supabase.from('posts').insert({
      user_id: ctx.user.id, title: b.title, content: b.content, tags: b.tags || null,
      source_table: 'content_bank_personal', source_id: b.id,
    }).select().single();
    state.promotingId = null;
    if(error){ state.promoteErrorFor = id; state.promoteError = error.message; draw(); return; }
    await loadPosts();
    if(alsoSchedule){
      window.PendingPost = data;
      location.hash = 'lich-dang';
      return;
    }
    state.tab = 'da-viet';
    draw();
  }

  // "cho e quyền đc xóa ở kho hook luôn. và quyền đc chuyển trụ nội dung ở các kho khi e thấy phân
  // loại chưa chuẩn. các quyền này gộp thành dấu ... cho gọn" (chị Quỳnh 2026-09-01) — gộp nút "Xoá"
  // admin đã có (2026-08-31) với quyền đổi trục mới vào 1 nút "⋯" duy nhất, đỡ chiếm chỗ khi phần lớn
  // người dùng (không phải admin) không thấy gì cả.
  function adminMenuHtml(b){
    if(!isAdmin) return '';
    const isOpen = state.adminMenuFor === b.id;
    const currentPillar = (b.tags && b.tags[0]) || '';
    return `
      <div>
        <span class="kh-opts-btn" data-admin-menu-toggle="${b.id}">⚙️ Tuỳ chọn ${isOpen?'▴':'▾'}</span>
        ${isOpen ? `
          <div style="margin-top:8px;padding:10px;border:1px solid var(--line);border-radius:8px;display:flex;flex-direction:column;gap:8px;background:var(--panel);">
            <div>
              <label style="display:block;font-size:12.5px;color:var(--ink-soft);margin-bottom:4px;">Đổi trục nội dung (khi thấy phân loại chưa chuẩn)</label>
              <select data-admin-pillar-select="${b.id}" style="width:100%;font-size:14px;padding:4px;">
                <option value="" ${!currentPillar?'selected':''}>— Chưa phân loại —</option>
                ${PILLARS.map(p=>`<option value="${p.key}" ${currentPillar===p.key?'selected':''}>${esc(p.label)}</option>`).join('')}
              </select>
            </div>
            <span style="color:var(--danger);cursor:pointer;font-size:14px;" data-admin-del-shared="${b.id}">Xoá khỏi Kho chung</span>
          </div>
        ` : ''}
      </div>
    `;
  }

  function newCount(){ return state.sharedBank.filter(b=>khoIsNew(state.seen, b)).length; }

  function khoChungTab(){
    const hint = khFold(`Kho bài mẫu <b>đã được kiểm chứng viral</b>, do đội ngũ tuyển chọn và cập nhật liên tục — dùng làm <b>khung sườn (hook + cấu trúc)</b> để viết lại theo giọng văn và câu chuyện thật của bạn, không phải để sao chép nguyên văn.<br><br>Đây là <b>cách nhanh nhất</b> để bài mới của bạn có nền tảng đã được thị trường kiểm chứng thay vì viết từ số 0.`);
    if(state.sharedBank.length===0) return hint + `<div class="card" style="color:var(--ink-soft);">Kho Content Viral chưa có nội dung — sẽ được cập nhật từ đội ngũ.</div>`;

    // Gộp lại 1 danh sách (2026-08-31, chị Quỳnh: "gộp hết kiến thức ngành vào kho content" — bỏ lại
    // việc tách riêng "Bài mẫu"/"Kiến thức ngành" mới thêm trước đó) — source_type vẫn hiện ở dòng
    // nhãn nhỏ trên mỗi mục như trước đây, chỉ không tách thành 2 tab riêng nữa.
    // Câu quote (2026-12-06, chị Quỳnh) — mục riêng trong kho, tách khỏi bài mẫu dài: quote ngắn
    // đăng ảnh chữ/làm caption, khác hẳn bài mẫu để lấy khung sườn viết lại.
    const isQuote = b=>b.source_type==='cau_quote';
    const quoteCount = state.sharedBank.filter(isQuote).length;
    const kindBank = state.sharedBank.filter(b=>state.chungKind==='quote' ? isQuote(b) : !isQuote(b));
    const kindChips = quoteCount ? `<div class="chips" style="margin-bottom:10px;">
      <div class="chip ${state.chungKind==='bai'?'selected':''}" data-chung-kind="bai">Bài mẫu (${state.sharedBank.length-quoteCount})</div>
      <div class="chip ${state.chungKind==='quote'?'selected':''}" data-chung-kind="quote">Câu quote (${quoteCount})</div>
    </div>` : '';
    let items = filterByPillar(kindBank, state.chungPillar);
    const q = state.chungSearch.trim().toLowerCase();
    if(q) items = items.filter(b=>((b.title||'')+' '+(b.content||'')).toLowerCase().includes(q));
    items = khSortAbc(items, b=>b.title);
    const searchHtml = khToolbarHtml('data-chung-search', state.chungSearch, pillarSelectHtml(kindBank, state.chungPillar, 'chung-pillar'));
    if(items.length===0) return hint + kindChips + searchHtml + `<div style="color:var(--ink-soft);font-size:15.5px;">Không có bài nào khớp tìm kiếm.</div>`;
    const cTotal = items.length;
    // Bài mới lên đầu (mới nhất trước); đã mở đọc thì rơi xuống danh sách A→Z bên dưới.
    const fresh = items.filter(b=>khoIsNew(state.seen, b)).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
    const rest = items.filter(b=>!khoIsNew(state.seen, b));
    const card = b=>{
      const pl = PILLARS.filter(p=>pillarsForItem(b).includes(p.key)).map(p=>khChip(esc(p.label))).join('');
      const src = SOURCE_MAP[b.source_type] || b.source_type || '';
      const isVoice = isCurrentVoiceSample('shared:'+b.id);
      const used = usageCountFor('shared:'+b.id);
      return `
      <div class="section kh-card">
        <div class="kh-card-head"><h3>${esc(khClean(b.title))}</h3></div>
        <div class="kh-chips">${khoIsNew(state.seen, b)?khChip('MỚI','hot'):''}${src?khChip(esc(src),'src'):''}${pl}${isVoice?khChip('✓ Giọng mẫu','ok'):''}${used>0?khChip('Đã dùng '+used+' lần','ok'):''}</div>
        ${contentBodyHtml('shared:'+b.id, b.content, { protected:true })}
        ${writeActionHtml('shared:'+b.id)}
        ${isAdmin ? `<div class="kh-opts">${adminMenuHtml(b)}</div>` : ''}
      </div>`;
    };
    const freshHtml = fresh.length ? `<div class="kh-letter">🆕 Bài mới (${fresh.length})</div>
      <div style="margin-bottom:10px;"><span class="btn-ghost btn btn-sm" data-kho-seen-all="1">✓ Đã xem hết, xếp lại A→Z</span></div>` + fresh.map(card).join('') : '';
    return hint + kindChips + searchHtml + khCountHtml(cTotal, cTotal, 'bài') + freshHtml + khAbc(rest, b=>b.title, card);
  }

  // Kho Case Study (2026-08-27) + Ảnh cá nhân (2026-08-28, theo yêu cầu chị Quỳnh) — 2 kho ảnh sống
  // chung 1 tab qua sub-tab chip. Case study: CHỈ tải ảnh, AI tự đọc xếp trục (không gắn vào 1 bài cụ
  // thể). Ảnh cá nhân: chỉ ảnh, không phân loại. Lịch Fanpage tự động (api/cron/auto-fill-schedule.js)
  // khi có SẴN CẢ 2 kho sẽ tự chọn ngẫu nhiên 1 case study + 1 ảnh cá nhân, viết bài bằng vision rồi
  // ghép ảnh lại (compositeCaseStudyImage) thay vì tự tạo ảnh AI hay đăng ảnh case study trần trụi.
  function caseStudyTab(){
    const subTabHtml = `<div style="display:flex;gap:8px;margin-bottom:14px;">
      <div class="tab-btn ${state.photoSubTab==='case-study'?'active':''}" data-photo-subtab="case-study">Case Study (${state.caseStudies.length})</div>
      <div class="tab-btn ${state.photoSubTab==='personal'?'active':''}" data-photo-subtab="personal">Ảnh cá nhân (${state.personalPhotos.length})</div>
    </div>`;
    return subTabHtml + (state.photoSubTab==='personal' ? personalPhotosSection() : caseStudySection());
  }

  function caseStudySection(){
    const hint = khFold(`Tải ảnh case study/kết quả thật của khách hàng — AI tự đọc ảnh và xếp vào đúng trục nội dung, không cần gõ tiêu đề gì cả. Khi lịch Fanpage tự động viết bài case study, nó sẽ tự chọn 1 ảnh ở đây (kèm 1 ảnh cá nhân) để ghép lại.`);
    const uploadHtml = state.caseStudyUploading
      ? `<div class="hint-box">${miniLoadingHtml('Đang tải ảnh lên và phân loại… ' + esc(state.caseStudyUploadProgress||''))}</div>`
      : `<input type="file" accept="image/*" multiple id="cs-upload">`;
    const errorHtml = state.caseStudyError ? `<div class="error-box" style="margin-top:10px;">${esc(state.caseStudyError)}</div>` : '';
    if(state.caseStudies.length===0){
      return hint + uploadHtml + errorHtml + `<div style="margin-top:14px;color:var(--ink-soft);font-size:15.5px;">Chưa có ảnh case study nào.</div>`;
    }
    const grid = `<div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:16px;">
      ${state.caseStudies.map(cs=>{
        const pillarKey = (cs.tags && cs.tags[0]) || null;
        const pillar = PILLARS.find(p=>p.key===pillarKey);
        return `<div style="width:160px;">
          <img src="${cs.image}" style="width:160px;height:160px;object-fit:cover;border-radius:10px;border:1px solid var(--line);">
          <div style="font-size:13px;color:var(--ink-soft);margin-top:4px;">${pillar?esc(pillar.label):'Chưa rõ trục'}</div>
          <span style="color:var(--danger);cursor:pointer;font-size:13.5px;" data-del-case-study="${cs.id}">Xoá</span>
        </div>`;
      }).join('')}
    </div>`;
    return hint + uploadHtml + errorHtml + grid;
  }

  // Ảnh cá nhân — làm nền cho ảnh ghép quote-card, không phân loại trục (dùng chung mọi bài).
  // Chị Quỳnh tự chọn góc đặt khung case study cho TỪNG ảnh cá nhân (personal_photos.card_corner) —
  // vị trí che mặt hay không tuỳ ảnh, không có cách nào AI đoán chắc chắn mà không tốn thêm 1 lượt
  // AI/bài (đã chốt với chị Quỳnh 2026-08-28: chị tự chọn, không tốn thêm chi phí).
  const CORNER_LABELS = { 'top-right':'Góc trên-phải', 'top-left':'Góc trên-trái', 'bottom-right':'Góc dưới-phải', 'bottom-left':'Góc dưới-trái' };

  function personalPhotosSection(){
    const hint = khFold(`Tải ảnh cá nhân (chân dung/đời thường) — hệ thống sẽ tự chọn 1 ảnh ở đây làm nền, ghép cùng 1 ảnh case study khi tự viết bài Fanpage. Với mỗi ảnh, chọn giúp góc KHÔNG che mặt để đặt khung case study.`);
    const uploadHtml = state.personalPhotoUploading
      ? `<div class="hint-box">${miniLoadingHtml('Đang tải ảnh lên… ' + esc(state.personalPhotoUploadProgress||''))}</div>`
      : `<input type="file" accept="image/*" multiple id="pp-upload">`;
    const errorHtml = state.personalPhotoError ? `<div class="error-box" style="margin-top:10px;">${esc(state.personalPhotoError)}</div>` : '';
    if(state.personalPhotos.length===0){
      return hint + uploadHtml + errorHtml + `<div style="margin-top:14px;color:var(--ink-soft);font-size:15.5px;">Chưa có ảnh cá nhân nào.</div>`;
    }
    const grid = `<div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:16px;">
      ${state.personalPhotos.map(pp=>`<div style="width:160px;">
          <img src="${pp.image}" style="width:160px;height:160px;object-fit:cover;border-radius:10px;border:1px solid var(--line);">
          <select data-corner-select="${pp.id}" style="width:100%;margin-top:6px;font-size:13px;padding:2px;">
            ${Object.keys(CORNER_LABELS).map(c=>`<option value="${c}" ${(pp.card_corner||'top-right')===c?'selected':''}>${CORNER_LABELS[c]}</option>`).join('')}
          </select>
          <span style="color:var(--danger);cursor:pointer;font-size:13.5px;" data-del-personal-photo="${pp.id}">Xoá</span>
        </div>`).join('')}
    </div>`;
    return hint + uploadHtml + errorHtml + grid;
  }

  function bind(){
    const tourBtn = container.querySelector('#kc-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>{ if(state.tab!=='kho-chung'){ state.tab='kho-chung'; draw(); } window.startPageTour(TOUR_STEPS); };

    container.querySelectorAll('[data-copy-value]').forEach(el=>{
      el.onclick = async ()=>{
        try{
          await navigator.clipboard.writeText(el.getAttribute('data-copy-value'));
          const old = el.textContent;
          el.textContent = 'Đã copy ✓';
          setTimeout(()=>{ el.textContent = old; }, 1500);
        } catch(e){}
      };
    });
    container.querySelectorAll('[data-tab]').forEach(el=>{ el.onclick = ()=>{ state.tab = el.getAttribute('data-tab'); draw(); }; });
    container.querySelectorAll('[data-photo-subtab]').forEach(el=>{ el.onclick = ()=>{ state.photoSubTab = el.getAttribute('data-photo-subtab'); draw(); }; });
    // Kho Case Study — chọn ảnh xong TỰ ĐỘNG nén + gọi AI phân loại trục + lưu, không cần bấm nút
    // riêng nào (đúng yêu cầu chị Quỳnh: chỉ tải ảnh, không gõ gì thêm). Cho chọn NHIỀU ảnh cùng lúc
    // (2026-08-28, chị Quỳnh muốn tải nhanh hơn) — xử lý TUẦN TỰ từng ảnh (nén → phân loại → lưu) để
    // không bắn hàng loạt lượt gọi AI cùng lúc, lỗi 1 ảnh không chặn các ảnh còn lại.
    const csUpload = container.querySelector('#cs-upload');
    if(csUpload) csUpload.onchange = async ()=>{
      const files = Array.from(csUpload.files || []);
      if(!files.length) return;
      state.caseStudyUploading = true; state.caseStudyError = null; draw();
      let failCount = 0;
      for(let i=0;i<files.length;i++){
        state.caseStudyUploadProgress = `${i+1}/${files.length}`;
        draw();
        try{
          const dataUrl = await compressImageFile(files[i]);
          const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '');
          const data = await callApi('/api/phan-loai-truc-anh', { image_base64: base64, media_type: 'image/jpeg' });
          const truc = data.result && data.result.truc;
          const { error } = await ctx.supabase.from('case_studies').insert({
            user_id: ctx.user.id, image: dataUrl, tags: truc ? [truc] : null,
          });
          if(error) throw error;
        } catch(e){ failCount++; }
      }
      state.caseStudyUploading = false; state.caseStudyUploadProgress = null;
      state.caseStudyError = failCount ? `${failCount}/${files.length} ảnh tải lên thất bại, thử tải lại ảnh đó.` : null;
      await loadCaseStudies();
      draw();
    };
    container.querySelectorAll('[data-del-case-study]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-del-case-study');
        if(!(await confirmModal('Xoá ảnh case study này? Không khôi phục được.'))) return;
        await ctx.supabase.from('case_studies').delete().eq('id', id);
        await loadCaseStudies(); draw();
      };
    });
    // Ảnh cá nhân — chọn ảnh xong TỰ ĐỘNG nén + lưu, KHÔNG gọi AI phân loại (ảnh cá nhân dùng chung
    // mọi trục, không cần xếp trục). Cũng cho chọn nhiều ảnh cùng lúc, xử lý tuần tự như trên.
    const ppUpload = container.querySelector('#pp-upload');
    if(ppUpload) ppUpload.onchange = async ()=>{
      const files = Array.from(ppUpload.files || []);
      if(!files.length) return;
      state.personalPhotoUploading = true; state.personalPhotoError = null; draw();
      let failCount = 0;
      for(let i=0;i<files.length;i++){
        state.personalPhotoUploadProgress = `${i+1}/${files.length}`;
        draw();
        try{
          const dataUrl = await compressImageFile(files[i]);
          const { error } = await ctx.supabase.from('personal_photos').insert({ user_id: ctx.user.id, image: dataUrl });
          if(error) throw error;
        } catch(e){ failCount++; }
      }
      state.personalPhotoUploading = false; state.personalPhotoUploadProgress = null;
      state.personalPhotoError = failCount ? `${failCount}/${files.length} ảnh tải lên thất bại, thử tải lại ảnh đó.` : null;
      await loadPersonalPhotos();
      draw();
    };
    container.querySelectorAll('[data-corner-select]').forEach(el=>{
      el.onchange = async ()=>{
        const id = el.getAttribute('data-corner-select');
        const corner = el.value;
        await ctx.supabase.from('personal_photos').update({ card_corner: corner }).eq('id', id);
        const pp = state.personalPhotos.find(p=>p.id===id);
        if(pp) pp.card_corner = corner;
      };
    });
    container.querySelectorAll('[data-del-personal-photo]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-del-personal-photo');
        if(!(await confirmModal('Xoá ảnh cá nhân này? Không khôi phục được.'))) return;
        await ctx.supabase.from('personal_photos').delete().eq('id', id);
        await loadPersonalPhotos(); draw();
      };
    });
    container.querySelectorAll('[data-chung-kind]').forEach(el=>{
      el.onclick = ()=>{ state.chungKind = el.getAttribute('data-chung-kind'); state.chungPillar = 'all'; state.limit.chung = KH_PAGE; draw(); };
    });
    container.querySelectorAll('[data-chung-pillar]').forEach(el=>{
      el.onchange = ()=>{ state.chungPillar = el.value; state.limit.chung = KH_PAGE; draw(); };
    });
    // Menu admin "⋯" cho Kho Content Viral (2026-08-31 xoá + 2026-09-01 đổi trục, gộp chung 1 nút
    // theo yêu cầu chị Quỳnh) — chỉ admin thấy (isAdmin, khai báo đầu render()).
    container.querySelectorAll('[data-set-pillar]').forEach(el=>{
      el.onchange = async ()=>{
        const [table, id] = el.getAttribute('data-set-pillar').split(':');
        const v = el.value || null;
        el.disabled = true;
        const { error } = await ctx.supabase.from(table).update({ tags: v ? [v] : [] }).eq('id', id);
        if(error){ alert('Chưa đổi được trục, thử lại nhé.'); el.disabled = false; return; }
        if(table==='posts') await loadPosts(); else await loadPersonal();
        draw();
      };
    });
    container.querySelectorAll('[data-admin-menu-toggle]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-admin-menu-toggle');
        state.adminMenuFor = state.adminMenuFor===id ? null : id;
        draw();
      };
    });
    container.querySelectorAll('[data-admin-pillar-select]').forEach(el=>{
      el.onchange = async ()=>{
        const id = el.getAttribute('data-admin-pillar-select');
        const newTag = el.value || null;
        await ctx.supabase.from('content_bank_shared').update({ tags: newTag ? [newTag] : [] }).eq('id', id);
        await loadShared();
        draw();
      };
    });
    container.querySelectorAll('[data-admin-del-shared]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-admin-del-shared');
        if(!(await confirmModal('Xoá vĩnh viễn mục này khỏi Kho Content Viral? Mọi khách đang dùng chung kho này sẽ không còn thấy nữa. Không khôi phục được.'))) return;
        await ctx.supabase.from('content_bank_shared').delete().eq('id', id);
        await loadShared();
        state.adminMenuFor = null;
        draw();
      };
    });
    const daVietPillarSelect = container.querySelector('[data-daviet-pillar]');
    if(daVietPillarSelect) daVietPillarSelect.onchange = ()=>{ state.daVietPillar = daVietPillarSelect.value; state.limit.daviet = KH_PAGE; draw(); };
    const daVietStatusSelect = container.querySelector('[data-daviet-status]');
    if(daVietStatusSelect) daVietStatusSelect.onchange = ()=>{ state.daVietStatus = daVietStatusSelect.value; state.limit.daviet = KH_PAGE; draw(); };
    const daVietSearchInput = container.querySelector('[data-daviet-search]');
    if(daVietSearchInput) daVietSearchInput.oninput = ()=>{
      state.daVietSearch = daVietSearchInput.value; state.limit.daviet = KH_PAGE;
      const pos = daVietSearchInput.selectionStart;
      draw();
      // draw() vẽ lại toàn bộ innerHTML nên mất focus — lấy lại đúng ô + vị trí con trỏ, giống
      // pattern data-goal ở tai-khoan.js, không thì gõ mỗi chữ lại phải bấm chuột vào ô lần nữa.
      const newEl = container.querySelector('[data-daviet-search]');
      if(newEl){ newEl.focus(); newEl.setSelectionRange(pos, pos); }
    };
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
    container.querySelectorAll('[data-khotoi-pillar]').forEach(el=>{
      el.onchange = ()=>{ state.khoToiPillar = el.value; state.limit.khotoi = KH_PAGE; draw(); };
    });
    container.querySelectorAll('[data-kh-more]').forEach(el=>{
      el.onclick = ()=>{ const k = el.getAttribute('data-kh-more'); state.limit[k] += KH_PAGE; draw(); };
    });
    container.querySelectorAll('[data-action="toggle-add-form"]').forEach(el=>{
      el.onclick = ()=>{ state.showAddForm = !(state.showAddForm || !!(state.newEntry.title || state.newEntry.content || state.addPersonalError)); if(!state.showAddForm){ state.newEntry.title=''; state.newEntry.content=''; state.addPersonalError=null; } draw(); };
    });

    container.querySelectorAll('[data-kho-seen-all]').forEach(el=>{ el.onclick = ()=>{ khoMarkSeen(ctx, state.sharedBank.filter(b=>khoIsNew(state.seen, b)).map(b=>b.id)); draw(); }; });
    container.querySelectorAll('[data-toggle-full]').forEach(el=>{
      el.onclick = ()=>{
        openReader(el.getAttribute('data-toggle-full'));
      };
    });
    container.querySelectorAll('[data-reader-back]').forEach(el=>{ el.onclick = ()=>closeReader(false); });
    container.querySelectorAll('[data-toggle-options]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-toggle-options');
        if(state.expandedOptionsIds.has(id)) state.expandedOptionsIds.delete(id); else state.expandedOptionsIds.add(id);
        draw();
      };
    });
    container.querySelectorAll('[data-toggle-daybai]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-toggle-daybai');
        if(state.expandedDayBaiIds.has(id)) state.expandedDayBaiIds.delete(id); else state.expandedDayBaiIds.add(id);
        draw();
      };
    });
    container.querySelectorAll('[data-post-metric-field]').forEach(el=>{
      el.onchange = async ()=>{
        const field = el.getAttribute('data-post-metric-field');
        const id = el.getAttribute('data-post-metric-id');
        const val = el.value.trim() === '' ? null : Math.max(0, parseInt(el.value, 10) || 0);
        await ctx.supabase.from('posts').update({ [field]: val }).eq('id', id);
        const post = state.posts.find(x=>x.id===id);
        if(post) post[field] = val;
        // Đồng bộ ngược lại calendar_entries (mọi ô lịch đang gắn đúng bài này) — để Lịch Đăng Bài
        // cũng thấy đúng số mới nếu sửa từ đây thay vì từ đó (liên kết 2 chiều, theo yêu cầu chị Quỳnh).
        await ctx.supabase.from('calendar_entries').update({ [field]: val }).eq('post_id', id);
      };
    });

    container.querySelectorAll('[data-edit-post]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-edit-post');
        const p = state.posts.find(x=>x.id===id);
        if(!p) return;
        state.editingPostId = id;
        state.editDraft = { title: p.title||'', content: p.content||'' };
        state.editSaveError = null;
        draw();
      };
    });
    const editTitle = container.querySelector('#edit-title');
    if(editTitle) editTitle.oninput = ()=>{ state.editDraft.title = editTitle.value; };
    const editContent = container.querySelector('#edit-content');
    if(editContent) editContent.oninput = ()=>{ state.editDraft.content = editContent.value; };
    container.querySelectorAll('[data-edit-cancel]').forEach(el=>{
      el.onclick = ()=>{ state.editingPostId = null; state.editDraft = null; state.editSaveError = null; draw(); };
    });
    container.querySelectorAll('[data-edit-save]').forEach(el=>{
      el.onclick = ()=>{ savePostEdit(el.getAttribute('data-edit-save')); };
    });
    container.querySelectorAll('[data-delete-post]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-delete-post');
        if(!(await confirmModal('Xoá vĩnh viễn bài này khỏi Kho Content? Không khôi phục được — nếu bài đã có trong Lịch Đăng Bài, chỗ đó cũng sẽ mất liên kết tới bài.'))) return;
        await ctx.supabase.from('posts').delete().eq('id', id);
        await loadPosts();
        draw();
      };
    });
    container.querySelectorAll('[data-select-post]').forEach(el=>{
      el.onchange = ()=>{
        const id = el.getAttribute('data-select-post');
        if(el.checked) state.selectedPosts.add(id); else state.selectedPosts.delete(id);
        draw();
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
      el.onclick = ()=>{
        const key = el.getAttribute('data-bulk-clear');
        if(key==='posts') state.selectedPosts.clear(); else if(key==='content_bank_personal') state.selectedPersonal.clear();
        draw();
      };
    });
    container.querySelectorAll('[data-select-all]').forEach(el=>{
      el.onchange = ()=>{
        const key = el.getAttribute('data-select-all');
        const ids = el.getAttribute('data-select-all-ids').split(',').filter(Boolean);
        const set = key==='posts' ? state.selectedPosts : state.selectedPersonal;
        if(el.checked) ids.forEach(id=>set.add(id)); else ids.forEach(id=>set.delete(id));
        draw();
      };
    });
    container.querySelectorAll('[data-bulk-delete]').forEach(el=>{
      el.onclick = async ()=>{
        const key = el.getAttribute('data-bulk-delete');
        // Map thẳng listKey -> đúng bảng/Set/hàm tải lại — table PHẢI khớp tên bảng Supabase thật
        // (posts/content_bank_personal), tránh phải rẽ nhánh if/else riêng cho từng danh sách.
        const cfg = key==='posts'
          ? { set: state.selectedPosts, table:'posts', reload: loadPosts, msg:(n)=>`Xoá vĩnh viễn ${n} bài đã chọn khỏi Kho Content? Không khôi phục được — nếu bài đã có trong Lịch Đăng Bài, chỗ đó cũng sẽ mất liên kết tới bài.` }
          : { set: state.selectedPersonal, table:'content_bank_personal', reload: loadPersonal, msg:(n)=>`Xoá vĩnh viễn ${n} mục đã chọn khỏi Kho của tôi? Không khôi phục được.` };
        if(!cfg.set.size) return;
        const ids = Array.from(cfg.set);
        if(!(await confirmModal(cfg.msg(ids.length)))) return;
        // "e ko xóa được content khi chọn nhiều content" (chị Quỳnh 2026-09-15) — trước đây bỏ qua
        // hẳn {error} của lệnh xoá, nên nếu Supabase trả lỗi (mạng chập chờn...) thì mọi thứ vẫn âm
        // thầm chạy tiếp như xoá thành công — bài KHÔNG mất thật nhưng người dùng không biết vì sao
        // "bấm xoá mà không thấy gì". Giờ kiểm tra + hiện lỗi thật ngay trên thanh chọn hàng loạt.
        state.bulkDeleteError = null;
        const { error } = await ctx.supabase.from(cfg.table).delete().in('id', ids);
        if(error){ state.bulkDeleteError = error.message; draw(); return; }
        cfg.set.clear();
        await cfg.reload();
        draw();
      };
    });

    container.querySelectorAll('[data-ne-viral]').forEach(el=>{
      el.onclick = ()=>{
        state.newEntry.isViral = el.getAttribute('data-ne-viral')==='yes';
        draw();
      };
    });

    container.querySelectorAll('[data-schedule]').forEach(el=>{
      el.onclick = ()=>{
        window.PendingPost = state.posts.find(p=>p.id===el.getAttribute('data-schedule'));
        location.hash = 'lich-dang';
      };
    });

    container.querySelectorAll('[data-day-bai]').forEach(el=>{
      el.onclick = ()=>{
        window.PendingPost = state.posts.find(p=>p.id===el.getAttribute('data-day-bai'));
        location.hash = 'day-bai';
      };
    });

    container.querySelectorAll('[data-write-toggle]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-write-toggle');
        state.writeFor = state.writeFor===key ? null : key;
        state.writeIdeas = null; state.writeError = null; state.writeLoading = false; state.writeQuickContext = '';
        draw();
      };
    });
    const keepBtn = container.querySelector('[data-write-keep]');
    if(keepBtn) keepBtn.onclick = ()=>{
      window.PendingKhoGoc = { title: findSourceTitle(state.writeFor), content: findSourceText(state.writeFor), tags: findSourceTags(state.writeFor) };
      window.PendingSourceRef = sourceRefForKey(state.writeFor);
      location.hash = 'viet-content';
    };
    const genBtn = container.querySelector('[data-write-generate]');
    if(genBtn) genBtn.onclick = generateIdeasFromSource;
    const wqc = container.querySelector('#write-quick-context');
    if(wqc) wqc.oninput = ()=>{ state.writeQuickContext = wqc.value; };
    container.querySelectorAll('[data-use-idea]').forEach(el=>{
      el.onclick = ()=>{
        const i = Number(el.getAttribute('data-use-idea'));
        window.PendingTopic = state.writeIdeas[i];
        window.PendingSourceRef = sourceRefForKey(state.writeFor);
        location.hash = 'viet-content';
      };
    });

    container.querySelectorAll('[data-apply-voice]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-apply-voice');
        applyVoice(key);
      };
    });

    const t = container.querySelector('#ne-title'); if(t) t.oninput = ()=>state.newEntry.title = t.value;
    const c = container.querySelector('#ne-content'); if(c) c.oninput = ()=>state.newEntry.content = c.value;
    const s = container.querySelector('#ne-source'); if(s) s.onchange = ()=>state.newEntry.source_type = s.value;
    const v1 = container.querySelector('#ne-views'); if(v1) v1.oninput = ()=>state.newEntry.viralViews = v1.value;
    const v2 = container.querySelector('#ne-likes'); if(v2) v2.oninput = ()=>state.newEntry.viralLikes = v2.value;
    // Nén/resize ảnh ngay trên trình duyệt trước khi lưu (giống cách Sửa Kênh đang làm với ảnh chụp
    // màn hình kênh) — giữ base64 đủ nhỏ để lưu thẳng vào cột text, không cần Supabase Storage.
    const screenshotInput = container.querySelector('#ne-screenshot');
    if(screenshotInput) screenshotInput.onchange = ()=>{
      const file = screenshotInput.files[0];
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
          state.newEntry.viralScreenshot = c.toDataURL('image/jpeg', 0.82);
          draw();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
    const clearScreenshotBtn = container.querySelector('[data-action="clear-viral-screenshot"]');
    if(clearScreenshotBtn) clearScreenshotBtn.onclick = ()=>{ state.newEntry.viralScreenshot = null; draw(); };
    const addBtn = container.querySelector('[data-action="add-personal"]');
    if(addBtn) addBtn.onclick = addPersonal;
    container.querySelectorAll('[data-del-personal]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-del-personal');
        if(!(await confirmModal('Xoá vĩnh viễn bài này khỏi Kho của tôi? Không khôi phục được.'))) return;
        await ctx.supabase.from('content_bank_personal').delete().eq('id', id);
        await loadPersonal(); draw();
      };
    });
    container.querySelectorAll('[data-contribute-personal]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-contribute-personal');
        if(!(await confirmModal('Đề xuất mục này lên Kho Content Viral để mọi người cùng dùng? Admin sẽ xem qua rồi mới duyệt hiển thị công khai.', 'Đề xuất'))) return;
        await ctx.supabase.from('content_bank_personal').update({ share_status:'pending' }).eq('id', id);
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
  }

  async function generateIdeasFromSource(){
    state.writeLoading = true; state.writeError = null; draw();
    const stopProgress = animateProgressButton(container.querySelector('[data-write-generate]'), 25, 'Đang sinh ý tưởng');
    try{
      const data = await callApi('/api/goi-y-tu-nguon', {
        source_text: findSourceText(state.writeFor),
        positioning: (state.positioning && state.positioning.luot1) ? { luot1: state.positioning.luot1, luot2: state.positioning.luot2 } : null,
        quick_context: state.writeQuickContext,
      });
      state.writeIdeas = data.result.y_tuong;
    } catch(e){ state.writeError = e.message; }
    stopProgress();
    state.writeLoading = false; draw();
  }

  async function applyVoice(key){
    const content = findSourceText(key);
    if(!content.trim()) return;
    state.applyingVoice = key; state.applyVoiceError = null; state.applyVoiceErrorFor = null; state.voiceAppliedFor = null; draw();
    const stopProgress = animateProgressButton(container.querySelector(`[data-apply-voice="${key}"]`), 20, 'Đang phân tích');
    // Ghi lại đúng mục nào đang là giọng mẫu hiện tại (thay thế mục cũ, chỉ 1 giọng áp dụng tại 1
    // thời điểm) — để hiện đúng dấu "✓ Đang là giọng mẫu" trên đúng bài đó, không hiện mù mờ như
    // nhau ở mọi bài trong kho.
    const ref = sourceRefForKey(key);
    try{
      const data = await callApi('/api/goi-y-giong-van', { sample_text: content });
      if(state.positioning){
        const newLuot1 = { ...state.positioning.luot1, giong_dieu_ngon_ngu: data.result.giong_dieu_ngon_ngu };
        const { error } = await ctx.supabase.from('positioning_results').update({
          luot1: newLuot1, voice_sample_source_table: ref ? ref.table : null, voice_sample_source_id: ref ? ref.id : null,
        }).eq('id', state.positioningId);
        if(error) throw error;
        state.positioning.luot1 = newLuot1;
        state.positioning.voice_sample_source_table = ref ? ref.table : null;
        state.positioning.voice_sample_source_id = ref ? ref.id : null;
      } else {
        const { data: row, error } = await ctx.supabase.from('positioning_results')
          .upsert({
            user_id: ctx.user.id, luot1: { giong_dieu_ngon_ngu: data.result.giong_dieu_ngon_ngu },
            voice_sample_source_table: ref ? ref.table : null, voice_sample_source_id: ref ? ref.id : null,
          }, { onConflict:'user_id' })
          .select().single();
        if(error) throw error;
        state.positioning = row;
        state.positioningId = row.id;
      }
      state.voiceAppliedFor = key;
    } catch(e){ state.applyVoiceError = e.message; state.applyVoiceErrorFor = key; }
    stopProgress();
    state.applyingVoice = null;
    draw();
  }

  async function addPersonal(){
    if(state.addingPersonal) return;
    if(!state.newEntry.title.trim() || !state.newEntry.content.trim()){
      state.addPersonalError = 'Cần điền cả tiêu đề và nội dung trước khi thêm.';
      draw();
      return;
    }
    state.addingPersonal = true; state.addPersonalError = null; state.sharePromptFor = null; state.shareDoneFor = null; draw();
    const entry = state.newEntry;
    // AI tự chọn trục nội dung ngay khi thêm — không còn bắt người dùng tự chọn trục thủ công.
    let tags = [];
    try{
      const data = await callApi('/api/phan-loai-truc', { title: entry.title, content: entry.content });
      if(data.result && data.result.truc) tags = [data.result.truc];
    } catch(e){ /* không phân loại được (vd lỗi mạng) — vẫn lưu, chỉ thiếu trục, không chặn người dùng */ }

    const { data: row, error } = await ctx.supabase.from('content_bank_personal').insert({
      // Nội dung dán vào thường dính liền không xuống dòng — tự tách đoạn theo câu (miễn phí, không
      // qua AI) để dễ đọc lại sau này, không bắt người dùng tự chỉnh tay trước khi lưu.
      user_id: ctx.user.id, title: entry.title, content: breakSentences(entry.content),
      source_type: entry.source_type || null, tags,
      is_viral: entry.isViral===true, viral_views: entry.isViral===true ? (entry.viralViews||null) : null,
      viral_likes: entry.isViral===true ? (entry.viralLikes||null) : null,
      viral_screenshot: entry.isViral===true ? (entry.viralScreenshot||null) : null,
    }).select().single();

    state.addingPersonal = false;
    if(error){
      state.addPersonalError = `Không lưu được: ${error.message}`;
      draw();
      return;
    }
    const wasViral = entry.isViral===true;
    state.newEntry = { title:'', content:'', source_type:'', isViral:null, viralViews:'', viralLikes:'', viralScreenshot:null };
    await loadPersonal();
    if(wasViral) state.sharePromptFor = row.id;
    draw();
  }

  async function confirmShare(yes){
    if(!state.sharePromptFor || state.shareSubmitting) return;
    const id = state.sharePromptFor;
    if(yes){
      state.shareSubmitting = true; draw();
      await ctx.supabase.from('content_bank_personal').update({ share_status:'pending' }).eq('id', id);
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
window.Modules['kho-content'] = { title:'Kho Content', render };
})();
