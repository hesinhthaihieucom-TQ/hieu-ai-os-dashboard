/* Hiểu Mệnh — dựng phần "Lá số Tử Vi": thiên bàn 12 cung, tổng quan, điểm từng cung, luận giải từng cung, luận năm.
   Chỉ dựng giao diện từ engine-tuvi.js + noi-dung-laso.js. */
(function () {
  'use strict';
  var K = window.HMV, T = window.HMTV, L = window.HM.LASO;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function card(inner, cls) { return '<div class="card ' + (cls || '') + '" style="margin-top:16px">' + inner + '</div>'; }
  function tag(n) { var c = n === 'TỐT' || n === 'RẤT TỐT' ? 't' : n === 'XẤU' || n === 'CẦN LƯU Ý' ? 'x' : 'b'; return '<span class="ls-tag ls-' + c + '">' + esc(n) + '</span>'; }

  /* thứ tự các trang cung (giống bố cục trang tham chiếu) */
  var ZORD = ['Mệnh', 'Quan Lộc', 'Tài Bạch', 'Phu Thê', 'Phụ Mẫu', 'Huynh Đệ', 'Tử Tức', 'Tật Ách', 'Điền Trạch', 'Nô Bộc', 'Phúc Đức', 'Thiên Di'];
  var GRID = { 5: [1, 1], 6: [1, 2], 7: [1, 3], 8: [1, 4], 4: [2, 1], 9: [2, 4], 3: [3, 1], 10: [3, 4], 2: [4, 1], 1: [4, 2], 0: [4, 3], 11: [4, 4] };
  var TOT_CHINH = { 'Tử Vi': 1, 'Thiên Phủ': 1, 'Thiên Lương': 1, 'Thiên Tướng': 1, 'Thái Âm': 1, 'Thái Dương': 1, 'Thiên Đồng': 1, 'Vũ Khúc': 1, 'Thiên Cơ': 1 };
  var NEN = {
    'Mệnh': ['Giữ nhất quán với giá trị của mình và nói rõ điều mình muốn.', 'Để người khác quyết định thay mình rồi ấm ức.'],
    'Quan Lộc': ['Chọn việc hợp thế mạnh ở bảng nghề, làm tới nơi tới chốn.', 'Đổi việc theo cảm xúc nhất thời, chưa tích lũy đủ.'],
    'Tài Bạch': ['Lập quỹ dự phòng và một nguồn thu ổn định trước khi mở nguồn mới.', 'Cho vay, hùn vốn miệng, đầu tư theo lời rủ.'],
    'Phu Thê': ['Nói thẳng điều mình cần và lắng nghe điều người kia cần.', 'Giữ trong lòng rồi bùng nổ, hoặc kỳ vọng người kia tự hiểu.'],
    'Phụ Mẫu': ['Chủ động trò chuyện, hỏi thăm; biết ơn và cũng đặt ranh giới.', 'Tranh cãi để thắng, hoặc im lặng kéo dài.'],
    'Huynh Đệ': ['Hợp tác có giấy tờ, chia việc và chia lợi rõ ràng.', 'Cho mượn tiền không ghi, ôm việc của anh em.'],
    'Tử Tức': ['Dành thời gian chất lượng cho con và cho dự án bạn gây dựng.', 'Áp kỳ vọng của mình lên con, hoặc bỏ dở việc đang làm.'],
    'Tật Ách': ['Khám định kỳ, ngủ đủ, vận động đều; chăm điểm yếu cơ thể bạn.', 'Chủ quan khi mệt, kéo dài căng thẳng.'],
    'Điền Trạch': ['Giữ giấy tờ nhà đất rõ ràng, tích lũy dần cho một chỗ ở của mình.', 'Mua bán theo cảm hứng, chưa xem pháp lý.'],
    'Nô Bộc': ['Chọn người đáng tin, giao việc rõ ràng, ghi nhận công sức.', 'Tin ngay người mới quen, nhờ vả rồi không trả ơn.'],
    'Phúc Đức': ['Làm việc thiện đều đặn, giữ liên lạc với họ hàng, nuôi nếp sống bình yên.', 'Tự gây áp lực, sống để chứng minh với người khác.'],
    'Thiên Di': ['Mở rộng quan hệ, đi và thử môi trường mới có chuẩn bị.', 'Quyết định liều lĩnh khi ở nơi lạ, tin người xã giao.']
  };

  function chiCell(ls, c) {
    var g = GRID[c.pos], z = ZORD.indexOf(c.ten) + 1;
    var chinh = c.chinh.map(function (s) { return esc(s.ten) + (s.hoa ? '<i class="ls-hoa">' + esc(s.hoa.replace('Hóa ', '')) + '</i>' : ''); }).join('<br>') || '<em class="ls-vo">vô chính diệu</em>';
    var dots = c.phu.map(function () { return '<b class="ls-d1"></b>'; }).concat(c.sat.map(function () { return '<b class="ls-d2"></b>'; })).slice(0, 10).join('');
    return '<button type="button" class="lsc' + (c.pos === ls.menh ? ' menh' : '') + '" data-lz="' + z + '" style="grid-row:' + g[0] + ';grid-column:' + g[1] + '" aria-label="Cung ' + esc(c.ten) + '">' +
      '<span class="lsc-t"><i>' + esc(c.chi) + '</i><b>' + esc(c.ten) + '</b>' + (c.than ? '<u>Thân</u>' : '') + '</span>' +
      '<span class="lsc-s">' + chinh + '</span><span class="lsc-dots">' + dots + '</span><small>' + c.daiHan[0] + '–' + c.daiHan[1] + '</small></button>';
  }
  function chart(ls, R, v, hh) {
    var L2 = R.amLich;
    return '<div class="lsg">' + ls.cung.map(function (c) { return chiCell(ls, c); }).join('') +
      '<div class="lsg-c"><b>' + esc(v.name) + '</b><span>Âm lịch ' + L2.day + '/' + L2.month + (L2.leap ? ' nhuận' : '') + ' năm ' + esc(R.canChi.nam.ten) + '</span><span>Giờ ' + esc(ls.gio) + (hh ? ' · ' + hh : '') + '</span><span>' + esc(R.napAm.ten) + '</span><span>' + esc(ls.cucTen) + ' · ' + esc(ls.amDuong) + '</span></div></div>' +
      '<div class="ls-leg"><span><b class="ls-d1"></b> sao hỗ trợ</span><span><b class="ls-d2"></b> sao thử thách</span><span><i class="ls-hoa">Lộc</i> tứ hóa</span><span>số nhỏ = đại hạn (tuổi)</span></div>' + fullChart(ls, R, v, hh);
  }

  var CATD = {}, SATD = {};
  L.CAT.concat(['Thanh Long', 'Bác Sĩ', 'Lực Sĩ', 'Tướng Quân', 'Tấu Thư', 'Hỷ Thần', 'Thiên Quan', 'Thiên Phúc', 'Thiên Đức', 'Nguyệt Đức', 'Quốc Ấn', 'Thiên Trù', 'Thiên Y', 'Thiên Giải', 'Địa Giải', 'Tam Thai', 'Bát Tọa', 'Ân Quang', 'Thiên Quý', 'Thai Phụ', 'Phong Cáo', 'Thiên Tài', 'Thiên Thọ', 'Long Đức', 'Phúc Đức', 'Thiếu Dương', 'Thiếu Âm']).forEach(function (n) { CATD[n] = 1; });
  L.SAT.concat(['Tiểu Hao', 'Đại Hao', 'Bệnh Phù', 'Phục Binh', 'Quan Phủ', 'Kiếp Sát', 'Phá Toái', 'Cô Thần', 'Quả Tú', 'Thiên Khốc', 'Thiên Hư', 'Thiên La', 'Địa Võng', 'Lưu Hà', 'Thiên Thương', 'Thiên Sứ', 'Thiên Không', 'Tang Môn', 'Bạch Hổ', 'Điếu Khách', 'Tuế Phá', 'Tử Phù', 'Quan Phù']).forEach(function (n) { SATD[n] = 1; });
  function nm(s) { var c = CATD[s.ten] ? 'c' : SATD[s.ten] ? 's' : 'n'; return '<span class="' + c + '">' + esc(s.ten) + (s.hoa ? '<i class="ls-hoa">' + esc(s.hoa.replace('Hóa ', 'Hóa ')) + '</i>' : '') + '</span>'; }
  function fullChart(ls, R, v, hh) {
    var cells = ls.cung.map(function (c) {
      var g = GRID[c.pos], all = c.phu.concat(c.sat, c.trung).slice(), tt = c.tt ? [{ ten: c.tt }] : [];
      var order = all.concat(tt).sort(function (a, b) { var r = function (x) { return CATD[x.ten] ? 0 : SATD[x.ten] ? 1 : 2; }; return r(a) - r(b); });
      var marks = [c.tuan ? 'Tuần' : '', c.triet ? 'Triệt' : ''].filter(Boolean);
      return '<div class="lsf' + (c.pos === ls.menh ? ' menh' : '') + '" style="grid-row:' + g[0] + ';grid-column:' + g[1] + '"><div class="lsf-h"><i>' + esc(c.can + ' ' + c.chi) + '</i><b>' + esc(c.ten.toUpperCase()) + (c.than ? ' &lt;THÂN&gt;' : '') + '</b><em>' + c.daiHan[0] + '</em></div>' +
        '<div class="lsf-c">' + (c.chinh.length ? c.chinh.map(function (s) { return '<span>' + esc(s.ten) + (s.hoa ? '<i class="ls-hoa">' + esc(s.hoa) + '</i>' : '') + '</span>'; }).join('') : '<em class="ls-vo">vô chính diệu</em>') + '</div>' +
        '<div class="lsf-p">' + order.map(nm).join('') + '</div>' +
        '<div class="lsf-f"><span>' + esc(c.tsinh || '') + '</span>' + marks.map(function (m) { return '<b>' + m + '</b>'; }).join('') + '</div></div>';
    }).join('');
    var L2 = R.amLich;
    return '<details class="lsfull"><summary>Xem lá số đầy đủ (kéo ngang)</summary><div class="lsw-s"><div class="lsw">' + cells +
      '<div class="lsg-c"><b>' + esc(v.name) + '</b><span>Dương lịch ' + v.d + '/' + v.m + '/' + v.y + (hh ? ' · ' + hh : '') + '</span><span>Âm lịch ' + L2.day + '/' + L2.month + (L2.leap ? ' nhuận' : '') + ' năm ' + esc(R.canChi.nam.ten) + '</span><span>' + esc(R.napAm.ten) + ' · ' + esc(ls.cucTen) + '</span><span>' + esc(ls.amDuong) + ' · Cân lượng ' + esc(ls.canLuong.text) + '</span><span>Chủ mệnh: ' + esc(ls.chuMenh) + ' · Chủ thân: ' + esc(ls.chuThan) + '</span><span>Lai nhân: cung ' + esc(ls.laiNhan) + '</span></div></div></div>' +
      '<p class="muted sm" style="margin:.5rem 0 0">Chữ tím là sao hỗ trợ, chữ hồng là sao thử thách, chữ xám là sao trung tính. Số bên phải tiêu đề là tuổi bắt đầu đại hạn.</p></details>';
  }
  function mini(ls, pos) {
    var tam = T.tamPhuong(pos), cells = ls.cung.map(function (c) {
      var g = GRID[c.pos], cl = c.pos === pos ? 'on' : c.pos === tam[0] ? 'op' : (c.pos === tam[1] || c.pos === tam[2]) ? 'tam' : '';
      return '<i class="' + cl + '" style="grid-row:' + g[0] + ';grid-column:' + g[1] + '">' + esc(c.chi) + '</i>';
    }).join('');
    return '<div class="lsm">' + cells + '<span>Cung này, đối cung và hai cung tam hợp</span></div>';
  }
  function kv(label, val, text) {
    return '<details class="lsk"><summary><span>' + esc(label) + '</span><b>' + esc(val) + '</b></summary><p>' + K.rich(text) + '</p></details>';
  }
  function saoLine(ten, k) { var s = L.SAO[ten]; return s ? s.c[k] : (L.PHU[ten] || ''); }
  function saoMo(ten) { return (L.SAO[ten] && L.SAO[ten].mo) || L.PHU[ten] || ''; }

  function canLuongText(c) {
    return c < 30 ? 'Cân lượng nhẹ: bạn phải tự mình gây dựng từ nhỏ, gặp thử thách sớm nhưng chính điều đó rèn nên bản lĩnh và sự độc lập.' :
      c < 45 ? 'Cân lượng vừa phải: cuộc sống bình ổn, cần chăm chỉ và biết tính toán để đi lên từng bước.' :
      c < 60 ? 'Cân lượng khá: có phúc nền, làm ăn thuận hơn mức trung bình, gặp khó thì thường có quý nhân đỡ.' :
      'Cân lượng nặng: phúc dày, nhiều cơ hội lớn và vị thế tốt; điều cần giữ là đức độ để giữ được phúc.';
  }
  function bars(ls) {
    return '<div class="lsb">' + ZORD.map(function (n) {
      var c = ls.cung.filter(function (x) { return x.ten === n; })[0];
      return '<div class="lsb-r"><span>' + esc(n) + '</span><div class="lsb-t"><i style="width:' + c.diem + '%"></i></div><b>' + c.diem + '</b>' + tag(c.nhan) + '</div>';
    }).join('') + '</div><p class="muted sm" style="margin-top:.6rem">Thang điểm: từ 80 là rất tốt, 60–79 tốt, 50–59 bình hòa, dưới 50 cần lưu ý. Điểm tính từ các sao tốt và sao thử thách trong cung và các cung hội chiếu.</p>';
  }

  function secLaSo(R, v) {
    var ls = R.laSo;
    if (!ls) {
      return K.head('✦', 'Lá số Tử Vi', 'Lập theo giờ ngày tháng năm sinh âm lịch.', '#D2358A') +
        card('<h4 class="ct">Cần thêm thông tin để lập lá số</h4><p>Lá số Tử Vi cần <b>giờ sinh</b> và <b>giới tính nam hoặc nữ</b>. Bạn quay lên ô nhập, chọn giờ và phút sinh, chọn giới tính rồi bấm xem lại nhé.</p><a class="lb-b" href="#lookup" style="display:inline-block;margin-top:.5rem;text-decoration:none">Nhập lại thông tin</a>');
    }
    var M = ls.cung[ls.menh], hh = (v.h !== '' && v.h != null) ? (v.h + 'h' + String(v.mi || 0).padStart(2, '0')) : '';
    var h = K.head('✦', 'Lá số Tử Vi', 'Lập theo giờ, ngày, tháng, năm sinh âm lịch: 12 cung, sao và điểm từng cung.', '#D2358A');

    /* 1. thiên bàn */
    h += card('<h4 class="ct">Thiên bàn lá số của bạn</h4><p class="muted sm">Chạm vào một cung để đọc luận giải riêng của cung đó.</p>' + chart(ls, R, v, hh));

    /* 2. luận giải tổng quan */
    var s1 = M.chinh.length ? M.chinh[0].ten : '', tom = 'Mệnh của bạn an tại ' + M.can + ' ' + M.chi + (M.chinh.length ? ', có ' + M.chinh.map(function (x) { return x.ten; }).join(' và ') : ', chưa có chính tinh (đọc mượn cung đối diện)') + ', thuộc ' + ls.cucTen + '. ' + (s1 && L.SAO[s1] ? L.SAO[s1].tc : '');
    var thanTxt = L.THAN[ls.cung[ls.than].ten] || ('Thân cư ' + ls.cung[ls.than].ten + ': càng về sau bạn càng để tâm đến chuyện của cung này.');
    h += card('<h4 class="ct">Luận giải tổng quan</h4><p>' + K.rich(tom) + '</p>' +
      kv('Bản mệnh', R.napAm.ten + ' (' + R.napAm.hanh + ')', R.napAm.nghia + '. Nạp âm của năm sinh, cho thấy chất liệu gốc của bạn.') +
      kv('Cục mệnh', ls.cucTen, L.CUC[ls.cuc]) +
      kv('Chủ mệnh', 'Sao ' + ls.chuMenh, saoMo(ls.chuMenh) + ' Đây là ngôi sao "làm chủ" cung Mệnh, nói về kiểu tính cách nền của bạn.') +
      kv('Chủ thân', 'Sao ' + ls.chuThan, saoMo(ls.chuThan) + ' Ngôi sao chủ phần đời sau của bạn, từ khoảng 30 tuổi trở đi.') +
      kv('Lai nhân', 'Cung ' + ls.laiNhan, L.LAI[ls.laiNhan]) +
      kv('Thân cư', 'Cung ' + ls.cung[ls.than].ten, thanTxt) +
      kv('Cân lượng', ls.canLuong.text, canLuongText(ls.canLuong.chi)) +
      kv('Tuần và Triệt', 'Tuần ' + ls.tuan.map(function (p) { return T.CHI[p]; }).join('–') + ' · Triệt ' + ls.triet.map(function (p) { return T.CHI[p]; }).join('–'), 'Hai cặp cung bị "che" của lá số. Sao nằm trong cung Tuần thì mờ đi lúc đầu nhưng khá lên về sau; sao nằm trong cung Triệt thì bị cắt ngang, việc dễ gián đoạn rồi làm lại, nhất là trước tuổi 30.') +
      kv('Âm dương', ls.amDuong, 'Hướng đi của vòng đại hạn là ' + (ls.thuan ? 'thuận' : 'nghịch') + ': các giai đoạn 10 năm lần lượt đi qua các cung theo chiều ' + (ls.thuan ? 'thuận' : 'ngược') + ' từ cung Mệnh.'));

    /* 3. bức tranh 12 cung */
    h += card('<h4 class="ct">Bức tranh tổng quan 12 cung</h4><p class="muted sm">Đâu là thế mạnh, đâu là chỗ cần để ý.</p>' + bars(ls));

    /* 4. tuổi hợp, thế cục, cách cục */
    var Q = R.conGiap.quanHe;
    h += card('<h4 class="ct">Tuổi hợp và tuổi khắc của bạn</h4><div class="tags">' + [['Tam hợp', Q.tamHop.join(', '), 'v'], ['Lục hợp', Q.lucHop, 'v'], ['Xung', Q.lucXung, ''], ['Hại', Q.lucHai, '']].map(function (x) { return '<span class="tag ' + x[2] + '">' + x[0] + ': ' + esc(x[1]) + '</span>'; }).join('') + '</div><p class="muted sm">Hợp là người dễ hỗ trợ, chung nhịp. Xung và hại là tuổi cần nói rõ ràng hơn khi làm việc, sống chung.</p>');
    h += card('<h4 class="ct">Thế cục quanh cung Mệnh</h4><p>' + tag(ls.theCuc.mau) + ' ' + esc(ls.theCuc.nhan) + '.</p><p>' + K.rich('Cung Mệnh gặp sao <b>' + ls.cung[ls.menh].tt + '</b> (vòng Thái Tuế): ' + L.TT[M.tt]) + '</p>');
    if (ls.cachCuc.length) {
      h += card('<h4 class="ct">Cách cục trong lá số của bạn (' + ls.cachCuc.length + ')</h4><p class="muted sm">Cách cục là các tổ hợp sao đặc biệt hội quanh cung Mệnh, tạo khuôn mẫu chung cho cả lá số.</p>' +
        ls.cachCuc.map(function (x) { return '<div class="ls-it">' + tag(x[1]) + '<div><b>' + esc(x[0]) + '</b><p>' + K.rich(x[2]) + '</p></div></div>'; }).join(''));
    }

    /* 5. luận từng cung */
    ZORD.forEach(function (n, zi) {
      var c = ls.cung.filter(function (x) { return x.ten === n; })[0], k = c.k, d = L.CUNG[n];
      /* a. đầu trang cung */
      var tags = [c.chi, c.can + ' ' + c.chi, 'Đại hạn ' + c.daiHan[0] + '–' + c.daiHan[1] + ' tuổi'].concat(c.tsinh ? ['Tràng Sinh: ' + c.tsinh] : []).concat(c.than ? ['Thân cư tại đây'] : []).concat(c.tuan ? ['Tuần'] : []).concat(c.triet ? ['Triệt'] : []);
      h += card('<h4 class="ct">Cung ' + esc(n) + '</h4><div class="ls-sc"><div class="ls-sn"><b>' + c.diem + '</b><small>/100</small></div><div>' + tag(c.nhan) + '<div class="tags" style="margin-top:.4rem">' + tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div></div></div>' +
        '<p>' + K.rich(d.y) + '</p><p class="muted sm">Câu hỏi của cung này: ' + esc(d.hoi) + '</p>' + mini(ls, c.pos));
      /* b. chính tinh */
      var it = '';
      if (c.chinh.length) {
        c.chinh.forEach(function (s) {
          it += '<div class="ls-it">' + tag(TOT_CHINH[s.ten] ? 'TỐT' : 'BÌNH HÒA') + '<div><b>Cung ' + esc(n) + ' có sao ' + esc(s.ten) + (s.hoa ? ' (' + esc(s.hoa) + ')' : '') + '</b><small>' + esc(saoMo(s.ten)) + '</small><p>' + K.rich(saoLine(s.ten, k)) + '</p></div></div>';
        });
      } else {
        var op = ls.cung[(c.pos + 6) % 12];
        it += '<div class="ls-it">' + tag('BÌNH HÒA') + '<div><b>Cung ' + esc(n) + ' vô chính diệu</b><small>Chưa có chính tinh ngồi trong cung</small><p>Khi cung trống chính tinh, ta đọc mượn cung đối diện (' + esc(op.ten) + '), kèm các sao phụ trong cung.</p></div></div>';
        op.chinh.forEach(function (s) { it += '<div class="ls-it">' + tag(TOT_CHINH[s.ten] ? 'TỐT' : 'BÌNH HÒA') + '<div><b>Mượn sao ' + esc(s.ten) + ' của cung ' + esc(op.ten) + '</b><p>' + K.rich(saoLine(s.ten, k)) + '</p></div></div>'; });
      }
      h += card('<h4 class="ct">Các sao chính trong cung ' + esc(n) + '</h4>' + it);
      /* c. phụ tinh + tứ hóa + thái tuế */
      var it2 = '';
      c.phu.concat(c.sat).forEach(function (s) {
        var bad = L.SAT.indexOf(s.ten) >= 0;
        it2 += '<div class="ls-it">' + tag(bad ? 'XẤU' : 'TỐT') + '<div><b>Cung ' + esc(n) + ' có sao ' + esc(s.ten) + (s.hoa ? ' (' + esc(s.hoa) + ')' : '') + '</b><p>' + esc(L.PHU[s.ten] || '') + '</p></div></div>';
      });
      c.chinh.concat(c.phu).forEach(function (s) { if (s.hoa) it2 += '<div class="ls-it">' + tag(/Kỵ/.test(s.hoa) ? 'XẤU' : 'TỐT') + '<div><b>' + esc(s.ten) + ' ' + esc(s.hoa) + '</b><p>' + esc(L.TUHOA[s.hoa]) + '</p></div></div>'; });
      if (c.tt && L.TT[c.tt]) it2 += '<div class="ls-it">' + tag('BÌNH HÒA') + '<div><b>Sao ' + esc(c.tt) + ' (vòng Thái Tuế)</b><p>' + esc(L.TT[c.tt]) + '</p></div></div>';
      if (c.tuan) it2 += '<div class="ls-it">' + tag('BÌNH HÒA') + '<div><b>Cung ' + esc(n) + ' có Tuần</b><p>Các sao trong cung bị che mờ lúc đầu, kết quả đến chậm; càng về sau (nhất là sau 30 tuổi) cung này càng sáng lên.</p></div></div>';
      if (c.triet) it2 += '<div class="ls-it">' + tag('BÌNH HÒA') + '<div><b>Cung ' + esc(n) + ' có Triệt</b><p>Việc của cung này dễ bị cắt ngang, phải làm lại một lần; sau khi vượt qua thì bền hơn. Ít ảnh hưởng hơn sau 30 tuổi.</p></div></div>';
      if (c.trung.length) it2 += '<div class="ls-it">' + tag('BÌNH HÒA') + '<div><b>Các sao nhỏ trong cung ' + esc(n) + '</b><div class="tags" style="margin-top:.4rem">' + c.trung.map(function (s) { return '<span class="tag ' + (CATD[s.ten] ? 'v' : '') + '">' + esc(s.ten) + '</span>'; }).join('') + '</div></div></div>';
      if (it2) h += card('<h4 class="ct">Phụ tinh và tứ hóa tại cung ' + esc(n) + '</h4>' + it2);
      /* d. riêng từng cung */
      if (n === 'Quan Lộc') {
        var ng = [], src = c.chinh.length ? c.chinh : ls.cung[(c.pos + 6) % 12].chinh;
        src.forEach(function (s) { (L.NGHE[s.ten] || []).forEach(function (x) { if (ng.indexOf(x) < 0) ng.push(x); }); });
        if (ng.length) h += card('<h4 class="ct">Thiên hướng nghề nghiệp của bạn</h4><p class="muted sm">Gợi ý theo các sao ở cung Quan Lộc' + (c.chinh.length ? '' : ' (mượn cung đối diện)') + '.</p><div class="tags">' + ng.map(function (x) { return '<span class="tag v">' + esc(x) + '</span>'; }).join('') + '</div>');
      }
      /* e. lời khuyên */
      var nv = NEN[n];
      h += card('<h4 class="ct">Việc nên và không nên với cung ' + esc(n) + '</h4><div class="ls-it">' + tag('TỐT') + '<div><b>Nên</b><p>' + esc(nv[0]) + '</p></div></div><div class="ls-it">' + tag('CẦN LƯU Ý') + '<div><b>Tránh</b><p>' + esc(nv[1]) + '</p></div></div>');
    });

    /* 6. luận năm */
    var cy = R.namNay, ny = T.luuNien(ls, window.HuyenHoc.CAN.indexOf(cy.canChi.split(' ')[0]), R.namNay.chiIdx);
    var age = cy.tuoiMu, dh = ls.cung.filter(function (x) { return age >= x.daiHan[0] && age <= x.daiHan[1]; })[0];
    var yc = ls.cung[ny.pos];
    h += card('<h4 class="ct">Luận năm ' + esc(cy.namAm) + ' (' + esc(cy.canChi) + ')</h4><p>' + K.rich('Thái Tuế của năm rơi vào cung <b>' + esc(yc.ten) + '</b> (' + yc.chi + '). Năm nay chuyện của cung này nổi lên rõ nhất: ' + L.CUNG[yc.ten].y.toLowerCase()) + '</p>' +
      (dh ? '<p>' + K.rich('Bạn đang trong đại hạn ' + dh.daiHan[0] + '–' + dh.daiHan[1] + ' tuổi, tại cung <b>' + esc(dh.ten) + '</b> (' + dh.can + ' ' + dh.chi + '). Mười năm này trọng tâm là: ' + L.CUNG[dh.ten].y.toLowerCase()) + '</p>' : ''));
    h += card('<h4 class="ct">Tứ hóa của năm ' + esc(cy.canChi) + ' rơi vào đâu</h4>' + (ny.hoa.length ? ny.hoa.map(function (x) { return '<div class="ls-it">' + tag(/Kỵ/.test(x.hoa) ? 'XẤU' : 'TỐT') + '<div><b>' + esc(x.sao) + ' ' + esc(x.hoa) + ' tại cung ' + esc(x.cung) + '</b><p>' + esc(L.TUHOA[x.hoa]) + '</p></div></div>'; }).join('') : '<p>Chưa có dữ liệu.</p>'));
    h += (window.HMDoc ? window.HMDoc.card('la-so') : '');
    return h;
  }

  window.HMK = window.HMK || {}; window.HMK.secLaSo = secLaSo; window.HMK.LA_SO_ZONES = ZORD;
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lz]'); if (b) { location.hash = '#/la-so/' + b.getAttribute('data-lz'); }
  });
})();
