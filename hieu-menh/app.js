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
    return { name: $('f-name').value.trim(), d: dSel.value, m: mSel.value, y: ySel.value, h: hSel.value, g: g ? g.value : 'nu' };
  }
  function save(done) { try { var v = read(); v.done = done ? 1 : 0; localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function restore() {
    try {
      var v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!v) return null;
      $('f-name').value = v.name || ''; dSel.value = v.d || ''; mSel.value = v.m || ''; ySel.value = v.y || ''; hSel.value = v.h || '';
      var r = document.querySelector('input[name=g][value=' + (v.g || 'nu') + ']'); if (r) r.checked = true;
      return v;
    } catch (e) { return null; }
  }
  ['f-name', 'f-d', 'f-m', 'f-y', 'f-h'].forEach(function (id) { $(id).addEventListener('change', function () { save(false); }); });
  $('f-name').addEventListener('input', function () { save(false); });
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
      '<p>' + esc(S.tomTat) + ' Năm nay (' + esc(R.namNay.canChi) + ') bạn đang ở <b>' + esc(N.ten.toLowerCase()) + '</b>: ' + esc(N.tomTat.toLowerCase()) + '</p>' +
      '<ul><li>Điều giúp bạn tỏa sáng: ' + esc(S.manh[0].toLowerCase()) + '.</li><li>Điều cần để ý nhất: ' + esc(S.thach[0].toLowerCase()) + '.</li><li>Việc nên làm đầu tiên: ' + esc(S.nenLam[0].charAt(0).toLowerCase() + S.nenLam[0].slice(1)) + '</li></ul>';
    $('sec-than-so').innerHTML = secThanSo(R);
    $('sec-tu-vi').innerHTML = secTuVi(R);
    $('sec-hoang-dao').innerHTML = secHoangDao(R);
    $('sec-nang-luong').innerHTML = secNangLuong(R);
    $('sec-nam-nay').innerHTML = secNamNay(R);
    $('sec-ke-hoach').innerHTML = secKeHoach(R);
    foldLong();
  }

  function secThanSo(R) {
    var T = R.thanSo, S = C.SO[T.duongDoi];
    var h = '<h3>✦ Thần số học</h3><p class="muted">Từ họ tên khai sinh và ngày sinh. Đây là tính cách, bài học và năng lực bạn mang theo.</p>';
    h += '<div class="num-card big"><div class="n">' + T.duongDoi + '</div><div><span class="lbl">Số Đường đời</span><h4 style="font-size:1.4rem">' + esc(S.ten) + '</h4>' +
      '<p class="muted"><b>' + esc(S.tomTat) + '</b></p><p>' + esc(S.chanDung) + '</p>' + (S.dongLuc ? '<div class="vs"><div class="want"><span>Điều bạn muốn nhất</span>' + esc(S.dongLuc) + '</div><div class="fear"><span>Điều bạn sợ nhất</span>' + esc(S.noiSo) + '</div></div>' : '') + tags(S.manh, 'g') + tags(S.thach, 'o') + '</div></div>';
    var base = { 11: 2, 22: 4, 33: 6 }[T.duongDoi] || T.duongDoi, m1 = 36 - base;
    h += more('Đọc luận giải chi tiết số ' + T.duongDoi + ' theo đời sống', dom([['💼 Công việc (nhân viên, sếp, chủ)', S.congViec], ['💰 Tiền bạc', S.tienBac], ['❤️ Tình yêu, hôn nhân (cãi nhau, rạn nứt, hàn gắn)', S.tinhYeu], ['🏠 Làm con, làm cha mẹ, làm dâu/rể', S.giaDinh], ['🌿 Sức khỏe và stress', S.sucKhoe]]) +
      '<h4 style="margin-top:1rem">Bạn có thể nhận ra mình khi…</h4>' + ul(S.nhanRa) + '<h4>Việc nên làm trong 30 ngày tới</h4>' + ul(S.nenLam) + '<p><b>Nghề thường hợp:</b> ' + esc(S.nghe) + '.</p>' + (S.kiet ? '<p><b>Dễ kiệt sức khi:</b> ' + esc(S.kiet) + '.</p>' : '') +
      '<p><b>Mốc đổi giai đoạn lớn thường ở:</b> khoảng ' + m1 + ', ' + (m1 + 9) + ' và ' + (m1 + 18) + ' tuổi (công thức 36 trừ số gốc ' + base + ').</p>' + (C.GHI_CHU_DUONG_DOI ? '<p class="note"><b>Nguồn:</b> ' + esc(S.nguon || '') + '. ' + esc(C.GHI_CHU_DUONG_DOI) + '</p>' : '')) +
      more('Vì sao mỗi trang thần số học có thể ra một số khác nhau?', ul(C.LUU_Y_CACH_TINH || []));
    var order = ['suMenh', 'linhHon', 'nhanCach', 'truongThanh', 'ngaySinh', 'thaiDo'];
    h += '<div style="margin-top:16px">' + window.HMV.figure('Bản đồ 6 con số của bạn', window.HMV.hexagon({ center: T.duongDoi, vals: order.map(function (k) { return T[k]; }) }, order.map(function (k) { return C.CHI_SO[k].ten; })), 'Số ở giữa là Đường đời. Sáu số xung quanh là sáu mặt khác của bạn, đọc từng thẻ bên dưới.') + '</div>';
    h += '<div class="grid g3" style="margin-top:16px">' + order.map(function (k) {
      var info = C.CHI_SO[k], n = T[k], t = info.d[n] || info.d[C.SO[n] ? n : 1];
      return '<div class="num-card"><span class="lbl">' + esc(info.ten) + '</span><div class="n">' + n + '</div><h4>' + esc((C.SO[n] || {}).ten || '') + '</h4><p class="muted" style="font-size:.9rem">' + esc(info.moTa) + '</p><p>' + esc(t) + '</p>' + (info.dd && info.dd[n] ? more('Đọc kỹ hơn', '<p>' + esc(info.dd[n]) + '</p>') : '') + '</div>';
    }).join('') + '</div>';
    if (C.XUNG_DOT) {
      h += '<div class="card" style="margin-top:16px"><h4>Khi các chỉ số "đánh nhau"</h4><p class="muted" style="font-size:.95rem;margin:.2rem 0 .8rem">Biểu đồ có chỉ số trái ngược nhau không phải lỗi. Đó là chiều sâu của mỗi người. Ba cặp hay gặp:</p>' +
        C.XUNG_DOT.map(function (x) { return more(x.ten, '<p><b>Hai lực kéo nhau:</b> ' + esc(x.keo) + '</p><p><b>Ngoài đời trông thế nào:</b> ' + esc(x.bieuHien) + '</p><p><b>Cách chung sống:</b> ' + esc(x.dungHoa) + '</p>'); }).join('') +
        more('Vì sao cùng một tên mà mỗi trang ra một kết quả khác?', ul(C.LUU_Y_CHI_SO || [])) + '</div>';
    }
    // Năm cá nhân
    var N = C.NAM_CA_NHAN[T.namCaNhan];
    h += '<div class="card" style="margin-top:16px"><span class="eyebrow">Năm cá nhân ' + T.namHienTai + ' · Số ' + T.namCaNhan + '</span><h4 style="font-size:1.3rem;margin:.3rem 0">' + esc(N.ten) + '</h4><div class="duo">' + window.HMV.wheel9(T.namCaNhan, N.ten, 'Năm ' + T.namHienTai) + '<div><p>' + esc(N.tongQuan) + '</p></div></div><div style="margin-top:10px">' + window.HMV.figure('12 tháng của năm ' + T.namHienTai + ' (cột cam là tháng này)', window.HMV.months(T.cacThang, new Date().getMonth()), '') + '</div>' +
      more('Năm này lo gì, làm gì (công việc, tiền, tình cảm, sức khỏe)', dom([['💼 Công việc', N.congViec], ['💰 Tiền bạc', N.tien], ['❤️ Tình cảm', N.tinhCam], ['🌿 Sức khỏe', N.sucKhoe]]) + '<h4 style="margin-top:1rem">Nên làm</h4>' + ul(N.nenLam) + '<h4>Nên tránh</h4>' + ul(N.tranh)) +
      (N.chiTiet ? more('Đọc kỹ năm số ' + T.namCaNhan + ' hơn (sự kiện hay gặp, nhà chồng/vợ, sai lầm)', N.chiTiet.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + ((N.quy || []).length ? '<h4 style="margin-top:1rem">Việc nên làm theo từng quý</h4>' + ul(N.quy.map(function (q) { return q.q + ' (tháng cá nhân ' + q.thang + '): ' + q.viec; })) : '') + '<p class="note">Việc theo quý được suy ra từ Tháng cá nhân, không phải giáo trình cố định. Gợi ý chuyện cưới, sinh con, nhà chồng/vợ ít nguồn, hãy xem như tham khảo.</p>') : '') +
      '<p style="margin-top:.9rem"><b>Tháng này (số ' + T.thangCaNhan + '):</b> ' + esc(C.THANG_CA_NHAN[T.thangCaNhan]) + '</p>' + ((C.THANG_CHI_TIET || {})[T.thangCaNhan] ? '<p class="muted" style="font-size:.95rem"><b>Hợp làm:</b> ' + esc(C.THANG_CHI_TIET[T.thangCaNhan].ungDung) + (C.THANG_CHI_TIET[T.thangCaNhan].tranh ? ' <b>Nên tránh:</b> ' + esc(C.THANG_CHI_TIET[T.thangCaNhan].tranh) : '') + '</p>' : '') + (C.LUU_Y_NAM ? more('Năm cá nhân tính thế nào, vì sao mỗi nơi một kiểu?', ul(C.LUU_Y_NAM)) : '') + '</div>';
    // Biểu đồ + mũi tên
    var mt = T.muiTen.map(function (a) { var d = C.MUI_TEN[a.key], x = d[a.trangThai]; return x ? '<div class="card" style="padding:16px"><b>' + (a.trangThai === 'manh' ? '⭐ ' : '🔸 ') + esc(x[0]) + '</b><p style="margin-top:.2rem;font-size:.95rem">' + esc(x[1]) + '</p>' + (function () { var m = (C.MUI_TEN_CT || {})[a.key]; if (!m) return ''; return more('Đọc kỹ hơn', a.trangThai === 'manh' ? '<p><b>' + esc(m.tenCo) + ':</b> ' + esc(m.co) + '</p>' : '<p><b>' + esc(m.tenThieu) + ':</b> ' + esc(m.thieu) + '</p>'); })() + '</div>' : ''; }).join('');
    var cells = ''; [[3, 6, 9], [2, 5, 8], [1, 4, 7]].forEach(function (row) { row.forEach(function (n) { var c = T.bieuDo[n]; cells += '<div class="' + (c ? 'on' : '') + '">' + (c ? String(n).repeat(c) : '·') + '</div>'; }); });
    h += '<div class="grid g2" style="margin-top:16px"><div class="card"><h4>Biểu đồ ngày sinh</h4><p class="muted" style="font-size:.92rem;margin-bottom:.8rem">Ô sáng là con số xuất hiện trong ngày sinh của bạn.</p><div class="chart">' + cells + '</div></div><div class="stack">' + (mt || '<div class="card"><p class="muted">Không có mũi tên nổi bật.</p></div>') + '</div></div>';
    // Đỉnh cao + thử thách
    h += '<div class="card" style="margin-top:16px"><h4>4 giai đoạn đỉnh cao của đời bạn</h4><p class="muted" style="font-size:.92rem;margin:.2rem 0 .9rem">Mỗi giai đoạn có một "chủ đề" khác nhau. Đọc giai đoạn bạn đang ở trước.</p>' + window.HMV.lifeline(T.dinhCao, T.tuoi, function (n) { return (C.SO[n] || {}).ten || ''; }) + '<div class="timeline" style="margin-top:10px">' +
      T.dinhCao.map(function (p, i) { var age = p.tuoiDen == null ? p.tuoiTu + '+ tuổi' : (i === 0 ? 'Đến ' + p.tuoiDen + ' tuổi' : p.tuoiTu + '–' + p.tuoiDen + ' tuổi'); var now = T.tuoi >= p.tuoiTu && (p.tuoiDen == null || T.tuoi <= p.tuoiDen); return '<div class="peak"' + (now ? ' style="outline:3px solid var(--accent)"' : '') + '><div class="age">' + age + (now ? ' · đang ở đây' : '') + '</div><div class="n">' + p.so + '</div><p>' + esc(C.DINH_CAO[p.so]) + '</p>' + ((C.DINH_CAO_CT || {})[p.so] ? more('Đọc kỹ hơn', '<p><b>' + esc(C.DINH_CAO_CT[p.so][0]) + '.</b> ' + esc(C.DINH_CAO_CT[p.so][1]) + '</p>') : '') + '</div>'; }).join('') + '</div>' +
      more('Thử thách ở từng giai đoạn', ul(T.thuThach.map(function (n, i) { var d = (C.THU_THACH_CT || {})[n]; return 'Giai đoạn ' + (i + 1) + ' (số ' + n + '): ' + C.THU_THACH[n] + (d ? ' Trong công việc, tiền bạc: ' + d.viec + ' Trong gia đình, hôn nhân: ' + d.nha : ''); })) + (C.LUU_Y_DINH_CAO ? '<h4 style="margin-top:1rem">Cách tính và lưu ý</h4>' + ul(C.LUU_Y_DINH_CAO) : '')) + '</div>';
    // Nợ nghiệp, số thiếu
    if (T.noNghiep.length) h += '<div class="card" style="margin-top:16px"><h4>Bài học đặc biệt trong con số</h4>' + T.noNghiep.map(function (d) { var x = C.NO_NGHIEP[d.so]; return '<p style="margin-top:.5rem"><b>' + esc(x.ten) + '</b> (ở chỉ số ' + esc(d.chiSo) + '): ' + esc(x.nghia) + '</p><p class="muted">' + esc(x.doi) + '</p>' + ((C.NO_NGHIEP_CT || {})[d.so] ? more('Biểu hiện đời thường và cách vượt qua', '<p>' + esc(C.NO_NGHIEP_CT[d.so].bieuHien) + '</p>' + (C.NO_NGHIEP_CT[d.so].vuotQua ? '<p><b>Cách vượt qua:</b> ' + esc(C.NO_NGHIEP_CT[d.so].vuotQua) + '</p>' : '')) : ''); }).join('') + '</div>';
    if (T.soThieuTrongTen.length) h += '<div class="card" style="margin-top:16px"><h4>Năng lượng cần bồi đắp (số thiếu trong tên)</h4><p class="muted" style="margin:.3rem 0">Tên khai sinh của bạn chưa có các số này, nghĩa là bạn cần chủ động luyện:</p>' + ul(T.soThieuTrongTen.map(function (n) { return 'Số ' + n + ': ' + C.SO_THIEU[n]; })) + '</div>';
    return h;
  }


  function napAmMore(N) {
    var ct = (C.NAP_AM_CT || {})[N.ten], hm = (C.HANH_MAU_SO || {})[N.hanh]; if (!ct && !hm) return '';
    var body = '';
    if (ct && ct.anDu) body += '<p><b>Hình ảnh:</b> ' + esc(ct.anDu) + '</p>';
    if (ct && ct.tinhCach) body += '<p><b>Tính cách và điểm yếu:</b> ' + esc(ct.tinhCach) + '</p>';
    if (ct && ct.nghe) body += '<p>' + esc(ct.nghe) + '</p>';
    if (ct && ct.tien) body += '<p>' + esc(ct.tien) + '</p>';
    if (hm) body += '<p><b>Màu hợp:</b> ' + esc(hm.mau) + '. <b>Màu tương sinh:</b> ' + esc(hm.sinh) + '. <b>Nên tiết chế:</b> ' + esc(hm.tiet) + '.</p><p><b>Số:</b> ' + esc(hm.so) + '. <b>Hướng:</b> ' + esc(hm.huong) + '.</p>';
    var ex = (C.NAP_AM_NGOAI_LE || []).filter(function (e) { return e.ten === N.ten; })[0];
    if (ex) body += '<p><b>Ngoại lệ hay:</b> ' + esc(N.ten) + ' gặp hành ' + esc(ex.hanhKhac) + ' khắc mình nhưng không xấu. ' + esc(ex.ly) + '.</p>';
    if (C.LUU_Y_NAP_AM) body += '<h4 style="margin-top:1rem">Đọc nạp âm cho đúng</h4>' + ul(C.LUU_Y_NAP_AM);
    return more('Đọc kỹ hơn nạp âm ' + N.ten + ', màu, số, hướng', body);
  }

  function secTuVi(R) {
    var N = R.napAm, CG = C.CON_GIAP[R.conGiap.chi], HG = C.NGU_HANH[N.hanh], q = R.conGiap.quanHe, tt = R.tuTru;
    var h = '<h3>☯ Tử vi – Can Chi</h3><p class="muted">Từ ngày sinh âm lịch. Đây là "bối cảnh", bản mệnh và cách bạn hợp với nhịp của từng năm.</p>';
    h += '<div class="grid g2"><div class="num-card"><span class="lbl">Bản mệnh nạp âm</span><h4 style="font-size:1.3rem">' + esc(N.ten) + '</h4><p class="muted">' + esc(N.nghia) + ' · hành ' + esc(N.hanh) + '</p><p>' + esc(C.NAP_AM_DOI[N.ten]) + '</p>' + napAmMore(N) + '</div>' +
      '<div class="num-card"><span class="lbl">Tuổi ' + esc(R.canChi.nam.ten) + '</span><h4 style="font-size:1.3rem">Con ' + esc(R.conGiap.ten) + '</h4><p>' + esc(CG.tinh) + '</p></div></div>';
    h += '<div class="card" style="margin-top:16px"><h4>Hành ' + esc(N.hanh) + ' trong đời thường</h4>' + window.HMV.elements(N.hanh, R.nangLuong.hanhSinh, R.nangLuong.hanhKhac) + '<p>' + esc(HG.tinh) + '</p><p style="margin-top:.5rem">' + esc(HG.doi) + '</p>' +
      more('Lời khuyên và nghề hợp hành ' + N.hanh, '<p>' + esc(HG.khuyen) + '</p><p style="margin-top:.5rem"><b>Nghề thường hợp:</b> ' + esc(HG.nghe) + '</p>') + '</div>';
    h += '<div class="card" style="margin-top:16px"><h4>Tuổi ' + esc(R.conGiap.chi) + ' (' + esc(R.conGiap.ten) + ') ngoài đời</h4>' + more('Công việc, tiền bạc, tình yêu', dom([['💼 Công việc', CG.viec], ['💰 Tiền bạc', CG.tien], ['❤️ Tình yêu', CG.tinhYeu], ['✦ Lời khuyên', CG.khuyen]]) + (CG.chiTiet ? more('Đọc kỹ hơn tuổi ' + R.conGiap.chi + ' (công sở, tiền, tình duyên, hợp xung)', CG.chiTiet.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('') + '<p class="note">Nguồn: Tam mệnh thông hội, Uyên hải tử bình và các trang tử vi tiếng Việt, tổng hợp bằng Deep Research (12/2026). Chuyện nuôi con và nhà chồng/vợ theo riêng từng tuổi ít nguồn.</p>') : '') + (C.LUU_Y_CON_GIAP ? more('Tra con giáp sai, tuổi kiêng kỵ: chỗ nào là cổ thư, chỗ nào là dân gian?', ul(C.LUU_Y_CON_GIAP.concat(C.GIAI_OAN_CON_GIAP || []))) : ''), true) +
      '<p style="margin-top:.9rem"><b>Hợp để làm việc, kết bạn:</b> ' + esc(q.tamHop.join(', ')) + ' (tam hợp), ' + esc(q.lucHop) + ' (lục hợp).</p><p><b>Cần để ý khi hợp tác lớn:</b> ' + esc(q.lucXung) + ' (xung), ' + esc(q.lucHai) + ' (hại).</p><p class="muted" style="font-size:.92rem">Tuổi hợp hay xung chỉ là một gợi ý. Người hợp tuổi nhưng không hợp tính vẫn khó; người xung tuổi nhưng biết nhường vẫn tốt.</p></div>';
    // Tứ trụ
    var P = [['Năm', tt.nam], ['Tháng', tt.thang], ['Ngày', tt.ngay], ['Giờ', tt.gio]];
    var nc = C.NHAT_CHU[tt.ngay.can];
    h += '<div class="card" style="margin-top:16px"><h4>Tứ trụ (theo tiết khí)</h4><div class="pillars" style="margin-top:.8rem">' + P.map(function (p) { return '<div class="pillar"><small>' + p[0] + '</small><div class="cc">' + (p[1] ? esc(p[1].ten) : 'Chưa rõ') + '</div>' + (p[1] ? '<span class="muted" style="font-size:.85rem">' + esc(p[1].hanhCan + ' · ' + p[1].hanhChi) + '</span>' : '') + '</div>'; }).join('') + '</div>' +
      '<p style="margin-top:1rem"><b>Nhật chủ ' + esc(nc.ten) + '.</b> ' + esc(nc.y) + '</p><p class="note">Tứ trụ đổi năm ở tiết Lập Xuân (đầu tháng 2), khác với con giáp tính theo Tết âm lịch. Nếu bạn sinh trong khoảng giữa hai mốc này, hai kết quả có thể khác nhau, đó là bình thường.</p></div>';
    // Cung phi
    h += '<div class="grid ' + (R.cungPhi.length > 1 ? 'g2' : '') + '" style="margin-top:16px">' + R.cungPhi.map(function (c) {
      var d = C.CUNG_PHI[c.ten]; return '<div class="card"><span class="eyebrow">Cung phi bát trạch' + (R.cungPhi.length > 1 ? ' (' + (c.gioiTinh === 'nam' ? 'nam' : 'nữ') + ')' : '') + '</span><h4 style="font-size:1.3rem;margin:.3rem 0">Cung ' + esc(c.ten) + ' · ' + esc(c.nhom) + '</h4><p>' + esc(d.y) + '</p>' +
        window.HMV.figure('La bàn 8 hướng của cung ' + c.ten, window.HMV.compass(c.tot, c.xau, c.ten), 'Xanh là hướng tốt để kê giường, bàn làm việc, cửa chính. Đỏ là hướng nên tránh.') +
        more('Ứng dụng cho nhà, bàn làm việc, giường', '<p>' + esc(d.nha) + '</p><p style="margin-top:.4rem">' + esc(d.tranh) + '</p><p class="note">' + esc(C.CUNG_PHI_LUU_Y) + '</p>') + '</div>';
    }).join('') + '</div>';
    return h;
  }

  function secHoangDao(R) {
    var z = R.cungHoangDao, d = C.HOANG_DAO[z.ten];
    return '<h3>☾ Cung hoàng đạo</h3><p class="muted">Cung Mặt Trời theo ngày sinh dương lịch.</p><div class="num-card big"><div class="n" style="font-size:4rem">' + z.kyHieu + '</div><div><span class="lbl">' + esc(z.nguyenTo) + ' · ' + esc(z.hanhTinh) + '</span><h4 style="font-size:1.4rem">' + esc(z.ten) + '</h4><p>' + esc(d.tinh) + '</p><p style="margin-top:.5rem">' + esc(d.doi) + '</p>' + more('Lời khuyên cho ' + z.ten, '<p>' + esc(d.khuyen) + '</p><p class="note">Đây là cung Mặt Trời. Bản đồ sao đầy đủ cần giờ và nơi sinh.</p>') + '</div></div>';
  }

  function secNangLuong(R) {
    var E = R.nangLuong, K = R.ketNoi, nc = R.tuTru.ngay.hanhCan;
    function sw(a) { return '<div class="swatches">' + a.map(function (x) { return '<span class="swatch" style="background:' + x + '"></span>'; }).join('') + '</div>'; }
    var h = '<h3>◈ Hợp mệnh: màu, số, đá, hướng</h3><p class="muted">Tính từ hành ' + esc(E.hanh) + ' của bản mệnh và hành ' + esc(E.hanhSinh) + ' sinh cho bạn.</p>';
    h += '<div class="grid g2"><div class="card"><h4>Màu nên dùng</h4>' + sw(E.hex) + '<p>Bản mệnh: <b>' + esc(E.mauBanMenh.join(', ')) + '</b>.<br>Tương sinh: <b>' + esc(E.mauTuongSinh.join(', ')) + '</b>.</p><p class="muted" style="margin-top:.5rem">Nên hạn chế làm màu chủ đạo: ' + esc(E.mauHanChe.join(', ')) + '.</p></div>' +
      '<div class="card"><h4>Số may mắn</h4><div class="tags">' + E.so.map(function (n) { return '<span class="tag">' + n + '</span>'; }).join('') + '</div><h4 style="margin-top:.8rem">Đá năng lượng</h4>' + ul(E.da) + '<h4>Hướng thuận</h4><p>' + esc(E.huong.join(', ')) + '</p></div></div>';
    h += '<div class="card" style="margin-top:16px"><h4>Dùng ra sao trong đời thường?</h4>' + ul(['Chọn màu hợp mệnh cho thứ bạn nhìn thấy mỗi ngày: hình nền điện thoại, ví, ốp lưng, áo đi họp hoặc đi phỏng vấn.', 'Với con số: dùng số hợp mệnh khi chọn đuôi số điện thoại, biển số, mật khẩu dễ nhớ, nhưng đừng tốn nhiều tiền chỉ vì số đẹp.', 'Đá năng lượng chỉ nên xem là món trang sức mang ý niệm nhắc nhở. Đừng chi quá khả năng vì "mệnh".', 'Hướng thuận hữu ích khi bạn đang chọn chỗ ngồi làm việc hoặc kê giường: ưu tiên ánh sáng và thông thoáng trước, hướng sau.']) + '</div>';
    h += '<div class="card" style="margin-top:16px"><h4>Cầu nối: con số ↔ bản mệnh</h4><p>Số Đường đời ' + R.thanSo.duongDoi + ' thuộc hành <b>' + esc(K.hanhDuongDoi) + '</b>, bản mệnh của bạn là <b>' + esc(K.hanhBanMenh) + '</b>, nhật chủ là <b>' + esc(nc) + '</b>.</p><p style="margin-top:.5rem">' + esc(C.QUAN_HE_HANH[K.quanHe]) + '</p></div>';
    return h;
  }

  function yearCard(Y, T, label, ppl) {
    var th = C.THAI_TUE[Y.thaiTue];
    var sao = Y.saoHan.map(function (s) {
      var d = C.SAO_HAN[s.sao], cls = d.tinh === 'Tốt' ? 'g' : (d.tinh === 'Bình thường' ? '' : (d.tinh === 'Xấu' ? 'r' : 'o'));
      return '<div class="card" style="margin-top:12px"><span class="eyebrow">Sao hạn' + (Y.saoHan.length > 1 ? ' (' + (s.gioiTinh === 'nam' ? 'nam' : 'nữ') + ')' : '') + ' · ' + Y.tuoiMu + ' tuổi mụ</span><h4 style="font-size:1.25rem;margin:.3rem 0">Sao ' + esc(s.sao) + ' <span class="tag ' + cls + '">' + esc(d.tinh) + '</span></h4><p>' + esc(d.tom) + '</p>' + more('Điều thực tế nên làm', '<p>' + esc(d.thuc) + '</p>' + ul(d.viec)) + '</div>';
    }).join('');
    var N = C.NAM_CA_NHAN[ppl];
    return '<div class="card"><span class="eyebrow">' + esc(label) + ' · ' + esc(Y.canChi) + ' (' + esc(Y.con) + ' · ' + esc(Y.napAm.ten) + ')</span><h4 style="font-size:1.3rem;margin:.3rem 0">' + esc(th.nhan) + ' ' + '<span class="tag ' + (th.mau === 'green' ? 'g' : th.mau === 'red' ? 'r' : th.mau === 'amber' ? 'o' : '') + '">' + (th.mau === 'green' ? 'Thuận' : th.mau === 'red' ? 'Cần cẩn trọng' : th.mau === 'amber' ? 'Để ý' : 'Bình thường') + '</span></h4><p>' + esc(th.y) + '</p>' + more('Việc thực tế nên làm', ul(th.viec)) +
      '<p style="margin-top:.8rem"><b>Năm cá nhân số ' + ppl + ':</b> ' + esc(N.ten) + '. ' + esc(N.tomTat) + '</p></div>' + sao;
  }
  function secNamNay(R) {
    var T = R.thanSo;
    return '<h3>★ Năm nay và năm tới</h3><p class="muted">Kết hợp Thái Tuế, sao hạn dân gian và năm cá nhân của thần số học.</p>' + yearCard(R.namNay, T, 'Năm nay (âm lịch ' + R.namNay.namAm + ')', T.namCaNhan) +
      '<h4 style="margin:22px 0 .5rem;font-size:1.2rem">Năm tới sắp đến</h4>' + yearCard(R.namSau, T, 'Năm tới (âm lịch ' + R.namSau.namAm + ')', T.namCaNhanToi) + '<p class="note">' + esc(C.SAO_HAN_NOTE) + '</p>';
  }

  function secKeHoach(R) {
    var T = R.thanSo, S = C.SO[T.duongDoi], N = C.NAM_CA_NHAN[T.namCaNhan], th = C.THAI_TUE[R.namNay.thaiTue];
    var wk = [
      ['Tuần 1 · Chọn việc', 'Viết ra 3 mục tiêu cho 30 ngày tới, đối chiếu với chủ đề tháng này: ' + C.THANG_CA_NHAN[T.thangCaNhan]],
      ['Tuần 2 · Bắt đầu', S.nenLam[0]],
      ['Tuần 3 · Giữ nhịp', N.nenLam[0]],
      ['Tuần 4 · Soi lại', 'Viết lại: điều gì giống như bản đồ nói, điều gì không giống. Điều chỉnh việc cho tháng sau. ' + (th.viec[0] || '')]
    ];
    return '<h3>🗓 Kế hoạch 30 ngày của bạn</h3><p class="muted">Tổng hợp từ số Đường đời, năm cá nhân và Thái Tuế, để biến hiểu biết thành hành động.</p><div class="grid g2">' + wk.map(function (w) { return '<div class="card"><h4>' + esc(w[0]) + '</h4><p style="margin-top:.3rem">' + esc(w[1]) + '</p></div>'; }).join('') + '</div>';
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
  $('btn-copy').onclick = function () { var t = summary(), b = this; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = '✅ Đã sao chép'; }, function () { prompt('Sao chép tóm tắt:', t); }); };
  $('btn-share').onclick = function () {
    var d = { title: document.title, text: 'Mình vừa xem bản đồ năng lượng ở Hiểu Mệnh, bạn thử nhé!', url: location.href.split('#')[0] };
    if (navigator.share) navigator.share(d).catch(function () {}); else { navigator.clipboard && navigator.clipboard.writeText(d.url); this.textContent = '✅ Đã chép link'; }
  };
  $('btn-reset').onclick = function () { $('ket-qua').classList.remove('show'); save(false); window.scrollTo({ top: 0, behavior: 'smooth' }); $('f-name').focus(); };

  $('btn-img').onclick = function () {
    if (!LAST) return;
    var b = this; b.textContent = 'Đang vẽ ảnh…';
    (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 60px "Be Vietnam Pro"'), document.fonts.load('500 30px "Be Vietnam Pro"')]) : Promise.resolve()).catch(function () {}).then(function () {
      var url = drawCard(); b.textContent = '🖼 Lưu ảnh kết quả';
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
