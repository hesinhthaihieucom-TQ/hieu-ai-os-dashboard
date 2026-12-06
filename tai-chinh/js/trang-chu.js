(function(){
// Trang chủ đổi hẳn sang kiểu checklist "Quy trình dùng app hiệu quả nhất" y hệt nhan-hieu/js/home.js
// (2026-08-24, góp ý Quỳnh: "trang chủ làm y hệt web xây nhân hiệu bây giờ đi") — không còn radar
// Điểm Nghiệp/số liệu tháng nữa, cả khối đó đã DI CHUYỂN hẳn sang tai-chinh/js/thiet-lap-nhanh.js
// (Chấm Điểm Nghiệp Tiền). Trang chủ giờ không hiện trong sidebar (xem NAV ở app-shell.js, cờ
// hidden:true) — vào lại qua bấm logo/"SỔ DÒNG TIỀN TÂM THỨC" ở đầu sidebar, đúng quy ước nhan-hieu.
//
// Thứ tự 5 bước đúng luồng thật của app (khác nhan-hieu ở NỘI DUNG, giữ nguyên CƠ CHẾ): Chấm Điểm
// Nghiệp Tiền (thiết lập ban đầu) → Mục Tiêu & Cam Kết (đặt mục tiêu TRƯỚC khi ghi chép, đúng như
// muc-tieu-cam-ket.js tự nói) → Ghi Chép Hàng Ngày (thói quen lặp lại) → Tổng Kết Tuần → Tổng Kết
// Tháng. Mỗi bước có 1 câu "why" + tick hoàn thành, boot() query đúng bảng module đó ghi vào.
// 2026-12-06 (chị Quỳnh: "tối giản, ít chữ nhiều hình"): mỗi bước chỉ còn HÌNH + tên + gợi ý ≤6 chữ,
// bỏ đoạn giải thích dài — giải thích nằm sẵn trong từng trang + nút ❓ Hướng dẫn của trang đó.
const STEPS = [
  { key:'thiet-lap-nhanh', icon:'🎯', label:'Chấm Điểm Nghiệp Tiền', hint:'Biết mình đang ở đâu' },
  { key:'muc-tieu', icon:'🚩', label:'Mục Tiêu & Cam Kết', hint:'Đặt đích cho tháng này' },
  { key:'ghi-chep', icon:'✍️', label:'Ghi Chép Hàng Ngày', hint:'Thu chi + cảm xúc mỗi ngày' },
  { key:'tong-ket-tuan', icon:'📅', label:'Tổng Kết Tuần', hint:'Tiền đi đâu nhiều nhất' },
  { key:'tong-ket-thang', icon:'📊', label:'Tổng Kết Tháng', hint:'Tài Sản Ròng tăng hay giảm' },
];

const IMPORTANT_NOTES = [
  { icon:'📈', text:'Điểm Nghiệp luôn tính lại từ dữ liệu bạn ghi' },
  { icon:'💾', text:'Chuyển trang không mất gì — app tự lưu nháp' },
  { icon:'💛', text:'Vibe Check mỗi lần ghi là bước quan trọng nhất' },
  { icon:'🔓', text:'Mở khoá trọn đời chỉ 1 lần — xem ở Nâng Cấp' },
];

const EXPLORE = [
  { key:'kien-thuc', icon:'📖', label:'Kiến Thức Nền Tảng' },
  { key:'tang-thuc', icon:'🌱', label:'Hạt Giống Phước - Nghiệp' },
  { key:'quan-ly-no', icon:'💳', label:'Quản Lý Nợ' },
];

// Khách chưa đăng nhập (2026-08-26, góp ý Quỳnh: "trang này không có màn đăng nhập, mà là trang chủ
// chào mừng, nút đăng nhập/đăng ký ở góc phải, để gửi link cho người ta làm bài Chấm Điểm Nghiệp
// không cần đăng ký, làm xong muốn lưu mới hiện popup đăng ký") — trang chủ đổi hẳn sang màn chào
// mừng + CTA làm bài ngay, KHÔNG dùng lại checklist/review-box của người đã đăng nhập (những khối đó
// cần ctx.user để query). Nút "Đăng nhập / Đăng ký" thật đã nằm sẵn ở góc phải khung khách (xem
// renderGuestShell() ở app-shell.js) — trang này chỉ cần đúng 1 CTA rõ ràng.
function guestWelcomeHtml(){
  return `
    <div style="max-width:560px;margin:36px auto;text-align:center;padding:0 16px;">
      <div style="font-size:64px;line-height:1;margin-bottom:14px;">💰🌿</div>
      <h1 style="font-size:clamp(27px,7vw,40px);line-height:1.16;text-transform:uppercase;margin-bottom:14px;">Sổ Dòng Tiền <span style="color:var(--accent);display:block;">Tâm Thức</span></h1>
      <p style="font-size:17px;line-height:1.6;color:var(--ink-soft);margin-bottom:26px;">Làm bài <b>Chấm Điểm Nghiệp Tiền</b> miễn phí — 5 phút, không cần đăng ký.</p>
      <button class="btn" style="padding:16px 32px;font-size:18px;" data-key="thiet-lap-nhanh">🎯 Làm bài ngay →</button>
    </div>
  `;
}

function render(container, ctx){
  if(!ctx.user){
    container.innerHTML = guestWelcomeHtml();
    container.querySelectorAll('[data-key]').forEach(el=>{
      el.onclick = ()=>{ location.hash = el.getAttribute('data-key'); };
    });
    return;
  }
  const state = {
    loading:true, done:{},
    reviews:[], reviewsLoading:true, reviewComment:'', reviewSubmitting:false, reviewError:null, reviewJustSubmitted:false,
  };
  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function loadReviews(){
    const { data } = await ctx.supabase.from('app_reviews').select('display_name,comment,created_at')
      .eq('approved', true).eq('app', 'tai-chinh').order('created_at', { ascending:false }).limit(20);
    state.reviews = data || [];
    state.reviewsLoading = false;
    draw();
  }

  async function submitReview(){
    if(state.reviewSubmitting || !state.reviewComment.trim()) return;
    state.reviewSubmitting = true; state.reviewError = null; draw();
    try{
      await callApi('/api/submit-review', { comment: state.reviewComment.trim(), app:'tai-chinh' });
      if(ctx.profile) ctx.profile.tc_review_prompt_dismissed = true;
      state.reviewComment = '';
      state.reviewJustSubmitted = true;
      loadReviews();
    } catch(e){ state.reviewError = e.message; }
    state.reviewSubmitting = false; draw();
  }

  function reviewSectionHtml(){
    return `
      <div style="margin-top:28px;">
        <h3 style="font-family:'Be Vietnam Pro',sans-serif;font-size:14.5px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;margin-bottom:12px;">⭐ Đánh giá từ mọi người</h3>
        <div class="card" style="margin-bottom:16px;background:var(--accent-soft);border:1px solid var(--accent);">
          ${state.reviewJustSubmitted
            ? `<div style="color:var(--accent);font-weight:600;font-size:15.5px;">✓ Cảm ơn bạn đã gửi đánh giá!</div>`
            : `
            <label style="display:block;font-size:14.5px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Khoe trải nghiệm của bạn với Sổ Dòng Tiền Tâm Thức</label>
            <div style="font-size:13.5px;color:var(--ink-soft);margin-bottom:8px;">Điều gì bạn thấy thay đổi rõ nhất — dòng tiền bớt hoảng loạn hơn, thấy rõ tiền đi đâu, hay đơn giản là thói quen ghi chép đều hơn trước.</div>
            <textarea id="rv-comment" placeholder="Ví dụ: Trước đây mình không biết tiền đi đâu hết, giờ nhìn Tổng Kết Tháng là biết ngay...">${esc(state.reviewComment)}</textarea>
            ${state.reviewError?`<div class="error-box" style="margin-top:10px;">${esc(state.reviewError)}</div>`:''}
            <div class="btn-row" style="margin-top:10px;justify-content:flex-start;">
              <button class="btn btn-sm" data-action="submit-review" ${state.reviewSubmitting?'disabled':''}>${state.reviewSubmitting?'Đang gửi…':'Gửi đánh giá'}</button>
            </div>
          `}
        </div>
        ${state.reviewsLoading ? `<div style="color:var(--ink-soft);font-size:15.5px;">Đang tải…</div>`
          : state.reviews.length===0 ? `<div style="color:var(--ink-soft);font-size:15.5px;">Chưa có đánh giá nào được duyệt.</div>`
          : state.reviews.map(r=>`
            <div class="section">
              <div class="body" style="white-space:pre-wrap;">${esc(r.comment)}</div>
              <div style="font-size:13.5px;color:var(--ink-soft);margin-top:8px;">${esc(r.display_name||'Ẩn danh')} · ${esc(new Date(r.created_at).toLocaleDateString('vi-VN'))}</div>
            </div>
          `).join('')}
      </div>
    `;
  }

  async function boot(){
    const month = new Date().toISOString().slice(0,7);
    const [setup, monthRefl, entry, weekly] = await Promise.all([
      ctx.supabase.from('tc_networth_snapshots').select('estimated_income')
        .eq('user_id', ctx.user.id).not('estimated_income', 'is', null).limit(1).maybeSingle(),
      ctx.supabase.from('tc_monthly_reflections').select('*')
        .eq('user_id', ctx.user.id).order('month', { ascending:false }).limit(1).maybeSingle(),
      ctx.supabase.from('tc_finance_entries').select('id').eq('user_id', ctx.user.id).limit(1).maybeSingle(),
      ctx.supabase.from('tc_weekly_reflections').select('id').eq('user_id', ctx.user.id).limit(1).maybeSingle(),
    ]);
    const r = monthRefl.data;
    const hasGoal = !!(r && (Number(r.goal_income)||Number(r.goal_savings)||Number(r.goal_debt_reduction)||Number(r.goal_new_asset)||(r.goal_new_asset_type||'').trim()));
    const hasMonthReflection = !!(r && (r.reflection_regret||r.reflection_worth||r.reflection_blocker||r.reflection_good_habit||r.reflection_bad_habit));
    state.done = {
      'thiet-lap-nhanh': !!setup.data,
      'muc-tieu': hasGoal,
      'ghi-chep': !!entry.data,
      'tong-ket-tuan': !!weekly.data,
      'tong-ket-thang': hasMonthReflection,
    };
    state.loading = false;
    draw();
    loadReviews();
  }

  function html(){
    const name = (ctx.profile && ctx.profile.full_name) ? ctx.profile.full_name.split(' ').slice(-1)[0] : '';
    const nextIdx = STEPS.findIndex(s => !state.done[s.key]);
    const doneCount = STEPS.filter(s=>state.done[s.key]).length;
    const pct = Math.round(doneCount/STEPS.length*100);
    return `
      <div class="page-head">
        <h1>Chào${name?` ${esc(name)}`:''} 👋</h1>
        <p>“Số dư là Quả, rung động là Nhân.”</p>
      </div>

      <div class="section dark" style="margin-bottom:16px;">
        <div style="display:flex;align-items:center;gap:14px;">
          <div style="font-size:40px;line-height:1;">${doneCount===STEPS.length?'🏆':'🌱'}</div>
          <div style="flex:1;">
            <div style="font-size:17px;font-weight:800;color:#fff;margin-bottom:8px;">${state.loading?'Đang tải…':`${doneCount}/${STEPS.length} bước hoàn thành`}</div>
            <div style="height:10px;border-radius:999px;background:rgba(255,255,255,.14);overflow:hidden;"><div style="height:100%;width:${state.loading?0:pct}%;background:linear-gradient(90deg,var(--gold),var(--accent-light));border-radius:999px;transition:width .4s ease;"></div></div>
          </div>
        </div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;">
        ${state.loading ? '' : STEPS.map((s,i)=>{
          const isDone = state.done[s.key];
          const isNext = i===nextIdx;
          return `
          <div data-key="${s.key}" style="position:relative;cursor:pointer;border-radius:20px;padding:18px 14px 16px;text-align:center;
            background:${isNext?'var(--accent-soft)':'var(--panel)'};border:2px solid ${isNext?'var(--accent)':'var(--line)'};box-shadow:var(--shadow-card);">
            ${isDone?`<div style="position:absolute;top:10px;right:10px;width:24px;height:24px;border-radius:50%;background:var(--accent);color:#fff;font-size:14px;font-weight:800;display:flex;align-items:center;justify-content:center;">✓</div>`:''}
            <div style="font-size:44px;line-height:1;margin-bottom:10px;">${s.icon}</div>
            <div style="font-size:16px;font-weight:800;line-height:1.3;color:var(--ink);margin-bottom:4px;">${esc(s.label)}</div>
            <div style="font-size:14px;color:var(--ink-soft);line-height:1.4;">${esc(s.hint)}</div>
            ${isNext?`<div class="btn btn-sm" style="margin-top:12px;display:inline-block;">Bắt đầu →</div>`:''}
          </div>`;
        }).join('')}
      </div>

      <div class="chips" style="margin-top:20px;">
        ${EXPLORE.map(e=>`<div class="chip" data-key="${e.key}">${e.icon} ${esc(e.label)}</div>`).join('')}
      </div>

      <details style="margin-top:22px;">
        <summary style="cursor:pointer;font-size:15.5px;font-weight:700;color:var(--ink-soft);">▾ Lưu ý nhỏ</summary>
        <div style="margin-top:10px;">
          ${IMPORTANT_NOTES.map(n=>`<div style="display:flex;gap:10px;align-items:center;padding:8px 0;font-size:15.5px;"><span style="font-size:22px;">${n.icon}</span><span>${n.text}</span></div>`).join('')}
        </div>
      </details>

      <details style="margin-top:14px;">
        <summary style="cursor:pointer;font-size:15.5px;font-weight:700;color:var(--ink-soft);">▾ ⭐ Xem & gửi đánh giá</summary>
        ${reviewSectionHtml()}
      </details>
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
  }

  boot();
}

window.Modules = window.Modules || {};
window.Modules['trang-chu'] = { title:'Trang chủ', render };
})();
