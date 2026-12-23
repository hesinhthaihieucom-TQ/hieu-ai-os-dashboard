/*!
 * Hiểu Mệnh — bộ tính: Thần số học (Pythagoras) + Âm lịch / Can Chi / Nạp âm / Cung phi / Sao hạn + Cung hoàng đạo.
 * Chỉ tính toán, không chứa chữ luận giải (chữ nằm trong noi-dung-*.js).
 * Âm lịch: thuật toán của Hồ Ngọc Đức (múi giờ +7). Tứ trụ: tháng/năm theo TIẾT KHÍ (Lập Xuân…), khác với năm âm lịch dân gian.
 */
(function (root) {
  'use strict';
  var INT = Math.floor, PI = Math.PI, TZ = 7;
  function mod(a, n) { return ((a % n) + n) % n; }

  /* ============ ÂM LỊCH ============ */
  function jdFromDate(dd, mm, yy) {
    var a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    var jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function newMoon(k) {
    var T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    var Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    var M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    var Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    var F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    var C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 = C1 - 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 = C1 - 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 = C1 + 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 = C1 - 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 = C1 - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 = C1 + 0.0010 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    var dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
                     : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - dt;
  }
  function sunLongitudeRad(jdn) {
    var T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    var M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    var L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    var DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.000290 * Math.sin(dr * 3 * M);
    var L = (L0 + DL) * dr;
    return L - PI * 2 * INT(L / (PI * 2));
  }
  function sunLongitudeIdx(dayNumber, tz) { return INT(sunLongitudeRad(dayNumber - 0.5 - tz / 24) / PI * 6); }
  function newMoonDay(k, tz) { return INT(newMoon(k) + 0.5 + tz / 24); }
  function lunarMonth11(yy, tz) {
    var off = jdFromDate(31, 12, yy) - 2415021, k = INT(off / 29.530588853), nm = newMoonDay(k, tz);
    if (sunLongitudeIdx(nm, tz) >= 9) nm = newMoonDay(k - 1, tz);
    return nm;
  }
  function leapMonthOffset(a11, tz) {
    var k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5), last, i = 1;
    var arc = sunLongitudeIdx(newMoonDay(k + i, tz), tz);
    do { last = arc; i++; arc = sunLongitudeIdx(newMoonDay(k + i, tz), tz); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solarToLunar(dd, mm, yy) {
    var tz = TZ, dayNumber = jdFromDate(dd, mm, yy);
    var k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    var monthStart = newMoonDay(k + 1, tz);
    if (monthStart > dayNumber) monthStart = newMoonDay(k, tz);
    var a11 = lunarMonth11(yy, tz), b11 = a11, lunarYear;
    if (a11 >= monthStart) { lunarYear = yy; a11 = lunarMonth11(yy - 1, tz); }
    else { lunarYear = yy + 1; b11 = lunarMonth11(yy + 1, tz); }
    var lunarDay = dayNumber - monthStart + 1, diff = INT((monthStart - a11) / 29), leap = false, lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      var ld = leapMonthOffset(a11, tz);
      if (diff >= ld) { lunarMonth = diff + 10; if (diff === ld) leap = true; }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: leap, jd: dayNumber };
  }

  /* ============ CAN CHI ============ */
  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  var CON_GIAP = ['Chuột', 'Trâu', 'Hổ', 'Mèo', 'Rồng', 'Rắn', 'Ngựa', 'Dê', 'Khỉ', 'Gà', 'Chó', 'Lợn'];
  var CAN_HANH = ['Mộc', 'Mộc', 'Hỏa', 'Hỏa', 'Thổ', 'Thổ', 'Kim', 'Kim', 'Thủy', 'Thủy'];
  var CHI_HANH = ['Thủy', 'Thổ', 'Mộc', 'Mộc', 'Thổ', 'Hỏa', 'Hỏa', 'Thổ', 'Kim', 'Kim', 'Thổ', 'Thủy'];
  var GIO_KHUNG = ['23h–1h', '1h–3h', '3h–5h', '5h–7h', '7h–9h', '9h–11h', '11h–13h', '13h–15h', '15h–17h', '17h–19h', '19h–21h', '21h–23h'];
  function pillar(c, z) { return { can: CAN[c], chi: CHI[z], canIdx: c, chiIdx: z, ten: CAN[c] + ' ' + CHI[z], hanhCan: CAN_HANH[c], hanhChi: CHI_HANH[z] }; }
  function canChiYear(y) { return pillar(mod(y + 6, 10), mod(y + 8, 12)); }
  function canChiDay(jd) { return pillar(mod(jd + 9, 10), mod(jd + 1, 12)); }
  function canChiHour(hour, dayCanIdx) {
    var z = mod(INT((hour + 1) / 2), 12), c = mod((dayCanIdx % 5) * 2 + z, 10), p = pillar(c, z);
    p.khung = GIO_KHUNG[z]; return p;
  }
  /** Kinh độ Mặt Trời (độ) lúc 12h trưa giờ VN của ngày đó */
  function sunDeg(dd, mm, yy) { return sunLongitudeRad(jdFromDate(dd, mm, yy) - 0.5 - TZ / 24 + 0.5) * 180 / PI; }
  /** Tứ trụ theo tiết khí: năm đổi ở Lập Xuân (315°), tháng đổi theo 12 tiết (mỗi 30°) */
  function tuTru(dd, mm, yy, hour, dayP) {
    var lam = sunDeg(dd, mm, yy);
    var by = yy;
    if (mm <= 2 && lam >= 270 && lam < 315) by = yy - 1;
    var yP = canChiYear(by);
    var idx = INT(mod(lam - 315, 360) / 30);          // 0 = tháng Dần
    var chi = mod(2 + idx, 12);
    var can = mod(mod(yP.canIdx, 5) * 2 + 2 + idx, 10);
    var mP = pillar(can, chi);
    var hP = (hour === null || hour === undefined) ? null : canChiHour(hour, dayP.canIdx);
    return { nam: yP, thang: mP, ngay: dayP, gio: hP, namTietKhi: by };
  }

  /* ============ NẠP ÂM ============ */
  var NAP_AM = [
    ['Hải Trung Kim', 'Vàng trong biển'], ['Lư Trung Hỏa', 'Lửa trong lò'], ['Đại Lâm Mộc', 'Gỗ rừng già'],
    ['Lộ Bàng Thổ', 'Đất ven đường'], ['Kiếm Phong Kim', 'Vàng mũi kiếm'], ['Sơn Đầu Hỏa', 'Lửa đỉnh núi'],
    ['Giản Hạ Thủy', 'Nước dưới khe'], ['Thành Đầu Thổ', 'Đất trên thành'], ['Bạch Lạp Kim', 'Vàng trong nến'],
    ['Dương Liễu Mộc', 'Gỗ cây dương liễu'], ['Tuyền Trung Thủy', 'Nước giữa dòng suối'], ['Ốc Thượng Thổ', 'Đất mái nhà'],
    ['Tích Lịch Hỏa', 'Lửa sấm sét'], ['Tùng Bách Mộc', 'Gỗ tùng bách'], ['Trường Lưu Thủy', 'Nước chảy dài'],
    ['Sa Trung Kim', 'Vàng trong cát'], ['Sơn Hạ Hỏa', 'Lửa chân núi'], ['Bình Địa Mộc', 'Gỗ đồng bằng'],
    ['Bích Thượng Thổ', 'Đất trên vách'], ['Kim Bạch Kim', 'Vàng pha bạch kim'], ['Phú Đăng Hỏa', 'Lửa ngọn đèn'],
    ['Thiên Hà Thủy', 'Nước trên trời'], ['Đại Trạch Thổ', 'Đất đầm lớn'], ['Thoa Xuyến Kim', 'Vàng trang sức'],
    ['Tang Đố Mộc', 'Gỗ cây dâu'], ['Đại Khê Thủy', 'Nước khe lớn'], ['Sa Trung Thổ', 'Đất pha cát'],
    ['Thiên Thượng Hỏa', 'Lửa trên trời'], ['Thạch Lựu Mộc', 'Gỗ cây thạch lựu'], ['Đại Hải Thủy', 'Nước biển lớn']
  ];
  function napAm(lunarYear) {
    var idx = mod(lunarYear - 4, 60), it = NAP_AM[INT(idx / 2)], w = it[0].split(' ');
    return { ten: it[0], nghia: it[1], hanh: w[w.length - 1], stt: INT(idx / 2) };
  }

  /* ============ NGŨ HÀNH ============ */
  var SINH = { 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim', 'Kim': 'Thủy', 'Thủy': 'Mộc' };
  var KHAC = { 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim', 'Kim': 'Mộc' };
  function sinhRa(h) { for (var k in SINH) if (SINH[k] === h) return k; }
  function khacBoi(h) { for (var k in KHAC) if (KHAC[k] === h) return k; }
  function quanHeHanh(a, b) {
    if (a === b) return 'dong';
    if (SINH[a] === b) return 'a_sinh_b';
    if (SINH[b] === a) return 'b_sinh_a';
    if (KHAC[a] === b) return 'a_khac_b';
    return 'b_khac_a';
  }
  var HANH_DATA = {
    'Kim':  { mau: ['trắng', 'xám', 'bạc', 'ánh kim'], hex: ['#F4F1EC', '#B9B4AD', '#D9D6D0'], so: [6, 7], da: ['thạch anh trắng', 'đá mặt trăng (moonstone)', 'ngọc trai'], huong: ['Tây', 'Tây Bắc'] },
    'Mộc':  { mau: ['xanh lá', 'xanh rêu'], hex: ['#8FA77F', '#5E7A55'], so: [3, 4], da: ['ngọc bích', 'thạch anh xanh lá', 'aventurine'], huong: ['Đông', 'Đông Nam'] },
    'Thủy': { mau: ['đen', 'xanh dương', 'xanh navy'], hex: ['#2E3A4F', '#5B7DA8'], so: [1], da: ['obsidian', 'aquamarine', 'sapphire'], huong: ['Bắc'] },
    'Hỏa':  { mau: ['đỏ', 'hồng', 'tím', 'cam'], hex: ['#C4544A', '#E7A1A0', '#9C7BB0'], so: [9], da: ['thạch anh hồng', 'thạch anh tím', 'garnet'], huong: ['Nam'] },
    'Thổ':  { mau: ['vàng', 'nâu đất', 'be'], hex: ['#D9B46A', '#9A6B4B', '#E8D7BC'], so: [2, 5, 8], da: ['citrine (thạch anh vàng)', 'mắt hổ', 'thạch anh khói'], huong: ['Đông Bắc', 'Tây Nam'] }
  };
  function nangLuong(hanh) {
    var me = sinhRa(hanh), ke = khacBoi(hanh);
    return {
      hanh: hanh, hanhSinh: me, hanhKhac: ke,
      mauBanMenh: HANH_DATA[hanh].mau, mauTuongSinh: HANH_DATA[me].mau, mauHanChe: HANH_DATA[ke].mau,
      hex: HANH_DATA[hanh].hex.concat(HANH_DATA[me].hex),
      so: HANH_DATA[hanh].so.concat(HANH_DATA[me].so).sort(function (a, b) { return a - b; }),
      da: HANH_DATA[hanh].da.concat(HANH_DATA[me].da),
      huong: HANH_DATA[hanh].huong.concat(HANH_DATA[me].huong)
    };
  }

  /* ============ CON GIÁP ============ */
  var TAM_HOP = [[8, 0, 4], [2, 6, 10], [5, 9, 1], [11, 3, 7]];
  var LUC_HOP = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  var TU_HANH_XUNG = [[0, 6, 3, 9], [2, 8, 5, 11], [4, 10, 1, 7]];
  var LUC_HAI = { 0: 7, 7: 0, 1: 6, 6: 1, 2: 5, 5: 2, 3: 4, 4: 3, 8: 11, 11: 8, 9: 10, 10: 9 };
  function quanHeConGiap(z) {
    var tam = TAM_HOP.filter(function (g) { return g.indexOf(z) >= 0; })[0].filter(function (x) { return x !== z; });
    var xung = TU_HANH_XUNG.filter(function (g) { return g.indexOf(z) >= 0; })[0].filter(function (x) { return x !== z; });
    return {
      tamHop: tam.map(function (i) { return CHI[i]; }), tamHopIdx: tam,
      lucHop: CHI[LUC_HOP[z]], lucHopIdx: LUC_HOP[z],
      lucXung: CHI[mod(z + 6, 12)], lucXungIdx: mod(z + 6, 12),
      lucHai: CHI[LUC_HAI[z]],
      tuHanhXung: xung.map(function (i) { return CHI[i]; })
    };
  }

  /* ============ CUNG PHI BÁT TRẠCH ============ */
  var QUAI = { 1: 'Khảm', 2: 'Khôn', 3: 'Chấn', 4: 'Tốn', 6: 'Càn', 7: 'Đoài', 8: 'Cấn', 9: 'Ly' };
  var QUAI_INFO = {
    'Khảm': { hanh: 'Thủy', nhom: 'Đông tứ mệnh', sinhKhi: 'Đông Nam', thienY: 'Đông', dienNien: 'Nam', phucVi: 'Bắc', hung: { 'Tuyệt mệnh': 'Tây Nam', 'Ngũ quỷ': 'Đông Bắc', 'Họa hại': 'Tây', 'Lục sát': 'Tây Bắc' } },
    'Ly':   { hanh: 'Hỏa', nhom: 'Đông tứ mệnh', sinhKhi: 'Đông', thienY: 'Đông Nam', dienNien: 'Bắc', phucVi: 'Nam', hung: { 'Tuyệt mệnh': 'Tây Bắc', 'Ngũ quỷ': 'Tây', 'Họa hại': 'Đông Bắc', 'Lục sát': 'Tây Nam' } },
    'Chấn': { hanh: 'Mộc', nhom: 'Đông tứ mệnh', sinhKhi: 'Nam', thienY: 'Bắc', dienNien: 'Đông Nam', phucVi: 'Đông', hung: { 'Tuyệt mệnh': 'Tây', 'Ngũ quỷ': 'Tây Bắc', 'Họa hại': 'Tây Nam', 'Lục sát': 'Đông Bắc' } },
    'Tốn':  { hanh: 'Mộc', nhom: 'Đông tứ mệnh', sinhKhi: 'Bắc', thienY: 'Nam', dienNien: 'Đông', phucVi: 'Đông Nam', hung: { 'Tuyệt mệnh': 'Đông Bắc', 'Ngũ quỷ': 'Tây Nam', 'Họa hại': 'Tây Bắc', 'Lục sát': 'Tây' } },
    'Càn':  { hanh: 'Kim', nhom: 'Tây tứ mệnh', sinhKhi: 'Tây', thienY: 'Đông Bắc', dienNien: 'Tây Nam', phucVi: 'Tây Bắc', hung: { 'Tuyệt mệnh': 'Nam', 'Ngũ quỷ': 'Đông', 'Họa hại': 'Bắc', 'Lục sát': 'Đông Nam' } },
    'Khôn': { hanh: 'Thổ', nhom: 'Tây tứ mệnh', sinhKhi: 'Đông Bắc', thienY: 'Tây', dienNien: 'Tây Bắc', phucVi: 'Tây Nam', hung: { 'Tuyệt mệnh': 'Bắc', 'Ngũ quỷ': 'Đông Nam', 'Họa hại': 'Đông', 'Lục sát': 'Nam' } },
    'Cấn':  { hanh: 'Thổ', nhom: 'Tây tứ mệnh', sinhKhi: 'Tây Nam', thienY: 'Tây Bắc', dienNien: 'Tây', phucVi: 'Đông Bắc', hung: { 'Tuyệt mệnh': 'Đông Nam', 'Ngũ quỷ': 'Bắc', 'Họa hại': 'Nam', 'Lục sát': 'Đông' } },
    'Đoài': { hanh: 'Kim', nhom: 'Tây tứ mệnh', sinhKhi: 'Tây Bắc', thienY: 'Tây Nam', dienNien: 'Đông Bắc', phucVi: 'Tây', hung: { 'Tuyệt mệnh': 'Đông', 'Ngũ quỷ': 'Nam', 'Họa hại': 'Đông Nam', 'Lục sát': 'Bắc' } }
  };
  function cungPhi(lunarYear, gender) {
    var r = gender === 'nam' ? mod(11 - mod(lunarYear, 9), 9) : mod(mod(lunarYear, 9) + 4, 9);
    if (r === 0) r = 9;
    if (r === 5) r = gender === 'nam' ? 2 : 8;
    var ten = QUAI[r], i = QUAI_INFO[ten];
    return { ten: ten, so: r, hanh: i.hanh, nhom: i.nhom, gioiTinh: gender,
      tot: { 'Sinh khí': i.sinhKhi, 'Thiên y': i.thienY, 'Diên niên': i.dienNien, 'Phục vị': i.phucVi }, xau: i.hung };
  }

  /* ============ SAO HẠN & THÁI TUẾ ============ */
  var SAO_NAM = ['Mộc Đức', 'La Hầu', 'Thổ Tú', 'Thủy Diệu', 'Thái Bạch', 'Thái Dương', 'Vân Hớn', 'Kế Đô', 'Thái Âm'];
  var SAO_NU = ['Thủy Diệu', 'Kế Đô', 'Vân Hớn', 'Mộc Đức', 'Thái Âm', 'Thổ Tú', 'La Hầu', 'Thái Dương', 'Thái Bạch'];
  function saoHan(tuoiMu, g) { return (g === 'nam' ? SAO_NAM : SAO_NU)[mod(tuoiMu, 9)]; }
  function thaiTue(birthChi, yearChi) {
    if (birthChi === yearChi) return 'pham';
    if (mod(birthChi - yearChi, 12) === 6) return 'xung';
    if (LUC_HAI[birthChi] === yearChi) return 'hai';
    var hop = TAM_HOP.filter(function (g) { return g.indexOf(birthChi) >= 0; })[0];
    if (hop.indexOf(yearChi) >= 0 || LUC_HOP[birthChi] === yearChi) return 'hop';
    return 'binh';
  }

  /* ============ CUNG HOÀNG ĐẠO ============ */
  var ZODIAC = [
    ['Ma Kết', 12, 22, 'Đất', 'Sao Thổ', '♑'], ['Bảo Bình', 1, 20, 'Khí', 'Sao Thiên Vương', '♒'],
    ['Song Ngư', 2, 19, 'Nước', 'Sao Hải Vương', '♓'], ['Bạch Dương', 3, 21, 'Lửa', 'Sao Hỏa', '♈'],
    ['Kim Ngưu', 4, 20, 'Đất', 'Sao Kim', '♉'], ['Song Tử', 5, 21, 'Khí', 'Sao Thủy', '♊'],
    ['Cự Giải', 6, 21, 'Nước', 'Mặt Trăng', '♋'], ['Sư Tử', 7, 23, 'Lửa', 'Mặt Trời', '♌'],
    ['Xử Nữ', 8, 23, 'Đất', 'Sao Thủy', '♍'], ['Thiên Bình', 9, 23, 'Khí', 'Sao Kim', '♎'],
    ['Bọ Cạp', 10, 23, 'Nước', 'Sao Diêm Vương', '♏'], ['Nhân Mã', 11, 22, 'Lửa', 'Sao Mộc', '♐']
  ];
  function cungHoangDao(d, m) {
    var v = m * 100 + d, p = ZODIAC[0];
    for (var i = 1; i < ZODIAC.length; i++) if (v >= ZODIAC[i][1] * 100 + ZODIAC[i][2]) p = ZODIAC[i];
    if (v >= 1222) p = ZODIAC[0];
    return { ten: p[0], nguyenTo: p[3], hanhTinh: p[4], kyHieu: p[5] };
  }

  /* ============ THẦN SỐ HỌC ============ */
  var MASTER = [11, 22, 33], KARMIC = [13, 14, 16, 19];
  function digitSum(n) { var s = 0; String(Math.abs(n)).split('').forEach(function (c) { s += +c; }); return s; }
  function reduceTrace(n, keepMaster) {
    var trace = [n], karmic = null;
    while (n > 9 && !(keepMaster && MASTER.indexOf(n) >= 0)) {
      if (KARMIC.indexOf(n) >= 0 && !karmic) karmic = n;
      n = digitSum(n); trace.push(n);
    }
    return { value: n, trace: trace, karmic: karmic };
  }
  function reduce(n, km) { return reduceTrace(n, km).value; }
  function single(n) { return reduce(n, false); }
  function normalizeName(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toUpperCase().replace(/[^A-Z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function letterValue(ch) { return ((ch.charCodeAt(0) - 65) % 9) + 1; }
  function isVowelAt(w, i) {
    var c = w[i];
    if ('AEIOU'.indexOf(c) >= 0) return true;
    if (c !== 'Y') return false;
    var p = w[i - 1], n = w[i + 1];
    return !(p && 'AEIOU'.indexOf(p) >= 0) && !(n && 'AEIOU'.indexOf(n) >= 0);
  }
  function nameSums(name) {
    var norm = normalizeName(name), words = norm.split(' ').filter(Boolean), all = 0, vow = 0, con = 0, counts = {};
    words.forEach(function (w) {
      for (var i = 0; i < w.length; i++) {
        var v = letterValue(w[i]); counts[v] = (counts[v] || 0) + 1; all += v;
        if (isVowelAt(w, i)) vow += v; else con += v;
      }
    });
    return { all: all, vowels: vow, consonants: con, counts: counts, normalized: norm };
  }
  var ARROWS = [['ke_hoach', [1, 2, 3]], ['y_chi', [4, 5, 6]], ['hoat_dong', [7, 8, 9]], ['thuc_te', [1, 4, 7]],
    ['can_bang', [2, 5, 8]], ['tri_tue', [3, 6, 9]], ['quyet_tam', [1, 5, 9]], ['tam_linh', [3, 5, 7]]];

  function personalYear(day, month, year) { return single(single(day) + single(month) + single(digitSum(year))); }

  function numerology(fullName, day, month, year, today) {
    var r = {};
    var dd = String(day).padStart(2, '0') + String(month).padStart(2, '0') + String(year);
    var lp = reduceTrace(digitSum(dd), true);
    r.duongDoi = lp.value;
    r.ngaySinh = reduce(day, true);
    r.thaiDo = reduce(single(day) + single(month), false);
    var ns = nameSums(fullName);
    var dm = reduceTrace(ns.all, true), lh = reduceTrace(ns.vowels, true), nc = reduceTrace(ns.consonants, true);
    r.suMenh = dm.value; r.linhHon = lh.value; r.nhanCach = nc.value;
    r.truongThanh = reduce(single(r.duongDoi) + single(r.suMenh), true);
    r.tenChuanHoa = ns.normalized;
    var debts = [];
    [[lp, 'Đường đời'], [dm, 'Sứ mệnh'], [lh, 'Linh hồn'], [nc, 'Nhân cách'], [reduceTrace(day, true), 'Ngày sinh']]
      .forEach(function (p) { if (p[0].karmic) debts.push({ so: p[0].karmic, chiSo: p[1] }); });
    r.noNghiep = debts;
    r.soThieuTrongTen = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (n) { return !ns.counts[n]; });
    r.soNhieuTrongTen = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(function (n) { return (ns.counts[n] || 0) >= 4; });
    var cy = today.getFullYear();
    r.namHienTai = cy;
    r.namCaNhan = personalYear(day, month, cy);
    r.namCaNhanToi = personalYear(day, month, cy + 1);
    r.thangCaNhan = single(r.namCaNhan + (today.getMonth() + 1));
    r.cacThang = []; for (var m = 1; m <= 12; m++) r.cacThang.push(single(r.namCaNhan + m));
    var counts = {}; for (var n = 1; n <= 9; n++) counts[n] = 0;
    dd.split('').forEach(function (c) { if (c !== '0') counts[+c]++; });
    r.bieuDo = counts;
    r.muiTen = ARROWS.map(function (a) {
      var has = a[1].map(function (x) { return counts[x] > 0; });
      var st = has.every(Boolean) ? 'manh' : (has.some(Boolean) ? null : 'trong');
      return st ? { key: a[0], so: a[1], trangThai: st } : null;
    }).filter(Boolean);
    var m1 = single(month), d1 = single(day), y1 = single(digitSum(year)), lps = single(r.duongDoi), a1 = 36 - lps;
    var p1 = reduce(m1 + d1, true), p2 = reduce(d1 + y1, true), p3 = reduce(single(p1) + single(p2), true), p4 = reduce(m1 + y1, true);
    r.dinhCao = [
      { so: p1, tuoiTu: 0, tuoiDen: a1 }, { so: p2, tuoiTu: a1 + 1, tuoiDen: a1 + 9 },
      { so: p3, tuoiTu: a1 + 10, tuoiDen: a1 + 18 }, { so: p4, tuoiTu: a1 + 19, tuoiDen: null }
    ];
    var c1 = Math.abs(m1 - d1), c2 = Math.abs(d1 - y1);
    r.thuThach = [c1, c2, Math.abs(c1 - c2), Math.abs(m1 - y1)];
    r.tuoi = cy - year;
    return r;
  }
  var SO_HANH = { 1: 'Thủy', 2: 'Thổ', 3: 'Mộc', 4: 'Mộc', 5: 'Thổ', 6: 'Kim', 7: 'Kim', 8: 'Thổ', 9: 'Hỏa' };
  function hanhCuaSo(n) { return SO_HANH[single(n)]; }

  /* ============ TỔNG HỢP ============ */
  function yearInfo(birthLunarYear, birthChi, lunarNow, gender, offset) {
    var ly = lunarNow.year + offset, cc = canChiYear(ly), tuoiMu = ly - birthLunarYear + 1;
    var genders = gender === 'khac' ? ['nam', 'nu'] : [gender];
    return {
      namAm: ly, canChi: cc.ten, con: CON_GIAP[cc.chiIdx], napAm: napAm(ly), tuoiMu: tuoiMu,
      thaiTue: thaiTue(birthChi, cc.chiIdx), chiIdx: cc.chiIdx,
      saoHan: genders.map(function (g) { return { gioiTinh: g, sao: saoHan(tuoiMu, g) }; })
    };
  }
  function analyze(inp) {
    var day = +inp.day, month = +inp.month, year = +inp.year, today = inp.today || new Date(), gender = inp.gender || 'khac';
    var hasHour = inp.hour !== null && inp.hour !== undefined && inp.hour !== '';
    var lunar = solarToLunar(day, month, year);
    var yCC = canChiYear(lunar.year), dCC = canChiDay(lunar.jd);
    var out = {
      input: { fullName: inp.fullName, day: day, month: month, year: year, hour: hasHour ? +inp.hour : null, gender: gender },
      thanSo: numerology(inp.fullName, day, month, year, today),
      amLich: lunar,
      canChi: { nam: yCC, ngay: dCC },
      tuTru: tuTru(day, month, year, hasHour ? +inp.hour : null, dCC),
      conGiap: { chi: yCC.chi, chiIdx: yCC.chiIdx, ten: CON_GIAP[yCC.chiIdx], quanHe: quanHeConGiap(yCC.chiIdx) },
      napAm: napAm(lunar.year),
      cungHoangDao: cungHoangDao(day, month)
    };
    out.nangLuong = nangLuong(out.napAm.hanh);
    var nowL = solarToLunar(today.getDate(), today.getMonth() + 1, today.getFullYear());
    out.namNay = yearInfo(lunar.year, yCC.chiIdx, nowL, gender, 0);
    out.namSau = yearInfo(lunar.year, yCC.chiIdx, nowL, gender, 1);
    out.cungPhi = (gender === 'khac' ? ['nam', 'nu'] : [gender]).map(function (g) { return cungPhi(lunar.year, g); });
    var lpH = hanhCuaSo(out.thanSo.duongDoi);
    out.ketNoi = {
      hanhDuongDoi: lpH, hanhBanMenh: out.napAm.hanh, quanHe: quanHeHanh(lpH, out.napAm.hanh),
      hanhNhatChu: out.tuTru.ngay.hanhCan,
      quanHeNamNay: quanHeHanh(out.napAm.hanh, out.namNay.napAm.hanh)
    };
    return out;
  }

  root.HuyenHoc = {
    analyze: analyze, solarToLunar: solarToLunar, jdFromDate: jdFromDate, canChiYear: canChiYear, canChiDay: canChiDay,
    napAm: napAm, cungPhi: cungPhi, saoHan: saoHan, thaiTue: thaiTue, cungHoangDao: cungHoangDao,
    numerology: numerology, personalYear: personalYear, normalizeName: normalizeName, nameSums: nameSums,
    quanHeHanh: quanHeHanh, nangLuong: nangLuong, hanhCuaSo: hanhCuaSo, tuTru: tuTru, single: single,
    CAN: CAN, CHI: CHI, CON_GIAP: CON_GIAP, SINH: SINH, KHAC: KHAC
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.HuyenHoc;
})(typeof window !== 'undefined' ? window : globalThis);
