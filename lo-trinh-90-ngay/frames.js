/* Khung minh họa (SVG) cho từng dạng bài và vài sơ đồ. Mỗi khung: bên trái là hình bài đăng mẫu,
   bên phải là các chú thích đánh số. Chỉ sửa chữ ở mảng notes, đừng đổi toạ độ nếu không cần. */
(function(){
  var O='#EA580C', O2='#FB923C', SOFT='#FFEDD5', CREAM='#FFFBF5', INK='#1F2937', MUTE='#6B7280', BR='#7C2D12', LINE='#FED7AA';

  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
  function tx(x,y,s,size,fill,weight,anchor){
    return '<text x="'+x+'" y="'+y+'" font-size="'+(size||13)+'" fill="'+(fill||INK)+'" font-weight="'+(weight||600)+'"'+(anchor?' text-anchor="'+anchor+'"':'')+'>'+esc(s)+'</text>';
  }
  function bar(x,y,w,h,fill){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+Math.min(5,h/2)+'" fill="'+(fill||LINE)+'"/>'; }
  /* khung bài đăng: avatar + tên giả */
  function card(inner, h){
    return '<rect x="10" y="10" width="168" height="'+(h||214)+'" rx="12" fill="#fff" stroke="'+LINE+'" stroke-width="2"/>'
      + '<circle cx="30" cy="30" r="10" fill="'+SOFT+'"/>'+bar(46,23,60,6,LINE)+bar(46,33,36,5,SOFT)
      + inner;
  }
  /* khung điện thoại dọc cho Reel */
  function phone(inner){
    return '<rect x="30" y="8" width="130" height="222" rx="18" fill="'+INK+'"/>'
      + '<rect x="36" y="16" width="118" height="206" rx="12" fill="'+CREAM+'"/>' + inner;
  }
  function notes(list){
    var out='', y=24;
    for(var i=0;i<list.length;i++){
      out += '<circle cx="200" cy="'+(y-4)+'" r="10" fill="'+O+'"/>'+tx(200,y,String(i+1),13,'#fff',800,'middle');
      var words = list[i].split(' '), line='', ly=y, lines=[];
      for(var w=0; w<words.length; w++){
        if((line+' '+words[w]).trim().length > 21){ lines.push(line.trim()); line = words[w]; } else { line += ' '+words[w]; }
      }
      lines.push(line.trim());
      for(var k=0;k<lines.length;k++) out += tx(218, ly + k*16, lines[k], 13, BR, 600);
      y += Math.max(1,lines.length)*16 + 18;
    }
    return out;
  }
  function svg(body, label){
    return '<svg viewBox="0 0 360 240" role="img" aria-label="'+esc(label)+'" xmlns="http://www.w3.org/2000/svg" font-family="Be Vietnam Pro,system-ui,sans-serif">'+body+'</svg>';
  }

  var F = {};

  F.textnen = svg(
    card('<rect x="18" y="50" width="152" height="130" rx="10" fill="'+O+'"/>'
      + tx(94,98,'Phụ nữ giỏi biết',14,'#fff',800,'middle') + tx(94,120,'nhịn đúng chỗ.',14,'#fff',800,'middle')
      + bar(18,192,100,6,LINE)+bar(18,204,60,6,SOFT), 214)
    + notes(['Nền màu có sẵn của Facebook','Chỉ 1 câu, tối đa 15 chữ','Không cần ảnh, đăng trong 1 phút']),
    'Khung bài Text nền màu');

  F.textngan = svg(
    card(tx(20,62,'Mình từng nghĩ lấy chồng',12,INK,800)+tx(20,78,'là hết cô đơn.',12,INK,800)
      + bar(20,92,140,6,LINE)+bar(20,104,120,6,LINE)+bar(20,116,130,6,LINE)
      + '<rect x="18" y="132" width="152" height="1.5" fill="'+LINE+'"/>'
      + tx(20,152,'Bạn có từng thế không?',12,O,800)
      + bar(20,170,56,16,SOFT) + bar(84,170,56,16,SOFT), 214)
    + notes(['Dòng 1: nỗi đau hoặc câu hỏi','3 đến 5 dòng, mỗi dòng một ý','Dòng cuối: câu hỏi mở']),
    'Khung bài Text ngắn');

  F.textdai = svg(
    card(tx(20,62,'Mình từng khóc trong tiệm',12,INK,800)+tx(20,78,'vì một câu hỏi của khách…',12,INK,800)
      + bar(20,92,140,6,LINE)+bar(20,104,120,6,LINE)
      + '<rect x="14" y="116" width="160" height="26" fill="'+SOFT+'"/>' + tx(20,134,'… Xem thêm',12,O,800)
      + bar(20,154,130,6,LINE)+bar(20,166,140,6,LINE)+bar(20,178,100,6,LINE)+bar(20,190,120,6,LINE), 214)
    + notes(['2 dòng đầu quyết định có bấm “Xem thêm”','Kể 3 khúc: chuyện, điều nhận ra, điều đổi','Đoạn ngắn, cách nhau 1 dòng trống']),
    'Khung bài Text dài');

  F.anhchu = svg(
    card('<rect x="18" y="48" width="152" height="130" rx="10" fill="#FDE2C4"/>'
      + '<circle cx="94" cy="96" r="22" fill="#F9C58B"/><rect x="62" y="122" width="64" height="40" rx="14" fill="#F9C58B"/>'
      + '<rect x="18" y="140" width="152" height="38" fill="rgba(124,45,18,.78)"/>'
      + tx(94,157,'PHỤ NỮ CẦN',13,'#fff',800,'middle') + tx(94,172,'MỘT GÓC RIÊNG',13,'#fff',800,'middle')
      + bar(20,190,100,6,LINE)+bar(20,202,60,6,SOFT), 214)
    + notes(['Ảnh sáng, rõ, của chính mình','Chữ to dưới 8 chữ, ở nửa dưới','Chữ trắng trên nền tối']),
    'Khung bài Ảnh và chữ to');

  F.infographic = svg(
    card(tx(94,56,'3 BƯỚC CHĂM DA',12,O,800,'middle')
      + '<circle cx="34" cy="86" r="9" fill="'+O+'"/>'+tx(34,90,'1',12,'#fff',800,'middle')+tx(50,90,'Làm sạch',12,INK,700)
      + '<circle cx="34" cy="120" r="9" fill="'+O+'"/>'+tx(34,124,'2',12,'#fff',800,'middle')+tx(50,124,'Giữ ẩm',12,INK,700)
      + '<circle cx="34" cy="154" r="9" fill="'+O+'"/>'+tx(34,158,'3',12,'#fff',800,'middle')+tx(50,158,'Chống nắng',12,INK,700)
      + bar(20,182,148,6,LINE)+bar(20,196,90,6,SOFT), 214)
    + notes(['1 tiêu đề nói rõ chủ đề','3 đến 5 ý, có số thứ tự','Ít chữ, chữ to']),
    'Khung bài Infographic');

  F.album = svg(
    card('<rect x="18" y="48" width="72" height="60" rx="6" fill="#FDE2C4"/><rect x="98" y="48" width="72" height="60" rx="6" fill="#F9C58B"/>'
      + '<rect x="18" y="116" width="72" height="60" rx="6" fill="#F9C58B"/><rect x="98" y="116" width="72" height="60" rx="6" fill="#FDE2C4"/>'
      + tx(94,196,'Góc tiệm hằng ngày',12,INK,800,'middle') + bar(40,204,108,5,LINE), 214)
    + notes(['4 đến 6 ảnh cùng 1 chủ đề','Chỉ ảnh, không trộn Reels','Mỗi ảnh 1 dòng chú thích']),
    'Khung bài Album ảnh');

  F.reelcam = svg(
    phone('<circle cx="95" cy="80" r="22" fill="#F9C58B"/><rect x="68" y="106" width="54" height="50" rx="16" fill="#F9C58B"/>'
      + '<rect x="46" y="166" width="98" height="30" rx="6" fill="rgba(31,41,55,.82)"/>' + tx(95,185,'Mụn không do rửa mặt',9,'#fff',700,'middle')
      + bar(46,204,98,5,SOFT))
    + notes(['0–3 giây: câu đầu đánh vào nỗi đau','3–20 giây: 3 ý ngắn, có phụ đề','20–25 giây: câu chốt, mời nhắn tin']),
    'Khung Reel nói thẳng camera');

  F.reelcanh = svg(
    phone('<rect x="44" y="26" width="102" height="52" rx="6" fill="#FDE2C4"/><rect x="44" y="84" width="102" height="52" rx="6" fill="#F9C58B"/><rect x="44" y="142" width="102" height="52" rx="6" fill="#FDE2C4"/>'
      + tx(95,208,'Buổi sáng của chủ spa',10,BR,800,'middle'))
    + notes(['3 cảnh, mỗi cảnh 4–6 giây','Không cần nói, 1 dòng chữ trên hình','Quay dọc, sáng, cùng tông màu']),
    'Khung Reel cảnh đời thường');

  F.reelchu = svg(
    phone('<rect x="40" y="24" width="110" height="172" rx="6" fill="#E8D5C0"/><circle cx="95" cy="78" r="16" fill="#C9A27A"/><rect x="76" y="94" width="38" height="40" rx="10" fill="#C9A27A"/>'
      + bar(52,140,86,5,'#fff')+bar(52,150,86,5,'#fff')+bar(52,160,80,5,'#fff')+bar(52,170,86,5,'#fff')+bar(52,180,60,5,O2))
    + notes(['1 khung quay cố định, dùng cho cả series','Chữ 6 đến 8 dòng trên hình','Dòng cuối là câu chốt, màu khác']),
    'Khung Reel chữ dài trên một khung quay');

  F.reelspa = svg(
    phone('<rect x="40" y="24" width="110" height="130" rx="6" fill="#F5E6D8"/><rect x="62" y="64" width="66" height="30" rx="14" fill="#fff"/><rect x="84" y="96" width="22" height="46" rx="8" fill="#F9C58B"/>'
      + '<rect x="46" y="164" width="98" height="26" rx="6" fill="rgba(31,41,55,.82)"/>' + tx(95,181,'Hàng rào da cần được bảo vệ',9.5,'#fff',700,'middle'))
    + notes(['Quay tay làm da, không lộ mặt khách','1 dòng chữ: điều khách hay hiểu sai','Không ghi giá, không cam kết']),
    'Khung Reel nghề spa');

  /* Sơ đồ nhịp đăng trong ngày */
  F.nhip = svg(
    '<line x1="30" y1="120" x2="330" y2="120" stroke="'+LINE+'" stroke-width="4"/>'
    + [['7h30','Text nền màu',30],['10h30','Text ngắn',105],['13h',  'Ảnh + chữ',180],['17h','Infographic',255],['20h','Reel / Text dài',330]].map(function(a){
        return '<circle cx="'+a[2]+'" cy="120" r="9" fill="'+O+'"/>'+tx(a[2],98,a[0],13,BR,800,'middle')+tx(a[2],150,a[1],11.5,INK,700,'middle');
      }).join('')
    + tx(180,196,'Giãn ít nhất 1 đến 2 giờ giữa các bài, mỗi khung giờ một dạng khác nhau',12,MUTE,600,'middle')
    + tx(180,34,'Một ngày đăng 4–5 bài',15,O,800,'middle'),
    'Sơ đồ nhịp đăng trong ngày');

  /* Sơ đồ phễu từ người xem tới tin nhắn */
  F.phe = svg(
    '<polygon points="20,20 340,20 300,80 60,80" fill="'+O+'"/>'+tx(180,56,'Người xem Reel và bài',13,'#fff',800,'middle')
    + '<polygon points="60,88 300,88 270,140 90,140" fill="'+O2+'"/>'+tx(180,120,'Theo dõi, bình luận, vào nhóm Zalo',12.5,'#fff',800,'middle')
    + '<polygon points="90,148 270,148 245,196 115,196" fill="#FDBA74"/>'+tx(180,176,'Nhắn tin hỏi',13,BR,800,'middle')
    + '<polygon points="115,204 245,204 225,236 135,236" fill="'+SOFT+'" stroke="'+O2+'"/>'+tx(180,225,'Khách đến tiệm',12.5,BR,800,'middle'),
    'Sơ đồ từ người xem đến khách');

  /* Sơ đồ tỷ lệ nội dung */
  F.tyle = svg(
    bar(20,40,320,28,'#fff')
    + '<rect x="20" y="40" width="128" height="28" rx="6" fill="'+O+'"/>'
    + '<rect x="148" y="40" width="80" height="28" fill="'+O2+'"/>'
    + '<rect x="228" y="40" width="80" height="28" fill="#FDBA74"/>'
    + '<rect x="308" y="40" width="32" height="28" rx="6" fill="#FCD9B0"/>'
    + tx(84,59,'40%',13,'#fff',800,'middle')+tx(188,59,'25%',13,'#fff',800,'middle')+tx(268,59,'25%',13,BR,800,'middle')+tx(324,59,'10%',11,BR,800,'middle')
    + tx(20,100,'Hôn nhân, gia đình (kéo reach)',13,INK,700) + '<circle cx="12" cy="96" r="5" fill="'+O+'"/>'
    + tx(20,126,'Phụ nữ sống cho mình (kéo reach, chạm cảm xúc)',13,INK,700) + '<circle cx="12" cy="122" r="5" fill="'+O2+'"/>'
    + tx(20,152,'Da nói thật và chuyện nghề (xây niềm tin)',13,INK,700) + '<circle cx="12" cy="148" r="5" fill="#FDBA74"/>'
    + tx(20,178,'Mời nhẹ, dịch vụ (từ tuần 9)',13,INK,700) + '<circle cx="12" cy="174" r="5" fill="#FCD9B0"/>'
    + tx(180,216,'Tỷ lệ đề xuất, chỉnh lại sau khi soi số ở tuần 4 và 8',12,MUTE,600,'middle'),
    'Sơ đồ tỷ lệ chủ đề');

  /* So sánh mở bài yếu và mạnh */
  F.hook = svg(
    '<rect x="14" y="16" width="160" height="150" rx="12" fill="#fff" stroke="#FECACA" stroke-width="2"/>'
    + tx(94,40,'Mở bài yếu',13,'#B91C1C',800,'middle')
    + tx(94,70,'Xin chào cả nhà,',12,MUTE,600,'middle') + tx(94,88,'hôm nay mình xin chia sẻ…',12,MUTE,600,'middle')
    + bar(30,104,128,6,'#FEE2E2')+bar(30,116,100,6,'#FEE2E2')+tx(94,152,'Bị lướt qua',12.5,'#B91C1C',800,'middle')
    + '<rect x="186" y="16" width="160" height="150" rx="12" fill="#fff" stroke="#BBF7D0" stroke-width="2"/>'
    + tx(266,40,'Mở bài mạnh',13,'#15803D',800,'middle')
    + tx(266,70,'Mình từng khóc một mình',12,INK,800,'middle') + tx(266,88,'trong chính căn nhà mình.',12,INK,800,'middle')
    + '<rect x="190" y="100" width="152" height="24" fill="'+SOFT+'"/>' + tx(266,117,'… Xem thêm',12,O,800,'middle')
    + tx(266,152,'Người ta bấm đọc tiếp',12.5,'#15803D',800,'middle')
    + tx(180,200,'Cùng nội dung, khác ở hai dòng đầu',13,BR,800,'middle'),
    'So sánh mở bài yếu và mạnh');

  window.FRAMES = F;
})();
