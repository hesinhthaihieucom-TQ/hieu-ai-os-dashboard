// Chọn cửa: chỉ mở nhánh khách bấm. Link cũ (#s-hanh...) và bài test vẫn phải mở đúng nhánh.
(function () {
  var sec = document.getElementById('branches');
  if (!sec) return;
  sec.classList.add('js-doors');
  function open(id) {
    sec.querySelectorAll('.branch').forEach(function (b) { b.classList.toggle('open', b.id === id); });
    sec.querySelectorAll('.door').forEach(function (d) { d.setAttribute('aria-pressed', d.dataset.b === id); });
  }
  sec.querySelectorAll('.door').forEach(function (d) {
    d.addEventListener('click', function () {
      open(d.dataset.b);
      document.getElementById(d.dataset.b).scrollIntoView({ block: 'start' });
    });
  });
  // bắt ở pha capture để nhánh hiện ra trước khi trình duyệt cuộn tới neo
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#s-"]');
    if (a) open(a.getAttribute('href').slice(1));
  }, true);
  if (/^#s-/.test(location.hash)) { open(location.hash.slice(1)); var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
// Số chạy đếm khi lướt tới; kết thúc luôn đúng chữ gốc trong HTML
(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var el = e.target, end = el.textContent, to = +el.dataset.to, dec = +el.dataset.dec || 0, t0;
      requestAnimationFrame(function step(t) {
        t0 = t0 || t;
        var k = Math.min(1, (t - t0) / 900);
        el.textContent = k === 1 ? end : (to * (1 - Math.pow(1 - k, 3))).toLocaleString('vi-VN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + el.dataset.suf;
        if (k < 1) requestAnimationFrame(step);
      });
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('.nums b[data-to]').forEach(function (b) { io.observe(b); });
})();

// Menu điện thoại, link sang bằng chứng đúng nhánh, và bài test dẫn sang trang sản phẩm
(function () {
  var b = document.querySelector('.burger'), m = document.getElementById('menu');
  if (b) b.addEventListener('click', function () { b.setAttribute('aria-expanded', m.classList.toggle('open')); });
  // Bấm mục trỏ vào chính trang đang mở thì trang không tải lại, phải tự đóng menu
  if (b) m.addEventListener('click', function (e) { if (e.target.closest('a')) { m.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); } });
  var tab = new URLSearchParams(location.search).get('tab');
  if (tab && document.getElementById('panel-' + tab)) proofSwitch(tab);
  window.addEventListener('hashchange', function () {
    var d = document.querySelector('.door[data-b="' + location.hash.slice(1) + '"]');
    if (d) d.click();
  });
})();

// Link cũ kiểu hesinhthaihieu.com/#s-kenh (trước khi tách nhiều trang) vẫn phải tới đúng chỗ
(function () {
  if (!/^\/(he-sinh-thai-hieu\/?)?$/.test(location.pathname)) return;
  var cu = { '#branches': 'san-pham', '#s-hanh': 'san-pham#s-hanh', '#s-manh': 'san-pham#s-manh', '#s-kenh': 'san-pham#s-kenh', '#proof': 'ket-qua', '#story': 'cau-chuyen', '#tailieu': 'qua-tang', '#hocvien': 'qua-tang#hocvien', '#ctv': 'cong-tac-vien' };
  if (cu[location.hash]) location.replace('/he-sinh-thai-hieu/' + cu[location.hash]);
})();

// Đếm khách: chỉ gửi "việc gì, ở trang nào". Không cookie, không thông tin cá nhân. Lỗi thì bỏ qua.
(function () {
  if (!/(hesinhthaihieu\.com|vercel\.app)$/.test(location.hostname) || navigator.webdriver) return;
  var t = location.pathname.replace(/\/+$/, '').split('/').pop().replace(/\.html$/, '');
  if (!t || t === 'he-sinh-thai-hieu' || t === 'index') t = 'trang-chu';
  function dem(s) {
    var body = JSON.stringify({ s: s, t: t });
    if (!(navigator.sendBeacon && navigator.sendBeacon('/he-sinh-thai-hieu/api/web-dem', body))) {
      fetch('/he-sinh-thai-hieu/api/web-dem', { method: 'POST', body: body, keepalive: true }).catch(function () {});
    }
  }
  dem('xem');
  var mo = window.quizOpen;
  window.quizOpen = function () { dem('test_mo'); mo(); };
  var overlay = document.getElementById('quizOverlay');
  var kq = overlay && overlay.querySelector('.quiz-step[data-step="result"]');
  if (kq) new MutationObserver(function () { if (kq.classList.contains('active')) dem('test_xong'); }).observe(kq, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="https://zalo.me/"]');
    if (a) dem('zalo');
  }, true);
})();
