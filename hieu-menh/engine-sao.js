/*!
 * Hiểu Mệnh — bản đồ sao (chiêm tinh): vị trí 10 thiên thể + Nút Bắc, Cung Mọc, Thiên Đỉnh, 12 nhà (Placidus), góc chiếu.
 * Công thức quỹ đạo rút gọn (độ chính xác khoảng vài phút cung với Mặt Trời, Mặt Trăng ~0,3°, hành tinh ~0,1–0,5°).
 * Chỉ tính toán, không có chữ luận giải.
 */
(function (root) {
  'use strict';
  var R = Math.PI / 180, D = 180 / Math.PI;
  function rev(x) { return x - Math.floor(x / 360) * 360; }
  function sin(x) { return Math.sin(x * R); } function cos(x) { return Math.cos(x * R); }
  function tan(x) { return Math.tan(x * R); } function atan2(y, x) { return Math.atan2(y, x) * D; }
  var SIGNS = ['Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ', 'Thiên Bình', 'Thiên Yết', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư'];
  var BODIES = ['Mặt Trời', 'Mặt Trăng', 'Sao Thủy', 'Sao Kim', 'Sao Hỏa', 'Sao Mộc', 'Sao Thổ', 'Thiên Vương', 'Hải Vương', 'Diêm Vương'];

  function solveE(M, e) {
    var E = M + D * e * sin(M) * (1 + e * cos(M));
    for (var i = 0; i < 12; i++) { var dE = (E - D * e * sin(E) - M) / (1 - e * cos(E)); E -= dE; if (Math.abs(dE) < 1e-7) break; }
    return E;
  }
  function elements(i, d) {
    switch (i) {
      case 0: return { N: 0, i: 0, w: 282.9404 + 4.70935e-5 * d, a: 1, e: 0.016709 - 1.151e-9 * d, M: 356.0470 + 0.9856002585 * d };
      case 1: return { N: 125.1228 - 0.0529538083 * d, i: 5.1454, w: 318.0634 + 0.1643573223 * d, a: 60.2666, e: 0.0549, M: 115.3654 + 13.0649929509 * d };
      case 2: return { N: 48.3313 + 3.24587e-5 * d, i: 7.0047 + 5e-8 * d, w: 29.1241 + 1.01444e-5 * d, a: 0.387098, e: 0.205635 + 5.59e-10 * d, M: 168.6562 + 4.0923344368 * d };
      case 3: return { N: 76.6799 + 2.4659e-5 * d, i: 3.3946 + 2.75e-8 * d, w: 54.8910 + 1.38374e-5 * d, a: 0.72333, e: 0.006773 - 1.302e-9 * d, M: 48.0052 + 1.6021302244 * d };
      case 4: return { N: 49.5574 + 2.11081e-5 * d, i: 1.8497 - 1.78e-8 * d, w: 286.5016 + 2.92961e-5 * d, a: 1.523688, e: 0.093405 + 2.516e-9 * d, M: 18.6021 + 0.5240207766 * d };
      case 5: return { N: 100.4542 + 2.76854e-5 * d, i: 1.303 - 1.557e-7 * d, w: 273.8777 + 1.64505e-5 * d, a: 5.20256, e: 0.048498 + 4.469e-9 * d, M: 19.8950 + 0.0830853001 * d };
      case 6: return { N: 113.6634 + 2.3898e-5 * d, i: 2.4886 - 1.081e-7 * d, w: 339.3939 + 2.97661e-5 * d, a: 9.55475, e: 0.055546 - 9.499e-9 * d, M: 316.9670 + 0.0334442282 * d };
      case 7: return { N: 74.0005 + 1.3978e-5 * d, i: 0.7733 + 1.9e-8 * d, w: 96.6612 + 3.0565e-5 * d, a: 19.18171 - 1.55e-8 * d, e: 0.047318 + 7.45e-9 * d, M: 142.5905 + 0.011725806 * d };
      default: return { N: 131.7806 + 3.0173e-5 * d, i: 1.77 - 2.55e-7 * d, w: 272.8461 - 6.027e-6 * d, a: 30.05826 + 3.313e-8 * d, e: 0.008606 + 2.15e-9 * d, M: 260.2471 + 0.005995147 * d };
    }
  }
  function sunPos(d) {
    var el = elements(0, d), E = solveE(el.M, el.e), xv = cos(E) - el.e, yv = Math.sqrt(1 - el.e * el.e) * sin(E);
    var v = atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv), lon = rev(v + el.w);
    return { lon: lon, r: r, x: r * cos(lon), y: r * sin(lon), M: el.M, w: el.w };
  }
  /* kinh độ hoàng đạo địa tâm của thiên thể i tại d (số ngày kể từ 1999-12-31 0h UT) */
  function lonOf(i, d) {
    var S = sunPos(d);
    if (i === 0) return S.lon;
    if (i === 1) {
      var m = elements(1, d), E = solveE(m.M, m.e), xv = m.a * (cos(E) - m.e), yv = m.a * Math.sqrt(1 - m.e * m.e) * sin(E);
      var v = atan2(yv, xv), r = Math.sqrt(xv * xv + yv * yv), vw = v + m.w;
      var xh = r * (cos(m.N) * cos(vw) - sin(m.N) * sin(vw) * cos(m.i)), yh = r * (sin(m.N) * cos(vw) + cos(m.N) * sin(vw) * cos(m.i));
      var lon = atan2(yh, xh);
      var Ms = S.M, Mm = m.M, Ls = Ms + S.w, Lm = Mm + m.w + m.N, Dd = Lm - Ls, F = Lm - m.N;
      lon += -1.274 * sin(Mm - 2 * Dd) + 0.658 * sin(2 * Dd) - 0.186 * sin(Ms) - 0.059 * sin(2 * Mm - 2 * Dd) - 0.057 * sin(Mm - 2 * Dd + Ms) + 0.053 * sin(Mm + 2 * Dd) + 0.046 * sin(2 * Dd - Ms) + 0.041 * sin(Mm - Ms) - 0.035 * sin(Dd) - 0.031 * sin(Mm + Ms) - 0.015 * sin(2 * F - 2 * Dd) + 0.011 * sin(Mm - 4 * Dd);
      return rev(lon);
    }
    if (i === 9) {
      var Sx = 50.03 + 0.033459652 * d, P = 238.95 + 0.003968789 * d;
      return rev(238.9508 + 0.00400703 * d - 19.799 * sin(P) + 19.848 * cos(P) + 0.897 * sin(2 * P) - 4.956 * cos(2 * P) + 0.610 * sin(3 * P) + 1.211 * cos(3 * P) - 0.341 * sin(4 * P) - 0.190 * cos(4 * P) + 0.128 * sin(5 * P) - 0.034 * cos(5 * P) - 0.038 * sin(6 * P) + 0.031 * cos(6 * P) + 0.020 * sin(Sx - P) - 0.010 * cos(Sx - P));
    }
    var el = elements(i, d), E2 = solveE(el.M, el.e), x2 = el.a * (cos(E2) - el.e), y2 = el.a * Math.sqrt(1 - el.e * el.e) * sin(E2);
    var v2 = atan2(y2, x2), r2 = Math.sqrt(x2 * x2 + y2 * y2), vw2 = v2 + el.w;
    var xh2 = r2 * (cos(el.N) * cos(vw2) - sin(el.N) * sin(vw2) * cos(el.i)), yh2 = r2 * (sin(el.N) * cos(vw2) + cos(el.N) * sin(vw2) * cos(el.i)), zh2 = r2 * sin(vw2) * sin(el.i);
    var lonh = atan2(yh2, xh2), lath = atan2(zh2, Math.sqrt(xh2 * xh2 + yh2 * yh2)), rh = Math.sqrt(xh2 * xh2 + yh2 * yh2 + zh2 * zh2);
    if (i >= 5 && i <= 7) {
      var Mj = elements(5, d).M, Ms2 = elements(6, d).M, Mu = elements(7, d).M;
      if (i === 5) lonh += -0.332 * sin(2 * Mj - 5 * Ms2 - 67.6) - 0.056 * sin(2 * Mj - 2 * Ms2 + 21) + 0.042 * sin(3 * Mj - 5 * Ms2 + 21) - 0.036 * sin(Mj - 2 * Ms2) + 0.022 * cos(Mj - Ms2) + 0.023 * sin(2 * Mj - 3 * Ms2 + 52) - 0.016 * sin(Mj - 5 * Ms2 - 69);
      if (i === 6) lonh += 0.812 * sin(2 * Mj - 5 * Ms2 - 67.6) - 0.229 * cos(2 * Mj - 4 * Ms2 - 2) + 0.119 * sin(Mj - 2 * Ms2 - 3) + 0.046 * sin(2 * Mj - 6 * Ms2 - 69) + 0.014 * sin(Mj - 3 * Ms2 + 32);
      if (i === 7) lonh += 0.040 * sin(Ms2 - Mu + 6) + 0.035 * sin(Ms2 - 2 * Mu + 33) - 0.015 * sin(Mj - Mu + 20);
    }
    var xg = rh * cos(lonh) * cos(lath) + S.x, yg = rh * sin(lonh) * cos(lath) + S.y;
    return rev(atan2(yg, xg));
  }

  function obliq(d) { return 23.4393 - 3.563e-7 * d; }
  /* d từ thời điểm UT (mili giây) */
  function dayOf(ms) { return (ms - Date.UTC(1999, 11, 31, 0, 0, 0)) / 86400000; }
  function lst(ms, lonEast) {
    var jd = ms / 86400000 + 2440587.5;
    return rev(280.46061837 + 360.98564736629 * (jd - 2451545.0) + lonEast);
  }
  function angles(ramc, eps, lat) {
    var mc = rev(atan2(sin(ramc), cos(ramc) * cos(eps)));
    var asc = rev(atan2(cos(ramc), -(sin(ramc) * cos(eps) + tan(lat) * sin(eps))));
    return { mc: mc, asc: asc };
  }
  function placidus(ramc, eps, lat, asc, mc) {
    function cusp(fac, above) {
      var lam = above ? rev(mc + fac * 90 * 0.9) : rev(asc + fac * 30);
      for (var k = 0; k < 40; k++) {
        var dec = Math.asin(sin(eps) * sin(lam)) * D, arg = -tan(lat) * tan(dec); if (arg > 1) arg = 1; if (arg < -1) arg = -1;
        var sa = Math.acos(arg) * D, ra;
        if (above) ra = ramc + sa * fac; else ra = ramc + 180 - (180 - sa) * fac;
        var nl = rev(atan2(sin(ra), cos(ra) * cos(eps)));
        if (Math.abs(((nl - lam + 540) % 360) - 180) < 1e-6) { lam = nl; break; } lam = nl;
      }
      return lam;
    }
    var c = []; c[1] = asc; c[10] = mc; c[11] = cusp(1 / 3, true); c[12] = cusp(2 / 3, true); c[3] = cusp(1 / 3, false); c[2] = cusp(2 / 3, false);
    c[4] = rev(mc + 180); c[5] = rev(c[11] + 180); c[6] = rev(c[12] + 180); c[7] = rev(asc + 180); c[8] = rev(c[2] + 180); c[9] = rev(c[3] + 180);
    return c;
  }
  function houseOf(lon, cusps) {
    for (var h = 1; h <= 12; h++) { var a = cusps[h], b = cusps[h % 12 + 1], span = rev(b - a), off = rev(lon - a); if (off < span) return h; }
    return 1;
  }
  var ASP = [['Hợp', 0, 8, 'conj'], ['Sextile', 60, 5, 'sext'], ['Vuông', 90, 7, 'sq'], ['Tam hợp', 120, 7, 'tri'], ['Đối xung', 180, 8, 'opp']];
  /* inp: {year, month, day, hour, minute (giờ địa phương, null nếu không rõ giờ), lat, lon, tz} */
  function chart(inp) {
    var tz = inp.tz == null ? 7 : inp.tz, hasT = inp.hour !== null && inp.hour !== undefined && inp.hour !== '';
    var hh = hasT ? +inp.hour : 12, mm = hasT ? (+inp.minute || 0) : 0;
    var ms = Date.UTC(inp.year, inp.month - 1, inp.day, hh, mm, 0) - tz * 3600000, d = dayOf(ms), eps = obliq(d);
    var out = { hasTime: hasT, planets: [], eps: eps };
    for (var i = 0; i < 10; i++) {
      var lon = lonOf(i, d), retro = false;
      if (i >= 2 && i !== 1) { var l2 = lonOf(i, d + 0.25); retro = ((l2 - lon + 540) % 360) - 180 < 0; }
      out.planets.push({ id: i, ten: BODIES[i], lon: lon, sign: Math.floor(lon / 30), deg: lon % 30, retro: retro });
    }
    var nn = rev(125.0445 - 0.0529538083 * d); out.planets.push({ id: 10, ten: 'Nút Bắc', lon: nn, sign: Math.floor(nn / 30), deg: nn % 30, retro: true });
    if (hasT && inp.lat != null) {
      var th = lst(ms, inp.lon), an = angles(th, eps, inp.lat), cu = placidus(th, eps, inp.lat, an.asc, an.mc);
      out.asc = an.asc; out.mc = an.mc; out.cusps = cu;
      out.planets.forEach(function (p) { p.house = houseOf(p.lon, cu); });
    }
    /* góc chiếu */
    var pts = out.planets.map(function (p) { return { k: p.id, lon: p.lon, ten: p.ten }; });
    if (out.asc != null) { pts.push({ k: 'asc', lon: out.asc, ten: 'Cung Mọc' }); pts.push({ k: 'mc', lon: out.mc, ten: 'Thiên Đỉnh' }); }
    out.aspects = [];
    for (var a = 0; a < pts.length; a++) for (var b = a + 1; b < pts.length; b++) {
      if (pts[a].k === 10 || pts[b].k === 10) continue;
      var diff = Math.abs(pts[a].lon - pts[b].lon); if (diff > 180) diff = 360 - diff;
      for (var t = 0; t < ASP.length; t++) {
        var orb = ASP[t][2]; if (pts[a].k === 0 || pts[a].k === 1 || pts[b].k === 0 || pts[b].k === 1) orb += 2; if (typeof pts[a].k === 'string' || typeof pts[b].k === 'string') orb = Math.min(orb, 5);
        var off = Math.abs(diff - ASP[t][1]);
        if (off <= orb) { out.aspects.push({ a: pts[a].k, b: pts[b].k, an: pts[a].ten, bn: pts[b].ten, loai: ASP[t][0], key: ASP[t][3], goc: ASP[t][1], lech: off }); break; }
      }
    }
    out.aspects.sort(function (x, y) { return x.lech - y.lech; });
    var el = [0, 0, 0, 0], mo = [0, 0, 0];
    out.planets.slice(0, 10).forEach(function (p) { el[p.sign % 4]++; mo[p.sign % 3]++; });
    out.nguyenTo = { 'Lửa': el[0], 'Đất': el[1], 'Khí': el[2], 'Nước': el[3] };
    out.thePhai = { 'Khởi xướng': mo[0], 'Kiên định': mo[1], 'Linh hoạt': mo[2] };
    return out;
  }
  root.HMSao = { chart: chart, SIGNS: SIGNS, BODIES: BODIES, lonOf: lonOf, dayOf: dayOf, rev: rev };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.HMSao;
})(typeof window !== 'undefined' ? window : globalThis);
