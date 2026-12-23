/* Hiểu Mệnh — giao diện: form, hiển thị kết quả, lưu tự động, chia sẻ, ảnh, hướng dẫn. */
(function () {
  'use strict';
  var H = window.HuyenHoc, C = window.HM, KEY = 'hm-form';
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function ul(a) { return '<ul class="tick">' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function tags(a, cls) { return '<div class="tags">' + a.map(function (x) { return '<span class="tag ' + (cls || '') + '">' + esc(x) + '</span>'; }).join('') + '</div>'; }
  function more(title, inner, open) { return '<details class="more"' + (open ? ' open' : '') + '><summary>' + esc(title) + '</summary><div class="inner">' + inner + '</div></details>'; }
  function dom(rows) { return window.HMV.tiles(rows); }
  function pName(p) { return p ? p.ten : '—'; }

  /* ---------- Form ---------- */
  var dSel = $('f-d'), mSel = $('f-m'), ySel = $('f-y'), hSel = $('f-h');
  (function fill() {
    var i, o = '<option value="">Ngày</option>'; for (i = 1; i <= 31; i++) o += '<option>' + i + '</option>'; dSel.innerHTML = o;
    o = '<option value="">Tháng</option>'; for (i = 1; i <= 12; i++) o += '<option value="' + i + '">Tháng ' + i + '</option>'; mSel.innerHTML = o;
    o = '<option value="">Năm</option>'; var cy = new Date().getFullYear(); for (i = cy; i >= 1925; i--) o += '<option>' + i + '</option>'; ySel.innerHTML = o;
    o = '<option value="">Không rõ giờ sinh</option>';
    for (i = 0; i < 12; i++) { var z = (i * 2 + 23) % 24; o += '<option value="' + (i === 0 ? 0 : i * 2) + '">' + H.CHI[i] + ' (' + ['23h–1h', '1h–3h', '3h–5h', '5h–7h', '7h–9h', '9h–11h', '11h–13h', '13h–15h', '15h–17h', '17h–19h', '19h–21h', '21h–23h'][i] + ')</option>'; }
    hSel.innerHTML = o;
    $('yr').textContent = new Date().getFullYear();
  })();

  function read() {
    var g = document.querySelector('input[name=g]:checked');
    var jb = document.querySelector('input[name=job]:checked'), st = document.querySelector('input[name=st]:checked'), fm = []; document.querySelectorAll('input[name=fam]:checked').forEach(function (x) { fm.push(x.value); });
    return { name: $('f-name').value.trim(), d: dSel.value, m: mSel.value, y: ySel.value, h: hSel.value, g: g ? g.value : 'nu', job: jb ? jb.value : '', st: st ? st.value : '', fam: fm };
  }
  function save(done) { try { var v = read(); v.done = done ? 1 : 0; localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function restore() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!v) return null;
      $('f-name').value = v.name || ''; dSel.value = v.d || ''; mSel.value = v.m || ''; ySel.value = v.y || ''; hSel.value = v.h || '';
      var r = document.querySelector('input[name=g][value=' + (v.g || 'nu') + ']'); if (r) r.checked = true;
      ['job', 'st'].forEach(function (n) { var x = v[n] && document.querySelector('input[name=' + n + '][value=' + v[n] + ']'); if (x) x.checked = true; });
      (v.fam || []).forEach(function (f) { var x = document.querySelector('input[name=fam][value=' + f + ']'); if (x) x.checked = true; });
      return v;
    } catch (e) { return null; }
  }
  ['f-name', 'f-d', 'f-m', 'f-y', 'f-h'].forEach(function (id) { $(id).addEventListener('change', function () { save(false); }); });
  $('f-name').addEventListener('input', function () { save(false); });
  document.querySelectorAll('input[name=job],input[name=st],input[name=fam]').forEach(function (r) { r.addEventListener('change', function () { save(false); }); });
  document.querySelectorAll('input[name=g]').forEach(function (r) { r.addEventListener('change', function () { save(false); }); });

  var LAST = null;

  $('lookup').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = read(), err = $('f-err'); err.textContent = '';
    if (v.name.length < 2) { err.textContent = 'Bạn nhập giúp mình họ và tên nhé.'; $('f-name').focus(); return; }
    if (!v.d || !v.m || !v.y) { err.textContent = 'Bạn chọn đủ ngày, tháng, năm sinh nhé.'; return; }
    var dt = new Date(+v.y, +v.m - 1, +v.d);
    if (dt.getMonth() !== +v.m - 1 || dt.getDate() !== +v.d) { err.textContent = 'Ngày ' + v.d + '/' + v.m + '/' + v.y + ' không có thật, bạn kiểm tra lại giúp mình.'; return; }
    if (dt > new Date()) { err.textContent = 'Ngày sinh đang ở tương lai, bạn kiểm tra lại nhé.'; return; }
    save(true);
    show(v, true);
  });

  function show(v, scroll) {
    var R = H.analyze({ fullName: v.name, day: v.d, month: v.m, year: v.y, hour: v.h === '' ? null : v.h, gender: v.g, today: new Date() });
    LAST = { v: v, R: R };
    render(v, R);
    $('ket-qua').classList.add('show');
    if (scroll) setTimeout(function () { $('ket-qua').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }

  /* ---------- Kết quả ---------- */
  function render(v, R) {
    var T = R.thanSo, L = R.amLich;
    $('r-name').textContent = v.name;
    $('r-sub').textContent = 'Sinh ' + pad(v.d) + '/' + pad(v.m) + '/' + v.y + ' (âm lịch ' + pad(L.day) + '/' + pad(L.month) + (L.leap ? ' nhuận' : '') + ' năm ' + R.canChi.nam.ten + ') · Mệnh ' + R.napAm.ten + ' · Cung ' + R.cungHoangDao.ten;
    var S = C.SO[T.duongDoi], N = C.NAM_CA_NHAN[T.namCaNhan];
    $('r-message').innerHTML = '<span class="eyebrow">Lời nhắn dành cho bạn</span><h3>Bạn là "' + esc(S.ten) + '", tuổi ' + esc(R.conGiap.ten) + ', mệnh ' + esc(R.napAm.hanh) + '</h3>' +
      '<div class="msg-badges"><span>✦ Đường đời ' + T.duongDoi + '</span><span>🐾 Tuổi ' + esc(R.conGiap.ten) + '</span><span>☯ ' + esc(R.napAm.ten) + '</span><span>☾ ' + esc(R.cungHoangDao.ten) + '</span></div>' +
      '<p>' + window.HMV.rich(S.tomTat) + ' Năm nay (' + esc(R.namNay.canChi) + ') bạn đang ở <b>' + esc(N.ten.toLowerCase()) + '</b>: ' + window.HMV.rich(N.tomTat.toLowerCase()) + '</p>' +
      '<div class="msg3"><div><span>✨</span><div><b>Điều giúp bạn tỏa sáng</b><p>' + window.HMV.rich(S.manh[0]) + '</p></div></div><div><span>⚠️</span><div><b>Điều cần để ý nhất</b><p>' + window.HMV.rich(S.thach[0]) + '</p></div></div><div><span>✅</span><div><b>Việc nên làm đầu tiên</b><p>' + window.HMV.rich(S.nenLam[0]) + '</p></div></div></div>';
    $('sec-doi-ban').innerHTML = window.HMK.secDoiBan(R, v);
    $('sec-than-so').innerHTML = window.HMK.secThanSo(R);
    $('sec-tu-vi').innerHTML = window.HMK.secTuVi(R);
    $('sec-hoang-dao').innerHTML = window.HMK.secHoangDao(R);
    $('sec-nang-luong').innerHTML = window.HMK.secNangLuong(R);
    $('sec-nam-nay').innerHTML = window.HMK.secNamNay(R);
    $('sec-ke-hoach').innerHTML = window.HMK.secKeHoach(R);
    window.HMV.deemojiDom($('ket-qua'));
    foldLong();
  }

  /* Đoạn dài thu gọn (Đọc thêm) — chỉ áp cho đoạn trong thẻ, ngoài mục đã gập */
  function foldLong() {
    document.querySelectorAll('#ket-qua .card > p, #ket-qua .num-card > p, #ket-qua .num-card.big > div > p').forEach(function (p) {
      if (p.closest('details') || p.classList.contains('note') || p.dataset.fold || p.closest('.message')) return;
      if (p.textContent.length < 230) return;
      p.dataset.fold = 1; p.classList.add('gon');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'gon-btn'; b.textContent = 'Đọc thêm ▾';
      b.onclick = function () { var o = p.classList.toggle('gon'); b.textContent = o ? 'Đọc thêm ▾' : 'Thu gọn ▴'; };
      p.insertAdjacentElement('afterend', b);
    });
  }

  /* ---------- Kiến thức + FAQ ---------- */
  $('trio').innerHTML = C.TIEP_THEO.map(function (t, i) { return '<div class="card"><div class="icon">' + ['✦', '☯', '☾'][i] + '</div><h3>' + esc(t[0]) + '</h3><p class="muted">' + esc(t[1]) + '</p></div>'; }).join('');
  C.FAQ.push(['Vì sao mình đọc thấy "rất đúng"?', 'Phần lớn do hiệu ứng Barnum (Forer, 1948): những mô tả đủ rộng thì ai cũng thấy đúng với mình. Chưa có bằng chứng thực nghiệm cho thấy thần số học dự đoán được tính cách hay tương lai. Giá trị thật của nó là một tấm gương tự vấn để gọi tên thói quen và điểm mù. Hãy lấy điều đúng với bạn, bỏ điều không đúng.']);
  $('faq').innerHTML = C.FAQ.map(function (f) { return '<details class="faq"><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>'; }).join('');

  /* ---------- Chia sẻ, sao chép, ảnh ---------- */
  function summary() {
    if (!LAST) return '';
    var R = LAST.R, T = R.thanSo, S = C.SO[T.duongDoi];
    return LAST.v.name + ' · Đường đời ' + T.duongDoi + ' (' + S.ten + ') · Tuổi ' + R.conGiap.ten + ' · Mệnh ' + R.napAm.ten + ' · Cung ' + R.cungHoangDao.ten + ' · Năm cá nhân ' + T.namCaNhan + '. Xem bản đồ của bạn: ' + location.href.split('#')[0];
  }
  $('opt-toggle').onclick = function () { $('opt').classList.toggle('open'); };
  $('btn-copy').onclick = function () { var t = summary(), b = this; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = 'Đã sao chép'; }, function () { prompt('Sao chép tóm tắt:', t); }); };
  $('btn-share').onclick = function () {
    var d = { title: document.title, text: 'Mình vừa xem bản đồ năng lượng ở Hiểu Mệnh, bạn thử nhé!', url: location.href.split('#')[0] };
    if (navigator.share) navigator.share(d).catch(function () {}); else { navigator.clipboard && navigator.clipboard.writeText(d.url); this.textContent = 'Đã chép link'; }
  };
  $('btn-reset').onclick = function () { $('ket-qua').classList.remove('show'); save(false); window.scrollTo({ top: 0, behavior: 'smooth' }); $('f-name').focus(); };

  $('btn-img').onclick = function () {
    if (!LAST) return;
    var b = this; b.textContent = 'Đang vẽ ảnh…';
    (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 60px "Be Vietnam Pro"'), document.fonts.load('500 30px "Be Vietnam Pro"')]) : Promise.resolve()).catch(function () {}).then(function () {
      var url = drawCard(); b.textContent = 'Lưu ảnh kết quả';
      var a = document.createElement('a'); a.href = url; a.download = 'hieu-menh-' + H.normalizeName(LAST.v.name).toLowerCase().replace(/\s+/g, '-') + '.png'; document.body.appendChild(a); a.click(); a.remove();
    });
  };
  function wrap(ctx, text, x, y, maxW, lh) { var w = text.split(' '), line = '', yy = y; w.forEach(function (word) { var t = line ? line + ' ' + word : word; if (ctx.measureText(t).width > maxW && line) { ctx.fillText(line, x, yy); line = word; yy += lh; } else line = t; }); ctx.fillText(line, x, yy); return yy; }
  function drawCard() {
    var R = LAST.R, T = R.thanSo, S = C.SO[T.duongDoi], cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; var c = cv.getContext('2d');
    var g = c.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, '#6D35D9'); g.addColorStop(.62, '#D2358A'); g.addColorStop(1, '#FFB38A'); c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.arc(960, 140, 300, 0, 7); c.fill(); c.beginPath(); c.arc(80, 1260, 260, 0, 7); c.fill();
    c.textAlign = 'center'; c.fillStyle = '#fff'; var F = '"Be Vietnam Pro",sans-serif';
    c.font = '700 34px ' + F; c.fillText('HIỂU MỆNH · BẢN ĐỒ NĂNG LƯỢNG', 540, 110);
    c.font = '800 70px ' + F; var nm = LAST.v.name; while (c.measureText(nm).width > 940 && c.font.indexOf('px') > 0) { c.font = '800 ' + (parseInt(c.font.match(/(\d+)px/)[1], 10) - 4) + 'px ' + F; } c.fillText(nm, 540, 215);
    c.font = '500 32px ' + F; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText('Sinh ' + pad(LAST.v.d) + '/' + pad(LAST.v.m) + '/' + LAST.v.y, 540, 270);
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect ? c.roundRect(340, 330, 400, 400, 90) : c.rect(340, 330, 400, 400); c.fill();
    c.fillStyle = '#6D35D9'; c.font = '800 250px ' + F; c.fillText(String(T.duongDoi), 540, 600);
    c.font = '700 30px ' + F; c.fillText('SỐ ĐƯỜNG ĐỜI', 540, 690);
    c.fillStyle = '#fff'; c.font = '800 58px ' + F; c.fillText(S.ten, 540, 830);
    c.font = '500 34px ' + F; wrap(c, S.tomTat, 540, 895, 860, 48);
    var items = [['Con giáp', R.conGiap.ten], ['Bản mệnh', R.napAm.ten], ['Cung', R.cungHoangDao.ten], ['Năm cá nhân', String(T.namCaNhan)]];
    items.forEach(function (it, i) { var x = 140 + i * 267; c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.roundRect ? c.roundRect(x - 120, 1050, 240, 150, 28) : c.rect(x - 120, 1050, 240, 150); c.fill(); c.fillStyle = '#fff'; c.font = '500 24px ' + F; c.fillText(it[0], x, 1100); c.font = '800 30px ' + F; var t = it[1]; while (c.measureText(t).width > 220 && t.length > 4) t = t.slice(0, -1); c.fillText(t, x, 1150); });
    c.font = '600 28px ' + F; c.fillStyle = 'rgba(255,255,255,.95)'; c.fillText('Tra cứu miễn phí tại ' + location.host + location.pathname.replace(/index\.html$/, ''), 540, 1290);
    return cv.toDataURL('image/png');
  }

  /* ---------- Hướng dẫn (tour) ---------- */
  var tourSteps = [], ti = 0;
  function buildTour() {
    tourSteps = [
      ['#f-name', 'Bước 1: nhập họ tên khai sinh, có dấu. Tên dùng để tính các chỉ số Sứ mệnh, Linh hồn, Nhân cách.'],
      ['.row3', 'Bước 2: chọn ngày sinh dương lịch. Đây là dữ liệu quan trọng nhất.'],
      ['#f-h', 'Giờ sinh không bắt buộc. Không rõ thì bỏ trống, vẫn xem được gần như đủ.'],
      ['.gender', 'Giới tính dùng cho Cung phi và Sao hạn.'],
      ['#lookup button[type=submit]', 'Bấm để xem luận giải. Kết quả hiện ngay bên dưới và tự lưu cho lần sau.']
    ];
    if ($('ket-qua').classList.contains('show')) tourSteps.push(['#r-tabs', 'Chạm tên mục để nhảy nhanh. Mỗi mục có phần "Đọc luận giải chi tiết" để mở rộng.'], ['#btn-img', 'Lưu ảnh kết quả hoặc chia sẻ cho người thân ở đây.']);
  }
  function tourShow() {
    var s = tourSteps[ti], el = document.querySelector(s[0]), hole = $('tour-hole'), tip = $('tour-tip');
    if (!el) { tourNext(); return; }
    el.scrollIntoView({ block: 'center', behavior: 'instant' in window ? 'instant' : 'auto' });
    setTimeout(function () {
      var r = el.getBoundingClientRect();
      hole.style.cssText = 'left:' + (r.left - 6) + 'px;top:' + (r.top - 6) + 'px;width:' + (r.width + 12) + 'px;height:' + (r.height + 12) + 'px';
      tip.innerHTML = '<p>' + esc(s[1]) + '</p><div class="row"><button class="btn ghost" id="t-skip" type="button">Bỏ qua</button><button class="btn" id="t-next" type="button">' + (ti === tourSteps.length - 1 ? 'Xong' : 'Tiếp (' + (ti + 1) + '/' + tourSteps.length + ')') + '</button></div>';
      var below = r.bottom + 190 < innerHeight; tip.style.top = below ? (r.bottom + 16) + 'px' : Math.max(10, r.top - 170) + 'px';
      $('t-skip').onclick = tourEnd; $('t-next').onclick = tourNext;
    }, 60);
  }
  function tourNext() { ti++; if (ti >= tourSteps.length) tourEnd(); else tourShow(); }
  function tourEnd() { $('tour').classList.remove('on'); try { localStorage.setItem('hm-tour', '1'); } catch (e) {} }
  $('tour-btn').onclick = function () { buildTour(); ti = 0; $('tour').classList.add('on'); tourShow(); };

  /* ---------- Mở lại: khôi phục dữ liệu đã nhập ---------- */
  var v0 = restore();
  if (v0 && v0.done && v0.name && v0.d && v0.m && v0.y) show(v0, false);
})();
