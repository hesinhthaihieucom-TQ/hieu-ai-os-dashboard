/* Hiểu Mệnh — hình minh hoạ SVG và thẻ biểu tượng. Chỉ vẽ, không chứa nội dung luận giải.
   Tất cả chữ đưa vào đều qua esc(). Màu lấy từ biến CSS của trang để đồng bộ tông tím–hồng–vàng đào. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var PI = Math.PI;
  function pt(cx, cy, r, deg) { var a = (deg - 90) * PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function f(n) { return Math.round(n * 10) / 10; }
  var defs = '<defs><linearGradient id="hmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8454BA"/><stop offset="1" stop-color="#8053B4"/></linearGradient>' +
    '<linearGradient id="hmgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DECDF1"/><stop offset="1" stop-color="#C2A4E5"/></linearGradient>' +
    '<radialGradient id="hmglow"><stop offset="0" stop-color="#D2BCEB" stop-opacity=".55"/><stop offset="1" stop-color="#D2BCEB" stop-opacity="0"/></radialGradient></defs>';
  function svg(w, h, inner, label) { return '<svg class="hmv" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" xmlns="http://www.w3.org/2000/svg">' + defs + inner + '</svg>'; }

  /* 1) Sáu con số quanh Đường đời */
  function hexagon(R, names) {
    var cx = 170, cy = 150, rr = 98, out = '', i, pts = [];
    for (i = 0; i < 6; i++) pts.push(pt(cx, cy, rr, i * 60));
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="125" fill="url(#hmglow)"/>';
    out += '<polygon points="' + pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' ') + '" fill="rgba(132,84,186,.06)" stroke="#8454BA" stroke-opacity=".35" stroke-width="1.5"/>';
    for (i = 0; i < 6; i++) { out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + f(pts[i][0]) + '" y2="' + f(pts[i][1]) + '" stroke="#8053B4" stroke-opacity=".25" stroke-dasharray="3 4"/>'; }
    for (i = 0; i < 6; i++) {
      var lp = [pts[i][0], pts[i][1] + 42], anchor = 'middle';
      out += '<circle cx="' + f(pts[i][0]) + '" cy="' + f(pts[i][1]) + '" r="25" fill="url(#hmg)"/><text x="' + f(pts[i][0]) + '" y="' + f(pts[i][1] + 7) + '" text-anchor="middle" font-size="20" font-weight="800" fill="#FFFFFF">' + esc(R.vals[i]) + '</text>';
      out += '<text x="' + f(lp[0]) + '" y="' + f(lp[1] + 4) + '" text-anchor="' + anchor + '" font-size="12.5" font-weight="700" fill="#60586A">' + esc(String(names[i]).replace(/^Số\s+/, '')) + '</text>';
    }
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="40" fill="#382153" stroke="#D2BCEB" stroke-width="2.5"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="30" font-weight="800" fill="#D2BCEB">' + esc(R.center) + '</text><text x="' + cx + '" y="' + (cy + 22) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#ECE3F7" letter-spacing="1">ĐƯỜNG ĐỜI</text>';
    return svg(340, 300, out, 'Sáu con số quanh số Đường đời');
  }

  /* 2) Vòng 9 năm cá nhân */
  function wheel9(now, title, sub) {
    var cx = 170, cy = 140, rr = 100, out = '<circle cx="' + cx + '" cy="' + cy + '" r="128" fill="url(#hmglow)"/><circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="#8454BA" stroke-opacity=".25" stroke-width="2" stroke-dasharray="2 7"/>', i;
    for (i = 1; i <= 9; i++) {
      var p = pt(cx, cy, rr, (i - 1) * 40), on = i === now;
      out += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + (on ? 27 : 19) + '" fill="' + (on ? 'url(#hmgold)' : '#F4EEFA') + '"' + (on ? ' stroke="#8053B4" stroke-width="3"' : ' stroke="#8454BA" stroke-opacity=".25"') + '/><text x="' + f(p[0]) + '" y="' + f(p[1] + (on ? 8 : 6)) + '" text-anchor="middle" font-size="' + (on ? 22 : 16) + '" font-weight="800" fill="' + (on ? '#382153' : '#8454BA') + '">' + i + '</text>';
    }
    out += '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" font-size="12.5" font-weight="700" fill="#60586A">' + esc(sub) + '</text><text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" font-size="19" font-weight="800" fill="#8454BA">' + esc(title) + '</text>';
    return svg(340, 280, out, 'Vòng chín năm cá nhân, bạn đang ở năm số ' + now);
  }

  /* 3) Đường đời 4 đỉnh cao */
  function wrap2(t) { var w = String(t).split(' '), a = '', b = ''; w.forEach(function (x) { if ((a + ' ' + x).trim().length <= 10 || !a) a = (a + ' ' + x).trim(); else b = (b + ' ' + x).trim(); }); return b ? [a, b] : [a]; }
  function lifeline(peaks, tuoi, nameOf) {
    var out = '<path d="M30 78 C 90 40, 140 110, 200 70 S 300 50, 320 62" fill="none" stroke="url(#hmg)" stroke-width="4" stroke-linecap="round" stroke-opacity=".5"/>', xs = [45, 125, 210, 295], ys = [74, 62, 76, 60];
    peaks.forEach(function (p, i) {
      var now = tuoi >= p.tuoiTu && (p.tuoiDen == null || tuoi <= p.tuoiDen), age = p.tuoiDen == null ? p.tuoiTu + '+ tuổi' : (i === 0 ? 'Đến ' + p.tuoiDen : p.tuoiTu + '–' + p.tuoiDen);
      if (now) out += '<circle cx="' + xs[i] + '" cy="' + ys[i] + '" r="36" fill="url(#hmglow)"/><rect x="' + (xs[i] - 40) + '" y="2" width="80" height="22" rx="11" fill="#8053B4"/><text x="' + xs[i] + '" y="17" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFFFFF">BẠN Ở ĐÂY</text><path d="M' + (xs[i] - 6) + ' 24 L' + xs[i] + ' 32 L' + (xs[i] + 6) + ' 24 Z" fill="#8053B4"/>';
      out += '<circle cx="' + xs[i] + '" cy="' + ys[i] + '" r="' + (now ? 28 : 24) + '" fill="' + (now ? 'url(#hmgold)' : '#FFFFFF') + '" stroke="' + (now ? '#8053B4' : '#8454BA') + '" stroke-width="' + (now ? 3.5 : 2) + '"/><text x="' + xs[i] + '" y="' + (ys[i] + 8) + '" text-anchor="middle" font-size="23" font-weight="800" fill="' + (now ? '#382153' : '#8454BA') + '">' + p.so + '</text>';
      out += '<text x="' + xs[i] + '" y="122" text-anchor="middle" font-size="12.5" font-weight="800" fill="#382153">' + esc(age) + '</text>' + wrap2(nameOf(p.so)).map(function (ln, k) { return '<text x="' + xs[i] + '" y="' + (139 + k * 14) + '" text-anchor="middle" font-size="11.5" font-weight="600" fill="#60586A">' + esc(ln) + '</text>'; }).join('');
    });
    return svg(340, 160, out, 'Bốn giai đoạn đỉnh cao trên đường đời');
  }

  /* 4) 12 tháng cá nhân dạng cột */
  function months(vals, nowIdx) {
    var out = '', i, bw = 20, gap = 7.5, x0 = 8;
    for (i = 0; i < 12; i++) {
      var v = vals[i], h = 14 + v * 11, x = x0 + i * (bw + gap), y = 118 - h, on = i === nowIdx;
      out += '<rect x="' + f(x) + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="7" fill="' + (on ? 'url(#hmg)' : '#E9DFF4') + '"/>' + (on ? '<rect x="' + f(x - 3) + '" y="' + (y - 3) + '" width="' + (bw + 6) + '" height="' + (h + 3) + '" rx="9" fill="none" stroke="#C2A4E5" stroke-width="2.5"/>' : '') +
        '<text x="' + f(x + bw / 2) + '" y="' + (y + 16) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="' + (on ? '#FFFFFF' : '#8454BA') + '">' + v + '</text><text x="' + f(x + bw / 2) + '" y="136" text-anchor="middle" font-size="10.5" font-weight="700" fill="' + (on ? '#8053B4' : '#60586A') + '">T' + (i + 1) + '</text>';
    }
    return svg(340, 144, out, '12 tháng cá nhân trong năm');
  }

  /* 5) Vòng ngũ hành */
  var HC = { 'Mộc': '#6F5291', 'Hỏa': '#8551C1', 'Thổ': '#8E6FB2', 'Kim': '#A69FAD', 'Thủy': '#8558B9' };
  var HORDER = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];
  function elements(own, sinhCho, khac) {
    var cx = 170, cy = 140, rr = 92, out = '<circle cx="' + cx + '" cy="' + cy + '" r="125" fill="url(#hmglow)"/>', P = {}, i;
    HORDER.forEach(function (h, k) { P[h] = pt(cx, cy, rr, k * 72); });
    out += '<defs><marker id="hmar" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#8454BA" fill-opacity=".7"/></marker></defs>';
    for (i = 0; i < 5; i++) {
      var a = P[HORDER[i]], b = P[HORDER[(i + 1) % 5]], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L;
      out += '<line x1="' + f(a[0] + ux * 30) + '" y1="' + f(a[1] + uy * 30) + '" x2="' + f(b[0] - ux * 32) + '" y2="' + f(b[1] - uy * 32) + '" stroke="#8454BA" stroke-opacity=".55" stroke-width="2.5" marker-end="url(#hmar)"/>';
    }
    HORDER.forEach(function (h) {
      var p = P[h], on = h === own, hint = h === sinhCho ? 'sinh cho bạn' : (h === khac ? 'khắc bạn' : '');
      out += '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="' + (on ? 31 : 25) + '" fill="' + HC[h] + '"' + (on ? ' stroke="#D2BCEB" stroke-width="4"' : ' fill-opacity=".85"') + '/><text x="' + f(p[0]) + '" y="' + f(p[1] + 5) + '" text-anchor="middle" font-size="' + (on ? 15 : 13.5) + '" font-weight="800" fill="#FFFFFF">' + h + '</text>' +
        (on ? '<text x="' + f(p[0]) + '" y="' + f(p[1] + 49) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#8053B4">BẢN MỆNH</text>' : (hint ? '<text x="' + f(p[0]) + '" y="' + f(p[1] + (p[1] < cy ? -34 : 42)) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#60586A">' + hint + '</text>' : ''));
    });
    out += '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#60586A">mũi tên</text><text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="#60586A">= tương sinh</text>';
    return svg(340, 290, out, 'Vòng ngũ hành tương sinh, bản mệnh ' + own);
  }

  /* 6) La bàn 8 hướng */
  var DEG = { 'Bắc': 0, 'Đông Bắc': 45, 'Đông': 90, 'Đông Nam': 135, 'Nam': 180, 'Tây Nam': 225, 'Tây': 270, 'Tây Bắc': 315 };
  function compass(tot, xau, centerLabel) {
    var cx = 180, cy = 180, rr = 122, m = {}, out = '<circle cx="' + cx + '" cy="' + cy + '" r="165" fill="url(#hmglow)"/><circle cx="' + cx + '" cy="' + cy + '" r="' + rr + '" fill="none" stroke="#8454BA" stroke-opacity=".2" stroke-dasharray="2 6" stroke-width="2"/>';
    Object.keys(tot || {}).forEach(function (k) { m[tot[k]] = { k: k, good: 1 }; });
    Object.keys(xau || {}).forEach(function (k) { m[xau[k]] = { k: k, good: 0 }; });
    Object.keys(DEG).forEach(function (d) {
      var p = pt(cx, cy, rr, DEG[d]), v = m[d]; if (!v) return;
      var c = v.good ? '#644389' : '#8B64B8';
      out += '<line x1="' + cx + '" y1="' + cy + '" x2="' + f(p[0]) + '" y2="' + f(p[1]) + '" stroke="' + c + '" stroke-opacity=".28" stroke-width="2.5"/>' +
        '<circle cx="' + f(p[0]) + '" cy="' + f(p[1]) + '" r="38" fill="' + (v.good ? '#EEE9F3' : '#F1EAF8') + '" stroke="' + c + '" stroke-width="2.5"/><text x="' + f(p[0]) + '" y="' + f(p[1] - 2) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#221A2B">' + esc(d) + '</text><text x="' + f(p[0]) + '" y="' + f(p[1] + 14) + '" text-anchor="middle" font-size="11.5" font-weight="700" fill="' + c + '">' + esc(v.k) + '</text>';
    });
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="34" fill="#382153" stroke="#D2BCEB" stroke-width="2.5"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#D2BCEB">' + esc(centerLabel) + '</text>';
    return svg(360, 360, out, 'La bàn tám hướng tốt xấu theo cung phi');
  }

  /* 7) Thẻ biểu tượng: dòng đầu luôn thấy, bấm để đọc hết */
  function tiles(rows) {
    return '<div class="tiles">' + rows.map(function (r, i) {
      var lab = String(r[0]), ic = '✦', mm = lab.match(/^(\S+)\s+(.*)$/);
      if (mm && /[^\x00-\x7F]/.test(mm[1]) && mm[1].length <= 3) { ic = mm[1]; lab = mm[2]; }
      var par = lab.match(/^(.*?)\s*\((.*)\)\s*$/), title = par ? par[1] : lab, hint = par ? par[2] : '';
      var txt = String(r[1] == null ? '' : r[1]), first = (txt.match(/^[^.!?]*[.!?]?/) || [txt])[0] || txt;
      var rest = txt.length > first.length + 3;
      return '<details class="tile t' + (i % 4) + '"' + (rest ? '' : ' data-flat="1"') + '><summary><span class="ic">' + esc(ic) + '</span><span class="tx"><b>' + esc(title) + '</b>' + (hint ? '<small>' + esc(hint) + '</small>' : '') + '<em>' + esc(first) + '</em></span>' + (rest ? '<span class="chev">▾</span>' : '') + '</summary>' + (rest ? '<p>' + esc(txt) + '</p>' : '') + '</details>';
    }).join('') + '</div>';
  }

  /* khung có hình: tiêu đề nhỏ + hình + chú thích */
  function figure(title, svgHtml, cap) { return '<figure class="fig"><figcaption class="figt">' + esc(title) + '</figcaption>' + svgHtml + (cap ? '<p class="figc">' + esc(cap) + '</p>' : '') + '</figure>'; }

  window.HMV = window.HMV || {}; ['hexagon', 'wheel9', 'lifeline', 'months', 'elements', 'compass', 'tiles', 'figure'].forEach(function (n) { window.HMV[n] = { hexagon: hexagon, wheel9: wheel9, lifeline: lifeline, months: months, elements: elements, compass: compass, tiles: tiles, figure: figure }[n]; });
})();
