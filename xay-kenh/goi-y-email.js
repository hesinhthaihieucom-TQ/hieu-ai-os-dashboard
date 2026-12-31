// Nhắc khách khi gõ sai đuôi email (31/12/2026: 7 khách gõ gmail.come, gmail.con, gmai.com… nên không nhận được thư).
// Chỉ gợi ý, không chặn đăng ký. Bắt sự kiện ở document nên ô email vẽ sau bằng JS cũng được nhắc.
(function () {
  var SAI = /@(\d*)(gmail\.co|gmail\.con|gmail\.cok|gmail\.cm|gmail\.om|gmail\.come|gmail\.comm|gmail\.vn|gmail\.com\.vn|gmai\.com|gmal\.com|gmial\.com|gamil\.com|gmil\.com|gnail\.com|gmaill\.com|gmailcom|gmail)$/i;
  function goiY(v) {
    var m = SAI.exec(v);
    // "ten@1993gmail.com": số bị lạc sang sau chữ @
    var lac = /@(\d+)gmail\.com$/i.exec(v);
    if (lac) return v.replace(/@\d+gmail\.com$/i, lac[1] + '@gmail.com');
    return m ? v.slice(0, m.index) + m[1] + '@gmail.com' : '';
  }
  function kiem(o) {
    var cu = o.nextElementSibling;
    if (cu && cu.className === 'goi-y-email') cu.remove();
    var dung = goiY(o.value.trim());
    if (!dung) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'goi-y-email';
    b.style.cssText = 'display:block;width:100%;text-align:left;margin:4px 0 10px;padding:10px 12px;border:1px solid #F59E0B;border-radius:10px;background:#FEF3C7;color:#92400E;font:600 15px/1.4 inherit;cursor:pointer';
    b.textContent = 'Ý bạn là ' + dung + '? Bấm để sửa';
    b.onclick = function () { o.value = dung; o.dispatchEvent(new Event('input', { bubbles: true })); o.dispatchEvent(new Event('change', { bubbles: true })); b.remove(); };
    o.parentNode.insertBefore(b, o.nextSibling);
  }
  document.addEventListener('focusout', function (e) { var o = e.target; if (o && o.tagName === 'INPUT' && o.type === 'email') kiem(o); });
  if (typeof module !== 'undefined') module.exports = goiY;
})();
