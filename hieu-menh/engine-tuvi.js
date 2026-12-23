/*!
 * Hiểu Mệnh — lập lá số Tử Vi Đẩu Số (an Mệnh, Thân, Cục, 14 chính tinh, phụ tinh, Tứ Hóa, Tràng Sinh, Đại hạn).
 * Chỉ tính toán. Chữ luận giải nằm trong noi-dung-laso.js.
 * Quy ước: 12 cung cố định theo địa chi (Tý=0 … Hợi=11), đi "thuận" là chiều tăng chỉ số.
 */
(function (root) {
  'use strict';
  function mod(a, n) { return ((a % n) + n) % n; }
  var CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  var CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
  /* 12 cung chức, đi thuận từ cung Mệnh */
  var CUNG = ['Mệnh', 'Phụ Mẫu', 'Phúc Đức', 'Điền Trạch', 'Quan Lộc', 'Nô Bộc', 'Thiên Di', 'Tật Ách', 'Tài Bạch', 'Tử Tức', 'Phu Thê', 'Huynh Đệ'];
  var CUC_TEN = { 2: 'Thủy nhị cục', 3: 'Mộc tam cục', 4: 'Kim tứ cục', 5: 'Thổ ngũ cục', 6: 'Hỏa lục cục' };
  var CUC_HANH = { 2: 'Thủy', 3: 'Mộc', 4: 'Kim', 5: 'Thổ', 6: 'Hỏa' };
  var TRANG_SINH = ['Tràng Sinh', 'Mộc Dục', 'Quan Đới', 'Lâm Quan', 'Đế Vượng', 'Suy', 'Bệnh', 'Tử', 'Mộ', 'Tuyệt', 'Thai', 'Dưỡng'];
  var TU_HOA = {
    0: ['Liêm Trinh', 'Phá Quân', 'Vũ Khúc', 'Thái Dương'], 1: ['Thiên Cơ', 'Thiên Lương', 'Tử Vi', 'Thái Âm'],
    2: ['Thiên Đồng', 'Thiên Cơ', 'Văn Xương', 'Liêm Trinh'], 3: ['Thái Âm', 'Thiên Đồng', 'Thiên Cơ', 'Cự Môn'],
    4: ['Tham Lang', 'Thái Âm', 'Hữu Bật', 'Thiên Cơ'], 5: ['Vũ Khúc', 'Tham Lang', 'Thiên Lương', 'Văn Khúc'],
    6: ['Thái Dương', 'Vũ Khúc', 'Thái Âm', 'Thiên Đồng'], 7: ['Cự Môn', 'Thái Dương', 'Văn Khúc', 'Văn Xương'],
    8: ['Thiên Lương', 'Tử Vi', 'Tả Phụ', 'Vũ Khúc'], 9: ['Phá Quân', 'Cự Môn', 'Thái Âm', 'Tham Lang']
  };
  var TH_TEN = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
  var LOC_TON = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
  var KHOI = [1, 0, 11, 11, 1, 0, 1, 2, 3, 3], VIET = [7, 8, 9, 9, 7, 8, 7, 6, 5, 5];
  var CHU_MENH = ['Tham Lang', 'Cự Môn', 'Lộc Tồn', 'Văn Khúc', 'Liêm Trinh', 'Vũ Khúc', 'Phá Quân', 'Vũ Khúc', 'Liêm Trinh', 'Văn Khúc', 'Lộc Tồn', 'Cự Môn'];
  var CHU_THAN = ['Linh Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ', 'Hỏa Tinh', 'Thiên Tướng', 'Thiên Lương', 'Thiên Đồng', 'Văn Xương', 'Thiên Cơ'];
  /* cục theo can chi của cung Mệnh: can (1-5) + chi (0-2), trừ 5 nếu quá: 1 Kim, 2 Thủy, 3 Hỏa, 4 Thổ, 5 Mộc */
  function cucOf(canIdx, chiIdx) {
    var c = Math.floor(canIdx / 2) + 1, z = [0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2][chiIdx];
    var t = c + z; if (t > 5) t -= 5;
    return { 1: 4, 2: 2, 3: 6, 4: 5, 5: 3 }[t];
  }
  /* can của cung Dần theo can năm (Ngũ Hổ độn): Giáp/Kỷ Bính, Ất/Canh Mậu, Bính/Tân Canh, Đinh/Nhâm Nhâm, Mậu/Quý Giáp */
  function canDan(yearCan) { return [2, 4, 6, 8, 0][yearCan % 5]; }
  function canCung(yearCan, pos) { return mod(canDan(yearCan) + (pos - 2), 10); }

  function lapLaSo(inp) {
    var lunar = inp.lunar, yC = inp.yearCanIdx, yZ = inp.yearChiIdx, gender = inp.gender;
    if (gender !== 'nam' && gender !== 'nu') return null;
    if (inp.hour === null || inp.hour === undefined || inp.hour === '') return null;
    var h = mod(Math.floor((+inp.hour + 1) / 2), 12);
    var m = lunar.month + ((lunar.leap && lunar.day > 15) ? 1 : 0); if (m > 12) m = 1; /* tháng nhuận: nửa sau tính sang tháng kế */
    var d = lunar.day;
    var menh = mod(m + 1 - h, 12), than = mod(m + 1 + h, 12);
    var cungCan = canCung(yC, menh), cuc = cucOf(cungCan, menh);
    var duong = yC % 2 === 0, thuan = (duong && gender === 'nam') || (!duong && gender === 'nu');
    /* Tử Vi */
    var x = 0; while ((d + x) % cuc !== 0) x++;
    var q = (d + x) / cuc, tv = mod(2 + q - 1, 12); tv = (x % 2 === 1) ? mod(tv - x, 12) : mod(tv + x, 12);
    var pf = mod(4 - tv, 12);
    var sao = []; /* {ten, pos, loai: 'chinh'|'phu'|'sat'|'cat', hanh?} */
    function add(ten, pos, loai) { sao.push({ ten: ten, pos: mod(pos, 12), loai: loai }); }
    add('Tử Vi', tv, 'chinh'); add('Thiên Cơ', tv - 1, 'chinh'); add('Thái Dương', tv - 3, 'chinh'); add('Vũ Khúc', tv - 4, 'chinh'); add('Thiên Đồng', tv - 5, 'chinh'); add('Liêm Trinh', tv - 8, 'chinh');
    add('Thiên Phủ', pf, 'chinh'); add('Thái Âm', pf + 1, 'chinh'); add('Tham Lang', pf + 2, 'chinh'); add('Cự Môn', pf + 3, 'chinh'); add('Thiên Tướng', pf + 4, 'chinh'); add('Thiên Lương', pf + 5, 'chinh'); add('Thất Sát', pf + 6, 'chinh'); add('Phá Quân', pf + 10, 'chinh');
    /* phụ tinh */
    add('Tả Phụ', 4 + m - 1, 'cat'); add('Hữu Bật', 10 - (m - 1), 'cat'); add('Văn Xương', 10 - h, 'cat'); add('Văn Khúc', 4 + h, 'cat');
    add('Thiên Khôi', KHOI[yC], 'cat'); add('Thiên Việt', VIET[yC], 'cat');
    var lt = LOC_TON[yC]; add('Lộc Tồn', lt, 'cat'); add('Kình Dương', lt + 1, 'sat'); add('Đà La', lt - 1, 'sat');
    var grp = [[2, 6, 10], [8, 0, 4], [5, 9, 1], [11, 3, 7]], gi = 0; grp.forEach(function (g, i) { if (g.indexOf(yZ) >= 0) gi = i; });
    var hoaS = [1, 2, 3, 9][gi], linhS = [3, 10, 10, 10][gi], hl = ((duong && gender === 'nam') || (!duong && gender === 'nu')) ? 1 : -1;
    add('Hỏa Tinh', hoaS + hl * h, 'sat'); add('Linh Tinh', linhS - hl * h, 'sat');
    add('Địa Kiếp', 11 + h, 'sat'); add('Địa Không', 11 - h, 'sat');
    add('Thiên Mã', [8, 2, 11, 5][gi], 'cat');
    var hong = 3 - yZ; add('Hồng Loan', hong, 'cat'); add('Thiên Hỉ', hong + 6, 'cat');
    add('Long Trì', 4 + yZ, 'cat'); add('Phượng Các', 10 - yZ, 'cat');
    add('Thiên Hình', 9 + m - 1, 'sat'); add('Thiên Riêu', 1 + m - 1, 'sat');

    /* ---- các sao nhỏ (đối chiếu với lá số mẫu của tracuutuvi): đều xếp vào nhóm 'trung' để không làm lệch điểm ---- */
    var BS = ['Bác Sĩ', 'Lực Sĩ', 'Thanh Long', 'Tiểu Hao', 'Tướng Quân', 'Tấu Thư', 'Phi Liêm', 'Hỷ Thần', 'Bệnh Phù', 'Đại Hao', 'Phục Binh', 'Quan Phủ'];
    BS.forEach(function (n, i) { add(n, lt + (thuan ? i : -i), 'trung'); });
    var gz = gi;
    add('Đào Hoa', [3, 9, 6, 0][gz], 'trung'); add('Hoa Cái', [10, 4, 1, 7][gz], 'trung'); add('Kiếp Sát', [11, 5, 2, 8][gz], 'trung');
    add('Phá Toái', [5, 9, 1][[[0, 6, 3, 9], [2, 8, 5, 11], [4, 10, 1, 7]].findIndex(function (g) { return g.indexOf(yZ) >= 0; })], 'trung');
    var cq = [[11, 0, 1], [2, 3, 4], [5, 6, 7], [8, 9, 10]].findIndex(function (g) { return g.indexOf(yZ) >= 0; });
    add('Cô Thần', [2, 5, 8, 11][cq], 'trung'); add('Quả Tú', [10, 1, 4, 7][cq], 'trung');
    add('Thiên Khốc', 6 - yZ, 'trung'); add('Thiên Hư', 6 + yZ, 'trung');
    add('Thiên Quan', [7, 4, 5, 2, 3, 9, 11, 9, 10, 6][yC], 'trung'); add('Thiên Phúc', [9, 8, 0, 11, 3, 2, 6, 5, 6, 5][yC], 'trung');
    add('Thiên Đức', yZ + 9, 'trung'); add('Nguyệt Đức', yZ + 5, 'trung');
    add('Lưu Hà', [9, 10, 7, 8, 5, 6, 4, 3, 11, 2][yC], 'trung'); add('Thiên Trù', [5, 6, 0, 5, 6, 8, 2, 6, 9, 10][yC], 'trung');
    add('Quốc Ấn', [10, 11, 1, 2, 1, 2, 4, 5, 7, 8][yC], 'trung');
    add('Thiên Y', 1 + m - 1, 'trung'); add('Thiên Giải', 8 + m - 1, 'trung'); add('Địa Giải', 7 + m - 1, 'trung');
    var vx = mod(10 - h, 12), vk = mod(4 + h, 12), tp = mod(4 + m - 1, 12), hb = mod(10 - (m - 1), 12);
    add('Tam Thai', tp + d - 1, 'trung'); add('Bát Tọa', hb - (d - 1), 'trung');
    add('Ân Quang', vx + d - 2, 'trung'); add('Thiên Quý', vk + d - 2, 'trung');
    add('Thai Phụ', vk + 2, 'trung'); add('Phong Cáo', vk - 2, 'trung');
    add('Thiên Tài', menh + yZ, 'trung'); add('Thiên Thọ', than + yZ, 'trung');
    /* Thiên Thương ở Nô Bộc, Thiên Sứ ở Tật Ách */
    add('Thiên Thương', menh + 5, 'trung'); add('Thiên Sứ', menh + 7, 'trung');
    add('Thiên La', 4, 'trung'); add('Địa Võng', 10, 'trung'); add('Thiên Không', yZ + 1, 'trung');
    add('Đẩu Quân', yZ - (m - 1) + h, 'trung');
    /* Tứ Hóa theo can năm */
    var th = TU_HOA[yC], tuHoa = th.map(function (s, i) { return { sao: s, hoa: TH_TEN[i] }; });
    /* Tràng Sinh */
    var tsStart = { 4: 5, 3: 11, 2: 8, 5: 8, 6: 2 }[cuc], ts = {};
    for (var i = 0; i < 12; i++) ts[mod(tsStart + (thuan ? -i : i), 12)] = TRANG_SINH[i];
    /* 12 cung */
    var cung = [];
    for (var p = 0; p < 12; p++) {
      var k = mod(p - menh, 12), dh = mod((thuan ? (k) : (-k)), 12);
      var tuoi = cuc + dh * 10;
      cung.push({ pos: p, chi: CHI[p], can: CAN[canCung(yC, p)], ten: CUNG[k], k: k, than: p === than, chinh: [], phu: [], sat: [], trung: [], tsinh: ts[p], daiHan: [tuoi, tuoi + 9], hoa: [] });
    }
    sao.forEach(function (s) {
      var c = cung[s.pos], hoa = null; tuHoa.forEach(function (t) { if (t.sao === s.ten) hoa = t.hoa; });
      var o = { ten: s.ten, hoa: hoa };
      if (s.loai === 'chinh') c.chinh.push(o); else if (s.loai === 'sat') c.sat.push(o); else if (s.loai === 'trung') c.trung.push(o); else c.phu.push(o);
      if (hoa) c.hoa.push(s.ten + ' ' + hoa);
    });
    var tuanS = mod(yZ - yC, 12), tuan = [mod(tuanS + 10, 12), mod(tuanS + 11, 12)], triet = [[8, 9], [6, 7], [4, 5], [2, 3], [0, 1]][yC % 5];
    cung.forEach(function (c) { c.tuan = tuan.indexOf(c.pos) >= 0; c.triet = triet.indexOf(c.pos) >= 0; });
    var n60 = 0; for (var q4 = 0; q4 < 60; q4++) if (q4 % 10 === yC && q4 % 12 === yZ) n60 = q4;
    var CL_NAM = [12, 9, 6, 7, 12, 5, 9, 8, 7, 8, 15, 9, 16, 8, 8, 19, 12, 6, 8, 7, 5, 15, 6, 16, 15, 7, 9, 12, 10, 7, 15, 6, 5, 14, 14, 9, 7, 7, 9, 12, 8, 7, 13, 5, 14, 5, 9, 17, 5, 7, 12, 8, 8, 6, 19, 6, 8, 16, 10, 6];
    var CL_THANG = [6, 7, 18, 9, 5, 16, 9, 15, 18, 8, 9, 5];
    var CL_NGAY = [5, 10, 8, 15, 16, 15, 8, 16, 8, 16, 9, 17, 8, 17, 10, 8, 9, 18, 5, 15, 10, 9, 8, 9, 15, 18, 7, 8, 16, 6];
    var CL_GIO = [16, 6, 7, 10, 9, 16, 10, 8, 8, 9, 6, 6];
    var cl = CL_NAM[n60] + CL_THANG[lunar.month - 1] + CL_NGAY[d - 1] + CL_GIO[h];
    var TT = ['Thái Tuế', 'Thiếu Dương', 'Tang Môn', 'Thiếu Âm', 'Quan Phù', 'Tử Phù', 'Tuế Phá', 'Long Đức', 'Bạch Hổ', 'Phúc Đức', 'Điếu Khách', 'Trực Phù'];
    for (var q2 = 0; q2 < 12; q2++) cung[mod(yZ + q2, 12)].tt = TT[q2];
    var lai = 0; for (var q3 = 0; q3 < 12; q3++) { var pp = mod(2 + q3, 12); if (canCung(yC, pp) === yC) { lai = pp; break; } }
    return {
      canLuong: { chi: cl, text: Math.floor(cl / 10) + ' lượng ' + (cl % 10) + ' chỉ' }, tuan: tuan, triet: triet,
      laiNhan: cung[lai].ten, yearCan: yC, yearChi: yZ, gender: gender,
      menh: menh, than: than, cuc: cuc, cucTen: CUC_TEN[cuc], cucHanh: CUC_HANH[cuc], tuVi: tv, thienPhu: pf,
      amDuong: (duong ? 'Dương' : 'Âm') + ' ' + (gender === 'nam' ? 'Nam' : 'Nữ'), thuan: thuan,
      chuMenh: CHU_MENH[yZ], chuThan: CHU_THAN[yZ], tuHoa: tuHoa, cung: cung, thang: m, gio: CHI[h]
    };
  }
  /* ---------- chấm điểm, cách cục, thế cục, lưu niên ---------- */
  var CAT_TOT = { 'Tả Phụ': 5, 'Hữu Bật': 5, 'Văn Xương': 5, 'Văn Khúc': 5, 'Thiên Khôi': 5, 'Thiên Việt': 5, 'Lộc Tồn': 5, 'Hồng Loan': 2, 'Thiên Hỉ': 2, 'Long Trì': 2, 'Phượng Các': 2, 'Thiên Mã': 1 };
  var SAT_XAU = { 'Kình Dương': 6, 'Đà La': 6, 'Hỏa Tinh': 6, 'Linh Tinh': 6, 'Địa Không': 6, 'Địa Kiếp': 6, 'Thiên Hình': 3, 'Thiên Riêu': 3 };
  var HOA_DIEM = { 'Hóa Lộc': 8, 'Hóa Quyền': 6, 'Hóa Khoa': 6, 'Hóa Kỵ': -9 };
  function diemCungRieng(c) {
    var p = 0;
    c.chinh.forEach(function (s) { p += 4; if (s.hoa) p += HOA_DIEM[s.hoa]; });
    c.phu.forEach(function (s) { p += (CAT_TOT[s.ten] || 0); if (s.hoa) p += HOA_DIEM[s.hoa]; });
    c.sat.forEach(function (s) { p -= (SAT_XAU[s.ten] || 4); });
    if (!c.chinh.length) p -= 6;
    return p;
  }
  function tamPhuong(pos) { return [mod(pos + 6, 12), mod(pos + 4, 12), mod(pos + 8, 12)]; }
  function nhan(d) { return d >= 80 ? 'RẤT TỐT' : d >= 60 ? 'TỐT' : d >= 50 ? 'BÌNH HÒA' : 'CẦN LƯU Ý'; }
  function phanTich(ls) {
    ls.cung.forEach(function (c) {
      var own = diemCungRieng(c), oth = 0;
      tamPhuong(c.pos).forEach(function (q) { oth += diemCungRieng(ls.cung[q]); });
      c.diem = Math.max(32, Math.min(95, Math.round(60 + own + oth * 0.35)));
      c.nhan = nhan(c.diem);
    });
    var M = ls.cung[ls.menh], S = [ls.menh].concat(tamPhuong(ls.menh));
    function has(ten, set) { return (set || S).some(function (q) { var c = ls.cung[q]; return c.chinh.concat(c.phu, c.sat).some(function (x) { return x.ten === ten; }); }); }
    function inCung(ten, q) { var c = ls.cung[q]; return c.chinh.concat(c.phu, c.sat).some(function (x) { return x.ten === ten; }); }
    function giap(a, b) { var l = mod(ls.menh - 1, 12), r = mod(ls.menh + 1, 12); return (inCung(a, l) && inCung(b, r)) || (inCung(b, l) && inCung(a, r)); }
    var cc = [];
    if (inCung('Tử Vi', ls.menh) && inCung('Thiên Phủ', ls.menh)) cc.push(['Tử Phủ đồng cung', 'TỐT', 'Hai đế tinh cùng ngồi cung Mệnh: bản lĩnh, chững chạc, được người nể, hợp vị trí đứng đầu hoặc giữ của.']);
    if (['Tử Vi', 'Thiên Phủ', 'Vũ Khúc', 'Thiên Tướng'].every(function (t) { return has(t); })) cc.push(['Tử Phủ Vũ Tướng', 'TỐT', 'Bốn sao chủ lực hội về Mệnh: nền tảng vững, có tài quản lý, đời tương đối ổn định và có tiếng.']);
    if (['Thất Sát', 'Phá Quân', 'Tham Lang'].every(function (t) { return has(t); })) cc.push(['Sát Phá Tham', 'BÌNH HÒA', 'Ba sao xung phá hội về Mệnh: đời nhiều đổi thay, dám bứt phá, thành hay bại đều lớn. Hợp việc mở đường, không hợp cuộc sống quá yên.']);
    if (['Thiên Cơ', 'Thái Âm', 'Thiên Đồng', 'Thiên Lương'].every(function (t) { return has(t); })) cc.push(['Cơ Nguyệt Đồng Lương', 'TỐT', 'Bốn sao hiền, thiên về trí và tình: hợp làm công chức, giáo dục, y tế, tư vấn; cuộc sống êm, được lòng người.']);
    if (inCung('Cự Môn', ls.menh) && inCung('Thái Dương', ls.menh)) cc.push(['Cự Nhật đồng cung', 'BÌNH HÒA', 'Miệng lưỡi sắc, đam mê nói và dạy. Danh tiếng lên nhờ lời nói, nhưng dễ vướng hiểu lầm nếu thẳng quá.']);
    if (inCung('Thái Dương', ls.menh) && inCung('Thái Âm', ls.menh)) cc.push(['Nhật Nguyệt đồng cung', 'TỐT', 'Cả mặt trời và mặt trăng cùng chiếu Mệnh: tâm sáng, nhiều duyên, được cả hai phía cha mẹ nâng đỡ.']);
    if (S.some(function (q) { return inCung('Lộc Tồn', q) && inCung('Thiên Mã', q); }) || (has('Lộc Tồn') && has('Thiên Mã'))) cc.push(['Lộc Mã giao trì', 'TỐT', 'Lộc gặp Mã: tiền đến khi di chuyển, thay đổi, đi xa; làm ăn năng động, hợp thương mại và công việc đi nhiều.']);
    if (giap('Tả Phụ', 'Hữu Bật')) cc.push(['Tả Hữu giáp Mệnh', 'TỐT', 'Hai bên Mệnh có Tả Phụ, Hữu Bật: đời hay có người đỡ, quý nhân đứng cạnh lúc cần.']);
    if (giap('Văn Xương', 'Văn Khúc')) cc.push(['Xương Khúc giáp Mệnh', 'TỐT', 'Xương Khúc kẹp hai bên: hợp học hành, chữ nghĩa, nghệ thuật; có khiếu văn chương.']);
    if (giap('Địa Không', 'Địa Kiếp')) cc.push(['Không Kiếp giáp Mệnh', 'XẤU', 'Không Kiếp kẹp hai bên: dễ có biến cố, thay đổi đột ngột, tiền và người có lúc "mất bất ngờ". Cần giữ quỹ dự phòng.']);
    if (giap('Kình Dương', 'Đà La')) cc.push(['Kình Đà giáp Mệnh', 'XẤU', 'Kình Đà kẹp Mệnh: hay gặp vướng, trì trệ và va chạm; cần kiên nhẫn, tránh quyết nóng.']);
    if (['Hỏa Tinh', 'Linh Tinh'].some(function (t) { return has(t); }) && ['Kình Dương', 'Đà La'].some(function (t) { return has(t); })) cc.push(['Sát tinh hội Mệnh', 'XẤU', 'Nhiều sát tinh hội về Mệnh: tính hay nóng, đời có lúc thử thách mạnh; sống kỷ luật và nuôi sự bình tĩnh sẽ biến thành sức bền.']);
    var cat = 0, sat = 0;
    S.forEach(function (q) { var c = ls.cung[q]; cat += c.phu.filter(function (x) { return CAT_TOT[x.ten] >= 5; }).length + c.hoa.filter(function (x) { return !/Kỵ/.test(x); }).length; sat += c.sat.filter(function (x) { return SAT_XAU[x.ten] >= 6; }).length + c.hoa.filter(function (x) { return /Kỵ/.test(x); }).length; });
    ls.cachCuc = cc; ls.theCuc = { cat: cat, sat: sat, nhan: sat === 0 ? 'Tam phương tứ chính nhiều cát' : cat >= sat + 2 ? 'Tam phương tứ chính cát nhiều hơn hung' : sat >= cat + 2 ? 'Tam phương tứ chính hung nhiều hơn cát' : 'Tam phương tứ chính cát hung xen kẽ', mau: sat === 0 || cat >= sat + 2 ? 'TỐT' : sat >= cat + 2 ? 'CẦN LƯU Ý' : 'BÌNH HÒA' };
    return ls;
  }
  /* lưu niên: năm hiện tại, Thái Tuế rơi vào cung nào và tứ hóa của năm đó rơi vào cung nào */
  function luuNien(ls, canIdx, chiIdx) {
    var pos = chiIdx, c = ls.cung[pos], hoa = [];
    TU_HOA[canIdx].forEach(function (s, i) {
      ls.cung.forEach(function (cc) { if (cc.chinh.concat(cc.phu).some(function (x) { return x.ten === s; })) hoa.push({ sao: s, hoa: TH_TEN[i], cung: cc.ten }); });
    });
    return { pos: pos, cung: c.ten, chi: CHI[chiIdx], can: CAN[canIdx], hoa: hoa };
  }
  root.HMTV = { lapLaSo: lapLaSo, phanTich: phanTich, luuNien: luuNien, nhan: nhan, tamPhuong: tamPhuong, CUNG: CUNG, CHI: CHI };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.HMTV;
})(typeof window !== 'undefined' ? window : globalThis);
