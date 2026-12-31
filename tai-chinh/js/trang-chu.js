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
  { key:'thiet-lap-nhanh', short:'Điểm', icon:'🎯', label:'Chấm Điểm Nghiệp Tiền', hint:'Biết mình đang ở đâu' },
  { key:'muc-tieu', short:'Mục tiêu', icon:'🚩', label:'Mục Tiêu & Cam Kết', hint:'Đặt đích cho tháng này' },
  { key:'ghi-chep', short:'Ghi chép', icon:'✍️', label:'Ghi Chép Hàng Ngày', hint:'Thu chi + cảm xúc mỗi ngày' },
  { key:'tong-ket-tuan', short:'Tuần', icon:'📅', label:'Tổng Kết Tuần', hint:'Tiền đi đâu nhiều nhất' },
  { key:'tong-ket-thang', short:'Tháng', icon:'📊', label:'Tổng Kết Tháng', hint:'Tài Sản Ròng tăng hay giảm' },
];

const IMPORTANT_NOTES = [
  { icon:'📈', text:'Điểm Nghiệp luôn tính lại từ dữ liệu bạn ghi' },
  { icon:'💾', text:'Chuyển trang không mất gì — app tự lưu nháp' },
  { icon:'💛', text:'Vibe Check mỗi lần ghi là bước quan trọng nhất' },
  { icon:'🔓', text:'Mở khoá trọn đời chỉ 1 lần — xem ở Nâng Cấp' },
];

const CHALLENGE_KEY = 'viec-nho-7-ngay';

const EXPLORE = [
  { key:'kien-thuc', icon:'📖', short:'Kiến thức', label:'Kiến Thức Nền Tảng' },
  { key:'tang-thuc', icon:'🌱', short:'Hạt giống', label:'Hạt Giống Phước - Nghiệp' },
  { key:'quan-ly-no', icon:'💳', short:'Quản lý nợ', label:'Quản Lý Nợ' },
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
    loading:true, done:{}, info:{},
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

  // 1 dòng tâm thức luôn nằm ngoài (khối đầy đủ đã gập ở "Xem thêm") — chị muốn nhìn là thấy (24/12).
  function moodLine(){
    const list = (state.monthList||[]).filter(e=>['green','red','gray'].includes(e.vibe));
    if(!list.length) return '';
    const pct = k => Math.round(list.filter(e=>e.vibe===k).length / list.length * 100);
    return `<div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-size:16px;font-weight:700;color:var(--gold-dark);">🪷 Lòng với tiền: 😊 ${pct('green')}% · 😰 ${pct('red')}% · 😶 ${pct('gray')}%</div>`;
  }

  function challengeHtml(){
    const c = state.challenge || {};
    const box = body => `<div class="section" style="background:var(--gold-soft);border:2px solid var(--gold-line);"><div style="font-size:16px;font-weight:800;margin-bottom:6px;">🎯 Việc nhỏ 7 ngày</div>${body}</div>`;
    const todo = cat => `Trước mỗi khoản <b>${esc(String(cat).split(' / ')[0])}</b>: thở một nhịp, hỏi «mình có thật cần không?»`;
    if(c.active){
      const day = Math.floor((new Date(isoDate(new Date())) - new Date(c.active.start)) / 86400000) + 1;
      if(day <= 7) return box(`<div style="font-size:16px;line-height:1.5;">${todo(c.active.cat)}</div><div style="font-size:15px;font-weight:700;color:var(--gold-dark);margin-top:6px;">Ngày ${day}/7</div>`);
      return box(`<div style="font-size:16px;line-height:1.5;">Đủ 7 ngày rồi. ${todo(c.active.cat)}<br>Bạn làm được không?</div><div class="btn-row" style="margin-top:10px;justify-content:flex-start;gap:8px;"><button class="btn btn-sm" data-challenge="yes">Làm được</button><button class="btn btn-sm btn-ghost" data-challenge="no">Chưa trọn</button></div>`);
    }
    // Vừa trả lời xong thì nghỉ hết ngày đó, không mời tiếp ngay.
    if(c.last && c.last.at === isoDate(new Date())) return box(`<div style="font-size:16px;line-height:1.5;">${c.last.ok?'Tuyệt. Bạn đã giữ được lời với chính mình.':'Không sao. Nhìn ra được là đã tiến một bước.'}</div>`);
    if(!state.worryCat) return '';
    return box(`<div style="font-size:16px;line-height:1.5;">${todo(state.worryCat)}</div><button class="btn btn-sm" data-challenge="start" style="margin-top:10px;">Mình nhận 7 ngày</button>`);
  }
  function answerChallenge(action){
    const c = state.challenge || {}, today = isoDate(new Date());
    if(action==='start') state.challenge = { active:{ cat: state.worryCat, start: today }, last: null };
    else if(c.active) state.challenge = { active: null, last:{ cat: c.active.cat, ok: action==='yes', at: today } };
    saveModuleDraft(ctx, CHALLENGE_KEY, state.challenge);
    draw();
  }

  function reviewSectionHtml(){
    return `
      <div style="margin-top:28px;">
        <h3 style="font-family:'Be Vietnam Pro',sans-serif;font-size:16px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;margin-bottom:12px;">⭐ Đánh giá từ mọi người</h3>
        <div class="card" style="margin-bottom:16px;background:var(--accent-soft);border:1px solid var(--accent);">
          ${state.reviewJustSubmitted
            ? `<div style="color:var(--accent);font-weight:600;font-size:15.5px;">✓ Cảm ơn bạn đã gửi đánh giá!</div>`
            : `
            <label style="display:block;font-size:16px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;">Khoe trải nghiệm của bạn với Sổ Dòng Tiền Tâm Thức</label>
            <div style="font-size:16px;color:var(--ink-soft);margin-bottom:8px;">Điều gì bạn thấy thay đổi rõ nhất — dòng tiền bớt hoảng loạn hơn, thấy rõ tiền đi đâu, hay đơn giản là thói quen ghi chép đều hơn trước.</div>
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
              <div style="font-size:16px;color:var(--ink-soft);margin-top:8px;">${esc(r.display_name||'Ẩn danh')} · ${esc(new Date(r.created_at).toLocaleDateString('vi-VN'))}</div>
            </div>
          `).join('')}
      </div>
    `;
  }

  async function boot(){
    const month = new Date().toISOString().slice(0,7);
    const monthStart = month + '-01';
    const sixtyAgo = new Date(Date.now() - 60*86400000).toISOString().slice(0,10);
    const pd = new Date(); pd.setDate(1); pd.setMonth(pd.getMonth()-1);
    const prevStart = `${pd.getFullYear()}-${String(pd.getMonth()+1).padStart(2,'0')}-01`;
    const [setup, monthRefl, entry, weekly, snaps, monthEntries, recent, karma, budgets, recurDraft, prevEntries, weekEntries, challenge] = await Promise.all([
      ctx.supabase.from('tc_networth_snapshots').select('estimated_income')
        .eq('user_id', ctx.user.id).not('estimated_income', 'is', null).limit(1).maybeSingle(),
      ctx.supabase.from('tc_monthly_reflections').select('*')
        .eq('user_id', ctx.user.id).order('month', { ascending:false }).limit(1).maybeSingle(),
      ctx.supabase.from('tc_finance_entries').select('id').eq('user_id', ctx.user.id).limit(1).maybeSingle(),
      ctx.supabase.from('tc_weekly_reflections').select('id').eq('user_id', ctx.user.id).limit(1).maybeSingle(),
      ctx.supabase.from('tc_networth_snapshots').select('*')
        .eq('user_id', ctx.user.id).order('snapshot_month', { ascending:false }).limit(2),
      ctx.supabase.from('tc_finance_entries').select('type, amount, category_label, description, vibe')
        .eq('user_id', ctx.user.id).gte('entry_date', monthStart),
      ctx.supabase.from('tc_finance_entries').select('entry_date')
        .eq('user_id', ctx.user.id).gte('entry_date', sixtyAgo),
      ctx.supabase.from('tc_karma_history').select('vibe_score, weakest_area')
        .eq('user_id', ctx.user.id).order('taken_at', { ascending:false }).limit(1).maybeSingle(),
      ctx.supabase.from('tc_budgets').select('category_label, limit_amount').eq('user_id', ctx.user.id).eq('month', month),
      loadModuleDraft(ctx, 'khoan-co-dinh'),
      ctx.supabase.from('tc_finance_entries').select('type, amount, category_label').eq('user_id', ctx.user.id).gte('entry_date', prevStart).lt('entry_date', monthStart),
      ctx.supabase.from('tc_finance_entries').select('category_label, vibe').eq('user_id', ctx.user.id).eq('type', 'expense').eq('vibe', 'red')
        .gte('entry_date', isoDate(new Date(Date.now() - 6*86400000))),
      loadModuleDraft(ctx, CHALLENGE_KEY),
    ]);
    // Mục làm mình lo nhất 7 ngày qua (đếm số lần) — nguyên liệu cho việc nhỏ 7 ngày.
    const redCount = {};
    (weekEntries.data||[]).forEach(e=>{ if(e.category_label) redCount[e.category_label] = (redCount[e.category_label]||0)+1; });
    state.worryCat = Object.keys(redCount).sort((a,b)=>redCount[b]-redCount[a])[0] || null;
    state.challenge = challenge || {};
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
    // Tài sản ròng = tổng tài sản − tổng nợ của bản chốt mới nhất; delta so với bản chốt liền trước.
    const netOf = x => ['asset_cash','asset_savings','asset_gold_fx','asset_stocks','asset_realestate','asset_other'].reduce((t,k)=>t+Number(x[k]||0),0)
      - ['debt_credit_card','debt_installment','debt_bank_loan','debt_other'].reduce((t,k)=>t+Number(x[k]||0),0);
    const sn = snaps.data || [];
    state.netWorth = sn[0] ? netOf(sn[0]) : null;
    state.netDelta = sn[1] ? netOf(sn[0]) - netOf(sn[1]) : null;
    const me = monthEntries.data || [];
    state.income = me.filter(e=>e.type==='income').reduce((t,e)=>t+Number(e.amount),0);
    state.expense = me.filter(e=>e.type==='expense' && e.category_label !== TICH_LUY_CATEGORY_LABEL).reduce((t,e)=>t+Number(e.amount),0);
    state.tichLuy = me.filter(e=>e.type==='tich_luy').reduce((t,e)=>t+Number(e.amount),0);
    const by = {};
    me.filter(e=>e.type==='expense' && e.category_label !== TICH_LUY_CATEGORY_LABEL).forEach(e=>{ const k = e.category_label || 'Khác'; by[k] = (by[k]||0) + Number(e.amount); });
    state.topCats = Object.entries(by).map(([label,amount])=>({label,amount})).sort((a,b)=>b.amount-a.amount).slice(0,5);
    // Cảnh báo ngân sách GIỮA THÁNG (Quỳnh 07/12): mục nào đã chi ≥80% hạn mức, hoặc đã ≥50% mà tiến độ chi nhanh hơn tiến độ tháng 25 điểm %.
    // Tích Lũy là mục tiêu phải đạt (vượt là tốt) nên không cảnh báo.
    const dNow = new Date(); const dim = new Date(dNow.getFullYear(), dNow.getMonth()+1, 0).getDate(); const frac = dNow.getDate()/dim;
    state.monthPct = Math.round(frac*100);
    state.warns = (budgets.data||[]).filter(b=>b.category_label!==TICH_LUY_CATEGORY_LABEL && Number(b.limit_amount)>0)
      .map(b=>({ label:b.category_label, pct:Math.round((by[b.category_label]||0)/Number(b.limit_amount)*100) }))
      .filter(w=>w.pct>=80 || (w.pct>=50 && w.pct/100 > frac+0.25)).sort((a,b)=>b.pct-a.pct).slice(0,3);
    // Khoản cố định tới hạn mà tháng này chưa ghi (khai ở màn Khoản cố định)
    const doneKeys = new Set(me.map(e=>e.type+'|'+e.description));
    state.recurDue = ((recurDraft && recurDraft.items) || []).filter(it=>Number(it.day) <= dNow.getDate() && !doneKeys.has(it.type+'|'+it.name));
    // Chuỗi ngày liên tiếp có ghi chép, tính lùi từ hôm nay (hôm nay chưa ghi thì tính từ hôm qua — chưa mất chuỗi).
    const days = new Set((recent.data||[]).map(x=>x.entry_date));
    const iso = d => new Date(d.getTime() - d.getTimezoneOffset()*60000).toISOString().slice(0,10);
    let cur = new Date(); if(!days.has(iso(cur))) cur = new Date(cur.getTime() - 86400000);
    let streak = 0; while(days.has(iso(cur))){ streak++; cur = new Date(cur.getTime() - 86400000); }
    state.streak = streak;
    state.todayLogged = days.has(iso(new Date()));
    const pe = prevEntries.data || [];
    state.prev = { has: pe.length>0, income: pe.filter(e=>e.type==='income').reduce((t,e)=>t+Number(e.amount),0), expense: pe.filter(e=>e.type==='expense' && e.category_label !== TICH_LUY_CATEGORY_LABEL).reduce((t,e)=>t+Number(e.amount),0) };
    state.karma = karma.data && karma.data.vibe_score != null ? Number(karma.data.vibe_score) : null;
    state.monthList = me;
    state.weakestArea = karma.data ? karma.data.weakest_area : null;
    state.loading = false;
    draw();
    loadReviews();
  }

  // Số tiền rút gọn (triệu) — 2026-12-06: bản "ít chữ nhiều hình", số to thay cho câu giải thích.
  function fmtShort(n){
    const abs = Math.abs(n);
    if(abs >= 1e9) return (n/1e9).toFixed(1).replace('.',',').replace(',0','') + ' tỷ';
    if(abs >= 1e6) return (n/1e6).toFixed(1).replace('.',',').replace(',0','') + 'tr';
    if(abs >= 1e3) return Math.round(n/1e3) + 'k';
    return String(Math.round(n));
  }
  function treeFor(score){
    if(score==null) return '🌱';
    return score >= 80 ? '🌳' : score >= 60 ? '🌿' : score >= 30 ? '🌱' : '🌰';
  }
  function html(){
    const name = (ctx.profile && ctx.profile.full_name) ? ctx.profile.full_name.split(' ').slice(-1)[0] : '';
    const nextIdx = STEPS.findIndex(s => !state.done[s.key]);
    const next = nextIdx>=0 ? STEPS[nextIdx] : null;
    if(state.loading) return `<div class="loading"><div class="spinner"></div></div>`;
    const net = state.netWorth;
    const total = state.topCats.reduce((t,c)=>t+c.amount,0);
    const barColors = ['#E0875F','#D9A441','#4C9585','#6E9A55','#C26B4A'];
    // So với tháng trước: mũi tên + số chênh (chi tăng là xấu → đỏ, thu tăng là tốt → xanh)
    const cmp = (cur, prev, goodUp)=>{ if(!state.prev || !state.prev.has) return ''; const d = cur - prev; if(Math.abs(d) < 1) return `<div style="font-size:13px;color:var(--ink-mute);line-height:1.3;">bằng tháng trước</div>`;
      const up = d>0; const good = up===goodUp; return `<div style="font-size:13px;font-weight:700;line-height:1.3;color:${good?'var(--accent)':'var(--danger)'};">${up?'▲':'▼'} ${fmtShort(Math.abs(d))}<div style="font-size:12px;font-weight:600;color:var(--ink-soft);">so tháng trước</div></div>`; };
    const infoBtn = k => `<span data-info="${k}" style="display:inline-block;margin-left:6px;width:20px;height:20px;line-height:20px;border-radius:50%;background:rgba(127,127,127,.25);font-size:13px;font-weight:800;text-align:center;cursor:pointer;">i</span>`;
    const INFO = {
      net: 'Tài sản ròng = tổng tài sản trừ tổng nợ, lấy từ bản chốt tháng gần nhất ở Tổng Kết Tháng. Số này tăng nghĩa là bạn đang giàu lên.',
      karma: 'Điểm nghiệp tiền (0–100) chấm từ bài Chấm Điểm Nghiệp Tiền: càng cao thì cách bạn nghĩ và dùng tiền càng nhẹ nhàng, chủ động.',
      month: 'Các số này tính từ những khoản bạn đã ghi trong tháng này. Chi không gồm tiền chuyển vào Tích Lũy.',
    };
    const infoBox = k => state.info[k] ? `<div style="font-size:15px;line-height:1.5;background:rgba(127,127,127,.12);border-radius:12px;padding:10px 12px;margin:8px 0 0;text-align:left;">${INFO[k]}</div>` : '';
    // 1 câu nhận xét thật từ số liệu của chính người dùng (Quỳnh 07/12: "trang chủ không hiểu gì")
    const gap = state.income - state.expense;
    const topC = state.topCats[0];
    const insight = (state.income===0 && state.expense===0)
      ? 'Tháng này chưa có khoản nào. Ghi khoản đầu tiên nhé.'
      : (gap>=0
          ? `<b style="color:var(--accent-dark);">Thu nhiều hơn chi ${fmtShort(gap)}</b>`
          : `<b style="color:var(--danger);">Chi nhiều hơn thu ${fmtShort(-gap)}</b>`)
        + (topC && total>0 ? `<div style="font-size:15px;color:var(--ink-soft);margin-top:2px;">Nhiều nhất: ${esc(String(topC.label).split(' / ')[0])} (${Math.round(topC.amount/total*100)}%)</div>` : '');
    // "Hôm nay nên làm gì": gom việc cần làm theo thứ tự ưu tiên
    const todo = [];
    if(!state.todayLogged) todo.push({ icon:'✍️', text:'Hôm nay chưa ghi khoản nào', key:'ghi-chep' });
    if((state.recurDue||[]).length) todo.push({ icon:'🔁', text:`${state.recurDue.length} khoản cố định chưa ghi`, key:'khoan-co-dinh' });
    (state.warns||[]).slice(0,2).forEach(w=>todo.push({ icon:'⚠️', text:`${String(w.label).split(' / ')[0]}: đã dùng ${w.pct}% hạn mức`, key:'muc-tieu' }));
    if(next) todo.push({ icon:next.icon, text:next.label, key:next.key });
    // Nút Ghi đã lo việc "chưa ghi hôm nay", nên chỗ "nên làm tiếp" chỉ lấy việc khác.
    const others = todo.filter(t=>t.key!=='ghi-chep');
    const first = others[0], rest = others.slice(1);
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div style="font-size:24px;font-weight:800;">${esc(name||'Bạn')} 👋</div>
        ${state.streak>0?`<div style="background:var(--gold-soft);border:1px solid var(--gold-line);border-radius:999px;padding:6px 14px;font-size:16px;font-weight:700;color:var(--gold-dark);">🔥 ${state.streak} ngày liên tiếp</div>`:''}
      </div>

      <div data-key="ghi-chep" class="btn btn-full" style="display:block;cursor:pointer;text-align:center;padding:16px;margin:0 0 6px;font-size:19px;">✍️ Ghi một khoản</div>
      <div style="text-align:center;font-size:15px;color:var(--ink-soft);margin-bottom:14px;">${state.todayLogged?'Hôm nay đã ghi ✓':'Hôm nay chưa ghi khoản nào'}</div>

      <div class="section" data-key="tong-ket-thang" style="cursor:pointer;">
        <div style="font-size:16px;font-weight:800;margin-bottom:6px;">📝 Tháng này của bạn${infoBtn('month')}</div>
        <div style="font-size:19px;line-height:1.4;">${insight}</div>
        ${moodLine()}
        ${infoBox('month')}
      </div>

      ${first ? `<div class="section" data-key="${first.key}" style="cursor:pointer;display:flex;align-items:center;gap:12px;"><span style="font-size:28px;flex:none;">${first.icon}</span><span style="flex:1;"><b style="display:block;font-size:15px;color:var(--ink-soft);">👉 Nên làm tiếp</b><span style="font-size:17px;font-weight:700;">${esc(first.text)}</span></span><span style="color:var(--ink-mute);">›</span></div>` : ''}
      ${challengeHtml()}

      <details id="tc-home-more" ${localStorage.getItem('tc_home_more')==='1'?'open':''} style="margin:6px 0 16px;">
        <summary style="cursor:pointer;font-size:16px;font-weight:800;text-align:center;padding:12px;border:2px solid var(--line);border-radius:14px;margin-bottom:14px;">📊 Xem thêm: tâm thức, tài sản, chi tiêu</summary>
      ${tamThucCardHtml(state.monthList, 'tháng này', { weakestArea: state.weakestArea })}

      <div class="section dark" data-key="${net==null?'thiet-lap-nhanh':'tong-ket-thang'}" style="text-align:center;cursor:pointer;padding:22px 20px;">
        <div style="font-size:72px;line-height:1.1;">${treeFor(state.karma)}</div>
        ${state.karma!=null?`
          <div style="font-size:15px;color:#9CA396;margin-top:8px;">Điểm nghiệp tiền (0–100)${infoBtn('karma')}</div>${infoBox('karma')}
          <div style="display:flex;align-items:center;gap:10px;margin:6px 6px 14px;">
            <div style="flex:1;height:12px;background:rgba(255,255,255,.15);border-radius:999px;overflow:hidden;"><div style="width:${Math.max(4,Math.min(100,state.karma))}%;height:100%;background:linear-gradient(90deg,var(--gold),#D9A441);border-radius:999px;"></div></div>
            <b style="color:#fff;font-size:16px;">${Math.round(state.karma)}</b>
          </div>`:`<div style="height:10px;"></div>`}
        ${net==null
          ? `<div style="font-size:15px;color:#9CA396;">Tài sản ròng (tài sản − nợ)${infoBtn('net')}</div>${infoBox('net')}<div style="font-size:34px;color:#fff;font-weight:800;">💰 ?</div><div style="font-size:15px;color:#E8E4D6;margin:6px 0 10px;">Chưa có số — làm bài chấm điểm để có</div><div class="btn btn-sm" style="display:inline-block;">🎯 Bắt đầu</div>`
          : `<div style="font-size:15px;color:#9CA396;">Tài sản ròng (tài sản − nợ)${infoBtn('net')}</div>${infoBox('net')}<div style="font-size:38px;font-weight:900;color:#fff;line-height:1.1;">${fmtShort(net)}</div>
             ${state.netDelta!=null?`<div style="display:inline-block;margin-top:8px;background:${state.netDelta>=0?'var(--accent)':'var(--danger)'};color:#fff;border-radius:999px;padding:3px 14px;font-size:15px;font-weight:700;">${state.netDelta>=0?'▲':'▼'} ${fmtShort(Math.abs(state.netDelta))}</div>`:''}`}
      </div>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px;">
        <div data-key="tong-ket-thang" style="cursor:pointer;background:var(--accent-soft);border-radius:20px;padding:14px 6px;text-align:center;"><div style="font-size:34px;line-height:1;">💰</div><div style="font-size:18px;font-weight:800;color:var(--accent-dark);margin-top:4px;">${fmtShort(state.income)}</div><div style="font-size:13.5px;color:var(--ink-soft);white-space:nowrap;">Thu tháng này</div>${cmp(state.income, state.prev?state.prev.income:0, true)}</div>
        <div data-key="tong-ket-thang" style="cursor:pointer;background:var(--danger-soft);border-radius:20px;padding:14px 6px;text-align:center;"><div style="font-size:34px;line-height:1;">💸</div><div style="font-size:18px;font-weight:800;color:var(--danger);margin-top:4px;">${fmtShort(state.expense)}</div><div style="font-size:13.5px;color:var(--ink-soft);white-space:nowrap;">Chi tháng này</div>${cmp(state.expense, state.prev?state.prev.expense:0, false)}</div>
        <div data-key="tong-ket-thang" style="cursor:pointer;background:var(--gold-soft);border-radius:20px;padding:14px 6px;text-align:center;"><div style="font-size:34px;line-height:1;">🏦</div><div style="font-size:18px;font-weight:800;color:var(--gold-dark);margin-top:4px;">${fmtShort(state.tichLuy)}</div><div style="font-size:14px;color:var(--ink-soft);">Đã tích lũy</div></div>
      </div>

      ${rest.length ? `<div class="section" style="padding:14px 16px;">
        <div style="font-size:16px;font-weight:800;margin-bottom:4px;">👉 Việc khác nên làm</div>
        ${rest.map(t=>`<div data-key="${t.key}" style="cursor:pointer;display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid var(--line);"><span style="font-size:26px;line-height:1;flex:none;">${t.icon}</span><span style="flex:1;font-size:16px;line-height:1.4;">${esc(t.text)}</span><span style="color:var(--ink-mute);flex:none;">›</span></div>`).join('')}
      </div>` : ''}
      ${(state.warns||[]).length ? `<div class="section" data-key="muc-tieu" style="cursor:pointer;">
        <div style="font-size:16px;font-weight:800;margin-bottom:10px;">⚠️ Sắp vượt ngân sách <span style="font-weight:600;color:var(--ink-soft);">· mới ${state.monthPct}% tháng</span></div>
        ${state.warns.map(w=>`<div style="display:flex;align-items:center;gap:10px;margin-top:8px;"><span style="font-size:24px;">${categoryIcon(w.label,'expense')}</span><div style="flex:1;min-width:0;"><div style="font-size:16px;font-weight:700;">${esc(w.label)}</div><div style="height:10px;border-radius:999px;background:var(--line);overflow:hidden;"><div style="height:100%;width:${Math.min(100,w.pct)}%;background:${w.pct>=100?'var(--danger)':'var(--gold)'};border-radius:999px;"></div></div></div><b style="min-width:48px;text-align:right;color:${w.pct>=100?'var(--danger)':'var(--gold-dark)'};">${w.pct}%</b></div>`).join('')}
      </div>` : ''}

      <div class="section" data-key="${total>0?'tong-ket-thang':'ghi-chep'}" style="cursor:pointer;">
        ${total>0 ? `
          <div style="font-size:16px;font-weight:800;margin-bottom:10px;">Tiền tháng này đi đâu?</div>
          <div style="display:flex;height:16px;border-radius:999px;overflow:hidden;margin-bottom:16px;">
            ${state.topCats.map((c,i)=>`<div style="width:${c.amount/total*100}%;background:${barColors[i%barColors.length]};"></div>`).join('')}
          </div>
          <div style="display:flex;justify-content:space-around;gap:6px;text-align:center;">
            ${state.topCats.slice(0,4).map((c,i)=>`
              <div style="min-width:0;">
                <div style="width:52px;height:52px;border-radius:16px;background:${barColors[i%barColors.length]}26;display:flex;align-items:center;justify-content:center;font-size:30px;margin:0 auto;">${categoryIcon(c.label,'expense')}</div>
                <div style="font-size:15px;font-weight:800;margin-top:5px;">${Math.round(c.amount/total*100)}%</div>
                <div style="font-size:13.5px;color:var(--ink-soft);line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:72px;">${esc(String(c.label).split(' / ')[0])}</div>
              </div>`).join('')}
          </div>`
        : `<div style="text-align:center;padding:10px 0;"><div style="font-size:52px;line-height:1;">🧾</div><div class="btn btn-sm" style="display:inline-block;margin-top:12px;">➕</div></div>`}
      </div>

      <div style="font-size:16px;font-weight:800;text-align:center;margin:4px 0 10px;">Các bước dùng app</div>
      <div style="display:flex;justify-content:center;gap:8px;margin:0 0 16px;">
        ${STEPS.map((st,i)=>`<div data-key="${st.key}" title="${esc(st.label)}" style="cursor:pointer;text-align:center;width:62px;">
          <div style="width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;margin:0 auto;
          background:${state.done[st.key]?'var(--accent-soft)':'var(--panel)'};border:2px solid ${i===nextIdx?'var(--accent)':state.done[st.key]?'var(--accent-line)':'var(--line)'};${state.done[st.key]||i===nextIdx?'':'opacity:.55;'}">${state.done[st.key]?'✓':st.icon}</div>
          <div style="font-size:13.5px;font-weight:${i===nextIdx?800:600};color:${i===nextIdx?'var(--accent-dark)':'var(--ink-soft)'};margin-top:4px;line-height:1.2;">${st.short}</div></div>`).join('')}
      </div>

      <div style="display:flex;justify-content:center;gap:14px;margin-top:20px;">
        ${EXPLORE.map(e=>`<div data-key="${e.key}" title="${esc(e.label)}" style="cursor:pointer;text-align:center;width:84px;"><div style="width:58px;height:58px;border-radius:50%;background:var(--panel);border:2px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:28px;margin:0 auto;">${e.icon}</div><div style="font-size:14px;font-weight:600;color:var(--ink-soft);margin-top:4px;">${e.short}</div></div>`).join('')}
      </div>

      </details>

      <details style="margin-top:22px;">
        <summary style="cursor:pointer;font-size:15.5px;font-weight:700;color:var(--ink-soft);">❓ Lưu ý &amp; đánh giá</summary>
        <div style="margin-top:10px;">
          ${IMPORTANT_NOTES.map(n=>`<div style="display:flex;gap:10px;align-items:center;padding:8px 0;font-size:15.5px;"><span style="font-size:22px;">${n.icon}</span><span>${n.text}</span></div>`).join('')}
        </div>
        ${reviewSectionHtml()}
      </details>
    `;
  }

  function bind(){
    container.querySelectorAll('[data-key]').forEach(el=>{
      el.onclick = ()=>{ location.hash = el.getAttribute('data-key'); };
    });
    container.querySelectorAll('[data-info]').forEach(el=>{ el.onclick = (e)=>{ e.stopPropagation(); const k = el.getAttribute('data-info'); state.info[k] = !state.info[k]; draw(); }; });
    const more = container.querySelector('#tc-home-more');
    if(more) more.ontoggle = ()=>{ try{ localStorage.setItem('tc_home_more', more.open?'1':'0'); }catch(e){} };
    container.querySelectorAll('[data-challenge]').forEach(el=>{ el.onclick = ()=>answerChallenge(el.getAttribute('data-challenge')); });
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
