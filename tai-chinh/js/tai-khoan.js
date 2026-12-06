(function(){
// Số % hoa hồng cho người giới thiệu — khớp TC_REFERRAL_REWARD_PERCENT ở api/sepay-webhook.js, chỉ
// để hiển thị đúng con số cho người dùng thấy, không dùng để tính toán gì (webhook mới là nơi ghi
// sổ thật).
const TC_REFERRAL_REWARD_PERCENT = 20;
// Ngưỡng "Hiểu Partner" — đếm CỘNG DỒN cả tc_referrals (app này) lẫn referrals (Xây Nhân Hiệu),
// PHẢI khớp tay với PARTNER_REFERRAL_THRESHOLD ở nhan-hieu/js/tai-khoan.js + quan-tri.js.
const PARTNER_REFERRAL_THRESHOLD = 5;

function render(container, ctx){
  const state = {
    fullName: (ctx.profile && ctx.profile.full_name) || '',
    savingName: false,
    savedNameMsg: '',
    newPass: '',
    confirmPass: '',
    savingPass: false,
    passMsg: '',
    passError: '',
    referrals: [],
    otherProductReferralCount: 0,
    referralLinkCopied: false,
    sheet: null,
  };

  function draw(){ container.innerHTML = html(); bind(); }
  draw();

  async function loadReferrals(){
    const [{ data }, { data: xnhData }, { data: crmData }] = await Promise.all([
      ctx.supabase.from('tc_referrals').select('*').eq('referrer_id', ctx.user.id).order('created_at', { ascending:false }),
      // Hạng "Hiểu Partner" đếm CỘNG DỒN cả tc_referrals (app này), referrals (Xây Nhân Hiệu), và
      // crm_referrals (Trợ Lý AI Tư Vấn & CRM) — không lưu tổng ở profiles, tính trực tiếp mỗi lần
      // cần (xem comment is_vip_partner ở schema_full.sql).
      ctx.supabase.from('referrals').select('id').eq('referrer_id', ctx.user.id),
      ctx.supabase.from('crm_referrals').select('id').eq('referrer_id', ctx.user.id),
    ]);
    state.referrals = data || [];
    state.otherProductReferralCount = (xnhData || []).length + (crmData || []).length;
    draw();
  }
  loadReferrals();

  // Chị Quỳnh chốt 2026-09-16: link giới thiệu trỏ thẳng tới Landing Page bán hàng (tai-chinh/lp/,
  // đẹp hơn + chốt trực tiếp tại đó) thay vì link vào thẳng app — LP tự đọc ?ref= để gắn
  // referred_by_ref_code khi bạn được giới thiệu đăng ký (xem tai-chinh/lp/index.html). Tự suy ra
  // thư mục app từ location.pathname (bỏ "index.html"/dấu "/" cuối) thay vì hardcode domain, vì app
  // chạy được ở cả domain riêng (qua Cloudflare Worker) lẫn domain Vercel gốc.
  function referralLink(){
    const refCode = ctx.profile && ctx.profile.ref_code;
    if(!refCode) return '';
    const appDir = location.pathname.replace(/\/index\.html$/, '').replace(/\/$/, '');
    return `${location.origin}${appDir}/lp/?ref=${refCode}`;
  }

  async function saveName(){
    state.savingName = true; draw();
    const { error } = await ctx.supabase.from('profiles').update({ full_name: state.fullName.trim() }).eq('id', ctx.user.id);
    state.savingName = false;
    if(!error){
      ctx.profile.full_name = state.fullName.trim();
      state.savedNameMsg = 'Đã lưu ✓';
    }
    draw();
    setTimeout(()=>{ state.savedNameMsg=''; const el = container.querySelector('#tk-name-saved'); if(el) el.textContent=''; }, 1800);
  }

  async function changePassword(){
    state.passError = ''; state.passMsg = '';
    if(!state.newPass || state.newPass.length < 6){ state.passError = 'Mật khẩu mới cần ít nhất 6 ký tự.'; draw(); return; }
    if(state.newPass !== state.confirmPass){ state.passError = 'Mật khẩu xác nhận không khớp.'; draw(); return; }
    state.savingPass = true; draw();
    const { error } = await ctx.supabase.auth.updateUser({ password: state.newPass });
    state.savingPass = false;
    if(error){ state.passError = error.message; }
    else { state.passMsg = 'Đã đổi mật khẩu ✓'; state.newPass = ''; state.confirmPass = ''; }
    draw();
  }

  function html(){
    return `
      <div style="text-align:center;margin-bottom:16px;">
        <div style="width:84px;height:84px;border-radius:50%;background:var(--accent);color:#fff;font-size:38px;font-weight:800;display:flex;align-items:center;justify-content:center;margin:0 auto 10px;">${esc((state.fullName||(ctx.user&&ctx.user.email)||'?').trim().charAt(0).toUpperCase())}</div>
        <div style="font-size:21px;font-weight:800;">${esc(state.fullName||'Bạn')}</div>
        <div style="font-size:16px;color:var(--ink-soft);overflow-wrap:anywhere;">${esc((ctx.user && ctx.user.email) || '')}</div>
      </div>
      <div class="step-tiles two" style="margin-bottom:16px;">
        <div class="step-tile v" id="tk-open-name"><i>✏️</i><span>Tên</span></div>
        <div class="step-tile v" id="tk-open-pass"><i>🔑</i><span>Mật khẩu</span></div>
      </div>

      <div class="gc-sheet ${state.sheet==='name'?'open':''}"><div class="gc-sheet-in">
        <div class="gc-sheet-head"><b>✏️ Tên</b><span class="gc-x" data-close="1">✕</span></div>
        <input type="text" id="tk-name" value="${esc(state.fullName)}" placeholder="Tên của bạn" class="step-text" style="margin-bottom:12px;font-weight:700;">
        <button class="btn btn-full" style="margin:0;" id="tk-save-name" ${state.savingName?'disabled':''}>${state.savingName?'…':'✓ Lưu'}</button>
        <div id="tk-name-saved" style="text-align:center;margin-top:8px;color:var(--accent);font-weight:700;font-size:16px;">${state.savedNameMsg}</div>
      </div></div>

      <div class="gc-sheet ${state.sheet==='pass'?'open':''}"><div class="gc-sheet-in">
        <div class="gc-sheet-head"><b>🔑 Mật khẩu mới</b><span class="gc-x" data-close="1">✕</span></div>
        <input type="password" id="tk-new-pass" value="${esc(state.newPass)}" placeholder="Ít nhất 6 ký tự" class="step-text" style="margin-bottom:10px;">
        <input type="password" id="tk-confirm-pass" value="${esc(state.confirmPass)}" placeholder="Nhập lại" class="step-text" style="margin-bottom:12px;">
        ${state.passError ? `<div class="error-box" style="margin:0 0 10px;">${esc(state.passError)}</div>` : ''}
        ${state.passMsg ? `<div class="hint-box" style="margin:0 0 10px;">${esc(state.passMsg)}</div>` : ''}
        <button class="btn btn-full" style="margin:0;" id="tk-save-pass" ${state.savingPass?'disabled':''}>${state.savingPass?'…':'✓ Đổi mật khẩu'}</button>
      </div></div>

      ${(()=>{
        // Chỉ người ĐÃ mua TRỌN ĐỜI mới được giới thiệu (2026-09-03, góp ý Quỳnh: "phải đăng ký bản
        // 299k mới được giới thiệu") — dùng hasActiveAccess() có sẵn (admin/tc_has_paid, TC_TRIAL_DAYS=0
        // nên trial không tính) thay vì tự viết lại điều kiện, khớp đúng gate đang dùng ở paywall
        // Chấm Điểm Nghiệp Tiền. Link/thưởng thật vẫn chỉ ghi sổ khi referrer.tc_has_paid ở
        // api/sepay-webhook.js — chặn ở đây chỉ là ẩn UI, chặn thật nằm ở đó.
        if(!hasActiveAccess()){
          return `
            <div class="section">
              <h3 style="margin-bottom:6px;">Giới thiệu bạn bè</h3>
              <div class="hint-box">🔒 Mở khoá TRỌN ĐỜI để bắt đầu giới thiệu bạn bè và nhận hoa hồng <b>${TC_REFERRAL_REWARD_PERCENT}%</b> mỗi đơn — <a href="#nang-cap" style="color:var(--accent);font-weight:600;">Nâng Cấp Ngay →</a></div>
            </div>
          `;
        }
        const totalCount = state.referrals.length;
        const totalEarned = state.referrals.reduce((s,r)=>s+Number(r.reward_amount),0);
        const totalPaid = state.referrals.filter(r=>r.paid).reduce((s,r)=>s+Number(r.reward_amount),0);
        const totalPending = totalEarned - totalPaid;
        const hieuPartnerCount = totalCount + state.otherProductReferralCount;
        const isVip = ctx.profile && ctx.profile.is_vip_partner;
        const effectivePercent = TC_REFERRAL_REWARD_PERCENT + (isVip ? 10 : 0);
        return `
          <details class="section" ${state.referralLinkCopied?'open':''}>
            <summary style="font-size:19px;font-weight:800;cursor:pointer;list-style:none;">🎁 Giới thiệu bạn bè <span style="color:var(--ink-soft);">▾</span></summary><div style="margin-top:12px;"></div>
            <div class="hint-box" style="margin-bottom:14px;">Chia sẻ link dưới đây — khi bạn bè bấm vào đăng ký rồi mua trọn đời, bạn được thưởng <b>${effectivePercent}%</b> giá trị đơn hàng của họ${isVip?' (VIP Partner: +10 điểm %)':''} (~${Math.round(tcCurrentPrice()*effectivePercent/100).toLocaleString('vi-VN')}đ mỗi người ở giá hiện tại). Trả bằng chuyển khoản tay, không tự động — bên dưới là số bạn đang được ghi nợ.</div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              <input readonly value="${esc(referralLink())}" style="flex:1;min-width:220px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:16px;background:var(--bg);color:var(--ink);" onclick="this.select()">
              <button class="btn btn-sm" id="tk-copy-referral-link">${state.referralLinkCopied?'✓ Đã copy':'Copy link'}</button>
            </div>
            <div style="display:flex;gap:24px;margin-top:16px;flex-wrap:wrap;">
              <div><div style="font-size:20px;font-weight:700;color:var(--accent);">${totalCount}</div><div style="font-size:16px;color:var(--ink-soft);">người đã giới thiệu thành công (app này)</div></div>
              <div><div style="font-size:20px;font-weight:700;color:var(--accent);">${totalPaid.toLocaleString('vi-VN')}đ</div><div style="font-size:16px;color:var(--ink-soft);">đã nhận</div></div>
              <div><div style="font-size:20px;font-weight:700;color:${totalPending>0?'var(--danger)':'var(--ink)'};">${totalPending.toLocaleString('vi-VN')}đ</div><div style="font-size:16px;color:var(--ink-soft);">đang chờ chuyển khoản</div></div>
            </div>
            ${hieuPartnerCount >= PARTNER_REFERRAL_THRESHOLD
              ? `<div style="margin-top:12px;padding:10px 14px;background:var(--accent-soft);border-radius:8px;font-size:16px;color:var(--accent);font-weight:600;">🌟 Bạn đã là Hiểu Partner của hệ sinh thái (${hieuPartnerCount} người, cộng dồn mọi sản phẩm)!</div>`
              : `<div style="margin-top:12px;font-size:16px;color:var(--ink-soft);">Còn <b>${PARTNER_REFERRAL_THRESHOLD - hieuPartnerCount}</b> người nữa (cộng dồn mọi sản phẩm) để trở thành Hiểu Partner 🌟</div>`}
            ${isVip
              ? `<div style="margin-top:10px;padding:10px 14px;background:var(--gold-soft,var(--accent-soft));border-radius:8px;font-size:16px;color:var(--gold,var(--accent));font-weight:600;">👑 Bạn là VIP Partner — hoa hồng +10 điểm % trên mọi sản phẩm.</div>`
              : `<div style="margin-top:10px;font-size:16px;color:var(--ink-soft);">Mua gói VIP Partner (55tr) để được +10 điểm % hoa hồng trên mọi sản phẩm — liên hệ Zalo để tìm hiểu.</div>`}
          </details>
        `;
      })()}

      <div class="btn-row" style="justify-content:flex-start;margin-top:8px;">
        <span class="signout" id="tk-signout-btn" style="cursor:pointer;color:var(--ink-soft);font-size:16px;">Đăng xuất</span>
      </div>
    `;
  }

  function bind(){
    const on = (sel, fn)=>{ const el = container.querySelector(sel); if(el) fn(el); };
    on('#tk-open-name', el=>{ el.onclick = ()=>{ state.sheet='name'; draw(); }; });
    on('#tk-open-pass', el=>{ el.onclick = ()=>{ state.sheet='pass'; state.passError=''; state.passMsg=''; draw(); }; });
    container.querySelectorAll('[data-close]').forEach(el=>{ el.onclick = ()=>{ state.sheet=null; draw(); }; });
    on('#tk-name', el=>{ el.oninput = (e)=>{ state.fullName = e.target.value; }; });
    on('#tk-save-name', el=>{ el.onclick = async ()=>{ await saveName(); state.sheet = null; draw(); }; });
    on('#tk-new-pass', el=>{ el.oninput = (e)=>{ state.newPass = e.target.value; }; });
    on('#tk-confirm-pass', el=>{ el.oninput = (e)=>{ state.confirmPass = e.target.value; }; });
    on('#tk-save-pass', el=>{ el.onclick = changePassword; });

    container.querySelector('#tk-signout-btn').onclick = async ()=>{ await ctx.supabase.auth.signOut(); };

    const copyRefBtn = container.querySelector('#tk-copy-referral-link');
    if(copyRefBtn) copyRefBtn.onclick = async ()=>{
      try{ await navigator.clipboard.writeText(referralLink()); } catch(e){}
      state.referralLinkCopied = true; draw();
      setTimeout(()=>{ state.referralLinkCopied = false; draw(); }, 2000);
    };
  }
}

window.Modules = window.Modules || {};
window.Modules['tai-khoan'] = { title:'Tài khoản', render };
})();
