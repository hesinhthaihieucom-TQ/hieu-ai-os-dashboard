/* Hiểu Mệnh — dựng phần "Bản đồ sao": bánh xe chiêm tinh, Mặt Trời, Mặt Trăng, Cung Mọc, các hành tinh, 12 nhà, góc chiếu.
   Chỉ dựng giao diện từ engine-sao.js + noi-dung-sao.js. */
(function () {
  'use strict';
  var K = window.HMV, S = window.HMSao, C = window.HM.SAO;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function card(inner, cls) { return '<div class="card ' + (cls || '') + '" style="margin-top:16px">' + inner + '</div>'; }
  var SN = S.SIGNS, SHORT = ['MT', 'Tr', 'Th', 'Ki', 'Hỏ', 'Mộ', 'Thổ', 'TV', 'HV', 'DV', 'NB'];
  var EL = ['Lửa', 'Đất', 'Khí', 'Nước'], MODE = ['Khởi xướng', 'Kiên định', 'Linh hoạt'];
  function pos(p) { return SN[p.sign] + ' ' + Math.floor(p.deg) + '°' + String(Math.round((p.deg % 1) * 60)).padStart(2, '0') + '′'; }

  /* ---------- bánh xe ---------- */
  function wheel(ch) {
    var cx = 200, cy = 200, asc = ch.hasTime ? ch.asc : 0;
    function ang(lon) { return (180 + (lon - asc)) * Math.PI / 180; }
    function P(lon, r) { var a = ang(lon); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
    function seg(l1, l2, r1, r2) {
      var a = P(l1, r2), b = P(l2, r2), c = P(l2, r1), d = P(l1, r1);
      return 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'A' + r2 + ' ' + r2 + ' 0 0 0 ' + b[0].toFixed(1) + ' ' + b[1].toFixed(1) + 'L' + c[0].toFixed(1) + ' ' + c[1].toFixed(1) + 'A' + r1 + ' ' + r1 + ' 0 0 1 ' + d[0].toFixed(1) + ' ' + d[1].toFixed(1) + 'Z';
    }
    var s = '<svg class="sao-w" viewBox="0 0 400 400" role="img" aria-label="Bánh xe bản đồ sao của bạn"><defs><radialGradient id="sg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3a1d6e"/><stop offset="1" stop-color="#1a0f2e"/></radialGradient></defs>' +
      '<circle cx="200" cy="200" r="190" fill="url(#sg)"/>';
    var fills = ['rgba(255,150,120,.20)', 'rgba(176,140,255,.20)', 'rgba(255,200,140,.16)', 'rgba(150,170,255,.18)'];
    for (var i = 0; i < 12; i++) {
      s += '<path d="' + seg(i * 30, (i + 1) * 30, 150, 186) + '" fill="' + fills[i % 4] + '" stroke="rgba(255,211,168,.35)" stroke-width=".8"/>';
      var m = P(i * 30 + 15, 168);
      s += '<text x="' + m[0].toFixed(1) + '" y="' + (m[1] + 4).toFixed(1) + '" text-anchor="middle" class="sao-sg">' + (i + 1) + '</text>';
    }
    s += '<circle cx="200" cy="200" r="150" fill="none" stroke="rgba(255,211,168,.45)"/><circle cx="200" cy="200" r="94" fill="rgba(20,10,40,.55)" stroke="rgba(255,211,168,.28)"/>';
    if (ch.hasTime) {
      for (var h = 1; h <= 12; h++) {
        var a1 = P(ch.cusps[h], 94), a2 = P(ch.cusps[h], 150), main = h === 1 || h === 4 || h === 7 || h === 10;
        s += '<line x1="' + a1[0].toFixed(1) + '" y1="' + a1[1].toFixed(1) + '" x2="' + a2[0].toFixed(1) + '" y2="' + a2[1].toFixed(1) + '" stroke="' + (main ? '#FFB38A' : 'rgba(255,211,168,.3)') + '" stroke-width="' + (main ? 1.6 : .7) + '"/>';
        var n1 = ch.cusps[h], n2 = ch.cusps[h % 12 + 1], mid = n1 + S.rev(n2 - n1) / 2, t = P(mid, 128);
        s += '<text x="' + t[0].toFixed(1) + '" y="' + (t[1] + 3).toFixed(1) + '" text-anchor="middle" class="sao-hn">' + h + '</text>';
      }
      var ac = P(ch.asc, 196), mc = P(ch.mc, 196);
      s += '<text x="' + (ac[0] - 4).toFixed(1) + '" y="' + (ac[1] - 6).toFixed(1) + '" class="sao-ax" text-anchor="end">Mọc</text><text x="' + mc[0].toFixed(1) + '" y="' + (mc[1] - 4).toFixed(1) + '" class="sao-ax" text-anchor="middle">Đỉnh</text>';
    }
    /* góc chiếu */
    ch.aspects.forEach(function (a) {
      if (a.key === 'conj') return;
      var pa = findLon(ch, a.a), pb = findLon(ch, a.b); if (pa == null || pb == null) return;
      var p1 = P(pa, 92), p2 = P(pb, 92), col = a.key === 'tri' || a.key === 'sext' ? 'rgba(190,160,255,.75)' : 'rgba(255,140,170,.8)';
      s += '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + (a.lech < 2 ? 1.5 : .8) + '"' + (a.key === 'sext' ? ' stroke-dasharray="3 3"' : '') + '/>';
    });
    /* hành tinh, tách các điểm sát nhau */
    var pl = ch.planets.map(function (p) { return { p: p, lon: p.lon, d: p.lon }; }).sort(function (a, b) { return a.lon - b.lon; });
    for (var it = 0; it < 30; it++) {
      var moved = false;
      for (var q = 0; q < pl.length; q++) {
        var nx = pl[(q + 1) % pl.length], gap = S.rev(nx.d - pl[q].d); if (q === pl.length - 1 && pl.length > 1) gap = S.rev(nx.d + 360 - pl[q].d) % 360 || 360;
        if (gap < 8 && gap >= 0) { var push = (8 - gap) / 2; pl[q].d = S.rev(pl[q].d - push); nx.d = S.rev(nx.d + push); moved = true; }
      }
      if (!moved) break;
    }
    pl.forEach(function (o) {
      var dot = P(o.lon, 150), lab = P(o.d, 114), lg = P(o.d, 134), p = o.p;
      s += '<circle cx="' + dot[0].toFixed(1) + '" cy="' + dot[1].toFixed(1) + '" r="2.2" fill="#FFB38A"/><line x1="' + dot[0].toFixed(1) + '" y1="' + dot[1].toFixed(1) + '" x2="' + lab[0].toFixed(1) + '" y2="' + lab[1].toFixed(1) + '" stroke="rgba(255,211,168,.35)" stroke-width=".6"/>' +
        '<circle cx="' + lab[0].toFixed(1) + '" cy="' + lab[1].toFixed(1) + '" r="10.5" fill="' + (p.id < 2 ? '#FFB38A' : p.id === 10 ? '#B795FF' : '#2A1650') + '" stroke="#FFD3A8" stroke-width="1"/>' +
        '<text x="' + lab[0].toFixed(1) + '" y="' + (lab[1] + 3.4).toFixed(1) + '" text-anchor="middle" class="sao-pl" fill="' + (p.id < 2 ? '#2A1650' : '#FFE9D2') + '">' + SHORT[p.id] + '</text>';
    });
    return s + '</svg>';
  }
  function findLon(ch, k) {
    if (k === 'asc') return ch.asc; if (k === 'mc') return ch.mc;
    for (var i = 0; i < ch.planets.length; i++) if (ch.planets[i].id === k) return ch.planets[i].lon; return null;
  }
  function legend() {
    return '<div class="sao-lg">' + SN.map(function (n, i) { return '<span><b>' + (i + 1) + '</b>' + esc(n) + '</span>'; }).join('') + '</div>' +
      '<div class="sao-lg2"><span>MT Mặt Trời</span><span>Tr Mặt Trăng</span><span>Th Thủy</span><span>Ki Kim</span><span>Hỏ Hỏa</span><span>Mộ Mộc</span><span>Thổ Thổ</span><span>TV Thiên Vương</span><span>HV Hải Vương</span><span>DV Diêm Vương</span><span>NB Nút Bắc</span></div>';
  }
  function row(p, ch) {
    var H = C.HANH[p.id];
    return '<tr><td><b>' + esc(H[0]) + '</b></td><td>' + esc(pos(p)) + (p.retro && p.id >= 2 ? ' <em>nghịch hành</em>' : '') + '</td><td>' + (ch.hasTime ? 'Nhà ' + p.house : '–') + '</td></tr>';
  }
  function houseTopic(h) { return C.HOUSE[h - 1].chu; }
  function inHouse(p, ch) {
    if (!ch.hasTime) return '';
    var H = C.HANH[p.id];
    return '<p class="muted sm" style="margin:.6rem 0 0"><b>' + esc(H[0]) + ' ở nhà ' + p.house + ' (' + esc(houseTopic(p.house)) + ').</b> Phần ' + esc(H[1]) + ' của bạn được đặt vào chuyện ' + esc(houseTopic(p.house)) + ': đây là nơi bạn hay thấy mình bị gọi tên nhiều nhất.</p>';
  }
  function planetBlock(p, txt, ch) {
    var H = C.HANH[p.id];
    return '<div class="sao-pb"><div class="sao-pb-h"><i>' + SHORT[p.id] + '</i><div><b>' + esc(H[0]) + ' ở ' + esc(SN[p.sign]) + '</b><small>' + esc(pos(p)) + (ch.hasTime ? ' · nhà ' + p.house : '') + ' · ' + esc(H[1]) + '</small></div></div><p>' + K.rich(txt) + '</p></div>';
  }

  function secBanDoSao(R, v) {
    var ch = R.sao, h = K.head('compass', 'Bản đồ sao', 'Vị trí các hành tinh lúc bạn chào đời, đọc thành tính cách, tình yêu và đường đời.', '#6D35D9');
    if (!ch) return h + card('<h4 class="ct">Chưa lập được bản đồ sao</h4><p>Bản đồ sao cần ngày sinh đầy đủ. Bạn quay lên ô nhập, điền lại rồi bấm xem nhé.</p>');
    var sun = ch.planets[0], moon = ch.planets[1], asc = ch.hasTime ? { sign: Math.floor(ch.asc / 30), deg: ch.asc % 30, lon: ch.asc } : null;
    var hh = (v.h !== '' && v.h != null) ? (v.h + 'h' + String(v.mi || 0).padStart(2, '0')) : 'chưa rõ giờ';

    /* 1. bánh xe + tổng quan */
    h += card('<h4 class="ct">Bánh xe sao của bạn</h4><p class="muted sm">Vòng ngoài là 12 cung hoàng đạo, vòng giữa là 12 nhà (số nhỏ), các chấm tròn là hành tinh. Đường nối trong là góc chiếu: nét hồng là căng thẳng, nét tím là thuận lợi.</p>' +
      '<div class="sao-wrap">' + wheel(ch) + '</div>' + legend() +
      (ch.hasTime ? '' : '<p class="muted sm" style="margin-top:.7rem"><b>Chưa có giờ sinh.</b> Cung Mọc, Thiên Đỉnh và 12 nhà cần giờ sinh. Bạn nhập giờ và phút rồi xem lại để có đủ bản đồ.</p>'));

    var big3 = '<div class="sao-big">' +
      '<div><span>Mặt Trời</span><b>' + esc(SN[sun.sign]) + '</b><small>' + esc(C.SUN[sun.sign].t) + '</small></div>' +
      '<div><span>Mặt Trăng</span><b>' + esc(SN[moon.sign]) + '</b><small>cảm xúc bên trong</small></div>' +
      '<div><span>Cung Mọc</span><b>' + (asc ? esc(SN[asc.sign]) : 'cần giờ sinh') + '</b><small>' + (asc ? 'ấn tượng bên ngoài' : 'nhập giờ để xem') + '</small></div></div>';
    var topEl = EL.slice().sort(function (a, b) { return ch.nguyenTo[b] - ch.nguyenTo[a]; })[0], topMo = MODE.slice().sort(function (a, b) { return ch.thePhai[b] - ch.thePhai[a]; })[0];
    var bars = EL.map(function (e) { var n = ch.nguyenTo[e]; return '<div class="sao-bar"><span>' + e + '</span><i><u style="width:' + (n * 10) + '%"></u></i><b>' + n + '</b></div>'; }).join('');
    h += card('<h4 class="ct">Bộ ba của bạn</h4>' + big3 +
      '<p style="margin-top:.8rem">' + K.rich('Mặt Trời là bạn muốn trở thành ai. Mặt Trăng là bạn cần gì để thấy an toàn. Cung Mọc là người khác thấy bạn thế nào. Ba cái này càng khác nhau thì bạn càng nhiều lớp.') + '</p>' +
      '<div class="sao-els">' + bars + '</div><p>' + K.rich(C.EL[topEl]) + '</p><p>' + K.rich(C.MODE[topMo]) + '</p>' +
      '<details class="lsk"><summary><span>Bảng vị trí đầy đủ</span><b>' + ch.planets.length + ' điểm</b></summary><table class="sao-t"><tbody>' + ch.planets.map(function (p) { return row(p, ch); }).join('') + (asc ? '<tr><td><b>Cung Mọc</b></td><td>' + esc(SN[asc.sign] + ' ' + Math.floor(asc.deg) + '°') + '</td><td>Nhà 1</td></tr><tr><td><b>Thiên Đỉnh</b></td><td>' + esc(SN[Math.floor(ch.mc / 30)] + ' ' + Math.floor(ch.mc % 30) + '°') + '</td><td>Nhà 10</td></tr>' : '') + '</tbody></table>' +
      '<p class="muted sm" style="margin:.6rem 0 0">Tính theo giờ Việt Nam, ' + esc(v.plName || 'Hà Nội') + ', hệ nhà Placidus. Sinh lúc ' + esc(hh) + '. Nếu bạn sinh gần ranh giới hai cung (cách khoảng 1 độ) thì giờ sinh chính xác sẽ quyết định cung nào.</p></details>');

    /* 2. Mặt Trời */
    var S0 = C.SUN[sun.sign];
    h += card('<h4 class="ct">Mặt Trời ở ' + esc(SN[sun.sign]) + ': ' + esc(S0.t) + '</h4><p class="muted sm">' + esc(pos(sun)) + (ch.hasTime ? ' · nhà ' + sun.house : '') + '</p>' + K.points(S0.y, true) +
      K.tabs([{ ic: 'work', t: 'Công việc', html: K.points(S0.cv, true) }, { ic: 'money', t: 'Tiền bạc', html: K.points(S0.tien, true) }, { ic: 'love', t: 'Tình yêu', html: K.points(S0.tinh, true) }, { ic: 'home', t: 'Gia đình', html: K.points(S0.gd, true) }], '#6D35D9') +
      '<div class="callout"><div class="co-h"><span>' + K.ico('alert', 20) + '</span>Cạm bẫy của Mặt Trời ở ' + esc(SN[sun.sign]) + '</div><p>' + K.rich(S0.kho) + '</p></div>' + inHouse(sun, ch));
    var HD = (window.HM.HD8 || {})[SN[sun.sign]];
    if (K.secLong && HD) h += K.secLong(HD, 'Luận giải chuyên sâu Mặt Trời ở ' + SN[sun.sign] + ': ' + HD.tit);

    /* 3. Mặt Trăng */
    var M0 = C.MOON[moon.sign];
    h += card('<h4 class="ct">Mặt Trăng ở ' + esc(SN[moon.sign]) + ': cảm xúc bên trong</h4><p class="muted sm">' + esc(pos(moon)) + (ch.hasTime ? ' · nhà ' + moon.house : '') + '</p>' + K.points(M0.y, true) +
      '<div class="sao-2"><div><span>Bạn cần</span><p>' + K.rich(M0.can) + '</p></div><div><span>Khi căng thẳng</span><p>' + K.rich(M0.khi) + '</p></div></div>' + inHouse(moon, ch));

    /* 4. Cung Mọc */
    if (asc) {
      var A0 = C.ASC[asc.sign];
      h += card('<h4 class="ct">Cung Mọc ' + esc(SN[asc.sign]) + ': người khác thấy bạn thế nào</h4><p class="muted sm">' + esc(SN[asc.sign] + ' ' + Math.floor(asc.deg) + '°') + ' · Thiên Đỉnh ' + esc(SN[Math.floor(ch.mc / 30)]) + '</p>' + K.points(A0.y, true) +
        '<div class="sao-2"><div><span>Ấn tượng đầu</span><p>' + K.rich(A0.ngoai) + '</p></div><div><span>Khi bắt đầu việc mới</span><p>' + K.rich(A0.khoi) + '</p></div></div>');
    } else {
      h += card('<h4 class="ct">Cung Mọc: cần giờ sinh</h4><p>Cung Mọc là cung hoàng đạo đang mọc ở chân trời phía đông lúc bạn sinh, đổi cung cứ khoảng 2 tiếng. Bạn nhập giờ và phút sinh để xem phần này nhé.</p>');
    }

    /* 5. Kim, Hỏa, Thủy */
    var pv = ch.planets[3], pm = ch.planets[4], pt = ch.planets[2];
    h += card('<h4 class="ct">Sao Kim, Sao Hỏa, Sao Thủy: tình, giận và lời nói</h4><p class="muted sm">Ba hành tinh quyết định bạn yêu thế nào, nóng ra sao và nghĩ nói thế nào.</p>' +
      planetBlock(pv, C.VENUS[pv.sign], ch) + planetBlock(pm, C.MARS[pm.sign], ch) + planetBlock(pt, C.MERC[pt.sign], ch));

    /* 6. Mộc, Thổ, thế hệ, Nút Bắc */
    var pj = ch.planets[5], ps = ch.planets[6], nn = ch.planets[10], pu = ch.planets[7], pn = ch.planets[8], pp = ch.planets[9];
    h += card('<h4 class="ct">Sao Mộc và Sao Thổ: may mắn và bài học</h4><p class="muted sm">Hai hành tinh lớn nhất vẽ ra chỗ bạn được ưu ái và chỗ bạn phải rèn.</p>' +
      planetBlock(pj, C.JUP[pj.sign], ch) + planetBlock(ps, C.SAT[ps.sign], ch) + planetBlock(nn, C.NODE[nn.sign], ch));
    h += card('<h4 class="ct">Ba hành tinh xa: dấu ấn thế hệ</h4><p class="muted sm">Thiên Vương, Hải Vương và Diêm Vương đi chậm nên cả một lứa người sinh cùng năm có chung dấu ấn.</p>' +
      planetBlock(pu, C.URA[pu.sign] + '.', ch) + planetBlock(pn, C.NEP[pn.sign] + '.', ch) + planetBlock(pp, C.PLU[pp.sign] + '.', ch));

    /* 7. 12 nhà */
    if (ch.hasTime) {
      var HS = '';
      for (var i = 1; i <= 12; i++) {
        var ps2 = ch.planets.filter(function (p) { return p.house === i; }), H = C.HOUSE[i - 1], cu = Math.floor(ch.cusps[i] / 30);
        HS += '<details class="lsk sao-h"' + (ps2.length ? '' : '') + '><summary><span>' + esc(H.ten) + ' · ' + esc(H.chu) + '</span><b>' + esc(SN[cu]) + '</b></summary><p>' + K.rich(H.y) + '</p>' +
          (ps2.length ? '<div class="chp">' + ps2.map(function (p) { return '<span class="chip2">' + esc(C.HANH[p.id][0]) + ' ở ' + esc(SN[p.sign]) + '</span>'; }).join('') + '</div>' : '<p class="muted sm">Nhà này không có hành tinh. Hãy đọc theo cung ' + esc(SN[cu]) + ' đang nằm ở đầu nhà.</p>') +
          '<p class="muted sm"><b>Câu hỏi cho bạn:</b> ' + esc(H.hoi) + '</p></details>';
      }
      var busy = []; for (var b = 1; b <= 12; b++) busy.push([b, ch.planets.filter(function (p) { return p.house === b; }).length]);
      busy.sort(function (a, c) { return c[1] - a[1]; });
      h += card('<h4 class="ct">12 nhà: các lĩnh vực đời bạn</h4><p>' + K.rich('Nhà nào có nhiều hành tinh là chỗ cuộc đời bạn bận rộn nhất. Bản đồ của bạn đông nhất ở nhà ' + busy[0][0] + ' (' + houseTopic(busy[0][0]) + ')' + (busy[1][1] ? ' và nhà ' + busy[1][0] + ' (' + houseTopic(busy[1][0]) + ').' : '.')) + '</p>' + HS);
    }

    /* 8. góc chiếu */
    var asp = ch.aspects.filter(function (a) { return a.lech < 5; }).slice(0, 10), AS = '';
    asp.forEach(function (a) {
      var T = C.ASP[a.loai], na = a.an, nb = a.bn;
      var ha = typeof a.a === 'number' ? C.HANH[a.a][1] : (a.a === 'asc' ? 'cách bạn xuất hiện' : 'hướng sự nghiệp'), hb = typeof a.b === 'number' ? C.HANH[a.b][1] : (a.b === 'asc' ? 'cách bạn xuất hiện' : 'hướng sự nghiệp');
      AS += '<div class="sao-as"><div class="sao-as-h"><b>' + esc(na) + ' ' + esc(a.loai.toLowerCase()) + ' ' + esc(nb) + '</b><span class="ls-tag ' + (a.key === 'tri' || a.key === 'sext' ? 'ls-t' : a.key === 'conj' ? 'ls-b' : 'ls-x') + '">' + esc(T.nhan) + '</span></div><p>' + K.rich('Phần ' + ha + ' và phần ' + hb + ' ' + T.c) + '</p></div>';
    });
    h += card('<h4 class="ct">Góc chiếu: các hành tinh nói chuyện với nhau</h4><p class="muted sm">Mười góc chặt nhất (lệch dưới 5 độ) trong bản đồ của bạn. Góc càng chặt càng ảnh hưởng rõ.</p>' + (AS || '<p>Bản đồ của bạn không có góc chiếu thật chặt, nghĩa là các phần trong bạn hoạt động khá độc lập.</p>'));
    h += (window.HMDoc ? window.HMDoc.card('chiem-tinh') : '');
    return h;
  }
  window.HMK = window.HMK || {}; window.HMK.secBanDoSao = secBanDoSao;
})();
