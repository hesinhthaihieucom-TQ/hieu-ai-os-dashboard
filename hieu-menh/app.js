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
    o = '<option value="">Giờ (không rõ)</option>'; for (i = 0; i < 24; i++) o += '<option value="' + i + '">' + i + ' giờ</option>'; hSel.innerHTML = o;
    o = '<option value="">Phút</option>'; for (i = 0; i < 60; i++) o += '<option value="' + i + '">' + pad(i) + ' phút</option>'; $('f-mi').innerHTML = o;
    $('yr').textContent = new Date().getFullYear();
  })();

  function read() {
    var g = document.querySelector('input[name=g]:checked');
    var st = document.querySelector('input[name=st]:checked');
    return { name: $('f-name').value.trim(), d: dSel.value, m: mSel.value, y: ySel.value, h: hSel.value, mi: $('f-mi').value, cal: (document.querySelector('input[name=cal]:checked') || {}).value || 'duong', leap: $('f-leap').checked ? 1 : 0, g: g ? g.value : 'nu', job: $('f-job').value.trim(), st: st ? st.value : '', fam: $('f-fam').value.trim(), pl: $('f-pl').value, plt: $('f-plt').value };
  }
  /* ô nơi sinh hai tầng: chọn tỉnh thì ô huyện nạp đúng các quận huyện của tỉnh đó (dữ liệu trong geo-vn.js) */
  function fillPl() {
    var G = window.HM_GEO || [], t = $('f-plt').value, sel = $('f-pl'), html = '<option value="">Chọn quận, huyện</option>';
    if (t !== '' && G[+t]) {
      var P = G[+t];
      html = '<option value="' + P[1] + ',' + P[2] + '" data-c="1">Không rõ huyện (lấy trung tâm tỉnh)</option>' + P[3].map(function (d) { return '<option value="' + d[1] + ',' + d[2] + '">' + d[0] + '</option>'; }).join('');
    }
    sel.innerHTML = html;
  }
  (function () { var G = window.HM_GEO || [], s = $('f-plt'); s.insertAdjacentHTML('beforeend', G.map(function (p, i) { return '<option value="' + i + '">' + p[0].replace(/^(Tỉnh|Thành phố) /, '') + '</option>'; }).join('')); s.addEventListener('change', function () { fillPl(); save(false); }); })();
  function save(done) { try { var v = read(); v.done = done ? 1 : 0; localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function restore() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!v) return null;
      $('f-name').value = v.name || ''; dSel.value = v.d || ''; mSel.value = v.m || ''; ySel.value = v.y || ''; hSel.value = v.h || ''; $('f-mi').value = v.mi || ''; $('f-plt').value = v.plt || ''; fillPl(); $('f-pl').value = v.pl || '';
      var rc = document.querySelector('input[name=cal][value=' + (v.cal || 'duong') + ']'); if (rc) rc.checked = true; $('f-leap').checked = !!v.leap; toggleLeap();
      if (v.job || v.fam || v.st) $('extra').open = true;
      var r = document.querySelector('input[name=g][value=' + (v.g || 'nu') + ']'); if (r) r.checked = true;
      $('f-job').value = v.job || ''; $('f-fam').value = typeof v.fam === 'string' ? v.fam : '';
      var sx = v.st && document.querySelector('input[name=st][value=' + v.st + ']'); if (sx) sx.checked = true;
      return v;
    } catch (e) { return null; }
  }
  function toggleLeap() { var am = (document.querySelector('input[name=cal]:checked') || {}).value === 'am'; $('leap-w').hidden = !am; if (!am) $('f-leap').checked = false; }
  document.querySelectorAll('input[name=cal]').forEach(function (r) { r.addEventListener('change', function () { toggleLeap(); save(false); }); });
  $('f-leap').addEventListener('change', function () { save(false); });
  ['f-name', 'f-d', 'f-m', 'f-y', 'f-h', 'f-mi', 'f-pl', 'f-plt'].forEach(function (id) { $(id).addEventListener('change', function () { save(false); }); });
  $('f-name').addEventListener('input', function () { save(false); });
  document.querySelectorAll('input[name=st]').forEach(function (r) { r.addEventListener('change', function () { save(false); }); });
  ['f-job', 'f-fam'].forEach(function (id) { $(id).addEventListener('input', function () { save(false); }); });
  document.querySelectorAll('input[name=g]').forEach(function (r) { r.addEventListener('change', function () { save(false); }); });

  /* đổi ngày âm lịch người dùng chọn sang dương lịch (dò từng ngày vì engine chỉ có chiều dương sang âm) */
  function lunarToSolar(ld, lm, ly, leap) {
    var t = new Date(ly, 0, 10), end = new Date(ly + 1, 2, 1);
    for (; t < end; t.setDate(t.getDate() + 1)) {
      var q = H.solarToLunar(t.getDate(), t.getMonth() + 1, t.getFullYear());
      if (q.day === ld && q.month === lm && q.year === ly && !!q.leap === !!leap) return { d: t.getDate(), m: t.getMonth() + 1, y: t.getFullYear() };
    }
    return null;
  }
  function norm(v) {
    if (v.cal !== 'am') return v;
    var s = lunarToSolar(+v.d, +v.m, +v.y, !!v.leap); if (!s) return v;
    var n = {}; for (var k in v) n[k] = v[k];
    n.d = String(s.d); n.m = String(s.m); n.y = String(s.y); n.cal = 'duong'; n.leap = 0; n.ad = v.d; n.am = v.m; n.ay = v.y; return n;
  }
  var LAST = null;

  $('lookup').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = read(), err = $('f-err'); err.textContent = '';
    if (v.name.length < 2) { err.textContent = 'Bạn nhập giúp mình họ và tên nhé.'; $('f-name').focus(); return; }
    if (!v.d || !v.m || !v.y) { err.textContent = 'Bạn chọn đủ ngày, tháng, năm sinh nhé.'; return; }
    if (v.h === '' && v.mi !== '') { err.textContent = 'Bạn chọn giờ sinh trước, rồi mới chọn phút nhé.'; return; }
    if (v.cal === 'am') {
      var sv = lunarToSolar(+v.d, +v.m, +v.y, !!v.leap);
      if (!sv) { err.textContent = 'Ngày âm lịch ' + v.d + '/' + v.m + (v.leap ? ' nhuận' : '') + ' năm ' + v.y + ' không có thật, bạn kiểm tra lại (có thể tháng đó không nhuận, hoặc tháng chỉ có 29 ngày).'; return; }
      if (new Date(sv.y, sv.m - 1, sv.d) > new Date()) { err.textContent = 'Ngày sinh đang ở tương lai, bạn kiểm tra lại nhé.'; return; }
      save(true); show(v, true); return;
    }
    var dt = new Date(+v.y, +v.m - 1, +v.d);
    if (dt.getMonth() !== +v.m - 1 || dt.getDate() !== +v.d) { err.textContent = 'Ngày ' + v.d + '/' + v.m + '/' + v.y + ' không có thật, bạn kiểm tra lại giúp mình.'; return; }
    if (dt > new Date()) { err.textContent = 'Ngày sinh đang ở tương lai, bạn kiểm tra lại nhé.'; return; }
    save(true);
    show(v, true);
  });

  function show(v0, scroll) {
    var v = norm(v0);
    var R = H.analyze({ fullName: v.name, day: v.d, month: v.m, year: v.y, hour: v.h === '' ? null : v.h, gender: v.g, today: new Date() });
    var okG = v.g === 'nam' || v.g === 'nu';
    var plv = (v.pl || '21.03,105.85').split(','), plOpt = $('f-pl').options[$('f-pl').selectedIndex];
    var ptOpt = $('f-plt').options[$('f-plt').selectedIndex];
    v.plName = plOpt && v.pl && !plOpt.getAttribute('data-c') ? plOpt.text + (ptOpt && ptOpt.value ? ', ' + ptOpt.text : '') : (ptOpt && ptOpt.value ? ptOpt.text : 'Hà Nội');
    R.sao = window.HMSao ? window.HMSao.chart({ year: +v.y, month: +v.m, day: +v.d, hour: v.h === '' || v.h == null ? null : +v.h, minute: +v.mi || 0, lat: +plv[0], lon: +plv[1], tz: 7 }) : null;
    R.laSo = (window.HMTV && okG && v.h !== '' && v.h != null) ? window.HMTV.phanTich(window.HMTV.lapLaSo({ lunar: R.amLich, yearCanIdx: R.canChi.nam.canIdx, yearChiIdx: R.canChi.nam.chiIdx, hour: +v.h, gender: v.g })) : null;
    LAST = { v: v, R: R };
    if (scroll && route()) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} }
    var go = function () {
      render(v, R);
      $('ket-qua').classList.add('show');
      if (scroll) setTimeout(function () { $('ket-qua').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
    };
    if (window.HMLock) window.HMLock.prime(v).then(go, go); else go();
  }
  window.HMApp = { rerender: function () { if (LAST) { render(LAST.v, LAST.R); $('ket-qua').classList.add('show'); } } };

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
    $('sec-la-so').innerHTML = window.HMK.secLaSo(R, v);
    $('sec-ban-do-sao').innerHTML = window.HMK.secBanDoSao(R, v);
    $('sec-ban-do-so').innerHTML = window.HMK.secBanDoSo(R, v);
    $('sec-tu-vi').innerHTML = window.HMK.secTuVi(R);
    $('sec-hoang-dao').innerHTML = window.HMK.secHoangDao(R);
    $('sec-nang-luong').innerHTML = window.HMK.secNangLuong(R);
    $('sec-nam-nay').innerHTML = window.HMK.secNamNay(R);
    $('sec-ke-hoach').innerHTML = window.HMK.secKeHoach(R);
    window.HMV.deemojiDom($('ket-qua'));
    foldLong();
    zonify();
  }


  /* ---------- CHIA KHU: mỗi lần chỉ hiện một khu, khu lớn chia tiếp thành các khu nhỏ ---------- */
  var ZON = null, SUBS = {};
  /* nhận ra khu của từng khối theo chữ đầu khối (số khối thay đổi theo ngày sinh nên không dùng số thứ tự) */
  var SPLIT = {
    'sec-than-so': [['Tổng quan', /^$/], ['Đời thường', /ngoài đời thật|thấy đúng mấy câu|Việc nên làm trong 30 ngày/i], ['6 con số', /6 CON SỐ|Sáu con số|đánh nhau|Biểu đồ ngày sinh|cần bồi đắp/i], ['Năm và tháng', /NĂM CÁ NHÂN/i], ['Đỉnh cao', /mốc đổi giai đoạn|giai đoạn đỉnh cao/i], ['Chuyên sâu', /^\s*Luận giải chuyên sâu/]],
    'sec-la-so': [['Tổng quan', /^$/], ['Mệnh', /^\s*Cung Mệnh/],['Quan Lộc', /^\s*Cung Quan Lộc/],['Tài Bạch', /^\s*Cung Tài Bạch/],['Phu Thê', /^\s*Cung Phu Thê/],['Phụ Mẫu', /^\s*Cung Phụ Mẫu/],['Huynh Đệ', /^\s*Cung Huynh Đệ/],['Tử Tức', /^\s*Cung Tử Tức/],['Tật Ách', /^\s*Cung Tật Ách/],['Điền Trạch', /^\s*Cung Điền Trạch/],['Nô Bộc', /^\s*Cung Nô Bộc/],['Phúc Đức', /^\s*Cung Phúc Đức/],['Thiên Di', /^\s*Cung Thiên Di/], ['Năm nay', /^\s*Luận năm/], ['Lá số của bạn', /^\s*Bạn đã có sẵn/]],
    'sec-ban-do-sao': [['Tổng quan', /^$/], ['Mặt Trời', /^\s*Mặt Trời ở/], ['Mặt Trăng', /^\s*Mặt Trăng ở/], ['Cung Mọc', /^\s*Cung Mọc/], ['Kim, Hỏa, Thủy', /^\s*Sao Kim, Sao Hỏa/], ['Mộc, Thổ', /^\s*Sao Mộc và/], ['Thế hệ', /^\s*Ba hành tinh xa/], ['12 nhà', /^\s*12 nhà/], ['Góc chiếu', /^\s*Góc chiếu/], ['Bản đồ của bạn', /^\s*Bạn đã có sẵn/]],
    'sec-ban-do-so': [['Tổng quan', /^$/], ['Ngày sinh và tên', /^\s*Biểu đồ ngày sinh/], ['Mũi tên', /^\s*Mũi tên của bạn/], ['Chu kỳ 9 năm', /^\s*Chu kỳ 9 năm/], ['Hợp số', /^\s*Bạn hợp với con số/]],
    'sec-tu-vi': [['Bản mệnh', /BẢN MỆNH NẠP ÂM|trong đời thường/i], ['Con giáp', /^\s*TUỔI /i], ['Tứ trụ', /Tứ trụ/i], ['Nhà cửa, cung phi', /CUNG PHI|hướng nghĩa|không gian trong nhà|khác nhóm/i]]
  };
  function classify(kids, rules) {
    var out = rules.map(function (r) { return [r[0], []]; }), cur = 0;
    kids.forEach(function (k, i) {
      var t = (k.textContent || '').slice(0, 90), hit = -1;
      rules.forEach(function (r, n) { if (hit < 0 && n > 0 && r[1].test(t)) hit = n; });
      if (hit < 0 && i < 2 && rules[0][1].source === '^$') hit = 0;
      if (hit >= 0) cur = hit;
      out[cur][1].push(k);
    });
    return out.filter(function (g) { return g[1].length; });
  }
  function mk(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function paint(id, sub, keepScroll) {
    var nav = $('r-tabs');
    document.querySelectorAll('#ket-qua .res-sec').forEach(function (s) { s.classList.toggle('zon-on', s.id === id); });
    nav.querySelectorAll('a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + id); });
    var on = nav.querySelector('a.on'); if (on) nav.scrollLeft = on.offsetLeft - 40;
    ZON = id;
    var sec = $(id), subs = sec.querySelectorAll(':scope > .sz'), idx = Math.min(sub || 0, subs.length - 1);
    subs.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
    sec.querySelectorAll(':scope > .subnav button').forEach(function (b, i) { b.classList.toggle('on', i === idx); });
    SUBS[id] = idx;
    if (!keepScroll) { var top = nav.getBoundingClientRect().top + window.scrollY - 6; window.scrollTo({ top: top, behavior: 'instant' in window ? 'instant' : 'auto' }); }
  }
  /* mỗi phần là một trang riêng có địa chỉ riêng: #/than-so/0, #/tu-vi/2 ... ; #/ là trang các phần */
  function route() { var m = location.hash.match(/^#\/([a-z-]+)(?:\/(\d+))?/); return m ? { k: m[1], s: +m[2] || 0 } : null; }
  function showZone(id, sub) { var h = '#/' + id.replace('sec-', '') + '/' + (sub || 0); if (location.hash === h) apply(); else location.hash = h; }
  function apply() {
    var kr = $('ket-qua'), r = route(), sec = r && $('sec-' + r.k);
    if (!kr.classList.contains('zoned')) return;
    if (!sec || !sec.innerHTML.trim()) r = null;
    kr.classList.toggle('hub', !r); kr.classList.toggle('page', !!r);
    if (r) { paint('sec-' + r.k, r.s, true); $('pg-title').textContent = (document.querySelector('#r-tabs a[href="#sec-' + r.k + '"]') || {}).textContent || ''; }
    window.scrollTo({ top: Math.max(0, kr.getBoundingClientRect().top + window.scrollY - 70), behavior: 'instant' in window ? 'instant' : 'auto' });
  }
  var HUB = [['doi-ban', 'compass', 'Đời bạn', 'Nghề và gia đình bạn viết, đọc theo đúng vai trò'], ['than-so', 'spark', 'Thần số học', '6 con số, 4 đỉnh cao, năm và tháng cá nhân'], ['la-so', 'yin', 'Lá số Tử Vi', 'Lập lá số 12 cung: Mệnh, Phu Thê, Tử Tức, Tài Bạch, điểm từng cung'], ['ban-do-sao', 'compass', 'Bản đồ sao', 'Mặt Trời, Mặt Trăng, Cung Mọc, 10 hành tinh, 12 nhà và góc chiếu'], ['ban-do-so', 'hash', 'Bản đồ thần số học', 'Bản đồ con số, biểu đồ tên và ngày sinh, mũi tên, chu kỳ 9 năm, độ hợp số'], ['tu-vi', 'yin', 'Tử vi – Can Chi', 'Bản mệnh, con giáp, Tứ trụ, cung phi bát trạch'], ['hoang-dao', 'moon', 'Cung hoàng đạo', 'Công sở, tiền bạc, tình yêu, nuôi con'], ['nang-luong', 'gem', 'Hợp mệnh', 'Màu, số, đá, hướng hợp với bạn'], ['nam-nay', 'calendar', 'Năm nay', 'Thái Tuế, sao hạn và năm tới'], ['ke-hoach', 'check', 'Kế hoạch 30 ngày', 'Việc làm từng tuần, tick được']];
  function buildHub() {
    var h = $('hub'); if (!h) return;
    var tiles = HUB.filter(function (t) { return $('sec-' + t[0]) && $('sec-' + t[0]).innerHTML.trim(); });
    h.innerHTML = '<div class="idx"><div class="idx-h"><span>Mục lục</span><i></i><span>' + tiles.length + ' phần</span></div>' + tiles.map(function (t, i) {
      return '<a class="idx-r' + (i === 0 ? ' feat' : '') + '" href="#/' + t[0] + '/0"><em>' + String(i + 1).padStart(2, '0') + '</em><div class="idx-t"><b>' + t[2] + '</b><small>' + t[3] + '</small></div><span class="idx-a">' + window.HMV.ico(t[1], 22) + '</span></a>';
    }).join('') + '</div>';
  }
  function nextTarget(id, idx, total, names) {
    var ids = [].map.call(document.querySelectorAll('#r-tabs a'), function (a) { return a.getAttribute('href').slice(1); });
    if (idx + 1 < total) return { id: id, sub: idx + 1, label: names[idx + 1] };
    var at = ids.indexOf(id); if (at < 0 || at + 1 >= ids.length) return null;
    return { id: ids[at + 1], sub: 0, label: document.querySelector('#r-tabs a[href="#' + ids[at + 1] + '"]').textContent };
  }
  function zonify() {
    var nav = $('r-tabs');
    var di = $('sec-doi-ban'), first = nav.querySelector('a[href="#sec-doi-ban"]');
    if (di.innerHTML.trim() && !first) { var a = mk('a', '', 'Đời bạn'); a.href = '#sec-doi-ban'; nav.insertBefore(a, nav.firstChild); }
    if (!di.innerHTML.trim() && first) first.remove();
    document.querySelectorAll('#ket-qua .res-sec').forEach(function (sec) {
      sec.querySelectorAll(':scope > .subnav, :scope > .sz').forEach(function (n) { if (n.classList.contains('sz')) { while (n.firstChild) sec.insertBefore(n.firstChild, n); } n.remove(); });
      var kids = [].slice.call(sec.children), groups = null, sp = SPLIT[sec.id];
      if (sp && kids.length > 3) { groups = classify(kids.slice(1), sp); if (groups.length < 2) groups = null; }
      if (sec.id === 'sec-nam-nay' && kids.length > 3) {
        var m1 = kids.findIndex(function (k) { return /Năm tới sắp đến/.test(k.textContent) && k.tagName === 'H4'; }), m2 = kids.findIndex(function (k) { return k.tagName === 'P' && k.classList.contains('note'); });
        if (m1 > 1 && m2 > m1) groups = [['Năm nay', kids.slice(1, m1)], ['Năm tới', kids.slice(m1, m2)], ['Lưu ý và cách tính', kids.slice(m2)]];
      }
      if (!groups) return;
      var bar = mk('div', 'subnav'); bar.setAttribute('role', 'tablist');
      groups.forEach(function (g, i) {
        var b = mk('button', '', esc2(g[0])); b.type = 'button'; b.setAttribute('role', 'tab');
        b.onclick = function () { showZone(sec.id, i); };
        bar.appendChild(b);
        var box = mk('div', 'sz'); box.appendChild(mk('div', 'sz-h', '<span>Khu ' + (i + 1) + '/' + groups.length + '</span><b>' + esc2(g[0]) + '</b>'));
        sec.appendChild(box); g[1].forEach(function (k) { box.appendChild(k); });
        var nt = nextTarget(sec.id, i, groups.length, groups.map(function (x) { return x[0]; }));
        if (nt) { var nb = mk('button', 'nx', 'Tiếp: ' + esc2(nt.label) + ' →'); nb.type = 'button'; nb.onclick = function () { showZone(nt.id, nt.sub); }; box.appendChild(nb); }
      });
      sec.insertBefore(bar, sec.children[1] || null);
    });
    [].forEach.call($('ket-qua').querySelectorAll('.res-sec:not(:has(.sz))'), function (sec) {
      if (sec.querySelector(':scope > .nx')) return;
      var nt = nextTarget(sec.id, 0, 1, []); if (!nt) return;
      var nb = mk('button', 'nx', 'Tiếp: ' + esc2(nt.label) + ' →'); nb.type = 'button'; nb.onclick = function () { showZone(nt.id, nt.sub); }; sec.appendChild(nb);
    });
    $('ket-qua').classList.add('zoned');
    buildHub();
    if (window.HMLock) window.HMLock.run();
    apply();
  }
  function esc2(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  $('r-tabs').addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); showZone(a.getAttribute('href').slice(1), 0); });
  window.addEventListener('hashchange', apply);
  $('pg-back').onclick = function () { location.hash = '#/'; };

  /* Đoạn dài thu gọn (Đọc thêm) — chỉ áp cho đoạn trong thẻ, ngoài mục đã gập */
  function foldLong() {
    document.querySelectorAll('#ket-qua .card > p, #ket-qua .num-card > p, #ket-qua .num-card.big > div > p').forEach(function (p) {
      if (p.closest('details') || p.classList.contains('note') || p.dataset.fold || p.closest('.message')) return;
      if (p.textContent.length < 380) return;
      p.dataset.fold = 1; p.classList.add('gon');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'gon-btn'; b.textContent = 'Đọc thêm ▾';
      b.onclick = function () { var o = p.classList.toggle('gon'); b.textContent = o ? 'Đọc thêm ▾' : 'Thu gọn ▴'; };
      p.insertAdjacentElement('afterend', b);
    });
  }

  /* ---------- Kiến thức + FAQ ---------- */
  $('trio').innerHTML = C.TIEP_THEO.map(function (t, i) { return '<div class="card"><div class="icon">' + ['✦', '☯', '☾'][i] + '</div><h3>' + esc(t[0]) + '</h3><p class="muted">' + esc(t[1]) + '</p></div>'; }).join('');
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
    c.textAlign = 'center'; c.fillStyle = '#FFFFFF'; var F = '"Be Vietnam Pro",sans-serif';
    c.font = '700 34px ' + F; c.fillText('HIỂU MỆNH · BẢN ĐỒ NĂNG LƯỢNG', 540, 110);
    c.font = '800 70px ' + F; var nm = LAST.v.name; while (c.measureText(nm).width > 940 && c.font.indexOf('px') > 0) { c.font = '800 ' + (parseInt(c.font.match(/(\d+)px/)[1], 10) - 4) + 'px ' + F; } c.fillText(nm, 540, 215);
    c.font = '500 32px ' + F; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText('Sinh ' + pad(LAST.v.d) + '/' + pad(LAST.v.m) + '/' + LAST.v.y, 540, 270);
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect ? c.roundRect(340, 330, 400, 400, 90) : c.rect(340, 330, 400, 400); c.fill();
    c.fillStyle = '#6D35D9'; c.font = '800 250px ' + F; c.fillText(String(T.duongDoi), 540, 600);
    c.font = '700 30px ' + F; c.fillText('SỐ ĐƯỜNG ĐỜI', 540, 690);
    c.fillStyle = '#FFFFFF'; c.font = '800 58px ' + F; c.fillText(S.ten, 540, 830);
    c.font = '500 34px ' + F; wrap(c, S.tomTat, 540, 895, 860, 48);
    var items = [['Con giáp', R.conGiap.ten], ['Bản mệnh', R.napAm.ten], ['Cung', R.cungHoangDao.ten], ['Năm cá nhân', String(T.namCaNhan)]];
    items.forEach(function (it, i) { var x = 140 + i * 267; c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.roundRect ? c.roundRect(x - 120, 1050, 240, 150, 28) : c.rect(x - 120, 1050, 240, 150); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '500 24px ' + F; c.fillText(it[0], x, 1100); c.font = '800 30px ' + F; var t = it[1]; while (c.measureText(t).width > 220 && t.length > 4) t = t.slice(0, -1); c.fillText(t, x, 1150); });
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
    if ($('ket-qua').classList.contains('show')) tourSteps.push([$('ket-qua').classList.contains('hub') ? '#hub' : '#r-tabs', $('ket-qua').classList.contains('hub') ? 'Mỗi ô là một trang riêng. Chạm vào ô để đọc, nút "← Các phần khác" đưa bạn quay lại đây.' : 'Chạm tên mục để sang trang khác. Mỗi mục có phần "Đọc kỹ hơn" để mở rộng.'], ['#btn-img', 'Lưu ảnh kết quả hoặc chia sẻ cho người thân ở đây.']);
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
