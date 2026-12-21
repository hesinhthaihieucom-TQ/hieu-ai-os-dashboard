(function(){
// Quy trình dùng app hiệu quả nhất (2026-08-23, chốt cùng chị Quỳnh) — GỘP checklist làm quen app
// lần đầu với quy trình LẶP LẠI mỗi tuần khi sản xuất content thành 1 khối duy nhất (trước đó tách 2
// thẻ riêng, chị Quỳnh phản hồi thấy trùng/thừa). Vẫn giữ tick hoàn thành + nút "Bắt đầu/Xem lại" cho
// từng bước, chỉ đổi tên/thứ tự cho đúng quy trình hiệu quả (lên lịch AI TRƯỚC khi viết).
// Bản ĐẦY ĐỦ (kèm lý do) chỉ nằm ở ĐÂY — chị Quỳnh chốt 23/8: "trang chủ cứ ghi full đi, bỏ hẳn cái
// mục ở hỏi đi" (trước đó thử tách 2 bản ngắn/dài ở 2 trang, thấy vẫn trùng nên bỏ luôn 1 bên thay vì
// tối giản thêm). Hỏi & Trợ Giúp không còn khối này nữa, chỉ còn FAQ "nên làm theo thứ tự nào" trỏ
// thẳng về đây.
// group:'once' — làm 1 lần duy nhất, KHÔNG lặp lại mỗi tuần. group:'weekly' — 3 bước còn lại mới
// thật sự lặp lại mỗi khi sản xuất content mới.
const STEPS = [
  { key:'dinh-vi', label:'Định Vị', roadmapLabel:'Định Vị', time:'~15 phút', group:'once', why:'Nền tảng cho mọi bước sau — trục nội dung, chân dung khách hàng, giọng văn AI dùng lại xuyên suốt đều lấy từ đây. Không cần trả lời hết 16 câu ngay lần đầu — trả lời 3 câu đầu (lĩnh vực/mục tiêu/vấn đề) là đủ để bấm "Xem kết quả ngay", phần còn lại bổ sung dần sau bằng nút "✏️ Sửa" ở từng mục, miễn phí.' },
  { key:'sua-kenh', label:'Sửa Kênh khớp định vị', roadmapLabel:'Sửa Kênh', time:'~10 phút', group:'once', why:'Đồng bộ ảnh đại diện/ảnh bìa/bio khớp với định vị vừa chốt. Chỉ cần làm 1 lần, nhưng nên làm trước khi đẩy content ra ngoài — bài viral kéo người lạ vào trang mà kênh chưa khớp định vị thì phí mất khách.' },
  { key:'lich-dang', label:'Lịch Đăng Bài → AI gợi ý lịch tuần', roadmapLabel:'Lên Lịch', time:'~5 phút/tuần', group:'weekly', why:'Lên khung trục nội dung + định dạng cho cả 7 ngày TRƯỚC khi viết bất kỳ bài nào — tránh viết lan man rồi không biết nhét vào đâu. Nhập mục tiêu tuần này (ra mắt sản phẩm, tăng follow...) để AI ưu tiên đúng chỗ.' },
  { key:'viet-content', label:'Viết từng ô lịch từ Kho Content/Kho Hook', roadmapLabel:'Viết Content', time:'~20 phút/tuần', group:'weekly', why:'Ô nào AI đã khớp sẵn 1 bài bạn từng viết — Chấm Điểm Content/Hook nhanh trước khi dùng (1 lượt) để chắc bài đủ chuẩn trước khi lên lịch thật. Ô chưa có bài — bấm "Chọn bài mẫu đúng trục" vào Kho Content/Kho Hook đúng trục để viết; nếu vừa thấy 1 bài viral ở nơi khác thì qua Tái Chế Content Viral thay vì viết từ đầu.' },
  { key:'day-bai', label:'Đẩy Bài khi bài đạt view tốt', roadmapLabel:'Đẩy Bài', time:'~5 phút/bài', group:'weekly', why:'Gợi ý mốc trên 1000 view. App cũng tự nhắc theo giờ (3h/6h/24h sau khi đăng) để không quên vào kiểm tra — 2 cái bổ trợ nhau, đừng bỏ qua bước này vì đây là lúc tối ưu hoá đúng bài đang viral, không phải lúc để yên.' },
];
const STEP_GROUP_LABEL = { once:'Làm 1 lần đầu tiên (nền tảng)', weekly:'Lặp lại mỗi khi sản xuất content mới' };

// So sánh "làm lung tung" vs "đi theo checklist" — học từ khối ✕/✓ của ladipage checklist-3-thang,
// chị Quỳnh 2026-11-28: "chỗ nào có gì hay thì học hết".
const WHY_FOLLOW_ORDER = [
  { bad:'Mở app là viết content luôn, chưa định vị gì cả — viết xong không biết có đúng trục không.', good:'Đi đúng thứ tự checklist bên dưới — mục nào cũng dựa trên kết quả mục trước đó.' },
  { bad:'Làm được vài hôm, bỏ dở, tuần sau quay lại không nhớ tới đâu rồi.', good:'Tiến trình tự lưu lại hết — quay lại vẫn còn nguyên, cứ thế đi tiếp.' },
];

// Icon minh hoạ cho từng bước — chị Quỳnh 2026-11-28: "thêm hình ảnh minh hoạ cho trực quan dễ nhìn
// dễ học dễ làm", sau đó mở rộng "làm hết" ra mọi màn — dùng chung bộ icon PAGE_ICON_SVG/pageIconHtml
// ở util.js (cùng 1 "công thức vẽ": SVG nét đơn, không emoji) để nhất quán xuyên suốt app, tránh định
// nghĩa trùng icon ở 2 nơi.
function stepIconSvg(key){
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="width:19px;height:19px;">${PAGE_ICON_SVG[key]||''}</svg>`;
}

const IMPORTANT_NOTES = [
  { icon:'🎯', text:'<b>Định Vị luôn làm trước tiên</b> — nhưng không cần trả lời hết 16 câu ngay từ đầu. Trả lời 3 câu đầu là bấm "Xem kết quả ngay" được, phần còn lại tự sửa/bổ sung dần sau đó (miễn phí, không tốn lượt) mà không cần làm lại từ đầu.' },
  { icon:'💾', text:'<b>Không lo mất dữ liệu khi chuyển trang</b> — mọi tiến trình đang làm dở (câu trả lời, bài đang viết, ảnh đã tải lên...) tự động lưu lại, quay lại vẫn còn nguyên.' },
  { icon:'⚡', text:'<b>Lượt AI tính theo độ phức tạp</b> — hành động càng nhiều bước AI xử lý thì càng tốn nhiều lượt hơn, không đồng giá. Xem chi tiết và tự lên kế hoạch dùng ở mục <b>Tài khoản</b> (bấm vào ảnh đại diện/tên ở cuối sidebar).' },
  { icon:'⏱️', text:'<b>AI cần khoảng 30 giây - 2 phút để xử lý</b> mỗi lần — đừng thoát app hay khoá màn hình giữa chừng, cứ để chờ.' },
  { icon:'🌐', text:'<b>Kho chung vs Kho của tôi</b> — Kho Content/Kho Hook có phần "chung" (nội dung viral, dùng chung mọi người) và phần "của tôi" (riêng tư, chỉ bạn thấy).' },
  { icon:'💬', text:'<b>Đọc kỹ mục <a href="#tro-giup" style="color:var(--accent);font-weight:600;">Hỏi &amp; Trợ Giúp</a> trước khi hỏi trong nhóm</b> — AI trả lời ngay lập tức, không cần đợi admin rảnh mới trả lời trong group.' },
];

const EXPLORE = [
  { key:'kho-content', label:'Kho Content' },
  { key:'kho-hook', label:'Kho Hook' },
  { key:'tao-anh', label:'Tạo Ảnh Thương Hiệu' },
  { key:'tro-giup', label:'Hỏi & Trợ Giúp' },
];

// "Momentum" thấy được (2026-08-29, theo yêu cầu chị Quỳnh: giữ chân bằng tâm lý sợ mất chuỗi +
// thấy công sức ra kết quả thật) — tính theo TUẦN (không phải ngày), vì nhịp lên lịch của app vốn
// đã theo tuần (postsPerDay 1-3/ngày, không phải ai cũng đăng đúng 7/7 ngày) — chuỗi theo ngày sẽ
// bị "gãy oan" quá dễ, nản hơn là tạo động lực.

// Vòng tròn % tiến độ + bản đồ hành trình dạng SVG (Quỳnh 2026-12-21: "nhiều chữ quá, muốn có sơ đồ,
// biểu đồ, hiệu ứng thay cho chữ") — nút bấm trên bản đồ dùng chung data-key với các nút khác nên
// bind() không cần sửa.
function ringSvg(pct, done, total){
  const r=30, c=2*Math.PI*r, off=c*(1-pct/100);
  return `<svg viewBox="0 0 80 80" width="76" height="76"><circle cx="40" cy="40" r="${r}" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="9"/><circle cx="40" cy="40" r="${r}" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 40 40)"/><text x="40" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">${done}/${total}</text><text x="40" y="52" text-anchor="middle" font-size="9.5" font-weight="700" fill="rgba(255,255,255,.9)">bước</text></svg>`;
}
function journeyMapSvg(nextIdx, doneMap){
  const pos=[[85,78],[215,78],[255,200],[155,200],[55,200]];
  const nodes=STEPS.map((s,i)=>{
    const [x,y]=pos[i]; const done=doneMap[s.key]; const next=i===nextIdx;
    const fill=done?'#16A34A':(next?'url(#mapg)':'#fff'); const stroke=done?'#15803D':(next?'#C2410C':'#FDBA74');
    const ico=PAGE_ICON_SVG[s.key]||''; const col=(done||next)?'#fff':'#C2410C';
    return `<g data-key="${s.key}" style="cursor:pointer;">
      ${next?`<circle cx="${x}" cy="${y}" r="27" fill="none" stroke="#F97316" stroke-width="3" class="map-pulse"/>`:''}
      <circle cx="${x}" cy="${y}" r="27" fill="${fill}" stroke="${stroke}" stroke-width="3" filter="url(#maps)"/>
      ${done?`<path d="M${x-10} ${y+1} l7 7 l13 -15" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`:`<svg x="${x-13}" y="${y-13}" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ico}</svg>`}
      <circle cx="${x+22}" cy="${y-22}" r="10" fill="#F2C94C" stroke="#fff" stroke-width="2"/><text x="${x+22}" y="${y-18}" text-anchor="middle" font-size="12" font-weight="800" fill="#4a3300">${i+1}</text>
      <text x="${x}" y="${y+46}" text-anchor="middle" font-size="13" font-weight="800" fill="#111827">${esc(s.roadmapLabel)}</text>
      <text x="${x}" y="${y+61}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#7C6A5C">${esc(s.time)}</text>
    </g>`;}).join('');
  return `<svg class="journey-map" viewBox="0 0 340 300" role="img" aria-label="Bản đồ 5 bước: Định Vị, Sửa Kênh, Lên Lịch, Viết Content, Đẩy Bài">
    <defs><linearGradient id="mapg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F97316"/><stop offset="1" stop-color="#C2410C"/></linearGradient>
    <filter id="maps" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#C2410C" flood-opacity=".28"/></filter>
    <marker id="mapa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#F0C24B"/></marker></defs>
    <rect x="6" y="26" width="328" height="104" rx="18" fill="#FFEDD5"/><rect x="6" y="150" width="328" height="124" rx="18" fill="#FFF4D6"/>
    <text x="18" y="46" font-size="11" font-weight="800" fill="#C2410C" letter-spacing=".5">NỀN TẢNG · LÀM 1 LẦN</text><text x="18" y="170" font-size="11" font-weight="800" fill="#9A6B0B" letter-spacing=".5">LẶP LẠI MỖI TUẦN</text>
    <path d="M30 78 H262 C312 78 312 200 262 200 H40" fill="none" stroke="#FDBA74" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 14"/>
    <path d="M60 262 Q155 296 250 262" fill="none" stroke="#F0C24B" stroke-width="3" stroke-dasharray="6 6" marker-end="url(#mapa)"/><text x="155" y="289" text-anchor="middle" font-size="10.5" font-weight="700" fill="#9A6B0B">quay lại tuần sau</text>
    ${nodes}
  </svg>`;
}
function startOfWeekMon(d){
  const x = new Date(d); const day = (x.getDay()+6)%7; x.setDate(x.getDate()-day); x.setHours(0,0,0,0);
  return x;
}
function isoDateStr(d){ return d.toISOString().slice(0,10); }
// dateStrs: mảng 'YYYY-MM-DD' của MỌI bài đã đăng (posted=true) — trả về số tuần liên tục tính lùi
// từ tuần hiện tại. Nếu tuần này CHƯA có bài, không tính tuần này vào chuỗi (nhưng vẫn giữ nguyên
// chuỗi các tuần trước, kèm cờ thisWeekHasPost để nhắc "đăng ngay để giữ chuỗi").
function computeStreak(dateStrs){
  const weekSet = new Set(dateStrs.map(d => isoDateStr(startOfWeekMon(new Date(d)))));
  const cursor = startOfWeekMon(new Date());
  const thisWeekHasPost = weekSet.has(isoDateStr(cursor));
  if(!thisWeekHasPost) cursor.setDate(cursor.getDate()-7);
  let streak = 0;
  while(weekSet.has(isoDateStr(cursor))){ streak++; cursor.setDate(cursor.getDate()-7); }
  return { streak, thisWeekHasPost };
}

function render(container, ctx){
  const state = {
    loading:true, done:{},
    reviews:[], reviewsLoading:true, reviewComment:'', reviewSubmitting:false, reviewError:null, reviewJustSubmitted:false,
    showAllReviews:false,
    statsLoading:true, streak:0, thisWeekHasPost:false, monthlyViews:0, viewsByDay:{}, daysInMonth:30,
  };
  const REVIEWS_COLLAPSED_COUNT = 3; // "mục nào mà dài quá cũng cho rút gọn" (chị Quỳnh 2026-09-04)
  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function boot(){
    const [pos, audit, posts, cal, dayBai] = await Promise.all([
      ctx.supabase.from('positioning_results').select('luot1').eq('user_id', ctx.user.id).maybeSingle(),
      ctx.supabase.from('channel_audits').select('id').eq('user_id', ctx.user.id).limit(1).maybeSingle(),
      ctx.supabase.from('posts').select('id').eq('user_id', ctx.user.id).limit(1).maybeSingle(),
      ctx.supabase.from('calendar_entries').select('id').eq('user_id', ctx.user.id).limit(1).maybeSingle(),
      ctx.supabase.from('posts').select('id').eq('user_id', ctx.user.id).not('day_bai_plan', 'is', null).limit(1).maybeSingle(),
    ]);
    state.done = {
      'dinh-vi': !!(pos.data && pos.data.luot1),
      'sua-kenh': !!audit.data,
      'viet-content': !!posts.data,
      'lich-dang': !!cal.data,
      'day-bai': !!dayBai.data,
    };
    state.loading = false;
    draw();
    loadReviews();
    loadStats();
  }

  // Tách riêng khỏi boot() (không chặn hiện checklist ngay) — chỉ cần 180 ngày gần nhất là đủ cho
  // CẢ streak (26 tuần) lẫn view tháng này, khỏi phải quét toàn bộ lịch sử calendar_entries.
  async function loadStats(){
    const sinceStr = isoDateStr(new Date(Date.now() - 180*86400000));
    const { data } = await ctx.supabase.from('calendar_entries')
      .select('scheduled_date,views').eq('user_id', ctx.user.id).eq('posted', true).gte('scheduled_date', sinceStr);
    const rows = data || [];
    const { streak, thisWeekHasPost } = computeStreak(rows.map(r=>r.scheduled_date));
    state.streak = streak;
    state.thisWeekHasPost = thisWeekHasPost;

    const now = new Date();
    const monthPrefix = now.toISOString().slice(0,7); // 'YYYY-MM'
    state.daysInMonth = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
    const viewsByDay = {};
    let monthlyViews = 0;
    for(const r of rows){
      if(!r.scheduled_date || !r.scheduled_date.startsWith(monthPrefix)) continue;
      const v = r.views || 0;
      monthlyViews += v;
      viewsByDay[r.scheduled_date] = (viewsByDay[r.scheduled_date]||0) + v;
    }
    state.monthlyViews = monthlyViews;
    state.viewsByDay = viewsByDay;
    state.statsLoading = false;
    draw();
  }

  async function loadReviews(){
    const { data } = await ctx.supabase.from('app_reviews').select('display_name,comment,created_at')
      .eq('approved', true).eq('app', 'nhan-hieu').order('created_at', { ascending:false }).limit(20);
    state.reviews = data || [];
    state.reviewsLoading = false;
    draw();
  }

  async function submitReview(){
    if(state.reviewSubmitting || !state.reviewComment.trim()) return;
    state.reviewSubmitting = true; state.reviewError = null; draw();
    try{
      const data = await callApi('/api/submit-review', { comment: state.reviewComment.trim() });
      if(window.onReviewSubmitted) window.onReviewSubmitted(data);
      state.reviewComment = '';
      state.reviewJustSubmitted = true;
      loadReviews();
    } catch(e){ state.reviewError = e.message; }
    state.reviewSubmitting = false; draw();
  }

  function html(){
    const name = (ctx.profile && ctx.profile.full_name) ? ctx.profile.full_name.split(' ').slice(-1)[0] : '';
    const nextIdx = STEPS.findIndex(s => !state.done[s.key]);
    // Đã dùng đủ lâu để có ý kiến thật (cùng điều kiện với popup xin đánh giá, xem AppState.pastReviewThreshold
    // ở app-shell.js) — đẩy mục Đánh giá lên NGAY SAU checklist thay vì để tít dưới cùng nơi ít ai
    // lướt tới, kèm luôn lời mời nâng cấp ngay bên dưới (theo yêu cầu chị Quỳnh 2026-08-24).
    const isProminent = !!AppState.pastReviewThreshold;
    const doneCount = STEPS.filter(s=>state.done[s.key]).length;
    const donePct = Math.round((doneCount/STEPS.length)*100);
    return `
      <div class="page-head hero-home">
        <div class="hh-txt">
          <h1>Chào${name?` ${esc(name)}`:''} 👋</h1>
          <p>5 bước để có thương hiệu cá nhân và content đăng đều.</p>
        </div>
        <div class="hh-ring" title="${donePct}% hoàn thành">${ringSvg(donePct, doneCount, STEPS.length)}</div>
      </div>

      ${!state.loading && doneCount < STEPS.length ? `
      <div class="vs-duo">
        <div class="vs-mini bad"><span class="vm-ic">✕</span><b>Mở app viết liền</b><small>Không định vị, viết xong không biết đúng trục chưa</small></div>
        <div class="vs-mini good"><span class="vm-ic">✓</span><b>Đi đúng thứ tự</b><small>Tiến trình tự lưu, quay lại vẫn còn nguyên</small></div>
      </div>` : ''}

      ${!state.loading ? `<div class="card map-card"><h3 class="map-title">🗺️ Bản đồ hành trình</h3>${journeyMapSvg(nextIdx, state.done)}</div>` : ''}

      <div class="card">
        <h3 class="map-title">📋 Việc cần làm</h3>
        ${state.loading ? `<div style="color:var(--ink-soft);font-size:15.5px;">Đang tải tiến độ…</div>` : STEPS.map((s,i)=>{
          const isDone = state.done[s.key];
          const isNext = i===nextIdx;
          const groupHeader = (i===0 || STEPS[i-1].group!==s.group)
            ? `<div style="font-size:12.5px;font-weight:700;color:var(--accent);text-transform:uppercase;letter-spacing:.04em;margin:${i===0?'0':'16px'} 0 8px;">${esc(STEP_GROUP_LABEL[s.group])}</div>`
            : '';
          return `
          ${groupHeader}
          <div class="list-item">
            <div style="display:flex;align-items:flex-start;gap:12px;">
              <div style="flex-shrink:0;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;position:relative;
                background:${isDone?'var(--accent)':'var(--accent-soft)'};color:${isDone?'#fff':'var(--accent)'};">
                ${isDone?'<span style="font-size:17px;font-weight:700;">✓</span>':stepIconSvg(s.key)}
                <span style="position:absolute;bottom:-4px;right:-4px;width:17px;height:17px;border-radius:50%;background:#fff;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:var(--ink-soft);">${i+1}</span>
              </div>
              <div class="txt">
                <b>${esc(s.label)}</b> <span class="time-chip">⏱ ${esc(s.time)}</span><br>
                <details class="why-d"><summary>Vì sao?</summary><span style="color:var(--ink-soft);font-size:14.5px;">${esc(s.why)}</span></details>
              </div>
            </div>
            <button class="${isNext?'btn':'btn-ghost btn'} btn-sm" data-key="${s.key}">${isDone?'Xem lại →':(isNext?'Bắt đầu →':'→')}</button>
          </div>
        `;}).join('')}
      </div>

      ${momentumSectionHtml()}

      ${isProminent ? reviewSectionHtml() + upgradeBannerHtml() : ''}

      <div class="notes-wrap">
        <h3 class="map-title">💡 Lưu ý nhanh <small>(bấm để đọc)</small></h3>
        <div class="notes-grid">
        ${IMPORTANT_NOTES.map(n=>{ const m=n.text.match(/^<b>(.*?)<\/b>([\s\S]*)$/); const t=m?m[1]:n.text; const rest=m?m[2]:''; return `
          <details class="note-d"><summary><span class="nd-ic">${n.icon}</span><span class="nd-t">${t}</span></summary><div class="nd-b">${rest.replace(/^\s*[—–-]\s*/,'')}</div></details>`; }).join('')}
        </div>
      </div>

      <div style="margin-top:24px;">
        <h3 style="font-family:'IBM Plex Mono',monospace;font-size:14.5px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;margin-bottom:12px;">Khám phá thêm</h3>
        <div class="chips">
          ${EXPLORE.map(e=>`<div class="chip" data-key="${e.key}">${esc(e.label)}</div>`).join('')}
        </div>
      </div>

      ${!isProminent ? reviewSectionHtml() : ''}
    `;
  }

  function momentumSectionHtml(){
    if(state.statsLoading){
      return `<div class="card" style="margin-top:20px;"><div style="color:var(--ink-soft);font-size:15.5px;">Đang tải momentum…</div></div>`;
    }
    const now = new Date();
    const todayDate = now.getDate();
    let maxViews = 1;
    for(let d=1; d<=state.daysInMonth; d++){
      const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      maxViews = Math.max(maxViews, state.viewsByDay[dateStr] || 0);
    }
    const bars = Array.from({length: todayDate}, (_,i)=>{
      const d = i+1;
      const dateStr = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const v = state.viewsByDay[dateStr] || 0;
      const h = Math.max(3, Math.round((v/maxViews)*44));
      return `<div style="flex:1;min-width:2px;height:${h}px;background:${v>0?'var(--accent)':'var(--line)'};border-radius:2px;" title="${d}/${now.getMonth()+1}: ${v} view"></div>`;
    }).join('');
    return `
      <div class="card" style="margin-top:20px;">
        <h3 style="font-family:'IBM Plex Mono',monospace;font-size:14.5px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;margin-bottom:14px;">🔥 Đà đăng bài của bạn</h3>
        <div style="display:flex;gap:28px;flex-wrap:wrap;margin-bottom:16px;">
          <div>
            <div data-count="${state.streak}" style="font-size:32px;font-weight:800;color:var(--accent);line-height:1;">${state.streak}</div>
            <div style="font-size:14px;color:var(--ink-soft);margin-top:4px;">tuần liên tục có đăng bài</div>
          </div>
          <div>
            <div data-count="${state.monthlyViews}" style="font-size:32px;font-weight:800;line-height:1;">${state.monthlyViews.toLocaleString('vi-VN')}</div>
            <div style="font-size:14px;color:var(--ink-soft);margin-top:4px;">tổng view tháng này</div>
          </div>
        </div>
        ${!state.thisWeekHasPost && state.streak>0 ? `<div class="hint-box" style="margin-bottom:14px;">Tuần này chưa có bài nào được đánh dấu đã đăng — đăng ngay để giữ chuỗi <b>${state.streak} tuần liên tục</b>!</div>` : ''}
        ${state.monthlyViews>0 ? `
          <div style="display:flex;gap:3px;align-items:flex-end;height:48px;">${bars}</div>
          <div style="font-size:12.5px;color:var(--ink-soft);margin-top:6px;">Số view theo ngày trong tháng này (bài đã đăng, tính theo view bạn tự điền ở Lịch Đăng Bài)</div>
        ` : `<div style="font-size:14px;color:var(--ink-soft);">Chưa có view nào ghi nhận tháng này — điền view thật ở Lịch Đăng Bài sau khi đăng bài để theo dõi hiệu quả theo thời gian.</div>`}
      </div>
    `;
  }

  function upgradeBannerHtml(){
    if(!ctx.profile || ctx.profile.has_paid) return '';
    return `
      <div class="card" style="margin-top:16px;margin-bottom:24px;background:var(--accent);color:#fff;">
        <div style="font-weight:700;font-size:16.5px;margin-bottom:6px;">Dùng quen tay rồi đúng không? 🚀</div>
        <div style="font-size:15px;line-height:1.6;margin-bottom:14px;opacity:.95;">Nâng cấp ngay để dùng không giới hạn thời gian dùng thử, không lo hết lượt giữa chừng.</div>
        <span class="btn-ghost btn btn-sm" style="background:#fff;color:var(--accent);border:none;font-weight:600;" data-key="nang-cap">Xem bảng giá →</span>
      </div>
    `;
  }

  function reviewSectionHtml(){
    const alreadyRewarded = !!(ctx.profile && ctx.profile.review_reward_given);
    return `
      <div style="margin-top:28px;">
        <h3 style="font-family:'IBM Plex Mono',monospace;font-size:14.5px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;margin-bottom:12px;">⭐ Đánh giá từ mọi người</h3>
        <div class="card" style="margin-bottom:16px;background:var(--accent-soft);border:1px solid var(--accent);">
          ${state.reviewJustSubmitted
            ? `<div style="color:var(--accent);font-weight:600;font-size:15.5px;">✓ Cảm ơn bạn đã gửi đánh giá!</div>`
            : `
            ${!alreadyRewarded ? `<div style="font-size:16.5px;font-weight:700;color:var(--danger);margin-bottom:10px;">🎁 Tặng ngay 20 lượt AI miễn phí khi viết từ 50 từ trở lên!</div>` : ''}
            <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Khoe trải nghiệm của bạn — kể thoải mái 3-5 điều bạn thích nhất</label>
            <div style="font-size:13.5px;color:var(--ink-soft);margin-bottom:8px;">Viết nhanh hơn bao nhiêu, tự tin hơn thế nào, tiết kiệm được bao nhiêu thời gian mỗi tuần... Viết càng thật, càng chi tiết càng tốt, cảm nhận của bạn sẽ truyền cảm hứng cho rất nhiều người sau này.</div>
            <textarea id="rv-comment" placeholder="Ví dụ: 1. Viết bài nhanh hơn hẳn trước đây, mỗi tuần tiết kiệm được vài tiếng 2. AI bám đúng giọng văn của mình, đọc lên như chính mình viết 3. Lên lịch tuần không còn phải nghĩ, cứ theo AI gợi ý là xong..." style="min-height:70px;">${esc(state.reviewComment)}</textarea>
            ${state.reviewError?`<div class="error-box" style="margin-top:10px;">${esc(state.reviewError)}</div>`:''}
            <div class="btn-row" style="margin-top:10px;justify-content:flex-start;">
              <button class="btn btn-sm" data-action="submit-review" ${state.reviewSubmitting?'disabled':''}>${state.reviewSubmitting?'Đang gửi…':'Gửi đánh giá'}</button>
            </div>
          `}
        </div>
        ${state.reviewsLoading ? `<div style="color:var(--ink-soft);font-size:15.5px;">Đang tải…</div>`
          : state.reviews.length===0 ? `<div style="color:var(--ink-soft);font-size:15.5px;">Chưa có đánh giá nào được duyệt.</div>`
          : (state.showAllReviews ? state.reviews : state.reviews.slice(0, REVIEWS_COLLAPSED_COUNT)).map(r=>`
            <div class="section">
              <div class="body" style="white-space:pre-wrap;">${esc(r.comment)}</div>
              <div style="font-size:13.5px;color:var(--ink-soft);margin-top:8px;">${esc(r.display_name||'Ẩn danh')} · ${esc(new Date(r.created_at).toLocaleDateString('vi-VN'))}</div>
            </div>
          `).join('')}
        ${!state.showAllReviews && state.reviews.length > REVIEWS_COLLAPSED_COUNT ? `
          <div class="btn-row" style="justify-content:flex-start;"><span class="btn-ghost btn btn-sm" data-action="show-all-reviews">Xem thêm ${state.reviews.length - REVIEWS_COLLAPSED_COUNT} đánh giá →</span></div>
        ` : ''}
      </div>
    `;
  }

  function bind(){
    container.querySelectorAll('[data-key]').forEach(el=>{
      el.onclick = ()=>{ location.hash = el.getAttribute('data-key'); };
    });
    const rvComment = container.querySelector('#rv-comment');
    if(rvComment) rvComment.oninput = ()=>{ state.reviewComment = rvComment.value; };
    const rvSubmit = container.querySelector('[data-action="submit-review"]');
    if(rvSubmit) rvSubmit.onclick = submitReview;
    const showAllRvBtn = container.querySelector('[data-action="show-all-reviews"]');
    if(showAllRvBtn) showAllRvBtn.onclick = ()=>{ state.showAllReviews = true; draw(); };
  }

  boot();
}

window.Modules = window.Modules || {};
window.Modules['trang-chu'] = { title:'Trang chủ', render };
})();
