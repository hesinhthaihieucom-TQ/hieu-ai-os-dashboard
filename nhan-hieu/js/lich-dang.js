(function(){
const SLOTS = [ {key:'sang', label:'Sáng'}, {key:'trua', label:'Trưa'}, {key:'toi', label:'Tối'} ];
// Y HỆT FORMAT_NAMES ở api/_lib/formats.js — dùng để cho chọn "dạng bài" gợi ý theo từng buổi khi
// dùng "AI viết luôn" (2026-09-03, theo yêu cầu chị Quỳnh). Đây chỉ là bản HIỂN THỊ cho người dùng
// chọn, server vẫn là nơi thật sự áp dụng — nếu đổi danh sách format ở formats.js thì sửa luôn ở đây.
const FORMAT_NAMES = [
  'Text trên ảnh AI', 'Text trên ảnh thật', 'Text trên Video AI + Caption', 'Text trên Video thật + Caption',
  'Video Ngồi Nói', 'POV (First Person View)', 'Vlog (kể chuyện bằng cuộc sống)', 'Take note viết bằng AI',
  'Ghi chú viết tay AI', 'Case Study (chứng minh)', 'Livestream / Mini Q&A', 'Meme / Bắt Trend',
];
// Giờ mặc định nếu profile chưa có (chưa chạy migrate/tài khoản cũ) — PHẢI khớp tay với default ở
// cột profiles.slot_time_* trong schema_full.sql.
const DEFAULT_SLOT_TIME = { sang:'08:00', trua:'12:00', toi:'19:00' };
const DAY_NAMES = ['CN','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];

// Khớp mô tả trục nội dung tự do của AI (vd "Trục chính: Tài chính gia đình") sang đúng key trục
// dùng trong Kho Content — cùng nhóm PILLARS bên kho-content.js — để khi khách chưa có bài viết
// sẵn cho slot này, trỏ thẳng về đúng trục thay vì bắt viết từ số 0.
const PILLAR_KEYWORDS = [
  { key:'tai_chinh', words:['tài chính','tich san','tích sản','tiết kiệm','tín dụng','dòng tiền','nợ'] },
  { key:'tam_linh', words:['tâm linh','phong thuỷ','phong thủy','thần số học','phước khí'] },
  { key:'hon_nhan_gia_dinh', words:['hôn nhân','gia đình','tình yêu','nuôi dạy con'] },
  { key:'phat_trien_ban_than', words:['phát triển bản thân','động lực','tư duy','tâm lý','lối sống'] },
  { key:'kinh_doanh', words:['kinh doanh','bán hàng','chiến lược'] },
  { key:'suc_khoe_lam_dep', words:['sức khoẻ','sức khỏe','chăm sóc da','làm đẹp'] },
  { key:'xay_kenh', words:['xây kênh','content','hook','giao tiếp','quan điểm','video','listicle'] },
];
function matchPillarKey(text){
  const t = (text||'').toLowerCase();
  for(const p of PILLAR_KEYWORDS){ if(p.words.some(w=>t.includes(w))) return p.key; }
  return null;
}

// Chỉ trỏ vào tab "Lịch" (mặc định khi vào trang) — tab "Thông báo & giờ đăng" đơn giản hơn nhiều,
// không cần tour riêng.
const TOUR_STEPS = [
  { selector: '.tab-row', title: '2 tab của trang này', text: 'Tab "Lịch" xem/xếp lịch đăng bài theo tuần. Tab "Thông báo & giờ đăng" chỉnh giờ đăng mặc định mỗi buổi và bật nhắc nhở.' },
  { selector: '.channel-switcher', title: 'Nhiều kênh', text: 'Có nhiều kênh/trang khác nhau (TikTok, Fanpage khác...)? Bấm "+ Thêm kênh" để tạo thêm bảng lịch riêng — mỗi kênh có lịch tuần độc lập, không lẫn vào nhau.' },
  { selector: '.week-grid', title: 'Lịch tuần', text: 'Mỗi cột là 1 ngày, mỗi ô là 1 buổi (Sáng/Trưa/Tối). Bấm vào ô trống để chọn bài đã viết xếp vào, hoặc bấm "Gợi ý AI" (nếu có) để xếp nhanh theo gợi ý.' },
  { selector: '#goal-card', title: 'AI gợi ý lịch tuần', text: 'Nói mục tiêu tuần này, AI gợi ý CHỦ ĐỀ cho từng ô trống — bạn vẫn tự vào Kho Content chọn/viết bài cho từng ô.' },
  { selector: '#autofill-card', title: 'AI tự viết + xếp cả tuần', text: 'Khác với gợi ý chủ đề ở trên — cái này AI viết bài HOÀN CHỈNH và xếp thẳng vào ô trống luôn, đỡ công nhất.' },
  { selector: '#recording-card', title: 'Lịch công việc content', text: 'Đặt lịch nhắc việc content sắp tới (quay video, họp nhóm, deadline...) — không chỉ riêng buổi quay, không giới hạn buổi trong ngày như lịch đăng bài ở trên.' },
];

function render(container, ctx){
  // Dùng chung cho cả boot() (gate loadSharedBank) lẫn html()/bind() (gate hiển thị/chọn Kho Content
  // Viral trong picker, lane Fanpage...) — trước đây chỉ khai báo RIÊNG trong calendarTabHtml().
  const isAdmin = !!(ctx.profile && ctx.profile.role === 'admin');
  const state = {
    screen:'loading', weekStart:startOfWeek(new Date()), entries:[], posts:[], sharedBank:[], scheduledPostIds:new Set(), pending:null, pickerFor:null, pickerCustomTitle:'', editingEntryId:null,
    positioning:null, quickContext:'', weeklyGoal:'', postsPerDay:1, aiSuggestions:null, aiLoading:false, aiError:null,
    choosingKhoFor:null,
    regenWeekLoading:false, regenWeekError:null,
    autoFillMode:'kho', autoFillBusy:false, autoFillError:null, autoFillResult:null, autoFillCustomInstructions:'',
    // 2026-09-03, theo yêu cầu chị Quỳnh: (1) tạo ảnh AI giờ là TUỲ CHỌN (tốn thêm chi phí ảnh thật,
    // không phải ai cũng muốn), mặc định TẮT — người dùng tự tích nếu muốn; (2) cho chọn "dạng bài"
    // gợi ý riêng từng buổi, có sẵn gợi ý buổi Tối là "Video Ngồi Nói" (giữ nguyên tinh thần quy tắc
    // đã áp cho lane Cá nhân của admin, giờ để MỌI người tự chọn thay vì khoá cứng).
    autoFillGenerateImage:false,
    autoFillFormatBySlot: { sang:'', trua:'', toi:'Video Ngồi Nói' },
    // aiCardMode (2026-09-03, theo phản hồi chị Quỳnh "gộp lại làm 1 ... có mục chọn xem thích ai
    // viết luôn hay chỉ gợi ý") — 'goi-y' = hiện y hệt nội dung khối "AI gợi ý lịch tuần" cũ (chỉ
    // ra chủ đề), 'viet-luon' = hiện y hệt nội dung khối "AI tự viết + xếp cả tuần" cũ (viết bài
    // hoàn chỉnh) — gộp CHUNG 1 thẻ, chỉ đổi nội dung hiện ra theo lựa chọn, không đổi logic/API
    // gọi bên dưới của từng chế độ.
    aiCardMode:'goi-y',
    recordingSchedule:[], newRecordingTitle:'', newRecordingDate:'', newRecordingTime:'', recordingSaving:false, recordingError:null,
    // Số ảnh cá nhân THẬT đã tải lên (2026-09-03, theo yêu cầu chị Quỳnh: "hiện thẳng số thật" thay
    // vì nói chung chung "nếu chưa có ảnh cá nhân..." ở ô tick tạo ảnh tự động) — null = chưa tải
    // xong, tránh hiện nhầm "chưa có ảnh nào" trong lúc đang chờ query.
    personalPhotoCount:null,
    tab:'lich', weekLoadError:null, highlightAutoFill:false,
    // Bố cục mới (2026-08-29, theo phản hồi chị Quỳnh "khó nhìn quá, rối"): các khối công cụ thu gọn
    // mặc định, chỉ hiện 1 dòng tóm tắt — bấm mới bung ra. Luôn thu gọn lại từ đầu mỗi lần vào trang,
    // không nhớ qua lần sau — đơn giản hơn thêm 1 tầng lưu trữ chỉ để nhớ trạng thái mở/đóng của UI.
    // 'goal'/'autofill' gộp chung thành 1 key 'ai-lich' (2026-09-03, xem aiCardMode ở trên).
    toolsExpanded: { 'ai-lich':false, recording:false },
    // 2 lane độc lập trong cùng calendar_entries (cột channel) — 'ca_nhan' mặc định cho MỌI user
    // (kế hoạch FB cá nhân, tự đăng tay, cách dùng gốc); 'fanpage' chỉ admin chuyển sang được, dùng
    // cho lane auto-đăng Fanpage (xem toggle ở calendarTabHtml). Không lưu draft — luôn mở lại về
    // 'ca_nhan', tránh admin quên đang ở lane nào giữa các lần vào lại trang.
    channel:'ca_nhan',
    // Kênh tự tạo (2026-10-04, "cho người dùng tự thêm bảng lịch tuần cho các kênh khác nhau của họ
    // vì 1 người dùng đôi khi có mấy kênh lận") — danh sách tải từ bảng user_channels (xem
    // loadChannels()). addingChannel/newChannelName: form inline thêm kênh mới. channelOptionsOpen +
    // renamingChannelName: panel "Tuỳ chọn" (đổi tên/xoá) cho ĐÚNG kênh tự tạo đang được chọn — theo
    // quy tắc chung "hành động nhiều thì gom vào Tuỳ chọn" đã áp cho kho-content.js/kho-hook.js.
    channels: [],
    addingChannel:false, newChannelName:'', channelSaving:false, channelError:null,
    channelOptionsOpen:false, renamingChannelName:'',
    pushSupported: !!(window.PushManager && navigator.serviceWorker && window.Notification),
    pushPermission: window.Notification ? Notification.permission : 'denied',
    pushSubscribed: false, pushBusy: false, pushError: null,
    testPushBusy: false, testPushResult: null,
    slotTimeSang: (ctx.profile && ctx.profile.slot_time_sang) || '08:00',
    slotTimeTrua: (ctx.profile && ctx.profile.slot_time_trua) || '12:00',
    slotTimeToi: (ctx.profile && ctx.profile.slot_time_toi) || '19:00',
    slotTimeSaving: false, slotTimeSaved: false,
  };

  // "bấm tất cả các nút trong lịch đăng bài đều ko có phản ứng gì" (chị Quỳnh 2026-09-06) — nếu
  // bind() ném lỗi giữa chừng (vd 1 nhánh render mới gặp dữ liệu lạ), container.innerHTML vẫn đã
  // được gán XONG ở dòng trên (trang nhìn vẫn bình thường) nhưng bind() dừng nửa chừng khiến hàng
  // loạt nút SAU điểm lỗi không có onclick nào cả — lỗi hoàn toàn âm thầm, không có gì để debug hay
  // tự thoát. Bọc try/catch — có lỗi thì hiện thẳng thông báo + nút tải lại trang (dùng location.
  // reload() trực tiếp, KHÔNG gọi lại boot()/draw() vì đó chính là chỗ vừa lỗi, gọi lại dễ lỗi y hệt).
  function draw(){
    try {
      container.innerHTML = html();
      bind();
    } catch(e){
      container.innerHTML = `<div class="loading">
        <p style="color:var(--danger);padding:0 20px 18px;">${esc((e && e.message) || 'Có lỗi khi hiển thị trang, thử tải lại.')}</p>
        <button class="btn" onclick="location.reload()">Tải lại trang</button>
      </div>`;
    }
  }

  // Trước đây các truy vấn Supabase dưới đây KHÔNG có giới hạn thời gian chờ — mạng chập chờn (rất
  // hay gặp trên di động) khiến trang treo ở màn hình "Đang tải…" MÃI MÃI, không cách nào thoát hay
  // thử lại (phát hiện 2026-08-24: nhiều khách báo Lịch Đăng Bài "quay quay không vào được" trên
  // điện thoại). Bọc withTimeout() (util.js) ở TỪNG hàm tải riêng — vừa sửa được boot() lần đầu vào
  // trang, vừa sửa luôn các lần bấm "Tuần trước/Tuần sau" (gọi lại đúng các hàm này).
  async function boot(){
    state.screen = 'loading'; draw();
    if(window.PendingPost){ state.pending = window.PendingPost; window.PendingPost = null; }
    // Tới đây từ nút "Xếp lịch cả tuần ngay" ở màn hình kết quả Định Vị (nhan-hieu/js/dinh-vi.js) —
    // đưa thẳng về tab Lịch (đã là mặc định) rồi cuộn + nháy sáng đúng khối "AI tự viết + xếp cả
    // tuần" thay vì tự bấm hộ (vẫn để khách tự chọn Cách 1/Cách 2 và tự bấm, vì thao tác này TỐN LƯỢT
    // THẬT — không nên tự ý bấm thay).
    const pendingAutoFill = !!window.PendingAutoFillWeek;
    if(pendingAutoFill) window.PendingAutoFillWeek = null;
    try{
      const { data: pos, error } = await withTimeout(
        ctx.supabase.from('positioning_results').select('*').eq('user_id', ctx.user.id).maybeSingle(),
        12000, 'Kết nối mạng chậm/không ổn định — không tải được trang. Kiểm tra mạng rồi thử lại.'
      );
      if(error) throw new Error(error.message);
      state.positioning = (pos && pos.luot1) ? pos : null;
      await Promise.all([applyDraftForCurrentWeek(), loadEntries(), loadPosts(), loadRecordingSchedule(), loadPersonalPhotoCount(), loadScheduledPostIds(), loadChannels(), loadSharedBank()]);
      state.screen='main';
    } catch(e){
      state.screen='error';
      state.bootError = e.message;
    }
    if(pendingAutoFill && state.screen==='main'){ revealAutoFillCard(); } else { draw(); }
  }

  // Bung + cuộn + nháy sáng khối "AI tự viết + xếp cả tuần" — dùng chung cho 2 lối vào: (1) nút "Xếp
  // lịch cả tuần ngay" từ Định Vị (window.PendingAutoFillWeek, xem boot()), (2) gợi ý ngay trong khối
  // "AI gợi ý lịch tuần" khi khách chọn 2-3 bài/ngày (2026-08-30, theo phản hồi khách Thu Oanh: chọn
  // 2-3 bài/ngày ở nút KIA chỉ ra chủ đề, vẫn phải tự chọn bài — nhiều khách không biết có nút này).
  function revealAutoFillCard(){
    state.tab='lich'; state.highlightAutoFill = true; state.toolsExpanded['ai-lich'] = true; state.aiCardMode = 'viet-luon';
    draw();
    const card = document.getElementById('ai-lich-card');
    if(card) card.scrollIntoView({ behavior:'smooth', block:'center' });
    setTimeout(()=>{ state.highlightAutoFill = false; draw(); }, 4000);
  }

  // Tải lại đúng dữ liệu của tuần đang xem khi bấm "Tuần trước/Tuần sau" — tách khỏi onclick trực
  // tiếp để bọc try/catch (applyDraftForCurrentWeek()/loadEntries() giờ NÉM LỖI khi timeout, xem
  // withTimeout ở util.js) — không bọc thì lỗi mạng làm nút bấm coi như không phản hồi gì, không có
  // cách nào biết vì sao.
  async function changeWeek(){
    state.weekLoadError = null; draw();
    try{
      await Promise.all([applyDraftForCurrentWeek(), loadEntries()]);
    } catch(e){
      state.weekLoadError = e.message;
    }
    draw();
  }

  // Gợi ý AI + mục tiêu tuần lưu ở bảng weekly_ai_drafts (Supabase) — trước đây lưu localStorage
  // nên tạo lịch trên điện thoại xong mở web lại không thấy gì, giờ đồng bộ theo tài khoản.
  async function applyDraftForCurrentWeek(){
    const { data: draft, error } = await withTimeout(
      ctx.supabase.from('weekly_ai_drafts').select('*').eq('user_id', ctx.user.id).eq('week_start', isoDate(state.weekStart)).maybeSingle(),
      12000, 'Kết nối mạng chậm/không ổn định — không tải được mục tiêu tuần. Kiểm tra mạng rồi thử lại.'
    );
    if(error) throw new Error(error.message);
    state.aiSuggestions = draft ? draft.ai_suggestions : null;
    state.weeklyGoal = draft ? (draft.weekly_goal || '') : '';
    state.postsPerDay = draft ? (draft.posts_per_day || 1) : 1;
    state.quickContext = draft ? (draft.quick_context || '') : '';
  }

  async function saveDraftForCurrentWeek(){
    await ctx.supabase.from('weekly_ai_drafts').upsert({
      user_id: ctx.user.id, week_start: isoDate(state.weekStart),
      ai_suggestions: state.aiSuggestions, weekly_goal: state.weeklyGoal,
      posts_per_day: state.postsPerDay, quick_context: state.quickContext,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,week_start' });
  }

  async function resetWeekDraft(){
    await ctx.supabase.from('weekly_ai_drafts').delete().eq('user_id', ctx.user.id).eq('week_start', isoDate(state.weekStart));
    state.aiSuggestions = null; state.weeklyGoal = ''; state.postsPerDay = 1; state.quickContext = '';
    draw();
  }

  async function loadEntries(){
    const from = isoDate(state.weekStart);
    const toDate = new Date(state.weekStart); toDate.setDate(toDate.getDate()+6);
    const to = isoDate(toDate);
    const { data, error } = await withTimeout(
      ctx.supabase.from('calendar_entries').select('*').eq('user_id', ctx.user.id).gte('scheduled_date', from).lte('scheduled_date', to),
      12000, 'Kết nối mạng chậm/không ổn định — không tải được lịch tuần này. Kiểm tra mạng rồi thử lại.'
    );
    if(error) throw new Error(error.message);
    state.entries = data || [];
  }
  async function loadPosts(){
    // KHÔNG select('*') — posts.image_data (ảnh case study AI ghép, mỗi ảnh vài trăm KB) sẽ cộng dồn
    // rất nặng nếu tải hết mọi bài mỗi lần vào trang (phát hiện 2026-08-30: chị Quỳnh báo "đang quay
    // kêu lỗi mạng nhưng không phải" — đúng lúc cron case study đã tạo đủ nhiều ảnh để payload nặng
    // lên rõ rệt). Chỉ lấy đúng cột thật sự dùng ở trang này — ảnh được tải riêng, đúng 1 bài, ngay
    // lúc bấm "Xem bài" (xem data-view-post ở bind()).
    // Bỏ limit(30) (2026-09-14, chị Quỳnh báo "mục chọn bài viết ở lịch đăng bài đang chưa hiển thị
    // hết các bài chưa đăng") — giới hạn 30 bài gần nhất từng cần để né payload ảnh nặng, nhưng ảnh
    // đã tách khỏi câu select này từ lâu (dòng trên) nên giới hạn đó không còn lý do tồn tại, chỉ còn
    // tác dụng phụ là làm rớt bài cũ khỏi ô "Chọn bài đã viết" khi tài khoản có trên 30 bài.
    const { data, error } = await withTimeout(
      ctx.supabase.from('posts').select('id,title,content,structure,posted').eq('user_id', ctx.user.id).order('created_at', { ascending:false }),
      12000, 'Kết nối mạng chậm/không ổn định — không tải được danh sách bài. Kiểm tra mạng rồi thử lại.'
    );
    if(error) throw new Error(error.message);
    state.posts = data || [];
  }

  // Kênh tự tạo (xem comment state.channels ở trên) — KHÔNG bọc withTimeout() riêng như các hàm
  // load khác vì được gọi chung trong Promise.all() ở boot(), đã có timeout tổng của chính nó qua
  // các lệnh khác trong cùng Promise.all (nếu bảng này lỗi/chậm, lỗi ném ra vẫn được try/catch ở
  // boot() bắt y hệt).
  async function loadChannels(){
    // KHÔNG throw khi lỗi (khác mọi hàm load khác ở trên) — bảng user_channels là bảng MỚI (2026-10-04),
    // nếu ai đó chưa kịp chạy lại schema_nhan_hieu.sql trên Supabase thật thì bảng chưa tồn tại, query
    // này sẽ lỗi. Throw ở đây từng làm SẬP LUÔN CẢ TRANG Lịch Đăng Bài cho MỌI user (Promise.all ở
    // boot() gộp chung, 1 lỗi là cả trang rơi vào màn "Có lỗi xảy ra") dù tính năng kênh tự tạo chỉ là
    // phụ — đúng lỗi chị Quỳnh báo 2026-10-06. Lỗi thì coi như chưa có kênh nào, không chặn cả trang.
    try{
      const { data, error } = await ctx.supabase.from('user_channels').select('id,name').eq('user_id', ctx.user.id).order('created_at', { ascending:true });
      if(error) throw error;
      state.channels = data || [];
    } catch(e){
      state.channels = [];
    }
  }

  // "cho riêng tài khoản của e được chọn bài từ kho content viral, cho vào lịch đăng bài" (chị Quỳnh
  // 2026-10-04) — CHỈ admin (chính tài khoản chị) được chọn thẳng 1 mục Kho Content Viral (bảng dùng
  // CHUNG cho mọi user, xem content_bank_shared ở kho-content.js) vào ô lịch, KHÔNG viết lại qua AI
  // như "Viết bài từ mục này" — vào picker như 1 lựa chọn Y HỆT "tự nhập tên bài", chỉ khác là lấy
  // sẵn tiêu đề từ kho thay vì gõ tay (xem data-picker-select ở bind()). Chỉ tải khi isAdmin — khách
  // thường không có lý do dùng (không phải Kho Content Viral của riêng họ, dễ hiểu nhầm là viết bài
  // thật trong khi calendar_entries không lưu được nội dung đầy đủ, chỉ lưu tiêu đề).
  async function loadSharedBank(){
    if(!isAdmin) return;
    // KHÔNG throw khi lỗi — cùng lý do với loadChannels() ở trên, đây chỉ là tính năng phụ (chọn bài
    // từ Kho Content Viral cho picker), không được để lỗi ở đây làm sập cả trang Lịch Đăng Bài.
    try{
      const { data, error } = await ctx.supabase.from('content_bank_shared').select('id,title').order('title', { ascending:true });
      if(error) throw error;
      state.sharedBank = data || [];
    } catch(e){
      state.sharedBank = [];
    }
  }

  // Danh sách ĐẦY ĐỦ kênh có thể chọn — 2 kênh dựng sẵn (Fanpage chỉ admin thấy, xem isAdmin ở
  // calendarTabHtml) + các kênh tự tạo của riêng user này.
  function allChannels(isAdmin){
    return [
      { id:'ca_nhan', name:'Cá nhân', builtin:true },
      ...(isAdmin ? [{ id:'fanpage', name:'Fanpage', builtin:true }] : []),
      ...state.channels.map(c=>({ id:c.id, name:c.name, builtin:false })),
    ];
  }

  async function addChannel(){
    const name = state.newChannelName.trim();
    if(!name){ state.channelError = 'Nhập tên kênh trước đã.'; draw(); return; }
    state.channelSaving = true; state.channelError = null; draw();
    try{
      const { data, error } = await ctx.supabase.from('user_channels').insert({ user_id: ctx.user.id, name }).select('id,name').single();
      if(error) throw error;
      state.channels.push(data);
      state.channel = data.id;
      state.addingChannel = false; state.newChannelName = ''; state.channelSaving = false;
      state.pickerFor = null; state.editingEntryId = null; state.pending = null;
      await Promise.all([loadEntries(), loadScheduledPostIds()]);
    } catch(e){
      state.channelError = e.message; state.channelSaving = false;
    }
    draw();
  }

  async function renameChannel(){
    const name = state.renamingChannelName.trim();
    if(!name) return;
    const id = state.channel;
    await ctx.supabase.from('user_channels').update({ name }).eq('id', id).eq('user_id', ctx.user.id);
    const c = state.channels.find(c=>c.id===id);
    if(c) c.name = name;
    state.channelOptionsOpen = false;
    draw();
  }

  async function deleteChannel(){
    const id = state.channel;
    const c = state.channels.find(c=>c.id===id);
    if(!c) return;
    const { count } = await ctx.supabase.from('calendar_entries').select('id', { count:'exact', head:true }).eq('user_id', ctx.user.id).eq('channel', id);
    const warn = count ? `Kênh "${c.name}" đang có ${count} bài đã lên lịch (mọi tuần) — xoá kênh sẽ xoá LUÔN các bài đó khỏi lịch, không khôi phục được.` : `Xoá kênh "${c.name}"?`;
    if(!(await confirmModal(warn, 'Xoá kênh'))) return;
    if(count){ await ctx.supabase.from('calendar_entries').delete().eq('user_id', ctx.user.id).eq('channel', id); }
    await ctx.supabase.from('user_channels').delete().eq('id', id).eq('user_id', ctx.user.id);
    state.channels = state.channels.filter(c=>c.id!==id);
    state.channel = 'ca_nhan';
    state.channelOptionsOpen = false;
    await Promise.all([loadEntries(), loadScheduledPostIds()]);
    draw();
  }

  // "bài nào đã có trong lịch thì ko đề xuất hiện nữa" (chị Quỳnh 2026-09-07) — ô "Chọn bài đã viết"
  // ở picker trước đây chỉ loại bài ĐÃ ĐĂNG (p.posted), không loại bài đã xếp vào 1 ô KHÁC trong lịch
  // (kể cả tuần khác — state.entries chỉ tải đúng 7 ngày tuần đang xem, không đủ để biết), dễ chọn
  // trùng 1 bài vào 2 ô. Tải TOÀN BỘ post_id đã dùng (mọi tuần, không lọc theo channel — 1 bài dùng ở
  // lane này thì cũng không nên gợi ý lại ở lane kia), dùng chung logic đã có ở fetchAiSchedule().
  async function loadScheduledPostIds(){
    // Thiếu withTimeout() so với mọi hàm load khác ở trên (phát hiện 2026-09-10, chị Quỳnh báo "kêu
    // kết nối mạng chậm, đổi mạng cũng không được" — không phải mạng, xem calendar_entries_user_date_idx
    // ở schema_nhan_hieu.sql) — nếu Supabase chậm/treo, hàm này chờ vô thời hạn, kéo cả Promise.all
    // trong boot() treo theo dù các hàm còn lại đều có timeout đúng.
    const { data, error } = await withTimeout(
      ctx.supabase.from('calendar_entries').select('post_id').eq('user_id', ctx.user.id).not('post_id', 'is', null),
      12000, 'Kết nối mạng chậm/không ổn định — không tải được danh sách bài đã xếp lịch. Kiểm tra mạng rồi thử lại.'
    );
    if(error) throw new Error(error.message);
    state.scheduledPostIds = new Set((data||[]).map(e=>e.post_id));
  }

  // Giờ đăng bài do NGƯỜI DÙNG TỰ CHỌN (2026-08-21, theo phản hồi chị Quỳnh) — đọc từ profile, sửa
  // ở Tài khoản. api/cron/send-reminders.js đọc đúng 3 cột này để tính lúc nào nhắc "đến giờ đăng
  // bài" cho từng người, không còn 1 giờ chung cho tất cả.
  function slotTimeFor(slotKey){
    const p = ctx.profile;
    return (p && p['slot_time_'+slotKey]) || DEFAULT_SLOT_TIME[slotKey];
  }

  // Lịch công việc content — nhắc theo THỜI ĐIỂM cụ thể (khác lịch đăng theo slot sáng/trưa/tối),
  // dùng cho MỌI việc chuẩn bị content nói chung (quay video, lên kịch bản, họp nhóm, deadline...),
  // không riêng buổi quay (đổi tên hiển thị 23/8 theo phản hồi chị Quỳnh: "chỗ phần này k phải là
  // lên lịch quay mà lên lịch cho các hoạt động làm content nói chung" — tên bảng/biến trong code vẫn
  // giữ "recording"/"quay" cho khỏi phải đổi schema, chỉ đổi chữ hiển thị cho người dùng).
  // Lọc theo "done" (người dùng tự tích xác nhận, giống hệt pattern calendar_entries.posted) — KHÔNG
  // tự ẩn chỉ vì đã qua giờ (sửa 22/8 theo phản hồi chị Quỳnh: "nó phải có mục tích đã làm để mình
  // tích xong mới mất chứ").
  async function loadRecordingSchedule(){
    // Không throw khi lỗi/timeout (khác các hàm load khác ở trên) — hàm này được gọi lại sau nhiều
    // thao tác nhỏ (tích đã làm/thêm/xoá) KHÔNG bọc try/catch, throw ở đây sẽ làm draw() sau đó
    // không chạy, giao diện đứng yên không cập nhật dù thao tác đã lưu thành công. Chỉ cần đảm bảo
    // KHÔNG treo vô thời hạn (xem withTimeout) — lỗi thật thì coi như rỗng, không nghiêm trọng bằng
    // lịch/bài viết chính.
    const { data } = await withTimeout(
      ctx.supabase.from('recording_schedule').select('*').eq('user_id', ctx.user.id).eq('done', false).order('scheduled_at', { ascending:true }),
      12000
    );
    state.recordingSchedule = data || [];
  }

  // Số ảnh cá nhân THẬT đã tải lên (Kho Content → tab Case Study) — chỉ cần đếm, không cần tải cả
  // dữ liệu ảnh (nặng, base64) nên dùng count:'exact', head:true. Không throw khi lỗi/timeout, giữ
  // personalPhotoCount=null để ô tick tạo ảnh tự hiện câu chung chung an toàn thay vì báo sai "0 ảnh".
  async function loadPersonalPhotoCount(){
    const { count } = await withTimeout(
      ctx.supabase.from('personal_photos').select('id', { count:'exact', head:true }).eq('user_id', ctx.user.id),
      8000
    );
    state.personalPhotoCount = count != null ? count : null;
  }

  async function markRecordingDone(id){
    await ctx.supabase.from('recording_schedule').update({ done:true }).eq('id', id);
    await loadRecordingSchedule();
    draw();
  }

  async function addRecordingSchedule(){
    if(state.recordingSaving) return;
    if(!state.newRecordingDate || !state.newRecordingTime){
      state.recordingError = 'Chọn đủ ngày và giờ.';
      draw();
      return;
    }
    const scheduledAt = new Date(`${state.newRecordingDate}T${state.newRecordingTime}:00`);
    if(isNaN(scheduledAt.getTime()) || scheduledAt.getTime() < Date.now() - 60000){
      state.recordingError = 'Thời điểm phải ở tương lai.';
      draw();
      return;
    }
    state.recordingSaving = true; state.recordingError = null; draw();
    const { error } = await ctx.supabase.from('recording_schedule').insert({
      user_id: ctx.user.id, title: state.newRecordingTitle.trim() || null, scheduled_at: scheduledAt.toISOString(),
    });
    state.recordingSaving = false;
    if(error){ state.recordingError = error.message; draw(); return; }
    state.newRecordingTitle = ''; state.newRecordingDate = ''; state.newRecordingTime = '';
    await loadRecordingSchedule();
    draw();
  }

  async function deleteRecordingSchedule(id){
    await ctx.supabase.from('recording_schedule').delete().eq('id', id);
    await loadRecordingSchedule();
    draw();
  }

  function weekDays(){
    return Array.from({length:7}, (_,i)=>{ const d = new Date(state.weekStart); d.setDate(d.getDate()+i); return d; });
  }

  function entryFor(dateStr, slotKey){
    return state.entries.find(e=> e.scheduled_date===dateStr && e.slot===slotKey && (e.channel||'ca_nhan')===state.channel);
  }

  // BUG THẬT (chị Quỳnh 2026-09-06, khách Thu Oanh: "bấm tất cả các nút... đều ko có phản ứng gì",
  // console báo "state.aiSuggestions.find is not a function") — state.aiSuggestions nạp THẲNG từ cột
  // jsonb weekly_ai_drafts.ai_suggestions (applyDraftForCurrentWeek(), không qua kiểm tra shape gì cả)
  // — nếu dòng đã lưu của 1 tài khoản nào đó KHÔNG phải mảng (dữ liệu cũ/lỗi lưu 1 lần nào đó trong
  // quá khứ), .find() ném lỗi ngay trong html() mỗi lần vẽ lại có ô trống lane Cá nhân, khiến toàn bộ
  // nút sau đó không gán được sự kiện (xem draw()). Coi giá trị không phải mảng như "chưa có gợi ý",
  // không ném lỗi, thay vì tin tưởng tuyệt đối dữ liệu đã lưu luôn đúng hình dạng.
  function suggestionFor(dayIndex, slotKey){
    if(!Array.isArray(state.aiSuggestions)) return null;
    return state.aiSuggestions.find(s=> s.thu===dayIndex && s.slot===slotKey) || null;
  }

  // Thanh "hoàn thành tuần" — chỉ đếm những ngày ĐÃ QUA (chưa tính hôm nay, hôm nay vẫn còn có thể
  // hành động) để người dùng thấy đúng thành quả đã làm được, không bị nhắc nhở về những ô trống
  // trong tương lai chưa tới hạn. Đếm theo "posted" (người dùng tự tích xác nhận), KHÔNG còn suy tự
  // động từ việc ngày đã qua — xếp lịch không có nghĩa là đã thực sự đăng.
  function weekCompletionHtml(days, todayStr){
    const pastDays = days.filter(d=>isoDate(d) < todayStr);
    if(!pastDays.length) return '';
    const doneCount = state.entries.filter(e=>e.scheduled_date < todayStr && e.posted && (e.channel||'ca_nhan')===state.channel).length;
    if(doneCount > 0){
      return `<div class="hint-box" style="margin-bottom:16px;background:var(--accent-soft);border-color:var(--accent);display:flex;align-items:center;gap:10px;">
        <span style="font-size:22px;">🎉</span>
        <span><b>Bạn đã hoàn thành ${doneCount} bài</b> trong những ngày đã qua tuần này — cứ vậy phát huy!</span>
      </div>`;
    }
    return `<div class="hint-box" style="margin-bottom:16px;">Chưa có bài nào được đăng trong những ngày đã qua tuần này — bắt đầu ngay hôm nay để không bỏ lỡ tuần này nhé.</div>`;
  }

  // Bộ chuyển kênh — trước đây CHỈ admin thấy (2 lane cố định Cá nhân/Fanpage, xem comment cũ ở
  // schema_nhan_hieu.sql cột calendar_entries.channel), giờ MỌI người dùng đều thấy để tự thêm kênh
  // riêng (2026-10-04). ">4 mục thì gom thành dropdown thay vì hàng chip phẳng" — quy tắc chung đã
  // áp cho mọi bộ lọc/tuỳ chọn nhiều mục trong app (xem kho-content.js các bộ lọc trục/trạng thái).
  function channelSwitcherHtml(isAdmin){
    const list = allChannels(isAdmin);
    const current = list.find(c=>c.id===state.channel) || list[0];
    const switcherBody = list.length > 4 ? `
      <select data-channel-select style="width:auto;margin-top:0;min-width:160px;">
        ${list.map(c=>`<option value="${esc(c.id)}" ${c.id===state.channel?'selected':''}>${esc(c.name)}</option>`).join('')}
      </select>
    ` : `
      <div class="chips" style="margin:0;">
        ${list.map(c=>`<div class="chip ${c.id===state.channel?'selected':''}" data-channel="${esc(c.id)}">${esc(c.name)}</div>`).join('')}
      </div>
    `;
    const addForm = state.addingChannel ? `
      <div style="display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;">
        <input id="new-channel-name" type="text" placeholder="Tên kênh mới…" value="${esc(state.newChannelName)}" style="flex:1;min-width:160px;padding:9px 10px;border:1px solid var(--line);border-radius:8px;font-size:15px;">
        <button class="btn btn-sm" data-action="save-channel" ${state.channelSaving?'disabled':''}>${state.channelSaving?'Đang lưu…':'Lưu'}</button>
        <span class="btn-ghost btn btn-sm" data-action="cancel-add-channel">Huỷ</span>
      </div>
      ${state.channelError ? `<div class="error-box" style="margin-top:8px;">${esc(state.channelError)}</div>` : ''}
    ` : `<span style="cursor:pointer;color:var(--accent);font-weight:600;font-size:14.5px;" data-action="start-add-channel">+ Thêm kênh</span>`;
    const optionsToggle = (current && !current.builtin) ? `
      <div style="margin-top:10px;">
        <span style="color:var(--ink-soft);font-size:14px;cursor:pointer;" data-action="toggle-channel-options">${state.channelOptionsOpen?'▾':'▸'} Tuỳ chọn kênh "${esc(current.name)}"</span>
        ${state.channelOptionsOpen ? `
          <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap;">
            <input id="rename-channel-name" type="text" value="${esc(state.renamingChannelName)}" style="flex:1;min-width:160px;padding:9px 10px;border:1px solid var(--line);border-radius:8px;font-size:15px;">
            <button class="btn btn-sm" data-action="save-rename-channel">Đổi tên</button>
            <span class="btn btn-sm" style="background:var(--danger);" data-action="delete-channel">Xoá kênh</span>
          </div>
        ` : ''}
      </div>
    ` : '';
    return `
      <div class="channel-switcher" style="margin-bottom:16px;">
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
          ${switcherBody}
          ${addForm}
        </div>
        ${optionsToggle}
      </div>
    `;
  }

  function html(){
    if(state.screen==='loading') return `<div class="loading"><div class="spinner"></div><p>Đang tải…</p></div>`;
    if(state.screen==='error') return `<div class="loading">
      <p style="color:var(--danger);padding:0 20px 18px;">${esc(state.bootError||'Có lỗi xảy ra.')}</p>
      <button class="btn" data-action="retry-boot">Thử lại</button>
    </div>`;
    return `
      <span class="tour-trigger" id="ld-start-tour">❓ Hướng dẫn</span>
      <div class="page-head"><div class="tag">Bước 5 · Lịch Đăng Bài</div><div style="display:flex;align-items:center;gap:14px;"><h1>Lịch đăng bài theo tuần</h1>${pageIconHtml('lich-dang')}</div></div>
      <div class="chip-links">
        <a class="chip-link" href="#viet-content">✍️ Viết Content</a>
        <a class="chip-link" href="#day-bai">🚀 Đẩy Bài &amp; CTA Comment</a>
      </div>
      <div class="tab-row">
        <div class="tab-btn ${state.tab==='lich'?'active':''}" data-tab="lich">Lịch</div>
        <div class="tab-btn ${state.tab==='thong-bao'?'active':''}" data-tab="thong-bao">Thông báo &amp; giờ đăng</div>
      </div>
      ${state.tab==='lich' ? calendarTabHtml() : settingsTabHtml()}
    `;
  }

  function calendarTabHtml(){
    // Auto-đăng Fanpage (2026-08-27) chỉ dùng cho Fanpage riêng của chị Quỳnh (1 token cấu hình ở
    // biến môi trường server, không phải OAuth theo từng user) — nên chỉ admin mới thấy toggle này,
    // khách thường bấm vào cũng không có Page nào để đăng. (isAdmin giờ khai báo chung ở render(), xem trên.)
    const days = weekDays();
    const todayStr = isoDate(new Date());
    const weekLabel = `${fmtDate(days[0])} – ${fmtDate(days[6])}`;
    // "Giảm nỗ lực khởi động mỗi lần vào app" (2026-08-29, theo yêu cầu chị Quỳnh) — số ô trống
    // TUẦN ĐANG XEM của lane hiện tại, dùng để hiện trước chi phí lượt AI thật sự sẽ tốn nếu bấm nút
    // "AI tự viết + xếp cả tuần" (api/auto-fill-week.js), KHÔNG phải cron nền miễn phí của admin.
    // "ai gợi ý lịch và viết sẵn bài vẫn cho chọn 1 bài 1 ngày hay 2 hay 3" (chị Quỳnh 2026-09-03) —
    // trước đây "AI viết luôn" LUÔN lấp đủ 3 buổi/ngày, không nhìn state.postsPerDay — giờ cả 2 chế
    // độ dùng CHUNG đúng 1 lựa chọn (xem chip dùng chung ở aiCardBody bên dưới). 1 bài/ngày → chỉ
    // buổi Sáng; 2 bài/ngày → Sáng+Tối (bỏ Trưa, rải đều trong ngày); 3 → cả 3 buổi như cũ.
    const autoFillActiveSlotKeys = state.postsPerDay===1 ? ['sang'] : state.postsPerDay===2 ? ['sang','toi'] : ['sang','trua','toi'];
    const emptySlotCount = days.reduce((sum,d)=> sum + SLOTS.filter(s => autoFillActiveSlotKeys.includes(s.key) && !entryFor(isoDate(d), s.key)).length, 0);
    const autoFillPerPostCost = state.autoFillMode==='new_hook' ? 4 : 3; // new_hook = 1 (sinh hook) + 3 (viết) lượt/bài
    // 2026-09-07: MAX_FILL_PER_CLICK ở api/auto-fill-week.js hạ từ 9 xuống 7/lần bấm (đúng 7 ngày
    // trong tuần, mỗi lần bấm lấp 1 bài/ngày) — khớp số này theo đúng server.
    const AUTO_FILL_MAX_PER_CLICK = 7;
    const autoFillToFillCount = Math.min(emptySlotCount, AUTO_FILL_MAX_PER_CLICK);

    // "sắp xếp lại bố cục ... khó nhìn, rối" (2026-08-29, theo phản hồi chị Quỳnh) — LỊCH TUẦN mới là
    // thứ quan trọng nhất/xem nhiều nhất của trang này, nhưng trước đây bị chôn dưới 3 khối công cụ
    // (mục tiêu tuần, AI tự viết cả tuần, lịch công việc content) luôn mở sẵn full nội dung. Giờ lịch
    // lên NGAY ĐẦU trang, 3 khối công cụ dồn xuống dưới dạng thẻ THU GỌN (chỉ hiện 1 dòng tóm tắt),
    // bấm mới bung ra — vẫn còn nguyên chức năng, chỉ đỡ rối mắt khi không cần dùng tới.
    function toolCardHtml(key, icon, title, bodyHtml, collapsedHint, opts){
      opts = opts || {};
      const expanded = !!state.toolsExpanded[key];
      return `
        <div ${opts.id?`id="${opts.id}"`:''} class="card${opts.pulse?' autofill-pulse':''}" style="margin-bottom:14px;${opts.bg?`background:${opts.bg};`:''}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer;" data-toggle-tool="${key}">
            <h3 style="margin:0;font-size:16.5px;">${icon} ${title}</h3>
            <span style="color:var(--accent);font-size:13.5px;font-weight:600;white-space:nowrap;">${expanded?'Thu gọn ▴':'Mở rộng ▾'}</span>
          </div>
          ${expanded ? `<div style="margin-top:14px;">${bodyHtml}</div>` : `<div style="margin-top:6px;font-size:14px;color:var(--ink-soft);">${collapsedHint}</div>`}
        </div>
      `;
    }

    const goalCardBody = `
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Tuần này bạn muốn đẩy mục tiêu gì nhất?</label>
        <textarea id="weekly-goal" style="min-height:56px;" placeholder="Ví dụ: ra mắt khoá học mới, tăng follow, xây niềm tin trước đợt mở bán...">${esc(state.weeklyGoal)}</textarea>
        ${!state.positioning ? `
          <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin:14px 0 6px;">Ngành/lĩnh vực &amp; đối tượng của bạn (không bắt buộc)</label>
          <textarea id="quick-context" style="min-height:auto;height:52px;" placeholder="Ví dụ: Coach tài chính cá nhân, hướng tới người mới đi làm...">${esc(state.quickContext)}</textarea>
        ` : ''}
        <div class="btn-row">
          <button class="btn" data-action="ai-suggest" ${state.aiLoading?'disabled':''}>${state.aiLoading?'Đang lên lịch…':'AI gợi ý lịch tuần'}</button>
          <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">(tốn 3 lượt AI/tuần — KHÁC "AI viết luôn" tính theo lượt/bài)</span>
          ${(state.aiSuggestions || state.weeklyGoal) ? `<span class="btn-ghost btn btn-sm" data-action="reset-week">Reset tuần</span>` : ''}
        </div>
        <div style="margin-top:4px;font-size:13px;color:var(--ink-soft);">Mục tiêu và gợi ý AI của tuần này được lưu theo tài khoản — xem lại được trên mọi thiết bị, không mất khi thoát ra rồi quay lại, chỉ mất khi bấm "Reset tuần".</div>
        <div class="hint-box" style="margin-top:10px;">AI cần khoảng 1 phút để xếp xong cả tuần — đừng thoát trang khi đang đợi.</div>
        ${!state.positioning ? `<div class="hint-box">Chưa có <a href="#dinh-vi">Định Vị</a> đã lưu — vẫn gợi ý lịch được bình thường, nhưng làm Định Vị trước sẽ bám đúng trục nội dung của bạn hơn.</div>` : ''}
        ${state.aiError?`<div class="error-box">${esc(state.aiError)}</div>`:''}
    `;
    const goalCardHint = state.weeklyGoal ? `Mục tiêu: "${esc(excerpt(state.weeklyGoal, 60))}"` : (state.aiSuggestions ? 'Đã có gợi ý AI cho tuần này.' : 'Chưa đặt mục tiêu cho tuần này.');

    // "hiện thẳng số thật" thay vì nói chung chung "nếu chưa có ảnh cá nhân..." (chị Quỳnh 2026-09-03)
    // — personalPhotoCount=null khi chưa tải xong (đang loading) thì vẫn giữ câu chung chung an toàn.
    const personalPhotoHint = state.personalPhotoCount == null
      ? `Chưa có ảnh cá nhân tải sẵn thì AI sẽ tự vẽ 1 ảnh nền (tốn thêm chi phí ảnh thật, không tính thêm lượt riêng). Có ảnh cá nhân thật sẽ đẹp/rẻ hơn hẳn — <span style="text-decoration:underline;font-weight:600;" data-action="jump-personal-photos">tải ảnh cá nhân lên đây →</span>.`
      : state.personalPhotoCount > 0
        ? `Bạn đã có <b>${state.personalPhotoCount} ảnh cá nhân</b> — sẽ ưu tiên dùng ảnh thật này, đẹp và không tốn chi phí AI vẽ ảnh. <span style="text-decoration:underline;font-weight:600;" data-action="jump-personal-photos">Quản lý ảnh cá nhân →</span>`
        : `Chưa có ảnh cá nhân nào — AI sẽ tự vẽ 1 ảnh nền (tốn thêm chi phí ảnh thật, không tính thêm lượt riêng). <span style="text-decoration:underline;font-weight:600;" data-action="jump-personal-photos">Tải ảnh cá nhân lên đây →</span> để dùng ảnh thật, đẹp và rẻ hơn.`;

    const autoFillCardBody = `
        <div class="hint-box" style="margin-bottom:12px;">Khác với "AI gợi ý lịch tuần" ở trên (chỉ ra chủ đề, bạn vẫn phải tự viết) — cái này AI viết bài HOÀN CHỈNH và xếp thẳng vào ô trống luôn. Bấm "Xem chi tiết" trong lịch để đọc lại/sửa trước khi đăng.</div>
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Chọn cách AI lấy nguồn để viết</label>
        <div class="chips" style="margin-bottom:12px;">
          <div class="chip ${state.autoFillMode==='kho'?'selected':''}" data-autofill-mode="kho">Cách 1: Dùng Kho Content/Hook viral đúng trục của bạn</div>
          <div class="chip ${state.autoFillMode==='new_hook'?'selected':''}" data-autofill-mode="new_hook">Cách 2: Tự tạo hook mới theo ngành của bạn rồi viết</div>
        </div>
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Yêu cầu thêm (không bắt buộc)</label>
        <textarea id="autofill-custom-instructions" style="min-height:auto;height:52px;margin-bottom:12px;" placeholder="Ví dụ: viết ngắn gọn hơn, nhấn mạnh sản phẩm X, giọng hài hước hơn, không dùng từ &quot;chắc chắn&quot;...">${esc(state.autoFillCustomInstructions)}</textarea>
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Muốn AI ưu tiên dạng bài nào cho từng buổi? (không bắt buộc)</label>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:6px;">
          ${autoFillActiveSlotKeys.map(slotKey => `
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font-size:14px;color:var(--ink-soft);width:40px;flex-shrink:0;">${SLOTS.find(s=>s.key===slotKey).label}</span>
              <select data-autofill-format-slot="${slotKey}" style="flex:1;min-width:180px;padding:7px 8px;border:1px solid var(--line);border-radius:6px;font-size:14px;">
                <option value="">— AI tự chọn —</option>
                ${FORMAT_NAMES.map(f=>`<option value="${esc(f)}" ${state.autoFillFormatBySlot[slotKey]===f?'selected':''}>${esc(f)}</option>`).join('')}
              </select>
            </div>
          `).join('')}
        </div>
        <div style="font-size:13px;color:var(--ink-soft);margin-bottom:12px;">Gợi ý: buổi Tối hợp với "Video Ngồi Nói" (chia sẻ trực diện, chuyển đổi mạnh) — đã chọn sẵn, đổi lại nếu muốn.</div>
        <label style="display:flex;align-items:flex-start;gap:8px;margin-bottom:14px;cursor:pointer;">
          <input type="checkbox" id="autofill-generate-image" ${state.autoFillGenerateImage?'checked':''} style="margin-top:3px;">
          <span style="font-size:14.5px;">🖼️ Tự động tạo ảnh cho từng bài — ${personalPhotoHint} Bỏ tick nếu chỉ cần bài viết, tự thêm ảnh sau.</span>
        </label>
        ${emptySlotCount===0 ? `<div style="font-size:14.5px;color:var(--ink-soft);">Tuần này đã kín lịch — không còn ô trống nào để AI điền.</div>` : `
        <div class="btn-row">
          <button class="btn" data-action="auto-fill-week" ${state.autoFillBusy?'disabled':''}>${state.autoFillBusy?'Đang viết…':'Bắt đầu viết'}</button>
          <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">Điền ${autoFillToFillCount} ô lần này (tốn khoảng ${autoFillToFillCount*autoFillPerPostCost} lượt AI)${emptySlotCount>AUTO_FILL_MAX_PER_CLICK?`, còn ${emptySlotCount-AUTO_FILL_MAX_PER_CLICK} ô nữa — bấm thêm lần nữa sau khi xong`:''}</span>
        </div>
        <div class="hint-box" style="margin-top:10px;">Mỗi lần bấm viết tối đa 1 bài/ngày cho cả 7 ngày (khoảng 2-3 phút) rồi dừng — nếu chọn 2-3 bài/ngày thì cần bấm thêm 1-2 lần nữa sau khi xong để lấp đủ các buổi còn lại. Đừng thoát trang khi đang đợi.</div>
        `}
        ${!state.positioning ? `<div class="hint-box" style="margin-top:10px;">Chưa có <a href="#dinh-vi">Định Vị</a> đã lưu — cần làm Định Vị trước để dùng được tính năng này.</div>` : ''}
        ${state.autoFillError?`<div class="error-box" style="margin-top:10px;">${esc(state.autoFillError)}</div>`:''}
        ${state.autoFillResult?`<div class="hint-box" style="margin-top:10px;">${esc(state.autoFillResult)}</div>`:''}
    `;
    const autoFillCardHint = emptySlotCount===0 ? 'Tuần này đã kín lịch.' : `Còn ${emptySlotCount} ô trống — bấm để AI viết luôn.`;

    // Gộp "AI gợi ý lịch tuần" + "AI tự viết + xếp cả tuần" thành 1 thẻ duy nhất (2026-09-03, theo
    // phản hồi chị Quỳnh "gộp lại làm 1 ... có mục chọn xem thích ai viết luôn hay chỉ gợi ý, mỗi
    // cái sẽ ra số lượt khác nhau") — chỉ đổi CÁCH HIỂN THỊ (1 thẻ, 1 bộ chip chọn chế độ ở đầu),
    // KHÔNG đổi logic/API gọi bên dưới của từng chế độ (goalCardBody/autoFillCardBody giữ nguyên).
    const aiCardBody = `
        <div class="chips" style="margin-bottom:16px;">
          <div class="chip ${state.aiCardMode==='goi-y'?'selected':''}" data-ai-card-mode="goi-y">Chỉ gợi ý chủ đề (3 lượt/tuần)</div>
          <div class="chip ${state.aiCardMode==='viet-luon'?'selected':''}" data-ai-card-mode="viet-luon">Để AI viết luôn (${autoFillPerPostCost} lượt/bài)</div>
        </div>
        <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Mỗi ngày muốn đăng mấy bài? (áp dụng cho cả 2 chế độ trên)</label>
        <div class="chips" style="margin-bottom:16px;">${[1,2,3].map(n=>`<div class="chip ${state.postsPerDay===n?'selected':''}" data-posts-per-day="${n}">${n} bài/ngày</div>`).join('')}</div>
        ${state.aiCardMode==='goi-y' ? goalCardBody : autoFillCardBody}
    `;
    const aiCardHint = state.aiCardMode==='goi-y' ? goalCardHint : autoFillCardHint;

    const recordingCardBody = `
        <div class="hint-box" style="margin-bottom:12px;">Đặt lịch cho việc content sắp tới — quay video, lên kịch bản, họp nhóm, deadline bất kỳ... không chỉ riêng buổi quay. Nếu đã <span style="text-decoration:underline;cursor:pointer;" data-tab="thong-bao">bật thông báo</span>, bạn sẽ được nhắc ngay khi đến giờ.</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;">
          <div style="flex:2;min-width:160px;">
            <label style="display:block;font-size:13.5px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Tên công việc (không bắt buộc)</label>
            <input id="rec-title" type="text" value="${esc(state.newRecordingTitle)}" placeholder="Vd: Quay 5 video tuần này, Lên kịch bản..." style="width:100%;padding:9px 10px;border:1px solid var(--line);border-radius:8px;font-size:15px;">
          </div>
          <div style="min-width:130px;">
            <label style="display:block;font-size:13.5px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Ngày</label>
            <input id="rec-date" type="date" value="${esc(state.newRecordingDate)}" style="width:100%;padding:9px 10px;border:1px solid var(--line);border-radius:8px;font-size:15px;">
          </div>
          <div style="min-width:100px;">
            <label style="display:block;font-size:13.5px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Giờ</label>
            <input id="rec-time" type="time" value="${esc(state.newRecordingTime)}" style="width:100%;padding:9px 10px;border:1px solid var(--line);border-radius:8px;font-size:15px;">
          </div>
          <button class="btn btn-sm" data-action="add-recording" ${state.recordingSaving?'disabled':''}>${state.recordingSaving?'Đang lưu…':'Thêm lịch'}</button>
        </div>
        ${state.recordingError?`<div class="error-box" style="margin-top:10px;">${esc(state.recordingError)}</div>`:''}
        ${state.recordingSchedule.length ? `
          <div style="margin-top:14px;display:flex;flex-direction:column;gap:8px;">
            ${state.recordingSchedule.map(r=>{
              const isOverdue = new Date(r.scheduled_at).getTime() < Date.now();
              return `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);gap:10px;flex-wrap:wrap;">
                <span style="font-size:15px;${isOverdue?'color:var(--gold);':''}">${isOverdue?'⏰ ':''}<b>${esc(new Date(r.scheduled_at).toLocaleString('vi-VN', { weekday:'short', day:'2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit' }))}</b>${r.title?` — ${esc(r.title)}`:''}</span>
                <span style="display:flex;gap:12px;align-items:center;">
                  <span data-mark-recording-done="${r.id}" style="cursor:pointer;display:inline-flex;align-items:center;gap:5px;color:var(--ink-soft);font-size:14.5px;" title="Bấm để đánh dấu đã làm xong — chưa bấm thì vẫn coi là chưa làm">
                    <span style="width:13px;height:13px;border-radius:3px;border:1.5px solid var(--ink-soft);background:transparent;display:inline-flex;flex-shrink:0;"></span>
                    Đã làm
                  </span>
                  <span style="color:var(--danger);cursor:pointer;font-size:13.5px;" data-del-recording="${r.id}">Xoá</span>
                </span>
              </div>
            `;}).join('')}
          </div>
        ` : `<div style="margin-top:10px;font-size:14.5px;color:var(--ink-soft);">Chưa có việc nào sắp tới.</div>`}
    `;
    const recordingCardHint = state.recordingSchedule.length ? `${state.recordingSchedule.length} việc sắp tới.` : 'Chưa có việc nào sắp tới.';

    return `
      ${channelSwitcherHtml(isAdmin)}
      ${isAdmin && state.channel==='ca_nhan' ? `<div class="hint-box" style="margin-bottom:16px;">Hệ thống cũng tự động viết + xếp <b>3 bài/ngày</b> (Sáng/Trưa/Tối) vào ô trống mỗi sáng sớm — Tối luôn là "Video Ngồi Nói", Trưa luôn là bài case study, Sáng là bài thường. Chị chỉ cần tự đăng tay lên Facebook (không thể tự đăng hộ trang cá nhân).</div>` : ''}

      ${state.pending ? `
        <div class="hint-box" style="display:flex;justify-content:space-between;align-items:center;">
          <span>Đang xếp lịch cho: <b>${esc(state.pending.title||'(không tiêu đề)')}</b> — bấm 1 khung giờ trống bên dưới để xếp.</span>
          <span style="cursor:pointer;font-weight:600;" data-action="cancel-pending">Huỷ</span>
        </div>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:center;margin:18px 0;">
        <span style="cursor:pointer;color:var(--ink-soft);" data-action="prev-week">← Tuần trước</span>
        <b style="font-family:'IBM Plex Mono',monospace;font-size:14.5px;">${esc(weekLabel)}</b>
        <span style="cursor:pointer;color:var(--ink-soft);" data-action="next-week">Tuần sau →</span>
      </div>
      ${state.weekLoadError ? `<div class="error-box">${esc(state.weekLoadError)}</div>` : ''}
      ${weekCompletionHtml(days, todayStr)}
      <div class="week-grid">
        ${days.map((d,dayIndex)=>{
          const dateStr = isoDate(d);
          const thu = (d.getDay()+6)%7; // 0=Mon..6=Sun, matches AI schema
          const isPast = dateStr < todayStr;
          return `<div class="week-col ${dateStr===todayStr?'is-today':''} ${isPast?'is-past':''}">
            <div class="day"><span class="dw">${DAY_NAMES[d.getDay()]}</span><span class="dn">${d.getDate()}</span><span class="dm">/${d.getMonth()+1}</span>${dateStr===todayStr?'<span class="dt">HÔM NAY</span>':''}</div>
            ${SLOTS.map(s=>{
              const e = entryFor(dateStr, s.key);
              const suggestion = (!e && state.channel==='ca_nhan') ? suggestionFor(thu, s.key) : null;

              // Ngày đã qua mà không có bài: không còn gì để hành động (không thể xếp lịch cho quá
              // khứ) — ẩn bớt gợi ý/khung "+" mời bấm. CHỈ gắn nhãn "Đã bỏ lỡ" khi slot đó thực sự
              // từng nằm trong kế hoạch (AI có gợi ý cho đúng slot này) — nếu lịch chỉ định 1 bài/
              // ngày, 2 buổi còn lại chưa bao giờ được lên kế hoạch, không được tính là "bỏ lỡ".
              if(isPast && !e){
                if(suggestion){
                  return `<div class="week-slot" style="opacity:.55;min-height:auto;padding:6px;text-align:center;border-color:var(--danger);">
                    <div class="slot-label">${s.label} <span style="opacity:.6;font-weight:400;">${slotTimeFor(s.key)}</span></div>
                    <div style="font-size:12px;color:var(--danger);margin-top:2px;">Đã bỏ lỡ</div>
                  </div>`;
                }
                return `<div class="week-slot" style="opacity:.2;min-height:auto;padding:6px;border-style:none;"></div>`;
              }

              if(state.pickerFor && state.pickerFor.date===dateStr && state.pickerFor.slot===s.key){
                return `<div class="week-slot filled">
                  <div class="slot-label">${s.label}</div>
                  ${suggestion?`<div style="font-size:12.5px;color:var(--accent);margin-bottom:4px;">Gợi ý: ${esc(suggestion.chu_de)}</div>`:''}
                  <select data-picker-select style="width:100%;margin-top:4px;font-size:13.5px;padding:6px;">
                    <option value="">— Chọn bài đã viết —</option>
                    <optgroup label="Bài đã viết">
                    ${state.posts.filter(p=>(!p.posted && !state.scheduledPostIds.has(p.id)) || (e && e.post_id===p.id))
                      // "hiện thứ tự bài đăng theo kiểu chữ cái đầu ABC với số cho dễ nhìn — dạng số sẽ
                      // xếp đầu tiên, sau đó tới dạng chữ ABC" (chị Quỳnh 2026-09-15) — numeric:true để
                      // "10 cách" xếp sau "9 cách" (so số thật, không so từng ký tự), locale 'vi' để dấu
                      // tiếng Việt xếp đúng vị trí thay vì rơi hết xuống cuối theo mã ký tự thô.
                      .slice().sort((a,b)=>(a.title||'').localeCompare(b.title||'', 'vi', { numeric:true, sensitivity:'base' }))
                      .map(p=>`<option value="${p.id}" ${e && e.post_id===p.id?'selected':''} title="${esc(p.title||'(không tiêu đề)')}">${esc(p.title||'(không tiêu đề)')}${p.posted?' (đã đăng)':''}</option>`).join('')}
                    </optgroup>
                    ${isAdmin && state.sharedBank.length ? `
                    <optgroup label="Kho Content Viral">
                      ${state.sharedBank.slice().sort((a,b)=>(a.title||'').localeCompare(b.title||'', 'vi', { numeric:true, sensitivity:'base' }))
                        .map(s=>`<option value="shared:${s.id}" title="${esc(s.title||'(không tiêu đề)')}">${esc(s.title||'(không tiêu đề)')}</option>`).join('')}
                    </optgroup>
                    ` : ''}
                  </select>
                  ${isAdmin ? `<div style="font-size:11.5px;color:var(--ink-soft);margin-top:2px;">Chọn ở nhóm "Kho Content Viral" chỉ lấy tiêu đề làm nhãn ô lịch — không viết lại bài, không lưu nội dung đầy đủ (khác "Viết bài từ mục này" ở Kho Content).</div>` : ''}
                  <div style="font-size:11.5px;color:var(--ink-soft);margin-top:2px;">Bài đã đăng hoặc đã có sẵn trong lịch rồi không hiện ở đây nữa, đỡ chọn trùng.</div>
                  <div style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 2px;">hoặc tự nhập tên bài</div>
                  <input type="text" data-picker-custom placeholder="Tên bài tự điền..." value="${e && !e.post_id ? esc(e.title||'') : ''}" style="width:100%;font-size:13.5px;padding:6px;border:1px solid var(--line);border-radius:6px;">
                  <div style="font-size:11.5px;color:var(--ink-soft);margin:6px 0 2px;">Giờ đăng bài này</div>
                  <input type="time" data-picker-time value="${esc((e && e.scheduled_time) || slotTimeFor(s.key))}" style="width:100%;font-size:13.5px;padding:6px;border:1px solid var(--line);border-radius:6px;">
                  <div style="display:flex;gap:6px;margin-top:6px;">
                    <button class="btn btn-sm" data-picker-save="${dateStr}|${s.key}">Lưu</button>
                    <span style="align-self:center;font-size:12.5px;color:var(--ink-soft);cursor:pointer;" data-picker-cancel="1">Huỷ</span>
                  </div>
                </div>`;
              }
              if(e){
                const linkedPost = e.post_id ? state.posts.find(p=>p.id===e.post_id) : null;
                // Luôn hiện đủ thông tin bài (tiêu đề/dạng content) kể cả sau khi đã tích "đã đăng" —
                // chỉ giữ ĐÚNG 1 chỗ báo trạng thái đã đăng (nhãn trên đầu ô), bỏ hẳn checkbox riêng
                // bên dưới để khỏi lặp 2 nút cùng ý nghĩa. Nhãn trên đầu bấm vào là tự bật/tắt trạng
                // thái đã đăng — không cần checkbox riêng nữa.
                // Ô đã đăng dùng nền đậm khác hẳn ô mới chọn bài (nền nhạt mặc định) — phân biệt
                // ngay bằng mắt trên lịch cả tuần, không phải đọc chữ mới biết bài nào xong rồi.
                return `<div class="week-slot filled" ${e.posted?'style="background:var(--accent);border-color:var(--accent);"':''}>
                  <div class="slot-label" style="${e.posted?'color:#fff;opacity:.85;':''}">${s.label} <input type="time" data-inline-time="${e.id}" value="${esc(e.scheduled_time || slotTimeFor(s.key))}" style="border:none;background:transparent;font-family:inherit;font-size:inherit;opacity:.75;font-weight:400;padding:0;width:72px;cursor:pointer;${e.posted?'color:#fff;':''}" title="Bấm để đổi giờ đăng bài này"> · <span data-toggle-posted="${e.id}" style="cursor:pointer;display:inline-flex;align-items:center;gap:5px;vertical-align:middle;${e.posted?'color:#fff;font-weight:700;':'color:var(--ink-soft);'}" title="${e.posted?'Bấm để bỏ đánh dấu (nếu tích nhầm)':'Bấm để đánh dấu đã đăng thật'}"><span style="width:13px;height:13px;border-radius:3px;border:1.5px solid ${e.posted?'#fff':'var(--ink-soft)'};background:${e.posted?'#fff':'transparent'};display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">${e.posted?`<span style="color:var(--accent);font-size:11.5px;line-height:1;font-weight:900;">✓</span>`:''}</span>Đã đăng</span></div>
                  <b style="font-size:14px;${e.posted?'color:#fff;':''}">${esc(e.title||'')}</b>
                  ${e.format?`<div style="font-size:12.5px;margin-top:2px;${e.posted?'color:#fff;opacity:.8;':'color:var(--ink-soft);'}">${esc(e.format)}</div>`:''}
                  ${isAdmin && state.channel==='fanpage' && e.post_id && (e.fb_publish_status || !isPast) ? `
                    <div style="margin-top:8px;padding-top:8px;border-top:1px solid ${e.posted?'rgba(255,255,255,.25)':'var(--line)'};">
                      ${e.fb_publish_status==='published' ? `
                        <div style="font-size:12px;font-weight:600;${e.posted?'color:#fff;':'color:var(--accent);'}">✅ Đã tự động đăng lên Fanpage${e.fb_post_id?` · <a href="https://facebook.com/${e.fb_post_id}" target="_blank" style="color:inherit;text-decoration:underline;">Xem bài</a>`:''}</div>
                      ` : e.fb_publish_status==='failed' ? `
                        <div style="font-size:12px;color:var(--danger);">❌ Đăng tự động thất bại: ${esc(e.fb_publish_error||'')}</div>
                        <span style="font-size:12px;cursor:pointer;color:var(--accent);text-decoration:underline;" data-retry-fb="${e.id}">Thử lại</span>
                      ` : `
                        <label style="font-size:12px;display:flex;align-items:center;gap:5px;cursor:pointer;${e.posted?'color:#fff;opacity:.85;':'color:var(--ink-soft);'}">
                          <input type="checkbox" data-toggle-auto-fb="${e.id}" ${e.auto_publish_fb?'checked':''}>
                          Tự động đăng lên Fanpage${e.fb_publish_status==='pending'?' (đang xử lý...)':''}
                        </label>
                      `}
                    </div>
                  ` : ''}
                  ${e.posted ? `
                    <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(255,255,255,.25);">
                      <div style="font-size:11px;color:#fff;opacity:.75;text-transform:uppercase;letter-spacing:.03em;margin-bottom:4px;">Kết quả (không bắt buộc)</div>
                      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
                        ${[['views','View'],['likes','Like'],['comments','Cmt'],['shares','Share']].map(([field,label])=>`
                        <div>
                          <label style="display:block;font-size:9.5px;color:#fff;opacity:.7;text-transform:uppercase;letter-spacing:.03em;margin-bottom:2px;">${label}</label>
                          <input type="number" min="0" inputmode="numeric" data-metric-field="${field}" data-metric-id="${e.id}" value="${e[field]==null?'':e[field]}" style="width:100%;padding:4px 6px;border-radius:5px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;font-size:12.5px;">
                        </div>`).join('')}
                      </div>
                    </div>
                  ` : ''}
                  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
                    ${linkedPost?`<span style="font-size:12.5px;cursor:pointer;font-weight:600;${e.posted?'color:#fff;':'color:var(--accent);'}" data-view-post="${e.id}">Xem bài →</span>`:''}
                    <span style="font-size:12.5px;cursor:pointer;${e.posted?'color:#fff;opacity:.85;':'color:var(--ink-soft);'}" data-edit-slot="${dateStr}|${s.key}">Sửa</span>
                    <span style="font-size:12.5px;cursor:pointer;${e.posted?'color:#fff;':'color:var(--danger);'}" data-remove="${e.id}">Xoá</span>
                  </div>
                </div>`;
              }
              if(suggestion){
                // Đang cầm sẵn 1 bài cụ thể để xếp lịch (bấm "Đưa vào lịch" từ Viết Content) — ưu
                // tiên xếp đúng bài đó vào đây khi bấm, thay vì chạy theo nhánh gợi ý AI của ô này
                // (trước đây bấm vào sẽ lỡ nhảy sang Kho Content/Viết Content, mất luôn bài đang cầm).
                if(state.pending){
                  return `<div class="week-slot" data-empty="${dateStr}|${s.key}" style="cursor:pointer;border-style:dashed;border-color:var(--gold);background:#FBF6E9;">
                    <div class="slot-label">${s.label} <span style="opacity:.6;font-weight:400;">${slotTimeFor(s.key)}</span> · <span style="color:var(--gold);">Gợi ý AI</span></div>
                    ${suggestion.truc_noi_dung?`<div style="font-size:11.5px;color:var(--accent);font-weight:600;margin-bottom:3px;">${esc(suggestion.truc_noi_dung)}</div>`:''}
                    <div style="color:var(--accent);font-size:13px;font-weight:600;margin-top:6px;">Bấm để xếp bài đang chờ vào đây →</div>
                  </div>`;
                }
                const matchedPost = suggestion.bai_co_san ? state.posts.find(p=>p.title===suggestion.bai_co_san) : null;
                return `<div class="week-slot" style="border-style:dashed;border-color:var(--gold);background:#FBF6E9;">
                  <div class="slot-label">${s.label} <span style="opacity:.6;font-weight:400;">${slotTimeFor(s.key)}</span> · <span style="color:var(--gold);">Gợi ý AI</span></div>
                  ${suggestion.truc_noi_dung?`<div style="font-size:11.5px;color:var(--accent);font-weight:600;margin-bottom:3px;">${esc(suggestion.truc_noi_dung)}</div>`:''}
                  <b style="font-size:13.5px;">${esc(matchedPost ? matchedPost.title : (suggestion.chu_de || 'Chưa chọn bài cụ thể'))}</b>
                  ${matchedPost ? `<div style="color:var(--ink-soft);font-size:12px;margin-top:2px;">Bài đã viết sẵn</div>` : (suggestion.dinh_dang ? `<div style="color:var(--ink-soft);font-size:12px;margin-top:2px;">${esc(suggestion.dinh_dang)}</div>` : '')}
                  <div style="display:flex;gap:6px;margin-top:6px;flex-wrap:wrap;align-items:center;">
                    ${matchedPost ? `<button class="btn btn-sm" data-accept-suggestion="${dateStr}|${s.key}">Dùng bài này</button>` : ''}
                    ${!matchedPost && suggestion.chu_de ? `<span class="btn-ghost btn btn-sm" data-write-new-for-slot="${dateStr}|${s.key}">Viết bài mới cho gợi ý này →</span>` : ''}
                    ${state.choosingKhoFor===`${dateStr}|${s.key}`
                      ? `<span style="font-size:12.5px;color:var(--ink-soft);">Tìm ở kho nào?</span>
                         <span class="btn-ghost btn btn-sm" data-write-for-slot="kho-content|${dateStr}|${s.key}">Kho Content</span>
                         <span class="btn-ghost btn btn-sm" data-write-for-slot="kho-hook|${dateStr}|${s.key}">Kho Hook</span>`
                      : `<span class="btn-ghost btn btn-sm" data-choose-kho="${dateStr}|${s.key}">Chọn bài mẫu đúng trục →</span>`
                    }
                    <span style="align-self:center;color:var(--ink-soft);font-size:12.5px;cursor:pointer;" data-empty="${dateStr}|${s.key}">Chọn khác</span>
                  </div>
                </div>`;
              }
              return `<div class="week-slot" data-empty="${dateStr}|${s.key}" style="cursor:pointer;">
                <div class="slot-label">${s.label} <span style="opacity:.6;font-weight:400;">${slotTimeFor(s.key)}</span></div>
                <div style="color:var(--ink-soft);font-size:20px;text-align:center;margin-top:4px;">+</div>
              </div>`;
            }).join('')}
          </div>`;
        }).join('')}
      </div>

      <div style="margin:26px 0 10px;font-size:13.5px;font-weight:700;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;">🛠️ Công cụ lên lịch</div>
      ${toolCardHtml('recording', '🎬', 'Lịch công việc content', recordingCardBody, recordingCardHint, { id:'recording-card' })}
      ${state.channel==='ca_nhan' ? `
        ${toolCardHtml('ai-lich', '🤖', 'AI lên lịch tuần', aiCardBody, aiCardHint, { id:'ai-lich-card', bg: state.aiCardMode==='viet-luon' ? 'var(--accent-soft)' : null, pulse: state.highlightAutoFill })}
      ` : state.channel==='fanpage' ? `
        <div class="hint-box" style="margin-bottom:14px;">
          <div style="margin-bottom:10px;">Lane Fanpage — hệ thống tự chọn hook/content viral, tự viết bài, tự xếp vào ô trống mỗi sáng sớm rồi tự đăng đúng giờ. Vẫn bấm được ô trống để tự xếp bài tay nếu muốn.</div>
          <div class="btn-row">
            <button class="btn btn-sm" data-action="regen-week" ${state.regenWeekLoading?'disabled':''}>${state.regenWeekLoading?'Đang viết lại…':'Làm lại cả tuần này'}</button>
            <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">Xoá hết bài Fanpage tuần đang xem rồi viết lại từ đầu (tốn tối đa ~14 lượt AI cho 7 ngày)</span>
          </div>
          <div style="margin-top:4px;font-size:13px;color:var(--ink-soft);">Có thể mất 1-2 phút — đừng thoát trang khi đang đợi.</div>
          ${state.regenWeekError?`<div class="error-box" style="margin-top:10px;">${esc(state.regenWeekError)}</div>`:''}
        </div>
      ` : `
        <div class="hint-box" style="margin-bottom:14px;">Kênh tự tạo — chỉ là bảng nhắc lịch, chưa hỗ trợ AI gợi ý/tự viết bài như kênh "Cá nhân". Bấm vào ô trống để tự xếp bài tay.</div>
      `}
    `;
  }

  // Giờ đăng bài mặc định + bật thông báo — chuyển từ Tài khoản sang đây theo phản hồi chị Quỳnh
  // 21/8: "nên ở luôn trong lịch đăng bài ý, như kiểu tạo ra 1 mục thứ 2 bên cạnh mục lịch".
  function settingsTabHtml(){
    return `
      <div class="card" style="margin-bottom:20px;">
        <h3 style="margin-bottom:6px;">Giờ đăng bài mặc định</h3>
        <div class="hint-box" style="margin-bottom:14px;">Áp dụng khi tạo mới 1 ô lịch ở tab "Lịch" (đỡ phải gõ tay mỗi lần) — mỗi bài vẫn sửa được giờ riêng ngay tại ô lịch của nó. Nếu đã bật thông báo, đây cũng là giờ mặc định bạn sẽ được nhắc "đến giờ đăng bài".</div>
        <div style="display:flex;gap:12px;flex-wrap:wrap;">
          <div>
            <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Sáng</label>
            <input id="ld-slot-sang" type="time" value="${esc(state.slotTimeSang)}" style="padding:9px 10px;border:1px solid var(--line);border-radius:8px;font-size:15px;">
          </div>
          <div>
            <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Trưa</label>
            <input id="ld-slot-trua" type="time" value="${esc(state.slotTimeTrua)}" style="padding:9px 10px;border:1px solid var(--line);border-radius:8px;font-size:15px;">
          </div>
          <div>
            <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Tối</label>
            <input id="ld-slot-toi" type="time" value="${esc(state.slotTimeToi)}" style="padding:9px 10px;border:1px solid var(--line);border-radius:8px;font-size:15px;">
          </div>
          <button class="btn btn-sm" data-action="save-slot-times" style="align-self:flex-end;" ${state.slotTimeSaving?'disabled':''}>${state.slotTimeSaving?'Đang lưu…':'Lưu giờ'}</button>
        </div>
        ${state.slotTimeSaved?`<div style="color:var(--accent);font-size:14px;margin-top:8px;">✓ Đã lưu</div>`:''}
      </div>

      <div class="card" style="margin-bottom:20px;">
        <h3 style="margin-bottom:6px;">Thông báo nhắc lịch</h3>
        <div class="hint-box" style="margin-bottom:14px;">Bật để nhận thông báo ngay trên máy khi <b>đến giờ đăng bài</b>, <b>đã đăng được 3h/6h/24h</b> (nhắc kiểm tra view ở Đẩy Bài), và <b>đến giờ công việc content</b> đã đặt lịch. Trên iPhone: cần <b>"Thêm vào Màn hình chính"</b> (bấm nút Chia sẻ trên Safari) trước khi bật được — Safari không hỗ trợ thông báo cho tab trình duyệt thường.</div>
        ${!state.pushSupported ? `
          <div class="error-box">Trình duyệt/thiết bị này không hỗ trợ thông báo đẩy.</div>
        ` : state.pushSubscribed ? `
          <button class="btn-ghost btn btn-sm" data-action="disable-push" ${state.pushBusy?'disabled':''}>${state.pushBusy?'Đang tắt…':'✓ Đã bật — bấm để tắt'}</button>
        ` : `
          <button class="btn btn-sm" data-action="enable-push" ${state.pushBusy?'disabled':''}>${state.pushBusy?'Đang bật…':'Bật thông báo'}</button>
        `}
        ${state.pushError?`<div class="error-box" style="margin-top:10px;">${esc(state.pushError)}</div>`:''}
        ${state.pushSupported ? `
          <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line);">
            <span class="btn-ghost btn btn-sm" data-action="test-push" ${state.testPushBusy?'disabled':''}>${state.testPushBusy?'Đang gửi…':'Gửi thử thông báo'}</span>
            <div style="font-size:13px;color:var(--ink-soft);margin-top:4px;">Bấm để kiểm tra ngay thông báo có hoạt động không, không cần chờ đúng lúc có sự kiện thật.</div>
            ${state.testPushResult ? `<div class="${state.testPushResult.ok?'hint-box':'error-box'}" style="margin-top:8px;">${esc(state.testPushResult.message)}</div>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  function bind(){
    const tourBtn = container.querySelector('#ld-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>{ if(state.tab!=='lich'){ state.tab='lich'; draw(); } window.startPageTour(TOUR_STEPS); };

    const retryBtn = container.querySelector('[data-action="retry-boot"]');
    if(retryBtn) retryBtn.onclick = boot;

    container.querySelectorAll('[data-tab]').forEach(el=>{
      el.onclick = ()=>{ state.tab = el.getAttribute('data-tab'); draw(); };
    });
    container.querySelectorAll('[data-toggle-tool]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-toggle-tool');
        state.toolsExpanded[key] = !state.toolsExpanded[key];
        if(key==='autofill') state.highlightAutoFill = false; // bấm mở tay thì tắt hẳn nháy sáng, khỏi lặp 2 hiệu ứng
        draw();
      };
    });

    const slotSangInput = container.querySelector('#ld-slot-sang');
    if(slotSangInput) slotSangInput.oninput = ()=>{ state.slotTimeSang = slotSangInput.value; state.slotTimeSaved = false; };
    const slotTruaInput = container.querySelector('#ld-slot-trua');
    if(slotTruaInput) slotTruaInput.oninput = ()=>{ state.slotTimeTrua = slotTruaInput.value; state.slotTimeSaved = false; };
    const slotToiInput = container.querySelector('#ld-slot-toi');
    if(slotToiInput) slotToiInput.oninput = ()=>{ state.slotTimeToi = slotToiInput.value; state.slotTimeSaved = false; };
    const saveSlotTimesBtn = container.querySelector('[data-action="save-slot-times"]');
    if(saveSlotTimesBtn) saveSlotTimesBtn.onclick = saveSlotTimes;
    const enablePushBtn = container.querySelector('[data-action="enable-push"]');
    if(enablePushBtn) enablePushBtn.onclick = enablePush;
    const disablePushBtn = container.querySelector('[data-action="disable-push"]');
    if(disablePushBtn) disablePushBtn.onclick = disablePush;
    const testPushBtn = container.querySelector('[data-action="test-push"]');
    if(testPushBtn) testPushBtn.onclick = testPush;

    const goalInput = container.querySelector('#weekly-goal');
    if(goalInput) goalInput.oninput = ()=>{ state.weeklyGoal = goalInput.value; saveDraftForCurrentWeek(); };
    const quickContext = container.querySelector('#quick-context');
    if(quickContext) quickContext.oninput = ()=>{ state.quickContext = quickContext.value; saveDraftForCurrentWeek(); };
    container.querySelectorAll('[data-posts-per-day]').forEach(el=>{
      el.onclick = ()=>{ state.postsPerDay = Number(el.getAttribute('data-posts-per-day')); saveDraftForCurrentWeek(); draw(); };
    });
    // Chuyển kênh — mọi kênh (dựng sẵn + tự tạo) đã cùng nằm trong state.entries của tuần đang xem
    // (loadEntries() không lọc theo channel), không cần gọi lại DB. Reset trạng thái thao tác dở
    // dang để khỏi lẫn giữa 2 kênh (vd đang mở picker ở ô kênh này mà chuyển sang kênh kia).
    function switchChannel(id){
      state.channel = id;
      state.pickerFor = null; state.editingEntryId = null; state.pending = null;
      state.channelOptionsOpen = false; state.addingChannel = false;
      draw();
    }
    container.querySelectorAll('[data-channel]').forEach(el=>{
      el.onclick = ()=> switchChannel(el.getAttribute('data-channel'));
    });
    const channelSelect = container.querySelector('[data-channel-select]');
    if(channelSelect) channelSelect.onchange = ()=> switchChannel(channelSelect.value);

    const startAddChannelEl = container.querySelector('[data-action="start-add-channel"]');
    if(startAddChannelEl) startAddChannelEl.onclick = ()=>{
      state.addingChannel = true; state.newChannelName = ''; state.channelError = null; draw();
      const input = document.getElementById('new-channel-name'); if(input) input.focus();
    };
    const cancelAddChannelEl = container.querySelector('[data-action="cancel-add-channel"]');
    if(cancelAddChannelEl) cancelAddChannelEl.onclick = ()=>{ state.addingChannel = false; state.channelError = null; draw(); };
    const newChannelInput = container.querySelector('#new-channel-name');
    if(newChannelInput){
      newChannelInput.oninput = ()=>{ state.newChannelName = newChannelInput.value; };
      newChannelInput.onkeydown = (e)=>{ if(e.key==='Enter') addChannel(); };
    }
    const saveChannelEl = container.querySelector('[data-action="save-channel"]');
    if(saveChannelEl) saveChannelEl.onclick = addChannel;

    const toggleChannelOptionsEl = container.querySelector('[data-action="toggle-channel-options"]');
    if(toggleChannelOptionsEl) toggleChannelOptionsEl.onclick = ()=>{
      state.channelOptionsOpen = !state.channelOptionsOpen;
      if(state.channelOptionsOpen){
        const c = state.channels.find(c=>c.id===state.channel);
        state.renamingChannelName = c ? c.name : '';
      }
      draw();
    };
    const renameChannelInput = container.querySelector('#rename-channel-name');
    if(renameChannelInput){
      renameChannelInput.oninput = ()=>{ state.renamingChannelName = renameChannelInput.value; };
      renameChannelInput.onkeydown = (e)=>{ if(e.key==='Enter') renameChannel(); };
    }
    const saveRenameChannelEl = container.querySelector('[data-action="save-rename-channel"]');
    if(saveRenameChannelEl) saveRenameChannelEl.onclick = renameChannel;
    const deleteChannelEl = container.querySelector('[data-action="delete-channel"]');
    if(deleteChannelEl) deleteChannelEl.onclick = deleteChannel;
    const aiBtn = container.querySelector('[data-action="ai-suggest"]');
    if(aiBtn) aiBtn.onclick = fetchAiSchedule;
    const jumpAutoFillEl = container.querySelector('[data-action="jump-autofill"]');
    if(jumpAutoFillEl) jumpAutoFillEl.onclick = revealAutoFillCard;
    container.querySelectorAll('[data-ai-card-mode]').forEach(el=>{
      el.onclick = ()=>{ state.aiCardMode = el.getAttribute('data-ai-card-mode'); draw(); };
    });
    container.querySelectorAll('[data-autofill-mode]').forEach(el=>{
      el.onclick = ()=>{ state.autoFillMode = el.getAttribute('data-autofill-mode'); draw(); };
    });
    const autoFillCustomInstructionsInput = container.querySelector('#autofill-custom-instructions');
    if(autoFillCustomInstructionsInput) autoFillCustomInstructionsInput.oninput = ()=>{ state.autoFillCustomInstructions = autoFillCustomInstructionsInput.value; };
    container.querySelectorAll('[data-autofill-format-slot]').forEach(el=>{
      el.onchange = ()=>{ state.autoFillFormatBySlot[el.getAttribute('data-autofill-format-slot')] = el.value; };
    });
    const generateImageCheckbox = container.querySelector('#autofill-generate-image');
    if(generateImageCheckbox) generateImageCheckbox.onchange = ()=>{ state.autoFillGenerateImage = generateImageCheckbox.checked; };
    const jumpPersonalPhotosEl = container.querySelector('[data-action="jump-personal-photos"]');
    if(jumpPersonalPhotosEl) jumpPersonalPhotosEl.onclick = (e)=>{
      // Nằm lồng trong <label> của checkbox — PHẢI chặn nổi bọt, không thì bấm vào link này sẽ vô
      // tình bật/tắt luôn ô tick "tạo ảnh tự động" (hành vi mặc định của <label> khi click con bên
      // trong nó), không phải chỉ điều hướng như mong muốn.
      e.preventDefault(); e.stopPropagation();
      window.PendingKhoContentTab = 'case-study';
      location.hash = 'kho-content';
    };
    const autoFillBtn = container.querySelector('[data-action="auto-fill-week"]');
    if(autoFillBtn) autoFillBtn.onclick = autoFillWeek;
    const regenBtn = container.querySelector('[data-action="regen-week"]');
    if(regenBtn) regenBtn.onclick = regenFanpageWeek;

    const prev = container.querySelector('[data-action="prev-week"]');
    if(prev) prev.onclick = ()=>{ state.weekStart.setDate(state.weekStart.getDate()-7); changeWeek(); };
    const next = container.querySelector('[data-action="next-week"]');
    if(next) next.onclick = ()=>{ state.weekStart.setDate(state.weekStart.getDate()+7); changeWeek(); };
    const resetBtn = container.querySelector('[data-action="reset-week"]');
    if(resetBtn) resetBtn.onclick = async ()=>{
      if(!(await confirmModal('Xoá gợi ý AI và mục tiêu của cả tuần này? Không khôi phục được.'))) return;
      resetWeekDraft();
    };
    const cancelPending = container.querySelector('[data-action="cancel-pending"]');
    if(cancelPending) cancelPending.onclick = ()=>{ state.pending = null; draw(); };

    container.querySelectorAll('[data-empty]').forEach(el=>{
      el.onclick = async ()=>{
        const [dateStr, slotKey] = el.getAttribute('data-empty').split('|');
        if(state.pending){
          await ctx.supabase.from('calendar_entries').insert({
            user_id: ctx.user.id, post_id: state.pending.id, scheduled_date: dateStr, slot: slotKey,
            channel: state.channel, auto_publish_fb: state.channel==='fanpage',
            title: state.pending.title, format: (state.pending.structure && state.pending.structure.format) || null,
            cta: (state.pending.structure && state.pending.structure.cta) || null,
          });
          state.pending = null;
          await Promise.all([loadEntries(), loadScheduledPostIds()]);
          draw();
        } else {
          state.pickerFor = { date:dateStr, slot:slotKey };
          draw();
        }
      };
    });

    container.querySelectorAll('[data-accept-suggestion]').forEach(el=>{
      el.onclick = async ()=>{
        const [dateStr, slotKey] = el.getAttribute('data-accept-suggestion').split('|');
        const thu = (new Date(dateStr).getDay()+6)%7;
        const s = suggestionFor(thu, slotKey);
        if(!s) return;
        const matchedPost = s.bai_co_san ? state.posts.find(p=>p.title===s.bai_co_san) : null;
        await ctx.supabase.from('calendar_entries').insert({
          user_id: ctx.user.id, post_id: matchedPost ? matchedPost.id : null, scheduled_date: dateStr, slot: slotKey,
          channel: state.channel, auto_publish_fb: state.channel==='fanpage',
          title: matchedPost ? matchedPost.title : s.chu_de, format: s.dinh_dang, cta: s.cta,
        });
        await Promise.all([loadEntries(), loadScheduledPostIds()]);
        draw();
      };
    });
    container.querySelectorAll('[data-choose-kho]').forEach(el=>{
      el.onclick = ()=>{ state.choosingKhoFor = el.getAttribute('data-choose-kho'); draw(); };
    });
    container.querySelectorAll('[data-write-for-slot]').forEach(el=>{
      el.onclick = ()=>{
        const [dest, dateStr, slotKey] = el.getAttribute('data-write-for-slot').split('|');
        const thu = (new Date(dateStr).getDay()+6)%7;
        const s = suggestionFor(thu, slotKey);
        // Chưa có bài viết sẵn cho slot này — trỏ về Kho Content Viral HOẶC Kho Hook Viral tuỳ lựa
        // chọn của người dùng, để tự chọn bài/hook mẫu. Khớp được đúng trục AI gợi ý thì lọc sẵn
        // luôn; không khớp được (mô tả trục lạ, AI viết khác cách) thì vẫn vào màn chọn trục, không
        // rơi về Viết Content nữa.
        window.PendingPillar = matchPillarKey(s && s.truc_noi_dung) || 'all';
        location.hash = dest;
      };
    });
    // "Viết bài mới cho gợi ý này" (2026-08-27, đòn bẩy lớn nhất để tăng tỉ lệ từ "có kế hoạch"
    // thành "có bài thật" — trước đây chỉ có đường "chọn bài mẫu đúng trục" trong kho, không dùng
    // được thẳng chủ đề/hook/CTA cụ thể mà AI đã nghĩ riêng cho đúng slot này) — nhảy sang Viết
    // Content với chủ đề gợi ý điền sẵn, y hệt cơ chế window.PendingTopic đã dùng cho Kho Hook/Tái
    // Chế Content Viral. ideaIsHook=false vì đây là Ý TƯỞNG để AI viết tự do, không phải hook đã
    // chốt cần giữ nguyên câu chữ. Viết xong bấm "Đưa vào lịch" (nút có sẵn) quay lại đúng chỗ này,
    // state.pending sẽ nhận đúng bài vừa viết khi bấm lại ô này.
    container.querySelectorAll('[data-write-new-for-slot]').forEach(el=>{
      el.onclick = ()=>{
        const [dateStr, slotKey] = el.getAttribute('data-write-new-for-slot').split('|');
        const thu = (new Date(dateStr).getDay()+6)%7;
        const s = suggestionFor(thu, slotKey);
        if(!s) return;
        window.PendingTopic = [s.chu_de, s.hook_goi_y ? `Hook gợi ý: ${s.hook_goi_y}` : '', s.cta ? `CTA: ${s.cta}` : ''].filter(Boolean).join('\n');
        window.PendingIsHook = false;
        location.hash = 'viet-content';
      };
    });

    container.querySelectorAll('[data-picker-cancel]').forEach(el=>{
      el.onclick = ()=>{ state.pickerFor = null; state.editingEntryId = null; draw(); };
    });
    container.querySelectorAll('[data-picker-save]').forEach(el=>{
      el.onclick = async ()=>{
        const [dateStr, slotKey] = el.getAttribute('data-picker-save').split('|');
        const select = container.querySelector('[data-picker-select]');
        const customInput = container.querySelector('[data-picker-custom]');
        const timeInput = container.querySelector('[data-picker-time]');
        const selectValue = select ? select.value : '';
        // "shared:<id>" = mục chọn từ Kho Content Viral (xem optgroup ở trên, chỉ admin thấy) —
        // calendar_entries.post_id KHÔNG tham chiếu được tới content_bank_shared (khác bảng posts),
        // nên chỉ lấy đúng tiêu đề làm nhãn, giống hệt cơ chế "tự nhập tên bài" bên dưới.
        const isSharedPick = selectValue.startsWith('shared:');
        const postId = isSharedPick ? '' : selectValue;
        const post = state.posts.find(p=>p.id===postId);
        const sharedItem = isSharedPick ? state.sharedBank.find(s=>s.id===selectValue.slice(7)) : null;
        const customTitle = customInput ? customInput.value.trim() : '';
        const fields = {
          post_id: post ? post.id : null,
          title: post ? post.title : (sharedItem ? sharedItem.title : (customTitle || 'Bài mới')),
          format: post && post.structure ? (post.structure.format||null) : null,
          cta: post && post.structure ? (post.structure.cta||null) : null,
          scheduled_time: timeInput && timeInput.value ? timeInput.value : null,
        };
        // "Sửa" mở lại picker cho 1 ô ĐÃ có bài — cập nhật đúng dòng cũ thay vì tạo thêm 1 dòng mới
        // trùng slot/ngày (state.editingEntryId chỉ được gán khi bấm "Sửa", xem data-edit-slot).
        if(state.editingEntryId){
          await ctx.supabase.from('calendar_entries').update(fields).eq('id', state.editingEntryId);
        } else {
          await ctx.supabase.from('calendar_entries').insert({ user_id: ctx.user.id, scheduled_date: dateStr, slot: slotKey, channel: state.channel, auto_publish_fb: state.channel==='fanpage', ...fields });
        }
        state.pickerFor = null;
        state.editingEntryId = null;
        await Promise.all([loadEntries(), loadScheduledPostIds()]);
        draw();
      };
    });
    container.querySelectorAll('[data-edit-slot]').forEach(el=>{
      el.onclick = ()=>{
        const [dateStr, slotKey] = el.getAttribute('data-edit-slot').split('|');
        const entry = entryFor(dateStr, slotKey);
        state.editingEntryId = entry ? entry.id : null;
        state.pickerFor = { date:dateStr, slot:slotKey };
        draw();
      };
    });
    const recTitleInput = container.querySelector('#rec-title');
    if(recTitleInput) recTitleInput.oninput = ()=>{ state.newRecordingTitle = recTitleInput.value; };
    const recDateInput = container.querySelector('#rec-date');
    if(recDateInput) recDateInput.oninput = ()=>{ state.newRecordingDate = recDateInput.value; };
    const recTimeInput = container.querySelector('#rec-time');
    if(recTimeInput) recTimeInput.oninput = ()=>{ state.newRecordingTime = recTimeInput.value; };
    const addRecordingBtn = container.querySelector('[data-action="add-recording"]');
    if(addRecordingBtn) addRecordingBtn.onclick = addRecordingSchedule;
    container.querySelectorAll('[data-mark-recording-done]').forEach(el=>{
      el.onclick = ()=>markRecordingDone(el.getAttribute('data-mark-recording-done'));
    });
    container.querySelectorAll('[data-del-recording]').forEach(el=>{
      el.onclick = ()=>deleteRecordingSchedule(el.getAttribute('data-del-recording'));
    });

    // Sửa giờ NGAY tại ô lịch, không phải bấm "Sửa" mở form mới thấy — theo phản hồi chị Quỳnh 21/8:
    // "nếu giờ sửa trong đó người ta sẽ không để ý". Lưu ngay khi đổi (blur/change), không cần nút
    // Lưu riêng.
    container.querySelectorAll('[data-inline-time]').forEach(el=>{
      el.onclick = (ev)=>ev.stopPropagation();
      el.onchange = async ()=>{
        if(!el.value) return;
        const id = el.getAttribute('data-inline-time');
        await ctx.supabase.from('calendar_entries').update({ scheduled_time: el.value }).eq('id', id);
        const entry = state.entries.find(x=>x.id===id);
        if(entry) entry.scheduled_time = el.value;
        draw();
      };
    });

    // Bật/tắt "Tự động đăng lên Fanpage" (2026-08-27, chỉ admin thấy — xem isAdmin ở calendarTabHtml).
    // Cron api/cron/auto-publish-fb.js quét cột này, không cần gọi API riêng ở đây.
    container.querySelectorAll('[data-toggle-auto-fb]').forEach(el=>{
      el.onclick = (ev)=>ev.stopPropagation();
      el.onchange = async ()=>{
        const id = el.getAttribute('data-toggle-auto-fb');
        await ctx.supabase.from('calendar_entries').update({ auto_publish_fb: el.checked }).eq('id', id);
        const entry = state.entries.find(x=>x.id===id);
        if(entry) entry.auto_publish_fb = el.checked;
      };
    });
    // "Thử lại" chỉ xoá trạng thái lỗi — cron sẽ tự nhặt lại ở lượt chạy kế tiếp (không gọi Graph API
    // trực tiếp từ trình duyệt vì access token chỉ nằm ở server, không lộ ra client).
    container.querySelectorAll('[data-retry-fb]').forEach(el=>{
      el.onclick = async (ev)=>{
        ev.stopPropagation();
        const id = el.getAttribute('data-retry-fb');
        await ctx.supabase.from('calendar_entries').update({ fb_publish_status: null, fb_publish_error: null }).eq('id', id);
        const entry = state.entries.find(x=>x.id===id);
        if(entry){ entry.fb_publish_status = null; entry.fb_publish_error = null; }
        draw();
      };
    });

    // Kết quả thật (view/like/cmt/share) — TỰ NGUYỆN, lưu ngay khi đổi (blur/change), để trống thì
    // lưu null (khác 0 thật) — dùng cho fetchAiSchedule() ưu tiên lặp lại công thức đang hiệu quả
    // (xem 2026-08-23, theo đề xuất chị Quỳnh).
    container.querySelectorAll('[data-metric-field]').forEach(el=>{
      el.onclick = (ev)=>ev.stopPropagation();
      el.onchange = async ()=>{
        const field = el.getAttribute('data-metric-field');
        const id = el.getAttribute('data-metric-id');
        const val = el.value.trim() === '' ? null : Math.max(0, parseInt(el.value, 10) || 0);
        await ctx.supabase.from('calendar_entries').update({ [field]: val }).eq('id', id);
        const entry = state.entries.find(x=>x.id===id);
        if(entry) entry[field] = val;
        // Đồng bộ sang posts (2026-08-26, theo yêu cầu chị Quỳnh) — để Kho Content xem/sửa lại được
        // số liệu này lâu dài, không mất khi ô lịch bị xoá. Chỉ khi ô này gắn 1 bài cụ thể.
        if(entry && entry.post_id){
          await ctx.supabase.from('posts').update({ [field]: val }).eq('id', entry.post_id);
        }
      };
    });

    // Đánh dấu "đã đăng" giờ là hành động 2 CHIỀU (chị Quỳnh 2026-09-28: "chỗ tích đã đăng phải cho
    // tích lại nếu tích nhầm" — ĐẢO NGƯỢC quyết định 1 chiều trước đó ngày 21/8). Bấm lại để BỎ đánh
    // dấu dùng đúng logic "trả lại chưa đăng cho bài ở Kho Content" đã có sẵn ở nút Xoá bên dưới —
    // CHỈ trả posts.posted về false nếu không còn ô lịch nào KHÁC của đúng bài đó vẫn đang posted
    // (1 bài có thể được xếp vào nhiều ô, xem "Đưa vào lịch thêm" ở Viết Content).
    container.querySelectorAll('[data-toggle-posted]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-toggle-posted');
        const entry = state.entries.find(x=>x.id===id);
        if(!entry) return;
        const nextPosted = !entry.posted;
        await ctx.supabase.from('calendar_entries').update({ posted: nextPosted, posted_at: nextPosted ? new Date().toISOString() : null }).eq('id', id);
        // Đồng bộ ngược sang đúng bài trong Kho Content (nếu ô này gắn 1 bài đã viết cụ thể) — để
        // Kho Content chia được đã đăng/chưa đăng, và picker chọn bài tự loại bài đã đăng rồi.
        if(entry.post_id){
          if(nextPosted){
            await ctx.supabase.from('posts').update({ posted: true }).eq('id', entry.post_id);
          } else {
            const { data: stillPosted } = await ctx.supabase.from('calendar_entries')
              .select('id').eq('post_id', entry.post_id).eq('posted', true).neq('id', id).limit(1);
            if(!stillPosted || !stillPosted.length){
              await ctx.supabase.from('posts').update({ posted: false }).eq('id', entry.post_id);
            }
          }
          await loadPosts();
        }
        await Promise.all([loadEntries(), loadScheduledPostIds()]);
        draw();
      };
    });
    // "nó nhảy sang bài đã viết ở kho content nó oki hơn á vì nó có đủ tác vụ ở bên đó hơn" (chị
    // Quỳnh 2026-09-14) — trước đây mở 1 modal riêng chỉ đọc/copy/tải ảnh được, giờ nhảy thẳng sang
    // đúng bài ở Kho Content (tab "Bài đã viết") — nơi đã có sẵn đủ Sửa bài/Đẩy bài/CTA/Copy, không
    // cần dựng lại 1 bộ công cụ trùng lặp ở đây (xem window.PendingViewPostId ở kho-content.js).
    container.querySelectorAll('[data-view-post]').forEach(el=>{
      el.onclick = ()=>{
        const entry = state.entries.find(x=>x.id===el.getAttribute('data-view-post'));
        if(!entry || !entry.post_id) return;
        window.PendingViewPostId = entry.post_id;
        location.hash = 'kho-content';
      };
    });
    container.querySelectorAll('[data-remove]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-remove');
        if(!(await confirmModal('Xoá bài đã xếp ở ô này?'))) return;
        const entry = state.entries.find(x=>x.id===id);
        await ctx.supabase.from('calendar_entries').delete().eq('id', id);
        // Ô vừa xoá đã tích "Đã đăng" và có gắn bài cụ thể — trả lại đúng trạng thái "chưa đăng" cho
        // bài đó ở Kho Content, TRỪ KHI bài này còn "đã đăng" qua 1 ô lịch KHÁC chưa xoá (1 bài có
        // thể được xếp vào nhiều ô, xem "Đưa vào lịch thêm" ở Viết Content) — trước đây xoá nhầm 1 ô
        // đã tích đã đăng thì Kho Content vĩnh viễn hiện sai "Đã đăng" cho bài chưa từng đăng thật
        // (phản hồi chị Quỳnh 2026-08-24: "liên kết linh hoạt giữa các phần").
        if(entry && entry.posted && entry.post_id){
          const { data: stillPosted } = await ctx.supabase.from('calendar_entries')
            .select('id').eq('post_id', entry.post_id).eq('posted', true).neq('id', id).limit(1);
          if(!stillPosted || !stillPosted.length){
            await ctx.supabase.from('posts').update({ posted: false }).eq('id', entry.post_id);
            await loadPosts();
          }
        }
        await Promise.all([loadEntries(), loadScheduledPostIds()]);
        draw();
      };
    });
  }

  async function fetchAiSchedule(){
    if(state.aiLoading) return;
    state.aiLoading = true; state.aiError = null; draw();
    const stopProgress = animateProgressButton(container.querySelector('[data-action="ai-suggest"]'), 55, 'Đang lên lịch');
    acquireWakeLock();
    try{
      // Loại bài ĐÃ DÙNG khỏi danh sách đưa cho AI — KHÔNG chỉ bài đã xếp trong tuần ĐANG XEM
      // (state.entries chỉ tải đúng 7 ngày của tuần hiện tại, xem loadEntries()) mà cả bài đã xếp ở
      // TUẦN KHÁC (quá khứ/tương lai) và bài đã đăng thật rồi (posted=true) — trước đây thiếu 2 vế
      // này nên AI gợi ý lại cả bài đã dùng/đã đăng (phản hồi chị Quỳnh 23/8: "AI gợi ý tất cả các
      // bài dù đã làm hay chưa làm luôn, thế ko đc").
      const { data: allEntries } = await ctx.supabase.from('calendar_entries').select('post_id').eq('user_id', ctx.user.id);
      const usedPostIds = new Set((allEntries||[]).map(e=>e.post_id).filter(Boolean));
      const unscheduledPosts = state.posts.filter(p=>!p.posted && !usedPostIds.has(p.id)).slice(0, 15)
        .map(p=>({ title:p.title, content:p.content }));
      // Bài đã đăng có ĐIỀN số view thật (tự nguyện, xem [data-metric-field] ở bind()) — ưu tiên lấy
      // top bài hiệu quả nhất cho AI "học" công thức đang chạy tốt của CHÍNH người này, thay vì chỉ
      // dựa quy tắc chung (2026-08-23, theo đề xuất chị Quỳnh: "ai điền thì sẽ có lợi cho lịch các
      // tuần tiếp theo, ai ko điền thì thôi" — nên mảng này RỖNG nếu người dùng chưa từng điền, AI
      // vẫn chạy bình thường theo quy tắc chung).
      const { data: performedEntries } = await ctx.supabase.from('calendar_entries')
        .select('title,format,cta,views,likes,comments,shares').eq('user_id', ctx.user.id)
        .eq('posted', true).not('views', 'is', null).order('views', { ascending:false }).limit(6);
      const performanceData = (performedEntries||[]).map(e=>({
        title:e.title, format:e.format, cta:e.cta, views:e.views, likes:e.likes, comments:e.comments, shares:e.shares,
      }));
      const data = await callApi('/api/goi-y-lich', {
        positioning: state.positioning ? { luot1: state.positioning.luot1, luot2: state.positioning.luot2 } : null,
        quick_context: state.quickContext,
        weekly_goal: state.weeklyGoal,
        posts_per_day: state.postsPerDay,
        existing_posts: unscheduledPosts,
        performance_data: performanceData,
      }, 280000);
      state.aiSuggestions = data.result.lich;
      saveDraftForCurrentWeek();
    } catch(e){ state.aiError = e.message; }
    stopProgress(); releaseWakeLock();
    state.aiLoading = false;
    draw();
  }

  // "AI tự viết + xếp cả tuần" (2026-08-29, theo yêu cầu chị Quỳnh: "giảm nỗ lực khởi động mỗi lần
  // vào app") — KHÁC fetchAiSchedule() ở trên (chỉ gợi ý chủ đề) và KHÁC hẳn cron nền của admin
  // (api/cron/auto-fill-schedule.js, miễn phí, chỉ chạy cho admin) — đây là nút TỰ BẤM cho MỌI
  // khách, viết bài HOÀN CHỈNH và TRỪ LƯỢT THẬT theo từng bài (xem api/auto-fill-week.js).
  async function autoFillWeek(){
    if(state.autoFillBusy) return;
    state.autoFillBusy = true; state.autoFillError = null; state.autoFillResult = null; draw();
    const stopProgress = animateProgressButton(container.querySelector('[data-action="auto-fill-week"]'), 150, 'Đang viết');
    acquireWakeLock();
    try{
      // gatedWeight: endpoint này tốn lượt biến thiên (1-9 bài x 3, hoặc x4 nếu Cách 2) — không có
      // trọng số cố định trong GATED_API_WEIGHTS, phải đọc đúng số lượt THẬT server vừa trừ
      // (data.luot_used) để sidebar cộng đúng ngay, không đợi tải lại trang.
      const data = await callApi('/api/auto-fill-week', {
        week_start: isoDate(state.weekStart), mode: state.autoFillMode, custom_instructions: state.autoFillCustomInstructions,
        posts_per_day: state.postsPerDay, generate_image: state.autoFillGenerateImage, format_by_slot: state.autoFillFormatBySlot,
      }, 280000, { gatedWeight: (d)=>d.luot_used });
      const filledCount = (data.filled||[]).length;
      const parts = [];
      if(filledCount) parts.push(`✓ Đã viết và xếp ${filledCount} bài mới vào lịch`);
      if(data.quota_blocked) parts.push(data.quota_blocked);
      if(data.skipped_cap) parts.push(`còn ${data.skipped_cap} ô trống nữa — bấm "Bắt đầu viết" thêm lần nữa để tiếp tục`);
      if(data.skipped_no_candidate && data.skipped_no_candidate.length) parts.push(`${data.skipped_no_candidate.length} ô không tìm được nguồn phù hợp nên bỏ qua`);
      // Số liệu chẩn đoán nguồn (2026-08-31, theo phản hồi chị Quỳnh "kho content viral còn đầy mà,
      // ai kêu hết nguồn" — hiện số liệu thật thay vì chỉ giải thích suông) — chỉ hiện khi pool đúng
      // trục thật sự nhỏ (<5 bài chưa dùng), để không làm nhiễu thông báo lúc bình thường mọi thứ ổn.
      if(typeof data.pool_unused_size === 'number' && data.pool_unused_size < 5){
        parts.push(`⚠️ nguồn đúng trục "${data.truc||'—'}" hiện chỉ còn ${data.pool_unused_size} bài/hook chưa dùng (trong ${data.pool_matched_truc_size} bài khớp trục, ${data.pool_all_size} bài toàn kho) — dễ lặp lại chủ đề, cân nhắc bổ sung thêm nguồn cho trục này`);
      }
      state.autoFillResult = parts.length ? parts.join(' — ') : (data.message || 'Không có gì để điền.');
      await Promise.all([loadEntries(), loadScheduledPostIds()]);
    } catch(e){
      // "trừ lượt mà không thấy bài" (chị Dung báo qua Zalo, chị Quỳnh chuyển 2026-09-27) — hàm này
      // gọi 1 chuỗi TỐI ĐA 9 lượt viết bài tuần tự, dễ vượt quá 280s (timeoutMs client) dù Vercel vẫn
      // cho phép tới 300s (maxDuration ở vercel.json): client BỎ CUỘC và abort trước, nhưng function
      // trên server KHÔNG bị huỷ theo — vẫn chạy tiếp, VẪN ghi bài + trừ lượt thật cho các ô đã kịp
      // viết xong, chỉ là response không kịp về tới client nữa. Trước đây lỗi là dừng luôn, không tải
      // lại lịch — lượt đã trừ THẬT nhưng người dùng không thấy bài đâu, tưởng lượt bị mất oan. Giờ dù
      // lỗi (timeout hay bất kỳ lỗi nào khác) vẫn tải lại lịch để thấy đúng những gì server đã lưu được.
      state.autoFillError = `${e.message} (nếu vừa chờ khá lâu — bài đã kịp viết xong trước khi lỗi vẫn được lưu vào lịch bên dưới, không mất lượt oan, chỉ là chưa viết hết được cả đợt, bấm "Bắt đầu viết" lại nếu còn ô trống)`;
      await Promise.all([loadEntries(), loadScheduledPostIds()]).catch(()=>{});
    }
    stopProgress(); releaseWakeLock();
    state.autoFillBusy = false;
    draw();
  }

  // "Làm lại cả tuần" (2026-08-28, theo yêu cầu chị Quỳnh) — xoá hết bài Fanpage đã lên lịch trong
  // TUẦN ĐANG XEM rồi viết lại từ đầu qua api/regen-fanpage-week.js (dùng lại đúng logic cron, áp
  // prompt case study mới nhất). Khác fetchAiSchedule() ở chỗ đây là XOÁ + GHI ĐÈ nên cần xác nhận
  // trước — bài gốc ở Kho Content không mất, chỉ gỡ khỏi lịch.
  async function regenFanpageWeek(){
    if(state.regenWeekLoading) return;
    if(!(await confirmModal('Xoá hết bài Fanpage đã lên lịch trong tuần đang xem rồi viết lại từ đầu? Bài gốc vẫn còn trong Kho Content, chỉ gỡ khỏi lịch tuần này.'))) return;
    state.regenWeekLoading = true; state.regenWeekError = null; draw();
    const stopProgress = animateProgressButton(container.querySelector('[data-action="regen-week"]'), 90, 'Đang viết lại');
    acquireWakeLock();
    try{
      // "bấm nút ai tự động trên lịch là ko làm đc nha, lỗi hoài" (chị Quỳnh 2026-08-31) — trước đây
      // gửi CẢ 7 NGÀY trong 1 lần gọi, mỗi ngày cần ít nhất 2 lượt AI tuần tự nên rất dễ vượt quá 300s
      // (timeout server) và lỗi gần như luôn luôn. Server giờ chỉ xử lý tối đa 3 ngày/lần gọi, trả về
      // remaining_dates — tự lặp lại gọi cho tới hết, chị vẫn chỉ cần bấm 1 lần, chỉ là chờ lâu hơn
      // (mỗi đợt cập nhật lịch ngay để thấy tiến độ dần, không phải chờ xong hết mới thấy gì).
      let dates = weekDays().map(isoDate);
      while(dates.length){
        const data = await callApi('/api/regen-fanpage-week', { dates }, 280000);
        dates = data.remaining_dates || [];
        await Promise.all([loadEntries(), loadScheduledPostIds()]); draw();
      }
    } catch(e){ state.regenWeekError = e.message; }
    stopProgress(); releaseWakeLock();
    state.regenWeekLoading = false;
    draw();
  }

  async function saveSlotTimes(){
    if(state.slotTimeSaving) return;
    state.slotTimeSaving = true; state.slotTimeSaved = false; draw();
    const patch = { slot_time_sang: state.slotTimeSang, slot_time_trua: state.slotTimeTrua, slot_time_toi: state.slotTimeToi };
    const { error } = await ctx.supabase.from('profiles').update(patch).eq('id', ctx.user.id);
    state.slotTimeSaving = false;
    if(!error){
      state.slotTimeSaved = true;
      // Cập nhật ngay AppState.profile (ctx.profile CHÍNH LÀ nó, xem app-shell.js) — thấy giờ mới
      // ngay lần sau, không cần tải lại trang.
      if(ctx.profile) Object.assign(ctx.profile, patch);
    }
    draw();
  }

  // Kiểm tra đã có subscription push sẵn chưa (vd đã bật ở thiết bị này trước đó) — không tự hỏi
  // quyền, chỉ đọc trạng thái hiện có để hiện đúng nút Bật/Tắt.
  async function checkPushSubscription(){
    if(!state.pushSupported) { draw(); return; }
    try{
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      state.pushSubscribed = !!sub;
    } catch(e){ state.pushSubscribed = false; }
    draw();
  }

  // Bật thông báo: xin quyền trình duyệt → đăng ký PushManager → gửi lên server lưu lại. Trên
  // iPhone CHỈ hoạt động nếu đã cài app qua "Thêm vào Màn hình chính" (Safari không hỗ trợ Web Push
  // cho tab trình duyệt thường) — báo rõ lý do nếu subscribe thất bại vì việc này rất dễ hiểu nhầm
  // là "app bị lỗi" trong khi thực ra là do chưa cài app.
  async function enablePush(){
    if(state.pushBusy) return;
    state.pushBusy = true; state.pushError = null; draw();
    try{
      if(!state.pushSupported) throw new Error('Trình duyệt này không hỗ trợ thông báo đẩy.');
      const permission = await Notification.requestPermission();
      state.pushPermission = permission;
      if(permission !== 'granted') throw new Error('Bạn chưa cấp quyền thông báo — vào cài đặt trình duyệt/điện thoại để bật lại nếu muốn thử lại.');
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      });
      await callApi('/api/push-subscribe', { ...sub.toJSON(), app: 'nhan-hieu' });
      state.pushSubscribed = true;
    } catch(e){
      state.pushError = e.message || 'Không bật được thông báo — thử lại giúp mình.';
    }
    state.pushBusy = false; draw();
  }

  async function disablePush(){
    if(state.pushBusy) return;
    state.pushBusy = true; state.pushError = null; draw();
    try{
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if(sub){
        await callApi('/api/push-unsubscribe', { endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
      state.pushSubscribed = false;
    } catch(e){
      state.pushError = e.message || 'Không tắt được thông báo — thử lại giúp mình.';
    }
    state.pushBusy = false; draw();
  }

  // Gửi ngay 1 thông báo test, không chờ đúng sự kiện thật — trả lời trực tiếp câu hỏi chị Quỳnh
  // 23/8 "sao e vẫn chưa thấy cái mục thông báo nó hoạt động nhỉ": server báo rõ đang vướng ở đâu
  // (chưa cấu hình VAPID, hay máy này chưa đăng ký nhận) thay vì im lặng không biết lý do.
  async function testPush(){
    if(state.testPushBusy) return;
    state.testPushBusy = true; state.testPushResult = null; draw();
    try{
      const data = await callApi('/api/test-push', {});
      state.testPushResult = { ok: data.ok, message: data.message };
    } catch(e){
      state.testPushResult = { ok:false, message: e.message || 'Không gửi được — thử lại giúp mình.' };
    }
    state.testPushBusy = false; draw();
  }

  boot();
  checkPushSubscription();
}

window.Modules = window.Modules || {};
window.Modules['lich-dang'] = { title:'Lịch Đăng Bài', render };
})();
