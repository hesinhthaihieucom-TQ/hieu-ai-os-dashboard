/* Hiểu Mệnh — dựng phần "Bản đồ thần số học": bản đồ con số, biểu đồ ngày sinh + tên, mũi tên, chu kỳ 9 năm, tương hợp số. */
(function () {
  'use strict';
  var K = window.HMV, C = window.HM, BD = C.BD;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function card(inner, cls) { return '<div class="card ' + (cls || '') + '" style="margin-top:16px">' + inner + '</div>'; }
  function base(n) { return { 11: 2, 22: 4, 33: 6 }[n] || n; }
  function ds(n) { var s = 0; String(n).split('').forEach(function (c) { s += +c; }); return s; }
  function red(n, keep) { while (n > 9 && !(keep && (n === 11 || n === 22 || n === 33))) n = ds(n); return n; }
  function rel(a, b) { a = base(a); b = base(b); if (BD.PAIR[a].h.indexOf(b) >= 0) return 'h'; if (BD.PAIR[a].x.indexOf(b) >= 0) return 'x'; return 'b'; }
  var RN = { h: 'Rất hợp', x: 'Dễ xung', b: 'Bình thường' }, RC = { h: 'ls-t', x: 'ls-x', b: 'ls-b' };
  var ARROWS = [['ke_hoach', [1, 2, 3]], ['y_chi', [4, 5, 6]], ['hoat_dong', [7, 8, 9]], ['thuc_te', [1, 4, 7]], ['can_bang', [2, 5, 8]], ['tri_tue', [3, 6, 9]], ['quyet_tam', [1, 5, 9]], ['tam_linh', [3, 5, 7]]];

  /* bản đồ con số: Đường đời ở giữa, 6 số lõi quanh */
  function radial(T) {
    var nodes = [['Sứ mệnh', T.suMenh], ['Linh hồn', T.linhHon], ['Nhân cách', T.nhanCach], ['Trưởng thành', T.truongThanh], ['Ngày sinh', T.ngaySinh], ['Thái độ', T.thaiDo]];
    var s = '<svg class="bd-r" viewBox="0 0 360 360" role="img" aria-label="Bản đồ con số của bạn"><defs><radialGradient id="bdg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#4B2E83"/><stop offset="1" stop-color="#1A0F2E"/></radialGradient></defs><circle cx="180" cy="180" r="176" fill="url(#bdg)"/>';
    s += '<circle cx="180" cy="180" r="118" fill="none" stroke="rgba(255,211,168,.3)" stroke-dasharray="2 6"/><circle cx="180" cy="180" r="70" fill="none" stroke="rgba(255,211,168,.2)"/>';
    nodes.forEach(function (n, i) {
      var a = (-90 + i * 60) * Math.PI / 180, x = 180 + 118 * Math.cos(a), y = 180 + 118 * Math.sin(a);
      s += '<line x1="180" y1="180" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(255,179,138,.5)" stroke-width="1.2"/>' +
        '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="30" fill="#2A1650" stroke="#FFB38A" stroke-width="1.4"/>' +
        '<text x="' + x.toFixed(1) + '" y="' + (y + 7).toFixed(1) + '" text-anchor="middle" class="bd-n">' + n[1] + '</text>' +
        '<text x="' + x.toFixed(1) + '" y="' + (y + (Math.sin(a) > 0 ? 50 : -38)).toFixed(1) + '" text-anchor="middle" class="bd-l">' + esc(n[0]) + '</text>';
    });
    s += '<circle cx="180" cy="180" r="46" fill="#FFB38A"/><text x="180" y="204" text-anchor="middle" class="bd-c">' + T.duongDoi + '</text><text x="180" y="156" text-anchor="middle" class="bd-cl">ĐƯỜNG ĐỜI</text></svg>';
    return s;
  }
  function nameCounts(T) {
    var c = {}; String(T.tenChuanHoa || '').replace(/[^A-Z]/g, '').split('').forEach(function (ch) { var v = ((ch.charCodeAt(0) - 65) % 9) + 1; c[v] = (c[v] || 0) + 1; });
    return c;
  }
  function grid(counts, title, sub) {
    var cells = '';
    [[3, 6, 9], [2, 5, 8], [1, 4, 7]].forEach(function (r) {
      r.forEach(function (n) { var c = counts[n] || 0; cells += '<div class="' + (c ? 'on' : '') + (c >= 3 ? ' hi' : '') + '"><b>' + (c ? String(n).repeat(Math.min(c, 5)) : '') + '</b><small>' + n + '</small></div>'; });
    });
    return '<div class="bd-g"><div class="bd-gt">' + esc(title) + '</div><div class="bd-gg">' + cells + '</div><small>' + esc(sub) + '</small></div>';
  }

  function secBanDoSo(R, v) {
    var T = R.thanSo, h = K.head('hash', 'Bản đồ thần số học', 'Mọi con số của bạn đặt lên một tấm bản đồ: tên, ngày sinh, các giai đoạn và độ hợp với người khác.', '#6D35D9');
    var d = +v.d, m = +v.m, y = +v.y;

    /* 1. bản đồ con số */
    var how = '';
    var rd = red(d, true), rm = red(m, true), ry = red(ds(y), true), sum = rd + rm + ry, lp = red(sum, true);
    if (lp === T.duongDoi) how = '<details class="lsk"><summary><span>Con số Đường đời được tính thế nào?</span><b>' + T.duongDoi + '</b></summary><p>' + K.rich('Cộng riêng ngày, tháng, năm sinh rồi rút gọn về một chữ số (giữ nguyên 11, 22, 33). Ngày ' + d + ' thành ' + rd + '. Tháng ' + m + ' thành ' + rm + '. Năm ' + y + ' thành ' + ry + '. Cộng lại ' + rd + ' + ' + rm + ' + ' + ry + ' = ' + sum + (sum !== lp ? ', rút gọn thành ' + lp : '') + '. Đây chính là con số Đường đời của bạn: ' + T.duongDoi + '.') + '</p></details>';
    var rows = [['suMenh', 'Sứ mệnh', T.suMenh, 'từ họ tên'], ['linhHon', 'Linh hồn', T.linhHon, 'từ nguyên âm trong tên'], ['nhanCach', 'Nhân cách', T.nhanCach, 'từ phụ âm trong tên'], ['truongThanh', 'Trưởng thành', T.truongThanh, 'Đường đời + Sứ mệnh'], ['ngaySinh', 'Ngày sinh', T.ngaySinh, 'từ ngày sinh'], ['thaiDo', 'Thái độ', T.thaiDo, 'từ ngày và tháng sinh']];
    h += card('<h4 class="ct">Bản đồ con số của bạn</h4><p class="muted sm">Đường đời ở giữa là con đường chính. Sáu số xung quanh là các mặt của bạn.</p><div class="bd-rw">' + radial(T) + '</div>' + how +
      rows.map(function (r) { var t = (C.CHI_SO[r[0]] || {}).d || {}, tx = t[r[2]] || t[base(r[2])] || ''; return '<details class="lsk"><summary><span>' + esc(r[1]) + ' <i class="bd-sub">' + esc(r[3]) + '</i></span><b>' + r[2] + '</b></summary><p>' + K.rich(tx) + '</p></details>'; }).join(''));

    /* 2. biểu đồ ngày sinh và tên */
    var nc = nameCounts(T), bc = T.bieuDo, tot = {}, n;
    for (n = 1; n <= 9; n++) tot[n] = (bc[n] || 0) + (nc[n] || 0);
    var strong = [], missing = [];
    for (n = 1; n <= 9; n++) { if (tot[n] >= 4) strong.push(n); else if (!tot[n]) missing.push(n); }
    var txt = '';
    strong.forEach(function (k) { txt += '<div class="ls-it"><span class="ls-tag ls-x">NHIỀU</span><div><b>Số ' + k + ' xuất hiện ' + tot[k] + ' lần: ' + esc(BD.NUM[k].ten) + '</b><p>' + K.rich(BD.NUM[k].nhieu) + '</p></div></div>'; });
    missing.forEach(function (k) { txt += '<div class="ls-it"><span class="ls-tag ls-b">THIẾU</span><div><b>Số ' + k + ' vắng mặt: ' + esc(BD.NUM[k].ten) + '</b><p>' + K.rich(BD.NUM[k].thieu) + '</p></div></div>'; });
    var good = []; for (n = 1; n <= 9; n++) if (tot[n] && tot[n] < 4) good.push(n);
    if (good.length) txt += '<div class="ls-it"><span class="ls-tag ls-t">ĐỦ</span><div><b>Các số bạn có đủ: ' + good.join(', ') + '</b><p>' + K.rich(good.map(function (k) { return 'Số ' + k + ' (' + BD.NUM[k].ten.toLowerCase() + '): ' + BD.NUM[k].co; }).slice(0, 4).join(' ')) + '</p></div></div>';
    h += card('<h4 class="ct">Biểu đồ ngày sinh và tên của bạn</h4><p class="muted sm">Mỗi ô là một con số. Ô sáng là số có mặt, số lặp lại là số mạnh. Ba biểu đồ: từ ngày sinh, từ tên khai sinh, và cộng lại.</p>' +
      '<div class="bd-gs">' + grid(bc, 'Ngày sinh', 'chữ số trong ngày sinh') + grid(nc, 'Tên', 'từ các chữ cái trong tên') + grid(tot, 'Tổng hợp', 'cộng cả hai') + '</div>' + (txt || '<p>Bạn có đủ các số, không số nào quá nhiều.</p>'));

    /* 3. mũi tên */
    var ar = '', cnt = 0;
    ARROWS.forEach(function (a) {
      var on = a[1].every(function (k) { return tot[k] > 0; }), off = a[1].every(function (k) { return !tot[k]; });
      var X = (C.MUI_TEN || {})[a[0]]; if (!X || (!on && !off)) return;
      var st = on ? 'manh' : 'trong', tx = X[st]; if (!tx) return; cnt++;
      var ten = Array.isArray(tx) ? tx[0] : '', body = Array.isArray(tx) ? tx[1] : tx;
      ar += '<div class="ls-it"><span class="ls-tag ' + (on ? 'ls-t' : 'ls-b') + '">' + (on ? 'CÓ MŨI TÊN' : 'THIẾU') + '</span><div><b>' + esc(a[1].join('–')) + (ten ? ': ' + esc(ten) : '') + '</b><p>' + K.rich(body) + '</p></div></div>';
    });
    h += card('<h4 class="ct">Mũi tên của bạn</h4><p class="muted sm">Khi cả ba số của một hàng, cột hoặc đường chéo đều có mặt, bạn có một mũi tên mạnh. Cả ba đều vắng thì đó là chỗ cần bồi. Mũi tên được tính trên biểu đồ tổng hợp ngày sinh và tên.</p>' + (ar || '<p>Bản đồ của bạn không có mũi tên trọn vẹn và cũng không thiếu hẳn đường nào, các điểm mạnh yếu nằm rải đều.</p>'));

    /* 4. chu kỳ 9 năm */
    var cur = T.namHienTai, pn = T.namCaNhan, start = cur - (pn - 1), ring = '', list = '';
    for (n = 1; n <= 9; n++) {
      var yr = start + n - 1, N = C.NAM_CA_NHAN[n] || {}, a2 = (-90 + (n - 1) * 40) * Math.PI / 180, x = 130 + 92 * Math.cos(a2), yy = 130 + 92 * Math.sin(a2);
      ring += '<circle cx="' + x.toFixed(1) + '" cy="' + yy.toFixed(1) + '" r="' + (n === pn ? 19 : 16) + '" fill="' + (n === pn ? '#FFB38A' : '#2A1650') + '" stroke="#FFD3A8" stroke-width="1.2"/><text x="' + x.toFixed(1) + '" y="' + (yy + 5).toFixed(1) + '" text-anchor="middle" class="bd-rn" fill="' + (n === pn ? '#2A1650' : '#FFE9D2') + '">' + n + '</text>';
      list += '<div class="bd-cy' + (n === pn ? ' now' : '') + '"><i>' + n + '</i><div><b>' + yr + (n === pn ? ' · bạn đang ở đây' : '') + '</b><small>' + esc(N.ten || '') + '</small></div></div>';
    }
    var NN = C.NAM_CA_NHAN[pn] || {}, nx = C.NAM_CA_NHAN[pn % 9 + 1] || {};
    h += card('<h4 class="ct">Chu kỳ 9 năm của bạn</h4><p class="muted sm">Cuộc đời đi theo vòng 9 năm. Mỗi năm có một chủ đề, hết năm 9 lại về năm 1.</p>' +
      '<div class="bd-ringw"><svg viewBox="0 0 260 260" class="bd-ring"><circle cx="130" cy="130" r="92" fill="none" stroke="rgba(109,53,217,.25)" stroke-dasharray="3 5"/>' + ring + '<text x="130" y="126" text-anchor="middle" class="bd-rc">' + cur + '</text><text x="130" y="146" text-anchor="middle" class="bd-rl">năm ' + pn + '</text></svg></div>' +
      '<div class="callout"><div class="co-h"><span>' + K.ico('calendar', 20) + '</span>Năm ' + cur + ' của bạn là năm ' + pn + (NN.ten ? ': ' + esc(NN.ten) : '') + '</div><p>' + K.rich(NN.tomTat || '') + '</p>' + (nx.ten ? '<p class="co-m">Năm sau bạn sang năm ' + (pn % 9 + 1) + ': ' + esc(nx.ten) + '.</p>' : '') + '</div>' +
      '<div class="bd-cys">' + list + '</div>');

    /* 5. tương hợp số */
    var L = base(T.duongDoi), I = BD.LOVE[L], grid2 = '';
    for (n = 1; n <= 9; n++) { var r = rel(T.duongDoi, n); grid2 += '<div class="bd-pr ' + r + '"><b>' + n + '</b><span>' + RN[r] + '</span></div>'; }
    h += card('<h4 class="ct">Bạn hợp với con số nào</h4><p class="muted sm">Dựa trên số Đường đời ' + T.duongDoi + (T.duongDoi !== L ? ' (tính như số ' + L + ' khi xét quan hệ)' : '') + ' của bạn. Số Đường đời của người kia là số bạn tính từ ngày sinh của họ.</p>' +
      '<div class="bd-prs">' + grid2 + '</div>' +
      '<div class="sao-2"><div><span>Trong tình yêu</span><p>' + K.rich(I.tinh) + '</p></div><div><span>Trong làm ăn</span><p>' + K.rich(I.an) + '</p></div></div>' +
      '<p style="margin-top:.8rem">' + K.rich('Nếu hai người bạn nhập cùng một số thì cả hai đều hiểu nhau rất nhanh, nhưng điểm yếu của số đó cũng nhân đôi. Chỗ nào lệch nhịp thì cả hai cần nói thẳng sớm.') + '</p>');
    h += card('<h4 class="ct">Số điện thoại, số nhà, biển số có hợp bạn không</h4><p class="muted sm">Nhập dãy số để xem con số gốc của nó và độ hợp với số Đường đời của bạn.</p>' +
      '<div class="bd-ph"><input id="bd-in" inputmode="numeric" maxlength="20" placeholder="VD: 0912345678" autocomplete="off"><button type="button" id="bd-go">Xem</button></div><div id="bd-out" class="bd-out" data-lp="' + T.duongDoi + '"></div>');
    return h;
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#bd-go'); if (!b) return;
    var inp = document.getElementById('bd-in'), out = document.getElementById('bd-out'), lp = +out.getAttribute('data-lp');
    var digits = String(inp.value).replace(/\D/g, '');
    if (digits.length < 2) { out.innerHTML = '<p class="muted">Bạn nhập ít nhất 2 chữ số nhé.</p>'; return; }
    var t = 0; digits.split('').forEach(function (c) { t += +c; });
    var n = red(t, false), r = rel(lp, n), S = C.SO[n] || {};
    out.innerHTML = '<div class="bd-res ' + r + '"><b>' + t + ' → số ' + n + '</b><span class="ls-tag ' + RC[r] + '">' + RN[r] + '</span></div><p><b>' + esc(S.ten || '') + '.</b> ' + K.rich(S.tomTat || '') + '</p><p>' + K.rich(BD.PHONE[r]) + '</p>';
  });
  window.HMK = window.HMK || {}; window.HMK.secBanDoSo = secBanDoSo;
})();
