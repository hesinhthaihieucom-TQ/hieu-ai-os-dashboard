(function(){
// "Nâng Cấp" — vào được CHỦ ĐỘNG bất cứ lúc nào, khác với màn khoá tự động renderUpgradeScreen()
// (chỉ hiện khi bấm vào đúng route premium mà chưa trả phí). Tái dùng 3 ô icon lợi ích rút gọn (nợ/tài sản/kiểm soát — bản chữ dài tcBenefitsHtml() vẫn dùng ở màn khoá) + tcPaymentCardHtml()/bindTcPaymentCard() từ
// app-shell.js (không lặp code) — LUÔN hiện lợi ích TRƯỚC thẻ QR (góp ý Quỳnh 2026-08-24: đưa STK
// ra trước khi người chưa hiểu tính năng gì dễ giống vội/đáng ngờ).
function render(container, ctx){
  const p = ctx.profile;
  const alreadyPaid = !!(p && p.tc_has_paid);

  function draw(){
    container.innerHTML = `
      <div style="text-align:center;margin-bottom:14px;">
        <div style="font-size:52px;line-height:1.1;">${alreadyPaid?'🎉':'🔓'}</div>
        <div style="font-size:22px;font-weight:800;margin-top:6px;">${alreadyPaid?'Đã mở khoá trọn đời':'Mở khoá TRỌN ĐỜI'}</div>
        <div style="font-size:16px;color:var(--ink-soft);margin-top:4px;">${alreadyPaid?'Cảm ơn bạn đã đồng hành 💛':'Trả 1 lần · dùng mãi mãi'}</div>
      </div>
      ${alreadyPaid ? `
        <div class="card" style="max-width:460px;margin:0 auto;text-align:center;font-size:17px;font-weight:600;">✅ Toàn bộ tính năng đã mở</div>
      ` : `
        <div class="card" style="max-width:460px;margin:0 auto;">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:16px;text-align:center;">
            ${[['💳','Trả nợ nhanh, bớt lãi'],['📈','Tài sản ròng tăng đều'],['🎯','Kiểm soát dòng tiền']].map(([ic,t])=>`<div style="background:var(--accent-soft);border-radius:16px;padding:12px 4px;"><div style="font-size:30px;">${ic}</div><div style="font-size:15px;font-weight:700;line-height:1.25;margin-top:4px;">${t}</div></div>`).join('')}
          </div>
          ${tcPaymentCardHtml()}
        </div>
      `}
    `;
    // Gọi renderApp() (không phải draw() cục bộ) sau khi tải lại hồ sơ — ctx.profile ở closure này
    // là ảnh chụp lúc render() được gọi, sẽ CŨ nếu chỉ vẽ lại cục bộ; renderApp() dựng lại từ
    // AppState.profile mới nhất, tự nhiên hiện đúng trạng thái đã trả phí nếu vừa kích hoạt xong.
    if(!alreadyPaid) bindTcPaymentCard(container, renderApp);
  }

  draw();
}
window.Modules = window.Modules || {};
window.Modules['nang-cap'] = { title:'Nâng Cấp', render };
})();
