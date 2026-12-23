/* Hiểu Mệnh — dựng từng phần kết quả theo kiểu Xây Nhân Hiệu: thẻ lật, vuốt ngang, checklist, tag, đo mức, đường mốc.
   Nội dung luận giải lấy từ window.HM (các file noi-dung-*.js), file này chỉ lo cách trình bày. */
(function () {
  'use strict';
  var C = window.HM, K = window.HMV;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function more(title, inner, open) { return '<details class="more"' + (open ? ' open' : '') + '><summary>' + esc(title) + '</summary><div class="inner">' + inner + '</div></details>'; }
  var HC = { 'Mộc': '#6E3FA4', 'Hỏa': '#E42E95', 'Thổ': '#C65B98', 'Kim': '#9B8EAA', 'Thủy': '#833BD6' };
  var CAT = { work: '#6D35D9', money: '#B90F6F', love: '#C42B7C', home: '#D92E8F', leaf: '#5B2E8F', pulse: '#5B2E8F', spark: '#813BD0', moon: '#D24A97', calendar: '#B90F6F', flame: '#D92E8F', desk: '#6D35D9', bed: '#D24A97', pot: '#D92E8F', door: '#B90F6F', child: '#C42B7C', compass: '#813BD0' };

  /* các hàng nội dung có biểu tượng vẽ tay; mode: 'rows' (danh sách phẳng), 'mini' (lưới 2 cột), mặc định là thẻ */
  function tl(rows, mode) {
    return '<div class="tiles ' + (mode || '') + '">' + rows.map(function (r) {
      var lab = String(r[0]), ic = 'spark', mm = lab.match(/^(\S+)\s+(.*)$/);
      if (mm && /[^\x00-\x7F]/.test(mm[1]) && mm[1].length <= 3) { ic = K.icoMap[mm[1].replace(/[\uFE0E\uFE0F]/g, '')] || 'spark'; lab = mm[2]; }
      var par = lab.match(/^(.*?)\s*\((.*)\)\s*$/), title = par ? par[1] : lab, hint = par ? par[2] : '', c = CAT[ic] || '#6D35D9';
      var txt = String(r[1] == null ? '' : r[1]), first = (txt.match(/^[^.!?]*[.!?]?/) || [txt])[0] || txt, rest = txt.length > first.length + 3;
      return '<details class="tile" style="--c:' + c + '"><summary><span class="ic">' + K.ico(ic, 22) + '</span><span class="tx"><b>' + esc(title) + '</b>' + (hint ? '<small>' + esc(hint) + '</small>' : '') + '<em>' + K.rich(first) + '</em></span>' + (rest ? '<span class="chev"></span>' : '') + '</summary>' + (rest ? '<div class="tbody">' + K.points(txt) + '</div>' : '') + '</details>';
    }).join('') + '</div>';
  }
  /* mỗi mảng một tab: chỉ hiện một nội dung một lúc */
  /* khối "Đi sâu": đoạn văn dài, tách thành 2 đoạn cho dễ đọc, câu đầu đậm */
  function deep(t) {
    if (!t) return '';
    var s = t.split(/(?<=[.!?])\s+/), half = Math.ceil(s.length / 2), a = s.slice(0, half).join(' '), b = s.slice(half).join(' ');
    return '<div class="deep"><span class="deep-k">Đi sâu</span><p>' + K.rich(a) + '</p>' + (b ? '<p>' + K.rich(b) + '</p>' : '') + '</div>';
  }
  /* các đoạn Gemini viết sẵn: hiện mở thay vì gập, bỏ câu nói về nguồn/tài liệu để chữ đọc liền mạch */
  function deepList(arr) {
    var out = arr.map(function (p) { return String(p).split(/(?<=[.!?])\s+/).filter(function (s) { return !/nguồn|tài liệu|trang web|các trang|sách của|theo .*(Decoz|Millman)/i.test(s); }).join(' '); }).filter(Boolean);
    return '<div class="deep"><span class="deep-k">Đi sâu</span>' + out.map(function (p) { return '<p>' + K.rich(p) + '</p>'; }).join('') + '</div>';
  }
  function areaTabs(list, c) {
    return K.tabs(list.map(function (x) { return { ic: x[0], t: x[1], html: K.points(x[2]) + deep(x[3]) }; }), c);
  }
  function card(inner, cls) { return '<div class="card ' + (cls || '') + '" style="margin-top:16px">' + inner + '</div>'; }
  function lbl(t) { return '<span class="eyebrow">' + esc(t) + '</span>'; }

  /* ---------- THẦN SỐ HỌC ---------- */
  function secThanSo(R) {
    var T = R.thanSo, S = C.SO[T.duongDoi], base = { 11: 2, 22: 4, 33: 6 }[T.duongDoi] || T.duongDoi, m1 = 36 - base, i;
    var h = K.head('✦', 'Thần số học', 'Từ họ tên khai sinh và ngày sinh: tính cách, bài học và năng lực bạn mang theo.', '#6D35D9');
    // hero Đường đời
    h += '<div class="lp"><div class="lp-n">' + K.orbit(T.duongDoi) + '</div><div class="lp-t">' + lbl('Số Đường đời') + '<h4>' + esc(S.ten) + '</h4><p class="lp-s">' + K.rich(S.tomTat) + '</p></div></div>';
    h += card(K.points(S.chanDung) + (S.dongLuc ? '<div class="vs"><div class="want"><span>🎯 Điều bạn muốn nhất</span>' + K.rich(S.dongLuc) + '</div><div class="fear"><span>😨 Điều bạn sợ nhất</span>' + K.rich(S.noiSo) + '</div></div>' : '') + K.goodbad(S.manh, S.thach, 'Điểm mạnh của bạn', 'Điều cần để ý'), 'nobg');
    // đời sống
    var SAU = ((C.SAU || {}).SO || {})[T.duongDoi] || {};
    h += card('<h4 class="ct">Số ' + T.duongDoi + ' ngoài đời thật</h4>' + areaTabs([['work', 'Công việc', S.congViec, SAU.congViec], ['money', 'Tiền bạc', S.tienBac, SAU.tienBac], ['love', 'Tình yêu', S.tinhYeu, SAU.tinhYeu], ['home', 'Gia đình', S.giaDinh, SAU.giaDinh], ['pulse', 'Sức khỏe', S.sucKhoe, SAU.sucKhoe]], '#6D35D9'));
    h +=
      card('<h4 class="ct">Việc nên làm trong 30 ngày tới</h4>' + K.check(S.nenLam, 'Tick khi đã làm') + '<h4 class="ct" style="margin-top:1rem">Nghề thường hợp</h4>' + K.chips(K.splitList(S.nghe), 'v') + (S.kiet ? K.callout('🔋', 'Dễ kiệt sức khi', '<p>' + K.rich(S.kiet) + '</p>') : ''));
    h += card('<h4 class="ct">Các mốc đổi giai đoạn lớn</h4>' + K.path([{ dot: m1, t: 'Khoảng ' + m1 + ' tuổi', sub: 'mốc thứ nhất', c: '#6D35D9', x: 'Việc, vai trò hoặc cách sống bạn từng chắc chắn bắt đầu xoay chuyển.' }, { dot: m1 + 9, t: 'Khoảng ' + (m1 + 9) + ' tuổi', sub: 'mốc thứ hai', c: '#D2358A', x: 'Chín năm sau, một chương mới mở ra. Thường là lúc nhìn lại và chọn lại.' }, { dot: m1 + 18, t: 'Khoảng ' + (m1 + 18) + ' tuổi', sub: 'mốc thứ ba', c: '#E53A9B', x: 'Chặng trưởng thành, nhiều người đổi cách sống và cách nhìn tiền bạc, gia đình.' }]) + '<p class="note">Công thức: 36 trừ số gốc ' + base + '. ' + esc(S.nguon || '') + '</p>' + more('Vì sao mỗi trang thần số học có thể ra một số khác nhau?', K.points((C.LUU_Y_CACH_TINH || []).join(' '))));
    // sáu con số
    var order = ['suMenh', 'linhHon', 'nhanCach', 'truongThanh', 'ngaySinh', 'thaiDo'];
    h += '<div style="margin-top:16px">' + K.figure('Bản đồ 6 con số của bạn', K.hexagon({ center: T.duongDoi, vals: order.map(function (k) { return T[k]; }) }, order.map(function (k) { return C.CHI_SO[k].ten; })), 'Số ở giữa là Đường đời. Sáu số xung quanh là sáu mặt khác của bạn.') + '</div>';
    h += K.swipe(order.map(function (k, i) {
      var info = C.CHI_SO[k], n = T[k], t = info.d[n] || info.d[C.SO[n] ? n : 1], dd = info.dd && info.dd[n], cs = ['#6D35D9', '#D2358A', '#F23AA2', '#622E9E', '#833BD6', '#D91E88'][i];
      var front = '<div class="nm" style="--c:' + cs + '"><span class="lbl">' + esc(info.ten) + '</span><div class="n">' + n + '</div><h4>' + esc((C.SO[n] || {}).ten || '') + '</h4><p class="muted sm">' + esc(info.moTa) + '</p></div>';
      var back = '<div class="nm" style="--c:' + cs + '"><span class="lbl">' + esc(info.ten) + ' · số ' + n + '</span>' + K.points(t, true) + (dd ? '<div class="dd">' + K.points(dd, true) + '</div>' : '') + '</div>';
      return K.flip(front, back, 'card-sw');
    }), 'Sáu con số, chạm để lật từng thẻ');
    if (C.XUNG_DOT) {
      h += card('<h4 class="ct">Khi các chỉ số "đánh nhau"</h4><p class="muted sm">Chỉ số trái ngược nhau không phải lỗi, đó là chiều sâu của mỗi người.</p>' + C.XUNG_DOT.map(function (x) {
        return more(x.ten, '<div class="tri"><div><span>🧲</span><b>Hai lực kéo nhau</b><p>' + K.rich(x.keo) + '</p></div><div><span>👀</span><b>Ngoài đời trông thế nào</b><p>' + K.rich(x.bieuHien) + '</p></div><div class="ok"><span>🌿</span><b>Cách chung sống</b><p>' + K.rich(x.dungHoa) + '</p></div></div>');
      }).join('') + more('Vì sao cùng một tên mà mỗi trang ra một kết quả khác?', K.points((C.LUU_Y_CHI_SO || []).join(' '))));
    }
    // năm cá nhân
    var N = C.NAM_CA_NHAN[T.namCaNhan], tc = (C.THANG_CHI_TIET || {})[T.thangCaNhan];
    h += card(lbl('Năm cá nhân ' + T.namHienTai + ' · Số ' + T.namCaNhan) + '<h4 class="ct big">' + esc(N.ten) + '</h4><div class="duo">' + K.wheel9(T.namCaNhan, N.ten, 'Năm ' + T.namHienTai) + '<div>' + K.lead(N.tongQuan) + '</div></div>' +
      tl([['💼 Công việc', N.congViec], ['💰 Tiền bạc', N.tien], ['❤️ Tình cảm', N.tinhCam], ['🌿 Sức khỏe', N.sucKhoe]], 'mini') + K.goodbad(N.nenLam, N.tranh, 'Năm nay nên', 'Năm nay tránh') +
      (N.chiTiet ? more('Đọc kỹ năm số ' + T.namCaNhan + ' (sự kiện hay gặp, nhà chồng/vợ, sai lầm)', N.chiTiet.map(function (x) { return K.points(x); }).join('') + '') : '') +
      ((N.quy || []).length ? '<h4 class="ct" style="margin-top:1rem">Việc theo từng quý</h4>' + K.path(N.quy.map(function (q, i) { return { dot: 'Q' + (i + 1), t: q.q, sub: 'tháng cá nhân ' + q.thang, c: ['#6D35D9', '#D2358A', '#F23AA2', '#622E9E'][i % 4], x: q.viec }; })) : '') +
      '<div style="margin-top:14px">' + K.figure('12 tháng của năm ' + T.namHienTai + ' (cột viền cam là tháng này)', K.months(T.cacThang, new Date().getMonth()), '') + '</div>' +
      K.callout('📅', 'Tháng này (số ' + T.thangCaNhan + ')', '<p>' + K.rich(C.THANG_CA_NHAN[T.thangCaNhan]) + '</p>' + (tc ? K.goodbad([tc.ungDung], tc.tranh ? [tc.tranh] : [], 'Hợp làm', 'Nên tránh') : '')) +
      (C.LUU_Y_NAM ? more('Năm cá nhân tính thế nào, vì sao mỗi nơi một kiểu?', K.points(C.LUU_Y_NAM.join(' '))) : ''));
    // biểu đồ + mũi tên
    var cells = ''; [[3, 6, 9], [2, 5, 8], [1, 4, 7]].forEach(function (row) { row.forEach(function (n) { var c = T.bieuDo[n]; cells += '<div class="' + (c ? 'on' : '') + '">' + (c ? String(n).repeat(c) : '·') + '</div>'; }); });
    var arrows = T.muiTen.map(function (a) {
      var d = C.MUI_TEN[a.key], x = d[a.trangThai], m = (C.MUI_TEN_CT || {})[a.key], good = a.trangThai === 'manh'; if (!x) return '';
      return '<div class="arw ' + (good ? 'good' : 'warn') + '"><div class="arw-h"><span class="tag2 ' + (good ? 'g' : 'o') + '">' + (good ? '⭐ Mũi tên có' : '🔸 Mũi tên thiếu') + '</span><b>' + esc(x[0]) + '</b></div>' + K.lead(x[1]) +
        (m ? more('Đọc kỹ hơn', '<p><b>' + esc(good ? m.tenCo : m.tenThieu) + '</b></p>' + K.points(good ? m.co : m.thieu)) : '') + '</div>';
    }).join('');
    h += '<div class="grid g2" style="margin-top:16px"><div class="card"><h4 class="ct">Biểu đồ ngày sinh</h4><p class="muted sm">Ô sáng là con số xuất hiện trong ngày sinh của bạn.</p><div class="chart">' + cells + '</div></div><div class="stack">' + (arrows || '<div class="card"><p class="muted">Không có mũi tên nổi bật.</p></div>') + '</div></div>';
    // đỉnh cao
    var curI = -1; T.dinhCao.forEach(function (p, i) { if (T.tuoi >= p.tuoiTu && (p.tuoiDen == null || T.tuoi <= p.tuoiDen)) curI = i; });
    h += card('<h4 class="ct">4 giai đoạn đỉnh cao của đời bạn</h4>' + K.lifeline(T.dinhCao, T.tuoi, function (n) { return (C.SO[n] || {}).ten || ''; }) + K.swipe(T.dinhCao.map(function (p, i) {
      var age = p.tuoiDen == null ? p.tuoiTu + '+ tuổi' : (i === 0 ? 'Đến ' + p.tuoiDen + ' tuổi' : p.tuoiTu + '–' + p.tuoiDen + ' tuổi'), now = i === curI, ct = (C.DINH_CAO_CT || {})[p.so], th = T.thuThach[i], tcx = (C.THU_THACH_CT || {})[th];
      var front = '<div class="pk' + (now ? ' now' : '') + '"><div class="pk-top"><span>' + age + '</span>' + (now ? '<em>Bạn ở đây</em>' : '') + '</div><div class="n">' + p.so + '</div><h4>' + esc((C.SO[p.so] || {}).ten || '') + '</h4>' + K.lead(C.DINH_CAO[p.so]) + '</div>';
      var back = '<div class="pk"><div class="pk-top"><span>' + age + ' · số ' + p.so + '</span></div>' + (ct ? '<h4>' + esc(ct[0]) + '</h4>' + K.points(ct[1], true) : '') + '<div class="chal"><b>⚔️ Thử thách giai đoạn này: số ' + th + '</b><p>' + K.rich(C.THU_THACH[th]) + '</p>' + (tcx ? '<p><i>Công việc, tiền bạc:</i> ' + K.rich(tcx.viec) + '</p><p><i>Gia đình, hôn nhân:</i> ' + K.rich(tcx.nha) + '</p>' : '') + '</div></div>';
      return K.flip(front, back, 'card-sw' + (now ? ' is-now' : ''));
    }), 'Chạm để lật xem thử thách') + (C.LUU_Y_DINH_CAO ? more('Cách tính và lưu ý', K.points(C.LUU_Y_DINH_CAO.join(' '))) : ''));
    // nợ nghiệp, số thiếu
    if (T.noNghiep.length) h += card('<h4 class="ct">Bài học đặc biệt trong con số</h4>' + T.noNghiep.map(function (d) {
      var x = C.NO_NGHIEP[d.so], ct = (C.NO_NGHIEP_CT || {})[d.so];
      return K.callout('🕯️', x.ten + ' (ở chỉ số ' + d.chiSo + ')', '<p>' + K.rich(x.nghia) + '</p><p class="co-m">' + K.rich(x.doi) + '</p>' + (ct ? more('Biểu hiện đời thường', K.points(ct.bieuHien)) + (ct.vuotQua ? '<h5 class="co-k">Cách vượt qua</h5>' + K.check(ct.vuotQua.replace(/([.!?])\s+/g, '$1|').split('|').filter(Boolean)) : '') : ''));
    }).join(''));
    if (T.soThieuTrongTen.length) h += card('<h4 class="ct">Năng lượng cần bồi đắp</h4><p class="muted sm">Tên khai sinh của bạn chưa có các số này, bạn cần chủ động luyện:</p>' + K.chips(T.soThieuTrongTen.map(function (n) { return 'Số ' + n; }), 'v') + '<div class="tiles">' + T.soThieuTrongTen.map(function (n, i) { return '<div class="miss" style="--c:' + ['#6D35D9', '#D2358A', '#F23AA2', '#622E9E', '#833BD6'][i % 5] + '"><span>' + n + '</span><p>' + K.rich(C.SO_THIEU[n]) + '</p></div>'; }).join('') + '</div>');
    h += secDai(T.duongDoi);
    return h;
  }


  /* luận giải chuyên sâu theo từng chương (văn Gemini đã dọn): mỗi chương một thẻ riêng để khóa theo thẻ */
  /* dựng bài luận giải dài theo 8 chương từ dữ liệu {tit, ph:[{h,p:[]}]}: mỗi chương một thẻ riêng để khóa theo thẻ */
  function secLong(D, title, intro) {
    if (!D) return '';
    var h = card('<h4 class="ct">' + esc(title) + '</h4><p class="muted sm">Bản đọc đầy đủ qua 8 chương: ngày điển hình, công việc, tiền bạc, tình yêu, gia đình, sức khỏe, từng thập niên và 5 lỗi hay lặp lại cùng cách sửa trong 30 ngày.</p>' + (intro ? '<div class="dai">' + String(intro).split('\n').filter(Boolean).map(function (p) { return '<p>' + K.rich(p) + '</p>'; }).join('') + '</div>' : ''));
    D.ph.forEach(function (c) {
      var body;
      if (/^Năm lỗi/.test(c.h)) {
        body = c.p.map(function (p, i) { return '<div class="ls-it"><span class="ls-tag ls-x">LỖI ' + (i + 1) + '</span><div><p>' + K.rich(p.replace(/^Lỗi thứ [a-zà-ỹ]+ là /i, '').replace(/^./, function (x) { return x.toUpperCase(); })) + '</p></div></div>'; }).join('');
      } else {
        var first = c.p.slice(0, 2).map(function (p, i) { return i === 0 ? K.lead(p) : '<p class="lead-p">' + K.rich(p) + '</p>'; }).join('');
        var rest = c.p.slice(2).map(function (p) { return '<p class="lead-p">' + K.rich(p) + '</p>'; }).join('');
        body = first + (rest ? '<details class="mr"><summary>Đọc tiếp</summary>' + rest + '</details>' : '');
      }
      h += card('<h4 class="ct">' + esc(c.h) + '</h4><div class="dai">' + body + '</div>');
    });
    return h;
  }
  K.secLong = secLong;
  function secDai(n) {
    var D = (C.DAI || {})[n]; if (!D) return '';
    return secLong(D, 'Luận giải chuyên sâu số ' + n + ': ' + D.tit, (C.DAI_GOI || {})[n]);
  }

  /* Thập thần: tính vai của từng chữ trong tứ trụ so với Nhật chủ, rồi giải thích bằng lời đời thường */
  var TT_NAMES = ['Tỷ Kiên', 'Kiếp Tài', 'Thực Thần', 'Thương Quan', 'Chính Tài', 'Thiên Tài', 'Chính Quan', 'Thất Sát', 'Chính Ấn', 'Thiên Ấn'];
  var BAN_KHI = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];
  function ttOf(dm, t) {
    var de = Math.floor(dm / 2), te = Math.floor(t / 2), same = (dm % 2) === (t % 2), r = ((te - de) + 5) % 5;
    if (r === 0) return same ? 0 : 1;      // cùng hành
    if (r === 1) return same ? 2 : 3;      // mình sinh ra nó
    if (r === 2) return same ? 5 : 4;      // mình khắc nó (tiền)
    if (r === 3) return same ? 7 : 6;      // nó khắc mình (quyền)
    return same ? 9 : 8;                   // nó sinh ra mình (ấn)
  }
  function thapThan(tt, nc) {
    var T = C.TT; if (!T || !tt || !tt.ngay) return '';
    var dm = tt.ngay.canIdx, cnt = {}, out = '';
    TT_NAMES.forEach(function (n) { cnt[n] = 0; });
    var rows = ['nam', 'thang', 'ngay', 'gio'].map(function (key) {
      var p = tt[key]; if (!p) return '';
      var cg = key === 'ngay' ? null : TT_NAMES[ttOf(dm, p.canIdx)], zg = TT_NAMES[ttOf(dm, BAN_KHI[p.chiIdx])];
      if (cg) cnt[cg]++; cnt[zg]++;
      var tr = T.tru[key];
      return '<div class="tt-col"><small>' + tr[0] + '</small><b class="tt-can">' + (cg ? esc(cg) : 'Bạn') + '</b><span class="tt-ch">' + esc(p.ten) + '</span><b class="tt-chi">' + esc(zg) + '</b><em>' + esc(tr[1]) + '</em></div>';
    }).join('');
    var ranked = TT_NAMES.slice().sort(function (a, b) { return cnt[b] - cnt[a]; });
    var top = ranked.filter(function (n) { return cnt[n] >= 2; }).slice(0, 2); if (!top.length) top = ranked.slice(0, 1);
    var miss = TT_NAMES.filter(function (n) { return cnt[n] === 0; });
    var bar = TT_NAMES.map(function (n) { return '<div class="tt-b"><span>' + esc(n) + '</span><i style="--w:' + (cnt[n] * 14.3) + '%"></i><b>' + cnt[n] + '</b></div>'; }).join('');
    out += card('<h4 class="ct">Thập thần trong lá số của bạn</h4>' + K.lead(T.gioi) + '<div class="tt-grid">' + rows + '</div><p class="muted sm">Hàng trên là chữ Thiên can, hàng dưới là chữ Địa chi (lấy khí chính của chi). Mỗi ô nói chữ đó đóng vai gì với bạn.</p>');
    out += card('<h4 class="ct">Vai nổi bật nhất của bạn</h4>' + top.map(function (n) { var d = T.d[n]; return K.callout('✦', n + ' xuất hiện ' + cnt[n] + ' lần', '<p class="co-m"><b>Là gì: </b>' + esc(d.vai) + '</p>' + K.points(d.manh) + '<p class="co-m"><b>Khi quá nhiều: </b>' + esc(d.nhieu) + '</p><p class="co-m">' + esc(d.vd) + '</p>'); }).join('') + '<div class="tt-bars">' + bar + '</div>' + (miss.length ? '<p class="muted sm">Chưa xuất hiện: ' + miss.map(esc).join(', ') + '. Vai nào vắng thì chủ đề đó thường phải tự bù bằng cố gắng.</p>' : ''));
    var all = T.nhom.map(function (g) {
      return '<div class="tt-g"><h5>' + K.ico(g.ic, 20) + esc(g.t) + '</h5>' + g.ds.map(function (n) { var d = T.d[n]; return '<div class="tt-d"><b>' + esc(n) + '</b><p><i>Là gì:</i> ' + esc(d.vai) + '</p><p><i>Khi mạnh:</i> ' + esc(d.manh) + '</p><p><i>Khi quá nhiều:</i> ' + esc(d.nhieu) + '</p><p><i>Khi thiếu:</i> ' + esc(d.thieu) + '</p><p class="tt-vd">' + esc(d.vd) + '</p></div>'; }).join('') + '</div>';
    }).join('');
    return out + card('<h4 class="ct">Đọc cả 10 thập thần</h4>' + more('Mở 10 thập thần chia theo 5 nhóm', all));
  }

  /* ---------- TỬ VI ---------- */
  function napAm(N, R) {
    var ct = (C.NAP_AM_CT || {})[N.ten], hm = (C.HANH_MAU_SO || {})[N.hanh], c = HC[N.hanh] || '#6D35D9', b = '';
    b += '<div class="na-hero" style="--c:' + c + '"><span class="lbl">Bản mệnh nạp âm</span><h4>' + esc(N.ten) + '</h4><p>' + esc(N.nghia) + '</p><span class="tag2 big">Hành ' + esc(N.hanh) + '</span><div class="na-art">' + K.elemArt(N.hanh, 150) + '</div></div>';
    b += K.lead(C.NAP_AM_DOI[N.ten]);
    if (ct && ct.anDu && String(C.NAP_AM_DOI[N.ten] || '').indexOf(ct.anDu) < 0) b += K.callout('🖼️', 'Hình ảnh của bạn', '<p>' + K.rich(ct.anDu) + '</p>');
    b += deep(((C.SAU || {}).NAP_AM || {})[N.ten]);
    if (ct && ct.tinhCach) b += '<h5 class="sub">Tính cách và điểm yếu</h5>' + K.points(ct.tinhCach);
    if (ct && (ct.nghe || ct.tien)) b += tl([['💼 Nghề và công việc', ct.nghe || ''], ['💰 Tiền bạc', ct.tien || '']].filter(function (r) { return r[1]; }), 'rows');
    if (hm) b += '<h5 class="sub">Màu, số, hướng hợp bạn</h5><div class="mshh"><div><span>🎨 Màu hợp</span>' + K.chips(K.splitList(hm.mau), 'v') + '</div><div><span>🌱 Màu tương sinh</span>' + K.chips(K.splitList(hm.sinh), 'g') + '</div><div><span>🚫 Nên tiết chế</span>' + K.chips(K.splitList(hm.tiet), 'r') + '</div><div><span>🔢 Số</span>' + K.chips(K.splitList(hm.so), 'o') + '</div><div><span>🧭 Hướng</span>' + K.chips(K.splitList(hm.huong), 'b') + '</div></div>';
    var ex = (C.NAP_AM_NGOAI_LE || []).filter(function (e) { return e.ten === N.ten; })[0];
    if (ex) b += K.callout('⚖️', 'Ngoại lệ hay gặp', '<p>' + esc(N.ten) + ' gặp hành <b>' + esc(ex.hanhKhac) + '</b> khắc mình nhưng không xấu. ' + K.rich(ex.ly) + '</p>');
    if (C.LUU_Y_NAP_AM) b += more('Đọc nạp âm cho đúng', K.points(C.LUU_Y_NAP_AM.join(' ')));
    return b;
  }
  function secTuVi(R) {
    var N = R.napAm, CG = C.CON_GIAP[R.conGiap.chi], HG = C.NGU_HANH[N.hanh], q = R.conGiap.quanHe, tt = R.tuTru, nc = C.NHAT_CHU[tt.ngay.can], nct = (C.NHAT_CHU_CT || {})[tt.ngay.can];
    var h = K.head('☯', 'Tử vi – Can Chi', 'Từ ngày sinh âm lịch: bản mệnh, con giáp và nhịp của từng năm.', '#D2358A');
    h += card(napAm(N, R), 'nobg');
    h += card('<div class="hh-h" style="color:' + (HC[N.hanh] || '#6D35D9') + '">' + K.elemArt(N.hanh, 84) + '<h4 class="ct">Hành ' + esc(N.hanh) + ' trong đời thường</h4></div>' + K.elements(N.hanh, R.nangLuong.hanhSinh, R.nangLuong.hanhKhac) + K.lead(HG.tinh) + K.points(HG.doi) + K.callout('💡', 'Lời khuyên cho hành ' + N.hanh, '<p>' + K.rich(HG.khuyen) + '</p>') + '<h5 class="sub">Nghề thường hợp</h5>' + K.chips(K.splitList(HG.nghe), 'v'));
    // con giáp
    h += card('<div class="cg-h"><span class="cg-ic">' + K.ico('wheel', 30) + '</span><div>' + lbl('Tuổi ' + R.canChi.nam.ten) + '<h4 class="ct big">Con ' + esc(R.conGiap.ten) + '</h4></div></div>' + K.lead(CG.tinh) + tl([['💼 Công việc', CG.viec], ['💰 Tiền bạc', CG.tien], ['❤️ Tình yêu', CG.tinhYeu], ['✦ Lời khuyên', CG.khuyen]], 'rows') +
      (CG.chiTiet ? deepList(CG.chiTiet) : '') +
      '<h5 class="sub">Hợp và xung</h5><div class="hx"><div><span>🤝 Hợp làm việc, kết bạn</span>' + K.chips(q.tamHop.concat([q.lucHop]), 'g') + '<small>tam hợp và lục hợp</small></div><div><span>⚡ Cần để ý khi hợp tác lớn</span>' + K.chips([q.lucXung, q.lucHai], 'r') + '<small>xung và hại</small></div></div><p class="note">Hợp hay xung tuổi chỉ là một gợi ý. Người hợp tuổi nhưng không hợp tính vẫn khó; người xung tuổi nhưng biết nhường vẫn tốt.</p>' +
      (C.LUU_Y_CON_GIAP ? more('Tra con giáp sai, tuổi kiêng kỵ: chỗ nào là cổ thư, chỗ nào là dân gian?', K.points(C.LUU_Y_CON_GIAP.concat(C.GIAI_OAN_CON_GIAP || []).join(' '))) : ''));
    h += secLong((C.CG8 || {})[R.conGiap.chi], 'Luận giải chuyên sâu tuổi ' + R.conGiap.chi + ' (' + R.conGiap.ten + '): ' + (((C.CG8 || {})[R.conGiap.chi] || {}).tit || ''));
    // tứ trụ
    var P = [['Năm', tt.nam], ['Tháng', tt.thang], ['Ngày', tt.ngay], ['Giờ', tt.gio]];
    h += card('<h4 class="ct">Tứ trụ (theo tiết khí)</h4><div class="pillars">' + P.map(function (p) { var x = p[1]; return '<div class="pillar" style="--c:' + (x ? HC[x.hanhCan] || '#6D35D9' : '#BBBBBB') + '"><small>' + p[0] + '</small><div class="cc">' + (x ? esc(x.ten) : 'Chưa rõ') + '</div>' + (x ? '<span class="el"><i style="background:' + (HC[x.hanhCan] || '#999999') + '"></i>' + esc(x.hanhCan) + '<i style="background:' + (HC[x.hanhChi] || '#999999') + '"></i>' + esc(x.hanhChi) + '</span>' : '') + '</div>'; }).join('') + '</div>' +
      K.callout('🌗', 'Nhật chủ ' + nc.ten, K.points(nc.y, true) + (nct ? '<p class="co-m">' + K.rich(nct.hinh) + '</p>' : '')) + (nct ? K.tabs([{ ic: 'work', t: 'Công sở', html: K.points(nct.viec) + deep((((C.SAU || {}).NHAT_CHU || {})[tt.ngay.can] || {}).viec) }, { ic: 'money', t: 'Tiền bạc', html: K.points(nct.tien) + deep((((C.SAU || {}).NHAT_CHU || {})[tt.ngay.can] || {}).tien) }, { ic: 'love', t: 'Hôn nhân', html: K.points(nct.honnhan) + deep((((C.SAU || {}).NHAT_CHU || {})[tt.ngay.can] || {}).honnhan) }, { ic: 'alert', t: 'Mặt yếu', html: K.points(nct.yeu) + deep((((C.SAU || {}).NHAT_CHU || {})[tt.ngay.can] || {}).yeu) + K.goodbad([nct.lam], [], 'Nên làm', '')}, { ic: 'sun', t: 'Mùa sinh', html: K.points(nct.mua) }], HC[tt.ngay.hanhCan] || '#6D35D9') : '') + (C.TU_TRU_LUU_Y ? more('Cách lập Tứ trụ và các điểm cần lưu ý', K.points(C.TU_TRU_LUU_Y.join(' '))) : '') + '<p class="note">Tứ trụ đổi năm ở tiết Lập Xuân (đầu tháng 2), khác con giáp tính theo Tết âm lịch. Sinh giữa hai mốc này thì hai kết quả có thể khác nhau, đó là bình thường.</p>');
    h += thapThan(tt, nc);
    // cung phi
    h += R.cungPhi.map(function (c) {
      var d = C.CUNG_PHI[c.ten];
      return (c === R.cungPhi[0] ? card('<h4 class="ct">Cung phi là gì?</h4>' + K.lead('Cung phi là cách phong thủy Bát trạch chia mọi người thành 8 nhóm (Khảm, Ly, Chấn, Tốn, Càn, Khôn, Cấn, Đoài) dựa trên năm sinh và giới tính. Nó không nói chuyện giàu nghèo, mà chỉ cho bạn biết hướng nào hợp để kê giường, đặt bàn làm việc, mở cửa chính.') + '<p class="lead-p">8 nhóm này lại chia đôi: Đông tứ mệnh (Khảm, Ly, Chấn, Tốn) và Tây tứ mệnh (Càn, Khôn, Cấn, Đoài). Người nhóm nào hợp 4 hướng của nhóm đó. Dùng khi chọn nhà, sắp lại phòng ngủ hoặc phòng làm việc.</p>') : '') + card(lbl('Cung phi bát trạch' + (R.cungPhi.length > 1 ? ' (' + (c.gioiTinh === 'nam' ? 'nam' : 'nữ') + ')' : '')) + '<h4 class="ct big">Cung ' + esc(c.ten) + ' · ' + esc(c.nhom) + '</h4>' + K.lead(d.y) + deep(((C.SAU || {}).CUNG_PHI || {})[c.ten]) +
        K.figure('La bàn 8 hướng của cung ' + c.ten, K.compass(c.tot, c.xau, c.ten), 'Xanh là hướng tốt để kê giường, bàn làm việc, cửa chính. Đỏ là hướng nên tránh.') +
        K.goodbad([d.nha], [d.tranh], 'Nên sắp xếp', 'Nên tránh') + (d.vd ? K.callout('🏠', 'Áp vào nhà bạn', K.points(d.vd)) + K.chips(['Bàn làm việc nhìn về: ' + d.banLamViec], 'g') + K.chips(['Khu phụ, kho, vệ sinh: ' + d.khuPhu], 'o') : '') + '<p class="note">' + esc(C.CUNG_PHI_LUU_Y) + '</p>');
    }).join('');
    if (C.HUONG_Y) {
      h += card('<h4 class="ct">8 hướng nghĩa là gì trong đời thường</h4><div class="dirs">' + C.HUONG_Y.map(function (r) { var f = (r[2].match(/^[^.!?]*[.!?]?/) || [r[2]])[0]; return '<div class="dir ' + r[1] + '"><b>' + esc(r[0]) + '</b><span>' + esc(f) + '</span></div>'; }).join('') + '</div><p class="note">Tên hướng nghe nặng chỉ là nhãn tượng trưng của sách cổ. Nắng gió, thông thoáng, an toàn và công năng hợp lý luôn đi trước.</p>');
      h += card('<h4 class="ct">Áp dụng vào từng không gian trong nhà</h4>' + K.tabs(C.UNG_DUNG_NHA.map(function (r) { var m = r[0].match(/^(\S+)\s+(.*)$/); return { ic: K.icoMap[m[1].replace(/[\uFE0E\uFE0F]/g, '')] || 'spark', t: m[2].replace(/\s*\(.*\)/, ''), html: K.points(r[1]) }; }), '#D92E8F'));
      h += card('<h4 class="ct">Vợ chồng khác nhóm Đông và Tây tứ mệnh thì sao?</h4><p class="lead-p">Khoảng một nửa các cặp vợ chồng rơi vào hai nhóm đối nhau, và không nhóm nào may mắn hơn nhóm nào. Cách xử lý thực tế là chia theo không gian, không bắt cả nhà chiều một người.</p>' + tl(C.VO_CHONG_KHAC_NHOM, 'rows') + more('Các chỗ còn tranh cãi giữa các nguồn', K.points(C.CUNG_PHI_TRANH_CAI.join(' '))));
    }
    return h;
  }

  /* ---------- HOÀNG ĐẠO ---------- */
  function secHoangDao(R) {
    var z = R.cungHoangDao, d = C.HOANG_DAO[z.ten];
    return K.head('☾', 'Cung hoàng đạo', 'Cung Mặt Trời theo ngày sinh dương lịch.', '#833BD6') +
      '<div class="zd"><div class="zd-s">' + esc(z.kyHieu) + '\uFE0E</div><div>' + lbl('Cung của bạn') + '<h4>' + esc(z.ten) + '</h4>' + K.chips([z.nguyenTo, z.hanhTinh], 'v') + '</div></div>' +
      card(K.lead(d.tinh) + K.points(d.doi) + K.callout('💡', 'Lời khuyên cho ' + z.ten, '<p>' + K.rich(d.khuyen) + '</p>') + '<p class="note">Đây là cung Mặt Trời. Bản đồ sao đầy đủ cần giờ và nơi sinh.</p>', 'nobg') + hdChiTiet(z);
  }
  /* chi tiết đời thường từ Deep Research: mỗi mảng một tab, ví dụ "hay làm, hay nói, hay vướng", việc nên làm tick được */
  function hdChiTiet(z) {
    var c = (C.HOANG_DAO_CT || {})[z.ten]; if (!c) return '';
    var vd = c.vd || [];
    return K.tabs([
      { ic: 'work', t: 'Công sở', html: K.points(c.congso) },
      { ic: 'money', t: 'Tiền bạc', html: K.points(c.tien) },
      { ic: 'love', t: 'Tình yêu', html: K.points(c.tinhyeu) },
      { ic: 'child', t: 'Nuôi con', html: K.points(c.nuoicon) },
      { ic: 'door', t: 'Hai bên', html: K.points(c.giadinh) }
    ], '#833BD6') +
      (vd[0] ? card('<h4 class="ct">Người cung ' + esc(z.ten) + ' hay…</h4>' + tl([['spark', 'Hay làm gì', vd[0]], ['wheel', 'Hay nói gì', vd[1]], ['alert', 'Hay vướng chuyện gì', vd[2]]].filter(function (r) { return r[2]; }), 'rows')) : '') +
      card(K.goodbad([], [c.yeu], '', 'Mặt cần để ý') + K.check(c.nen || [], '3 việc nên làm') + '<div class="prof">' + K.chips([c.hop], 'v') + '</div>') +
      more('Thói quen sức khỏe', K.points(c.sk)) +
      (C.HOANG_DAO_LUU_Y ? more('Cần biết: sinh giáp ranh, cung Mặt Trăng và cung Mọc', K.points(C.HOANG_DAO_LUU_Y.join(' '))) : '');
  }

  /* ---------- HỢP MỆNH ---------- */
  function secNangLuong(R) {
    var E = R.nangLuong, KN = R.ketNoi, nc = R.tuTru.ngay.hanhCan;
    var h = K.head('◈', 'Hợp mệnh: màu, số, đá, hướng', 'Tính từ hành ' + E.hanh + ' của bản mệnh và hành ' + E.hanhSinh + ' sinh cho bạn.', '#D91E88');
    /* Mỗi ô màu lấy đúng màu thật theo TÊN màu, không ghép theo thứ tự mảng hex (trước đây lệch: "vàng" ra nâu, "xanh navy" ra xám). Màu mẫu này cố ý KHÔNG theo tông tím của trang. */
    var MAU = { 'trắng': '#F4F1EC', 'xám': '#9E9AA3', 'bạc': '#C9C7CC', 'ánh kim': '#D9B46A', 'xanh lá': '#4FA36A', 'xanh rêu': '#6B7F3A', 'đen': '#1E1B22', 'xanh dương': '#3C7AD1', 'xanh navy': '#1F3563', 'đỏ': '#D2362E', 'hồng': '#F08CB4', 'tím': '#8A4FC7', 'cam': '#F28A2E', 'vàng': '#F2C230', 'nâu đất': '#8C5A3A', 'be': '#E3D2B3' };
    var allMau = E.mauBanMenh.concat(E.mauTuongSinh).filter(function (m, i, a) { return a.indexOf(m) === i; });
    var sw = '<div class="swl">' + allMau.map(function (m) { return '<div><span class="swatch" style="background:' + (MAU[m] || '#BBB') + '"></span><small>' + esc(m) + '</small></div>'; }).join('') + '</div>';
    h += card('<h4 class="ct">🎨 Màu nên dùng</h4>' + sw + '<div class="mshh"><div><span>Bản mệnh</span>' + K.chips(E.mauBanMenh, 'v') + '</div><div><span>Tương sinh</span>' + K.chips(E.mauTuongSinh, 'g') + '</div><div><span>Nên hạn chế làm màu chủ đạo</span>' + K.chips(E.mauHanChe, 'r') + '</div></div>');
    h += '<div class="grid g2" style="margin-top:16px"><div class="card"><h4 class="ct">🔢 Số may mắn</h4><div class="nums">' + E.so.map(function (n) { return '<span>' + n + '</span>'; }).join('') + '</div></div><div class="card"><h4 class="ct">💎 Đá năng lượng</h4>' + K.chips(E.da, 'o') + '<h4 class="ct" style="margin-top:.9rem">🧭 Hướng thuận</h4>' + K.chips(E.huong, 'b') + '</div></div>';
    h += card('<h4 class="ct">Dùng ra sao trong đời thường?</h4>' + K.check(['Chọn màu hợp mệnh cho thứ bạn nhìn thấy mỗi ngày: hình nền điện thoại, ví, ốp lưng, áo đi họp hoặc đi phỏng vấn.', 'Dùng số hợp mệnh khi chọn đuôi số điện thoại, biển số, mật khẩu dễ nhớ, nhưng đừng tốn nhiều tiền chỉ vì số đẹp.', 'Đá năng lượng chỉ là món trang sức mang ý niệm nhắc nhở. Đừng chi quá khả năng vì "mệnh".', 'Hướng thuận hữu ích khi chọn chỗ ngồi làm việc hoặc kê giường: ưu tiên ánh sáng và thông thoáng trước, hướng sau.'], 'Tick những việc bạn sẽ thử'));
    h += card('<h4 class="ct">Cầu nối: con số ↔ bản mệnh</h4><div class="bridge"><div><small>Đường đời ' + R.thanSo.duongDoi + '</small><b style="--c:' + (HC[KN.hanhDuongDoi] || '#6D35D9') + '">' + esc(KN.hanhDuongDoi) + '</b></div><span>⇄</span><div><small>Bản mệnh</small><b style="--c:' + (HC[KN.hanhBanMenh] || '#6D35D9') + '">' + esc(KN.hanhBanMenh) + '</b></div><span>⇄</span><div><small>Nhật chủ</small><b style="--c:' + (HC[nc] || '#6D35D9') + '">' + esc(nc) + '</b></div></div>' + K.lead(C.QUAN_HE_HANH[KN.quanHe]));
    return h;
  }

  /* ---------- NĂM NAY ---------- */
  var THAI = { green: [88, 'Thuận', '#622E9E'], red: [22, 'Cần cẩn trọng', '#D24A97'], amber: [45, 'Để ý', '#E52491'] };
  function yearCard(Y, T, label, ppl) {
    var th = C.THAI_TUE[Y.thaiTue], g = THAI[th.mau] || [62, 'Bình thường', '#6D35D9'], N = C.NAM_CA_NHAN[ppl];
    var h = card(lbl(label + ' · ' + Y.canChi + ' (' + Y.con + ' · ' + Y.napAm.ten + ')') + '<h4 class="ct big">' + esc(th.nhan) + '</h4>' + K.gauge(g[0], g[1], 'Thái Tuế', g[2]) + K.lead(th.y) + '<h5 class="sub">Việc thực tế nên làm</h5>' + K.check(th.viec) + '<div class="py"><span>' + ppl + '</span><div><b>Năm cá nhân số ' + ppl + ': ' + esc(N.ten) + '</b><p>' + K.rich(N.tomTat) + '</p></div></div>');
    h += Y.saoHan.map(function (s) {
      var d = C.SAO_HAN[s.sao], sc = d.tinh === 'Tốt' ? [86, '#622E9E'] : d.tinh === 'Bình thường' ? [60, '#6D35D9'] : d.tinh === 'Xấu' ? [20, '#D24A97'] : [42, '#E52491'];
      return card(lbl('Sao hạn' + (Y.saoHan.length > 1 ? ' (' + (s.gioiTinh === 'nam' ? 'nam' : 'nữ') + ')' : '') + ' · ' + Y.tuoiMu + ' tuổi mụ') + '<h4 class="ct big">Sao ' + esc(s.sao) + '</h4>' + K.gauge(sc[0], d.tinh, 'Mức của sao', sc[1]) + K.lead(d.tom) + (d.ct ? '<div class="sao-meta"><span class="tag2 ' + (sc[0] >= 60 ? 'g' : 'o') + '">' + esc(d.ct.loai) + '</span></div>' + tl([['🌙 Đời thường hay gặp', d.ct.viec], ['📅 Tháng cần để ý', d.ct.thang], ['🕯️ Ngày cúng truyền thống', d.ct.cung], ['🌿 Việc thực tế nên làm', d.ct.lam]], 'rows') : '') + more('Điều thực tế nên làm', K.points(d.thuc) + K.check(d.viec)));
    }).join('');
    return h;
  }
  function secNamNay(R) {
    var T = R.thanSo;
    return K.head('★', 'Năm nay và năm tới', 'Kết hợp Thái Tuế, sao hạn dân gian và năm cá nhân của thần số học.', '#E52491') + yearCard(R.namNay, T, 'Năm nay (âm lịch ' + R.namNay.namAm + ')', T.namCaNhan) +
      '<h4 class="ct big" style="margin:26px 0 0">Năm tới sắp đến</h4>' + yearCard(R.namSau, T, 'Năm tới (âm lịch ' + R.namSau.namAm + ')', T.namCaNhanToi) + '<p class="note">' + esc(C.SAO_HAN_NOTE) + '</p>' + (C.DOI_THANH_VIEC ? card('<h4 class="ct">Từ quan niệm dân gian sang việc làm được ngay</h4>' + tl(C.DOI_THANH_VIEC.map(function (r) { return ['✦ ' + r[0], r[1]]; }), 'rows')) : '') + (C.LUU_Y_SAO_HAN ? more('Cách tính sao hạn và cách hiểu cho đúng', K.points(C.LUU_Y_SAO_HAN.join(' '))) : '');
  }

  /* ---------- KẾ HOẠCH 30 NGÀY ---------- */
  function secKeHoach(R) {
    var T = R.thanSo, S = C.SO[T.duongDoi], N = C.NAM_CA_NHAN[T.namCaNhan], th = C.THAI_TUE[R.namNay.thaiTue];
    var wk = [['Tuần 1 · Chọn việc', 'Viết ra 3 mục tiêu cho 30 ngày tới, đối chiếu với chủ đề tháng này: ' + C.THANG_CA_NHAN[T.thangCaNhan], '#6D35D9'], ['Tuần 2 · Bắt đầu', S.nenLam[0], '#D2358A'], ['Tuần 3 · Giữ nhịp', N.nenLam[0], '#F23AA2'], ['Tuần 4 · Soi lại', 'Viết lại: điều gì giống như bản đồ nói, điều gì không giống. Điều chỉnh việc cho tháng sau. ' + (th.viec[0] || ''), '#622E9E']];
    return K.head('🗓', 'Kế hoạch 30 ngày của bạn', 'Tổng hợp từ số Đường đời, năm cá nhân và Thái Tuế, để biến hiểu biết thành hành động.', '#622E9E') +
      card(K.path(wk.map(function (w, i) { return { dot: i + 1, t: w[0], c: w[2], html: K.check([w[1]]) }; })));
  }


  /* ---------- BẢN ĐỒ ĐỜI BẠN: chọn nghề, tình cảm, gia đình thì ví dụ bám sát từng vai trò ---------- */
  var JOB = { nv: ['Nhân viên', 'Làm nhân viên'], sep: ['Quản lý, sếp', 'Làm sếp'], chu: ['Chủ kinh doanh', 'Làm chủ'], tudo: ['Làm tự do', 'Làm chủ'], noitro: ['Nội trợ', 'Làm cha mẹ'], sv: ['Đang đi học', 'Làm con'] };
  var ST = { doc: 'Độc thân', yeu: 'Đang yêu', kethon: 'Đã có gia đình', don: 'Ly hôn, đơn thân' };
  var FAM = { con: 'Có con', dau: 'Ở chung nhà chồng, nhà vợ', bm: 'Đang lo cho bố mẹ' };
  function seg(text, label) {
    var m = String(text || '').match(new RegExp(label + ':\\s*(.*?)(?=\\s+Làm\\s[^:]{2,12}:|$)'));
    return m ? label + ': ' + m[1].trim() : '';
  }
  function firstSent(t) { return (String(t || '').match(/^.{12,220}?[.!?](?=\s|$)/) || [String(t || '')])[0]; }
  function roleMap(num, roles) {
    var pos = { work: [64, 56], love: [256, 56], child: [30, 150], home: [160, 196], dau: [290, 150] }, i, o = '', ks = Object.keys(pos);
    ks.forEach(function (k) { o += '<line x1="160" y1="116" x2="' + pos[k][0] + '" y2="' + pos[k][1] + '" stroke="' + (roles[k] ? '#FFD3A8' : '#D9CBEF') + '" stroke-width="' + (roles[k] ? 1.6 : 1) + '"' + (roles[k] ? '' : ' stroke-dasharray="3 5"') + '/>'; });
    ks.forEach(function (k) {
      var on = roles[k], x = pos[k][0], y = pos[k][1];
      o += '<circle cx="' + x + '" cy="' + y + '" r="25" fill="' + (on ? '#1E0F47' : '#FFFFFF') + '" stroke="' + (on ? '#FFD3A8' : '#CDBDEA') + '" stroke-width="' + (on ? 1.8 : 1.2) + '"/>' +
        '<g transform="translate(' + (x - 12) + ' ' + (y - 12) + ')" fill="none" stroke="' + (on ? '#FFD3A8' : '#B7A5D8') + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + K.icoRaw(roles[k] ? roles[k].ic : { work: 'work', love: 'love', child: 'child', home: 'home', dau: 'door' }[k]) + '</g>' +
        '<text x="' + x + '" y="' + (y + 42) + '" text-anchor="middle" font-size="12" font-weight="700" fill="' + (on ? '#2B1262' : '#9A8CB8') + '">' + (on ? roles[k].t : { work: 'Công việc', love: 'Tình cảm', child: 'Làm con', home: 'Làm cha mẹ', dau: 'Dâu, rể' }[k]) + '</text>';
    });
    return '<svg class="rmap" viewBox="0 0 320 250" role="img" aria-label="Các vai trò trong đời bạn"><defs><linearGradient id="rg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1DC"/><stop offset="1" stop-color="#F0A878"/></linearGradient></defs>' + o +
      '<circle cx="160" cy="116" r="38" fill="#1E0F47" stroke="#FFD3A8" stroke-width="1.6"/><circle cx="160" cy="116" r="46" fill="none" stroke="#FFD3A8" stroke-opacity=".35" stroke-dasharray="2 5"/><text x="160" y="132" text-anchor="middle" font-family="Playfair Display,serif" font-size="46" font-weight="700" fill="url(#rg)">' + num + '</text></svg>';
  }
  function scene(c, ic, title, sub, body, rest, yr) {
    return '<div class="scene" style="--c:' + c + '"><div class="sc-h"><span class="ic">' + K.ico(ic, 22) + '</span><div><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></div><div class="bub">' + K.rich(body) + '</div>' + (rest ? more('Đọc kỹ hơn', K.points(rest)) : '') +
      (yr ? '<div class="sc-y">' + K.ico('calendar', 18) + '<div><small>Năm nay thêm một lớp</small>' + K.rich(yr) + '</div></div>' : '') + '</div>';
  }
  /* đoán vai trò từ chữ người dùng tự viết (không có AI, chỉ khớp từ khoá) */
  function jobRole(t) {
    t = ' ' + String(t || '').toLowerCase() + ' ';
    if (/nội trợ|ở nhà trông|mẹ bỉm|trông con/.test(t)) return 'noitro';
    if (/sinh viên|học sinh|đang học|du học|thực tập/.test(t)) return 'sv';
    if (/(chủ |giám đốc|ceo|founder|tự kinh doanh|bán hàng online|bán online|mở quán|mở tiệm|\bshop|quán |cửa hàng|tiệm |spa\b|salon|doanh nghiệp|công ty riêng|đại lý)/.test(t)) return 'chu';
    if (/(trưởng|quản lý|giám sát|\blead|manager|sếp|hiệu trưởng|tổng |điều hành)/.test(t)) return 'sep';
    if (/(freelance|tự do|làm tại nhà|kol|content creator|làm riêng|nhận job)/.test(t)) return 'tudo';
    return 'nv';
  }
  function famRoles(t) {
    var s = ' ' + String(t || '').toLowerCase() + ' ', r = [];
    if (/\bcon\b|\bcon (nhỏ|trai|gái)|bé |cháu |sinh em|đang bầu|mang thai|nuôi con/.test(s)) r.push('con');
    if (/chồng|\bvợ\b|nhà chồng|nhà vợ|chung nhà|làm dâu|làm rể|bố chồng|mẹ chồng|mẹ vợ|bố vợ|nhà nội|nhà ngoại|sống với/.test(s)) r.push('dau');
    var s2 = s.replace(/(mẹ|bố|ba|má) (chồng|vợ)/g, '');
    if (/\b(bố|mẹ|ba|má|cha)\b|phụng dưỡng|chăm (sóc )?(người|ông|bà)|\bbệnh\b|lo cho/.test(s2)) r.push('bm');
    return r;
  }
  function secDoiBan(R, P) {
    P = P || {};
    var jobTxt = String(P.job || '').trim(), famTxt = typeof P.fam === 'string' ? P.fam.trim() : '', fam = famRoles(famTxt);
    if (!jobTxt && !P.st && !famTxt) return '';
    var T = R.thanSo, S = C.SO[T.duongDoi], N = C.NAM_CA_NHAN[T.namCaNhan], roles = {}, sc = '', hint = '';
    function cut(x) { return x.length > 34 ? x.slice(0, 33).trim() + '…' : x; }
    if (jobTxt) {
      var code = jobRole(jobTxt), jb = JOB[code], jt = jb[1] === 'Làm cha mẹ' || jb[1] === 'Làm con' ? seg(S.giaDinh, jb[1]) : seg(S.congViec, jb[1]);
      roles.work = { ic: 'work', t: cut(jobTxt) };
      var nghe = [].concat(S.nghe || []).join(' ').toLowerCase(), words = jobTxt.toLowerCase().split(/[\s,;/]+/).filter(function (w) { return w.length > 2; }),
        hit = words.some(function (w) { return nghe.indexOf(w) >= 0; });
      sc += scene('#6D35D9', 'work', 'Với công việc: ' + cut(jobTxt), 'Mình đọc nghề này như vai "' + jb[1].toLowerCase() + '"' + (hit ? ', và nghề của bạn trùng nhóm nghề hợp số ' + T.duongDoi : ''), firstSent(jt), jt.slice(firstSent(jt).length).trim(), firstSent(N.congViec));
    }
    if (P.st && ST[P.st]) {
      roles.love = { ic: 'love', t: ST[P.st] };
      sc += scene('#C42B7C', 'love', 'Trong tình cảm: ' + ST[P.st], P.st === 'doc' ? 'Khi bước vào một mối quan hệ' : 'Cách yêu, cãi nhau, hàn gắn', firstSent(S.tinhYeu), S.tinhYeu.slice(firstSent(S.tinhYeu).length).trim(), firstSent(N.tinhCam));
    }
    if (fam.indexOf('con') >= 0) { roles.home = { ic: 'child', t: 'Có con' }; var a = seg(S.giaDinh, 'Làm cha mẹ'); sc += scene('#D92E8F', 'child', 'Làm cha mẹ', 'Nuôi dạy con', firstSent(a), a.slice(firstSent(a).length).trim(), ''); }
    if (fam.indexOf('dau') >= 0) { roles.dau = { ic: 'door', t: 'Dâu, rể' }; var b = seg(S.giaDinh, 'Làm dâu/rể'); sc += scene('#B90F6F', 'door', 'Làm dâu, làm rể', 'Quan hệ nhà hai bên', firstSent(b), b.slice(firstSent(b).length).trim(), ''); }
    if (fam.indexOf('bm') >= 0) { roles.child = { ic: 'home', t: 'Lo cho bố mẹ' }; var c2 = seg(S.giaDinh, 'Làm con'); sc += scene('#5B2E8F', 'home', 'Làm con của bố mẹ', 'Chữ hiếu theo kiểu của bạn', firstSent(c2), c2.slice(firstSent(c2).length).trim(), ''); }
    if (famTxt && !fam.length) hint = '<p class="note">Mình chưa nhận ra vai nào trong phần gia đình bạn viết. Thử ghi kiểu: "có con nhỏ", "ở chung nhà chồng", "đang chăm bố mẹ".</p>';
    if (!sc) return '';
    return K.head('compass', 'Đời bạn trong bản đồ này', 'Từ điều bạn vừa viết, ví dụ dưới đây bám sát từng vai trò.', '#6D35D9') +
      card(roleMap(T.duongDoi, roles) + '<p class="muted sm" style="text-align:center;margin:.2rem 0 0">Vòng sáng là những vai trò bạn đang đóng.</p>') + sc + hint + '<p class="note">Mình đọc chữ bạn viết bằng cách khớp từ khoá, nên có thể chưa đúng hết. Ví dụ là xu hướng chung của số ' + T.duongDoi + '.</p>';
  }

  window.HMK = { secDoiBan: secDoiBan, secThanSo: secThanSo, secTuVi: secTuVi, secHoangDao: secHoangDao, secNangLuong: secNangLuong, secNamNay: secNamNay, secKeHoach: secKeHoach };
})();
