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
  { key:'viet-content', label:'Viết từng ô lịch từ Kho Content/Kho Hook', roadmapLabel:'Viết Content', time:'~20 phút/tuần', group:'weekly', why:'Ô nào AI đã khớp sẵn 1 bài bạn từng viết — dùng luôn cho chắc bài đủ chuẩn trước khi lên lịch thật. Ô chưa có bài — bấm "Chọn bài mẫu đúng trục" vào Kho Content/Kho Hook đúng trục để viết.' },
  { key:'day-bai', label:'Đẩy Bài khi bài đạt view tốt', roadmapLabel:'Đẩy Bài', time:'~5 phút/bài', group:'weekly', why:'Gợi ý mốc trên 1000 view. App cũng tự nhắc theo giờ (3h/6h/24h sau khi đăng) để không quên vào kiểm tra — 2 cái bổ trợ nhau, đừng bỏ qua bước này vì đây là lúc tối ưu hoá đúng bài đang viral, không phải lúc để yên.' },
];
const STEP_GROUP_LABEL = { once:'Làm 1 lần đầu tiên (nền tảng)', weekly:'Lặp lại mỗi khi sản xuất content mới' };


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
  { key:'kho-content', icon:'📚', label:'Kho Content' },
  { key:'kho-hook', icon:'🪝', label:'Kho Hook' },
  { key:'tao-anh', icon:'🖼️', label:'Tạo Ảnh Thương Hiệu' },
  { key:'tro-giup', icon:'💬', label:'Hỏi & Trợ Giúp' },
];

// "Momentum" thấy được (2026-08-29, theo yêu cầu chị Quỳnh: giữ chân bằng tâm lý sợ mất chuỗi +
// thấy công sức ra kết quả thật) — tính theo TUẦN (không phải ngày), vì nhịp lên lịch của app vốn
// đã theo tuần (postsPerDay 1-3/ngày, không phải ai cũng đăng đúng 7/7 ngày) — chuỗi theo ngày sẽ
// bị "gãy oan" quá dễ, nản hơn là tạo động lực.

// Vòng tròn % tiến độ + bản đồ hành trình dạng SVG (Quỳnh 2026-12-21: "nhiều chữ quá, muốn có sơ đồ,
// biểu đồ, hiệu ứng thay cho chữ") — nút bấm trên bản đồ dùng chung data-key với các nút khác nên
// bind() không cần sửa.
function ringSvg(pct, done, total){
  const r=38, c=2*Math.PI*r, off=c*(1-pct/100);
  return `<svg viewBox="0 0 100 100" width="96" height="96"><defs><linearGradient id="hhRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6D77C"/><stop offset="1" stop-color="#F97316"/></linearGradient></defs><circle cx="50" cy="50" r="${r}" fill="none" stroke="rgba(255,244,226,.14)" stroke-width="7"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="url(#hhRing)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="52" text-anchor="middle" font-family="'Playfair Display',Georgia,serif" font-size="25" font-weight="800" fill="#FBF3E4">${done}<tspan font-size="15" fill="#C9A66B">/${total}</tspan></text><text x="50" y="68" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="1.5" fill="#C9A66B">BƯỚC</text></svg>`;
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
      <text x="${x}" y="${y+46}" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${esc(s.roadmapLabel)}</text>
      <text x="${x}" y="${y+61}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#D1C7BF">${esc(s.time)}</text>
    </g>`;}).join('');
  return `<svg class="journey-map" viewBox="0 0 340 300" role="img" aria-label="Bản đồ 5 bước: Định Vị, Sửa Kênh, Lên Lịch, Viết Content, Đẩy Bài">
    <defs><linearGradient id="mapg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F97316"/><stop offset="1" stop-color="#C2410C"/></linearGradient>
    <filter id="maps" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#C2410C" flood-opacity=".28"/></filter>
    <marker id="mapa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#F0C24B"/></marker></defs>
    <rect x="6" y="26" width="328" height="104" rx="18" fill="rgba(255,255,255,.07)"/><rect x="6" y="150" width="328" height="124" rx="18" fill="rgba(240,194,75,.1)"/>
    <text x="18" y="46" font-size="11" font-weight="800" fill="#FB923C" letter-spacing=".5">NỀN TẢNG · LÀM 1 LẦN</text><text x="18" y="170" font-size="11" font-weight="800" fill="#F0C24B" letter-spacing=".5">LẶP LẠI MỖI TUẦN</text>
    <path d="M30 78 H262 C312 78 312 200 262 200 H40" fill="none" stroke="#FB923C" stroke-width="9" stroke-linecap="round" stroke-dasharray="1 14" opacity=".7"/>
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

  // Hành trình dạng gọn (Quỳnh 22/12: bản đồ SVG + dòng thời gian "rối mắt"): 1 thẻ "Bước tiếp theo" to rõ
  // chỉ MỘT nút bấm, bên dưới là danh sách phẳng 5 bước chia 2 nhóm — không đường nối, không bản đồ, không bóng đổ lệch.
  // Bản đồ hành trình v3 (Quỳnh 22/12: v2 "còn xấu hơn bản cũ" → làm kiểu BẢN ĐỒ KHO BÁU/đường đi thật):
  // trời + mặt trời + đồi, con đường nhựa có vạch trắng, đoạn đã đi tô cam (đo bằng pathLength), mỗi trạm là
  // ghim tròn có icon riêng của bước, thẻ tên trắng nổi bên cạnh, cờ đích ở cuối.
  function journeyMapHtml(nextIdx){
    // Bản đồ NGANG (chị Quỳnh 22/12: "vẽ kiểu dạng ngang ngang"): đường uốn lượn trái → phải, các trạm so le
    // lên/xuống, vuốt ngang để xem; tự cuộn sao cho "bước tiếp theo" nằm giữa màn hình (xem bind()).
    const X=[96,270,444,618,792], Y=[168,104,168,104,168], W=960, H=300;
    const done = i => !!state.done[STEPS[i].key];
    let d = `M${X[0]},${Y[0]}`;
    for(let i=0;i<4;i++){ const mx=(X[i]+X[i+1])/2; d += ` C${mx},${Y[i]} ${mx},${Y[i+1]} ${X[i+1]},${Y[i+1]}`; }
    const prog = nextIdx < 0 ? 100 : Math.round(nextIdx/4*100);
    const route = `
      <path d="${d}" pathLength="100" fill="none" stroke="#6B5A45" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.2 1.6"/>
      ${prog>0?`<path d="${d}" pathLength="100" fill="none" stroke="url(#hjGold)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${prog} 100"/>`:''}`;
    const nodes = STEPS.map((st,i)=>{
      const cx0 = X[i], cy0 = Y[i];
      const isD = done(i), isN = i===nextIdx;
      const fill = isD ? 'url(#hjGold)' : (isN ? '#FFF4E2' : '#2A211A');
      const stroke = isD ? '#F6D77C' : (isN ? '#F97316' : '#6B5A45');
      const ic = isD ? '#3B2A12' : (isN ? '#C2410C' : '#A8946F');
      const icon = `<svg x="${cx0-12}" y="${cy0-12}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${ic}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${PAGE_ICON_SVG[st.key]||''}</svg>`;
      const badge = isD ? `<circle cx="${cx0+21}" cy="${cy0-21}" r="9" fill="#16A34A" stroke="#1B1511" stroke-width="2"/><path d="M${cx0+17.5},${cy0-21} l2.6,2.8 l4.4,-5.4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` : '';
      const sub = isN ? `<tspan font-weight="800" fill="#FDBA74">BẤM ĐỂ BẮT ĐẦU →</tspan>` : esc(st.time);
      const ty = cy0 + 58;
      return `<g data-key="${st.key}" style="cursor:pointer;">
        ${isN?`<circle class="map-pulse" cx="${cx0}" cy="${cy0}" r="34" fill="#F97316" opacity=".35"/>`:''}
        <circle cx="${cx0}" cy="${cy0}" r="30" fill="#1B1511"/>
        <circle cx="${cx0}" cy="${cy0}" r="26" fill="${fill}" stroke="${stroke}" stroke-width="${isN?3:2}"/>
        ${icon}${badge}
        <text x="${cx0}" y="${ty}" text-anchor="middle" font-size="10.5" font-weight="700" letter-spacing="1.6" fill="#C9A66B">BƯỚC ${String(i+1).padStart(2,'0')}</text>
        <text x="${cx0}" y="${ty+24}" text-anchor="middle" font-family="'Playfair Display',Georgia,serif" font-size="21" font-weight="800" fill="${isD?'#CDBFA8':'#FBF3E4'}">${esc(st.roadmapLabel)}</text>
        <text x="${cx0}" y="${ty+44}" text-anchor="middle" font-size="12.5" fill="#B9A27A">${sub}</text>
        <rect x="${cx0-80}" y="${cy0-36}" width="160" height="150" fill="transparent"/>
      </g>`;
    }).join('');
    const divX = (X[1]+X[2])/2;
    const bands = `
      <text x="26" y="38" font-size="10.5" font-weight="800" letter-spacing="2.4" fill="#C9A66B">NỀN TẢNG · LÀM 1 LẦN</text>
      <line x1="26" y1="48" x2="${divX-14}" y2="48" stroke="#6B5A45" stroke-width="1" stroke-opacity=".6"/>
      <line x1="${divX}" y1="26" x2="${divX}" y2="${H-26}" stroke="#6B5A45" stroke-width="1" stroke-dasharray="3 5" stroke-opacity=".7"/>
      <text x="${divX+16}" y="38" font-size="10.5" font-weight="800" letter-spacing="2.4" fill="#C9A66B">LẶP LẠI · MỖI TUẦN</text>
      <line x1="${divX+16}" y1="48" x2="${W-26}" y2="48" stroke="#6B5A45" stroke-width="1" stroke-opacity=".6"/>`;
    const flag = `<g transform="translate(${X[4]+78},${Y[4]+16})"><line x1="0" y1="0" x2="0" y2="-26" stroke="#C9A66B" stroke-width="2.4" stroke-linecap="round"/><path d="M1.2,-26 L22,-19 L1.2,-11 Z" fill="#F97316"/></g>
      <text x="${X[4]+78}" y="${Y[4]+44}" font-size="12.5" font-weight="700" fill="#FDBA74">Xong rồi, quay lại</text>
      <text x="${X[4]+78}" y="${Y[4]+62}" font-size="12.5" font-weight="700" fill="#FDBA74">tuần sau ↻</text>`;
    return `<div class="jm-scroll" data-next-x="${nextIdx>=0?X[nextIdx]:X[4]}" data-w="${W}">
      <svg class="journey-map jm-h" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Bản đồ hành trình 5 bước, vuốt ngang để xem">
      <defs>
        <linearGradient id="hjGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6D77C"/><stop offset="1" stop-color="#E2A93B"/></linearGradient>
        <radialGradient id="hjGlow" cx=".85" cy="0" r=".9"><stop offset="0" stop-color="#F0C24B" stop-opacity=".28"/><stop offset="1" stop-color="#F0C24B" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="${W}" height="${H}" rx="22" fill="#1B1511"/>
      <rect width="${W}" height="${H}" rx="22" fill="url(#hjGlow)"/>
      ${bands}${route}${nodes}${flag}
    </svg></div>
    <div class="jm-hint">← vuốt ngang để xem hết 5 bước →</div>`;
  }

  function journeyHtml(nextIdx){
    const doneCount = STEPS.filter(s=>state.done[s.key]).length;
    const next = nextIdx >= 0 ? STEPS[nextIdx] : null;
    const hero = next ? `
      <div class="hj-next" data-key="${next.key}">
        <div class="hj-next-top"><span class="hj-pill">Bước tiếp theo · ${nextIdx+1}/${STEPS.length}</span><span class="hj-time">⏱ ${esc(next.time)}</span></div>
        <div class="hj-next-row"><span class="hj-next-ic">${stepIconSvg(next.key)}</span><b>${esc(next.label)}</b></div>
        <div class="hj-next-btn">Bắt đầu <i>→</i></div>
      </div>` : `
      <div class="hj-next hj-all">
        <div class="hj-next-row"><span class="hj-next-ic">✓</span><b>Bạn đã đi hết 5 bước — giữ nhịp mỗi tuần nhé!</b></div>
      </div>`;
    const groups = ['once','weekly'].map(g=>{
      const rows = STEPS.map((s,i)=>({s,i})).filter(x=>x.s.group===g).map(({s,i})=>{
        const isDone = state.done[s.key], isNext = i===nextIdx;
        return `<div class="hj-row ${isDone?'done':''} ${isNext?'next':''}" data-key="${s.key}">
          <span class="hj-n">${isDone?'✓':(i+1)}</span>
          <span class="hj-t"><b>${esc(s.label)}</b><small>${esc(s.time)}</small></span>
          <span class="hj-go">${isDone?'Xem lại':(isNext?'Làm tiếp':'Mở')} →</span>
        </div>
        <details class="why-d hj-why"><summary>Vì sao?</summary><span>${esc(s.why)}</span></details>`;
      }).join('');
      return `<div class="hj-g">${esc(STEP_GROUP_LABEL[g])}</div>${rows}`;
    }).join('');
    return `<div class="hj-map">
        <div class="hj-head"><h3 class="map-title">🗺️ Bản đồ hành trình</h3><span class="hj-count">${doneCount}/${STEPS.length} xong</span></div>
        ${journeyMapHtml(nextIdx)}
      </div>
      <details class="card hj-card hj-list"><summary>Xem lý do từng bước</summary>${groups}</details>`;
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
          <div class="hh-eye">✦ XÂY NHÂN HIỆU · HÔM NAY</div>
          <h1>Chào${name?` <em>${esc(name)}</em>`:''}</h1>
          <p>5 bước để có thương hiệu cá nhân và content đăng đều.</p>
          <div class="hh-dots" aria-hidden="true">${STEPS.map((x,i)=>`<i class="${state.done[x.key]?'on':(i===nextIdx?'now':'')}"></i>`).join('')}</div>
        </div>
        <div class="hh-ring" title="${donePct}% hoàn thành">${ringSvg(donePct, doneCount, STEPS.length)}</div>
      </div>

      ${state.loading ? `<div class="card"><div style="color:var(--ink-soft);font-size:15.5px;">Đang tải tiến độ…</div></div>` : journeyHtml(nextIdx)}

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
        <h3 class="map-title">🧭 Khám phá thêm</h3>
        <div class="ex-grid">
          ${EXPLORE.map(e=>`<div class="ex-t" data-key="${e.key}"><span class="ex-ic">${e.icon||'•'}</span><b>${esc(e.label)}</b><i>→</i></div>`).join('')}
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
      <div class="streak-d">
        <div class="sd-top"><span class="sd-fire">🔥</span><b>Đà đăng bài của bạn</b></div>
        <div class="sd-nums">
          <div><div class="sd-n" data-count="${state.streak}">${state.streak}</div><small>tuần liên tục<br>có đăng bài</small></div>
          <div class="sd-line"></div>
          <div><div class="sd-n w" data-count="${state.monthlyViews}">${state.monthlyViews.toLocaleString('vi-VN')}</div><small>view<br>tháng này</small></div>
        </div>
        ${!state.thisWeekHasPost && state.streak>0 ? `<div class="sd-warn">⚠️ Tuần này chưa đăng — đăng ngay để giữ chuỗi <b>${state.streak} tuần</b></div>` : ''}
        ${state.monthlyViews>0 ? `<div class="sd-bars">${bars}</div>` : `<div class="sd-empty">📈 Điền view thật ở Lịch Đăng Bài để xem biểu đồ ở đây</div>`}
      </div>
    `;
  }

  function upgradeBannerHtml(){
    if(!ctx.profile || ctx.profile.has_paid) return '';
    return `
      <div class="up-banner">
        <span class="up-rocket">🚀</span>
        <div class="up-txt"><b>Dùng quen tay rồi?</b><small>Không giới hạn thời gian, không lo hết lượt</small></div>
        <span class="up-btn" data-key="nang-cap">Xem giá →</span>
      </div>
    `;
  }

  function reviewSectionHtml(){
    const alreadyRewarded = !!(ctx.profile && ctx.profile.review_reward_given);
    const list = state.reviews || [];
    const form = state.reviewJustSubmitted
      ? `<div class="rv-form" style="background:#F0FDF4;color:#14532D;border:1px solid #BBF7D0;"><b>✓ Cảm ơn bạn đã gửi đánh giá!</b></div>`
      : `<details class="rv-form" ${state.reviewComment||state.reviewError?'open':''}>
          <summary><span style="font-size:26px;">🎁</span><span><b>${alreadyRewarded?'Chia sẻ trải nghiệm của bạn':'Viết đánh giá, nhận 20 lượt AI'}</b>${!alreadyRewarded?'<small>từ 50 từ trở lên</small>':''}</span></summary>
          <div class="rv-tip">Kể 3–5 điều bạn thích nhất: viết nhanh hơn bao nhiêu, tự tin hơn thế nào, tiết kiệm mấy tiếng mỗi tuần…</div>
          <textarea id="rv-comment" placeholder="Ví dụ: 1. Viết bài nhanh hơn hẳn  2. AI bám đúng giọng văn của mình  3. Lên lịch cả tuần chỉ 5 phút…">${esc(state.reviewComment||'')}</textarea>
          ${state.reviewError?`<div class="error-box" style="margin-top:10px;">${esc(state.reviewError)}</div>`:''}
          <div class="btn-row" style="margin-top:10px;justify-content:flex-start;"><button class="btn btn-sm" data-action="submit-review" ${state.reviewSubmitting?'disabled':''}>${state.reviewSubmitting?'Đang gửi…':'Gửi đánh giá'}</button></div>
        </details>`;
    const cards = state.reviewsLoading ? `<div style="color:var(--ink-soft);">Đang tải…</div>`
      : list.length===0 ? `<div style="color:var(--ink-soft);">Chưa có đánh giá nào được duyệt.</div>`
      : `<div class="rv-swipe">${list.map((r,i)=>{ const nm=r.display_name||'Ẩn danh'; const long=(r.comment||'').length>220; return `
          <div class="rv-card" data-rvc="${i}">
            <div class="rv-top"><span class="rv-av">${esc(nm.trim().charAt(0).toUpperCase()||'?')}</span><span><b>${esc(nm)}</b><small>${esc(new Date(r.created_at).toLocaleDateString('vi-VN'))}</small></span><span class="rv-stars">★★★★★</span></div>
            <div class="rv-q">${esc(r.comment)}</div>
            ${long?`<button class="rv-more" data-action="rv-more">Đọc thêm</button>`:''}
          </div>`; }).join('')}</div>`;
    return `
      <div style="margin-top:28px;">
        <div class="rv-head"><h3>⭐ Mọi người nói gì</h3>${list.length?`<small>${list.length} đánh giá · vuốt →</small>`:''}</div>
        ${cards}
        ${form}
      </div>
    `;
  }

  function bind(){
    // Cuộn bản đồ ngang sao cho bước tiếp theo nằm giữa khung (lần đầu mở trang).
    const jm = container.querySelector('.jm-scroll');
    if(jm){ const nx = Number(jm.getAttribute('data-next-x'))||0; jm.scrollLeft = Math.max(0, nx - jm.clientWidth/2); }
    container.querySelectorAll('[data-key]').forEach(el=>{
      el.onclick = ()=>{ location.hash = el.getAttribute('data-key'); };
    });
    const rvComment = container.querySelector('#rv-comment');
    if(rvComment) rvComment.oninput = ()=>{ state.reviewComment = rvComment.value; };
    const rvSubmit = container.querySelector('[data-action="submit-review"]');
    if(rvSubmit) rvSubmit.onclick = submitReview;
    container.querySelectorAll('[data-action="rv-more"]').forEach(btn=>{ btn.onclick=()=>{ const c=btn.closest('.rv-card'); const o=c.classList.toggle('open'); btn.textContent=o?'Thu gọn':'Đọc thêm'; }; });
  }

  boot();
}

window.Modules = window.Modules || {};
window.Modules['trang-chu'] = { title:'Trang chủ', render };
})();
