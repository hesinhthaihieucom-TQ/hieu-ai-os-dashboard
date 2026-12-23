/* Hiểu Mệnh — khóa luận giải: mỗi phần cho đọc một đoạn đầu, phần còn lại mở khóa 199.000đ cho từng bộ thông tin (họ tên + ngày sinh).
   Chỉ gửi lên máy chủ MÃ BĂM sha256 của họ tên + ngày sinh, không gửi tên hay ngày sinh. Chủ trang vào bằng link riêng ?mo=<khóa> (so với mã băm bên dưới). */
(function () {
  var PRICE = 199000, OWNER_HASH = '46f89cf5d2e03efb4031a71c45abf557a730629a38809f729b9c20666638fd60';
  var BANK = { code: 'vietinbank', account: '199339288888', name: 'LE TU QUYNH' }, ZALO = '0866849193';
  var FREE = { 'sec-than-so': 3, 'sec-la-so': 3, 'sec-ban-do-sao': 3, 'sec-ban-do-so': 3, 'sec-tu-vi': 3, 'sec-hoang-dao': 3, 'sec-nang-luong': 3, 'sec-nam-nay': 3, 'sec-ke-hoach': 1 }; // số khối đọc thử ở khu đầu của từng phần
  var S = { hash: '', paid: false, owner: false, ref: '', timer: null };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, '.') + 'đ'; }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function sha(txt) {
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function (b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); });
    }
    var h = 0, i; for (i = 0; i < txt.length; i++) h = (Math.imul(h, 31) + txt.charCodeAt(i)) | 0; var x = (h >>> 0).toString(16); return Promise.resolve((x + '0'.repeat(64)).slice(0, 64));
  }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; }

  /* chủ trang: ?mo=<khóa> khớp mã băm thì nhớ trên máy này */
  (function () {
    try {
      var m = /[?&]mo=([^&#]+)/.exec(location.search);
      if (m) sha(decodeURIComponent(m[1])).then(function (h) { if (h === OWNER_HASH) { ls('hm-owner', '1'); ls('hm-owner-key', decodeURIComponent(m[1])); history.replaceState(null, '', location.pathname + location.hash); if (window.HMApp) window.HMApp.rerender(); } });
    } catch (e) {}
    S.owner = ls('hm-owner') === '1';
  })();

  function prime(v) {
    S.owner = ls('hm-owner') === '1';
    return sha(norm(v.name) + '|' + (+v.d) + '|' + (+v.m) + '|' + (+v.y)).then(function (h) {
      S.hash = h; S.paid = ls('hm-paid-' + h) === '1';
      if (!S.paid && !S.owner) check(false);
    }).catch(function () {});
  }
  function check(fromPoll) {
    if (!S.hash) return Promise.resolve(false);
    return fetch('api/hieumenh-status?hash=' + S.hash, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.paid && !S.paid) { S.paid = true; ls('hm-paid-' + S.hash, '1'); closePay(); if (window.HMApp) window.HMApp.rerender(); toast('Đã mở khóa. Chúc bạn đọc vui.'); }
      return !!(j && j.paid);
    }).catch(function () { return false; });
  }
  function unlocked() { return S.owner || S.paid; }

  function titleOf(el) {
    var h = el.querySelector('.ct, h4, h3, .co-h, .lp-t h4'); var t = (h ? h.textContent : el.textContent) || '';
    t = t.replace(/\s+/g, ' ').trim(); return t.length > 46 ? t.slice(0, 45).trim() + '…' : t;
  }
  function lockBox(titles) {
    var shown = titles.slice(0, 7), more = titles.length - shown.length;
    var w = document.createElement('div'); w.className = 'more-w';
    w.innerHTML = '<button type="button" class="more-b" data-more>Đọc thêm</button>' +
      '<div class="lockbox"><div class="lb-i">' + window.HMV.ico('lock', 26) + '</div><b>Còn ' + titles.length + ' mục chi tiết</b>' +
      '<ul>' + shown.map(function (t) { return '<li>' + window.HMV.ico('lock', 14) + '<span>' + esc(t) + '</span></li>'; }).join('') + '</ul>' + (more > 0 ? '<p class="lb-m">và ' + more + ' mục nữa</p>' : '') +
      '<button type="button" class="lb-b" data-unlock>Mở khóa trọn bộ ' + money(PRICE) + '</button><small>Một lần cho bộ thông tin này, đọc lại bất cứ lúc nào.</small></div>';
    return w;
  }
  function lockBlocks(blocks, keep) {
    var locked = blocks.slice(keep); locked.forEach(function (b) { b.classList.add('lk'); });
    return locked.map(titleOf).filter(function (t) { return t && t.length > 2; });
  }
  /* gọi sau khi app.js dựng xong các khu (zonify) */
  function run() {
    document.querySelectorAll('#ket-qua .more-w, #ket-qua .lk-flag').forEach(function (n) { n.remove(); });
    document.querySelectorAll('#ket-qua .lk').forEach(function (n) { n.classList.remove('lk'); });
    document.querySelectorAll('#ket-qua .sz.lkz').forEach(function (n) { n.classList.remove('lkz'); });
    var kr = $('ket-qua'); kr.classList.toggle('is-locked', !unlocked());
    if (unlocked()) { hubBanner(); return; }
    Object.keys(FREE).forEach(function (id) {
      var sec = $(id); if (!sec || !sec.innerHTML.trim()) return;
      var zones = [].slice.call(sec.querySelectorAll(':scope > .sz'));
      if (zones.length) {
        zones.forEach(function (z, i) {
          var blocks = [].slice.call(z.children).filter(function (c) { return !c.classList.contains('sz-h') && !c.classList.contains('nx'); });
          var titles = lockBlocks(blocks, i === 0 ? FREE[id] : (FREE[id] > 0 ? 2 : 0));
          if (titles.length) { var nx = z.querySelector(':scope > .nx'); z.insertBefore(lockBox(titles), nx || null); }
        });
      } else {
        var blocks = [].slice.call(sec.children).filter(function (c) { return !c.classList.contains('sh') && !c.classList.contains('nx'); });
        var titles = lockBlocks(blocks, FREE[id]);
        if (titles.length) { var nx2 = sec.querySelector(':scope > .nx'); sec.insertBefore(lockBox(titles), nx2 || null); }
      }
    });
    hubBanner();
  }
  function hubBanner() {
    var hub = $('hub'); if (!hub) return; var old = hub.querySelector('.hub-lock'); if (old) old.remove();
    if (unlocked()) { if (S.owner && !S.paid) { var o = document.createElement('div'); o.className = 'hub-lock own'; o.innerHTML = '<b>Chế độ chủ trang</b><span>Bạn đang đọc được toàn bộ, không cần mở khóa.</span>'; hub.insertBefore(o, hub.firstChild); } return; }
  }

  /* hộp thanh toán */
  function openPay() {
    var p = $('pay'); if (!p) return; p.classList.add('on'); document.body.classList.add('pay-open');
    $('pay-body').innerHTML = '<p class="pay-w">Đang tạo mã chuyển khoản…</p>';
    fetch('api/hieumenh-order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ hash: S.hash }) }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.paid) { check(false); return; }
      if (!j || !j.ref) throw new Error('no ref');
      S.ref = j.ref; showQr(j.ref);
      clearInterval(S.timer); var n = 0; S.timer = setInterval(function () { if (++n > 225) { clearInterval(S.timer); return; } check(true); }, 4000);
    }).catch(function () {
      $('pay-body').innerHTML = '<p class="pay-w">Chưa tạo được mã chuyển khoản. Bạn thử lại sau ít phút hoặc nhắn Zalo <b>' + ZALO + '</b> để Quỳnh mở khóa giúp.</p><button class="lb-b" type="button" data-unlock>Thử lại</button>';
    });
  }
  function showQr(ref) {
    var content = 'SEVQR HMN' + ref, qr = 'https://img.vietqr.io/image/' + BANK.code + '-' + BANK.account + '-compact2.png?amount=' + PRICE + '&addInfo=' + encodeURIComponent(content) + '&accountName=' + encodeURIComponent(BANK.name);
    $('pay-body').innerHTML = '<img class="pay-qr" alt="Mã QR chuyển khoản" src="' + qr + '">' +
      '<dl class="pay-d"><div><dt>Ngân hàng</dt><dd>VietinBank</dd></div><div><dt>Số tài khoản</dt><dd>' + BANK.account + ' <button type="button" data-copy="' + BANK.account + '">Sao chép</button></dd></div><div><dt>Chủ tài khoản</dt><dd>' + BANK.name + '</dd></div><div><dt>Số tiền</dt><dd>' + money(PRICE) + '</dd></div><div><dt>Nội dung</dt><dd><b>' + content + '</b> <button type="button" data-copy="' + content + '">Sao chép</button></dd></div></dl>' +
      '<p class="pay-n">Chuyển đúng số tiền và đúng nội dung. Trang tự mở khóa sau khoảng 10 đến 60 giây khi tiền về.</p>' +
      '<button class="lb-b" type="button" id="pay-chk">Mình đã chuyển rồi</button><p class="pay-s" id="pay-s"></p>' +
      '<small class="pay-f">Chưa mở được? Nhắn Zalo ' + ZALO + ' kèm nội dung chuyển khoản. Mình chỉ lưu mã băm của họ tên và ngày sinh, không lưu tên hay ngày sinh thật.</small>';
  }
  function closePay() { var p = $('pay'); if (p) p.classList.remove('on'); document.body.classList.remove('pay-open'); clearInterval(S.timer); }
  function toast(t) { var d = document.createElement('div'); d.className = 'hm-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.classList.add('on'); }, 20); setTimeout(function () { d.remove(); }, 4200); }

  document.addEventListener('click', function (e) {
    var mb = e.target.closest('[data-more]'); if (mb) { var w = mb.parentNode; w.classList.add('open'); var lb = w.querySelector('.lockbox'); setTimeout(function () { lb.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60); return; }
    var t = e.target.closest('[data-unlock]'); if (t) { e.preventDefault(); openPay(); return; }
    var c = e.target.closest('[data-copy]'); if (c) { var v = c.getAttribute('data-copy'); (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { c.textContent = 'Đã chép'; }).catch(function () { c.textContent = v; }); return; }
    if (e.target.id === 'pay-chk') { var s = $('pay-s'); s.textContent = 'Đang kiểm tra…'; check(false).then(function (ok) { if (!ok && s) s.textContent = 'Chưa thấy tiền về. Ngân hàng đôi khi chậm vài phút, bạn đợi chút rồi bấm lại nhé.'; }); return; }
    if (e.target.id === 'pay' || e.target.closest('[data-pay-close]')) closePay();
  });
  var runBase = run; run = function () { runBase(); if (window.HMDoc) window.HMDoc.hydrate(); };
  window.HMLock = { prime: prime, run: run, unlocked: unlocked, state: function () { return S; } };
})();
