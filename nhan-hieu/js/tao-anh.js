(function(){
const TOUR_STEPS = [
  { selector: '#ta-tabs', title: '3 bước làm ảnh', text: 'Đi lần lượt: ① Chọn mẫu → ② Ảnh nền (cả cỡ ảnh) → ③ Nội dung (chữ, cỡ chữ, vị trí, nền dưới chữ). Bấm vào từng thẻ để chuyển, ảnh xem trước bên cạnh luôn hiện và đổi ngay.' },
  { selector: '#ta-canvas', title: 'Ảnh xem trước', text: 'Khung này luôn đứng yên khi bạn kéo xuống chỉnh. Chạm vào dòng chữ nào thì kéo dòng chữ đó đi chỗ khác; chạm ra ngoài thì kéo ảnh nền; lăn chuột hoặc chụm 2 ngón để thu phóng ảnh.' },
  { selector: '[data-action="download"]', title: 'Tải ảnh PNG', text: 'Ưng rồi thì bấm tải ảnh về máy, đăng ngay được.' },
];

const TABS = [
  { key:'mau', n:1, label:'Chọn mẫu' },
  { key:'nen', n:2, label:'Ảnh nền' },
  { key:'noidung', n:3, label:'Nội dung' },
];

const CANVAS_W = 1080, CANVAS_H = 1350;
const TEXT_BOOST = 1.18;
const DEMO_TITLE = 'Facebook đang **trả lương** ảnh\ncao gấp đôi video?';
const DEMO_HANDLE = '@tenban';
const DEMO_BODY = '1. Một **ý đầu tiên** ngắn gọn.\n2. Một **ý thứ hai** dễ nhớ.\n\nCâu chốt kèm lời mời **bình luận ngay**.';

// Kích thước ảnh xuất ra — chiều rộng giữ cố định 1080 (chuẩn Instagram/Facebook), chỉ đổi chiều
// cao theo tỉ lệ khung mong muốn, để không phải tính lại scale riêng cho từng kích thước.
const SIZES = [
  { key:'vuong', label:'Vuông 1:1 (Post)', h:1080 },
  { key:'doc', label:'Dọc 4:5 (Feed)', h:1350 },
  { key:'story', label:'Story/Reels 9:16', h:1920 },
];

// Mẫu (template) — lấy từ 2 file Canva thật của chị Quỳnh (21/12 + 22/12). Mỗi mẫu mang theo "bộ mặc định"
// giống Canva: font, IN HOA hay không, màu nhấn, độ đậm nền, chỗ đặt chữ ký — chọn mẫu là ra đúng vẻ
// của mẫu đó, rồi mới tinh chỉnh. Kiểm trực tiếp trong Canva: tiêu đề dùng Anton gõ IN HOA + đổ bóng đen,
// chữ ký/nội dung dùng Montserrat (chữ ký nghiêng), nhấn vàng #FFC100 / #FFBD59.
// zone = [đỉnh, đáy] vùng an toàn cho khối chữ (tỉ lệ theo chiều cao), size = cỡ chữ gốc (trên canvas 1080).
const LAYOUTS = [
  { key:'big-white', label:'Chữ trắng to - Phụ đề nghiêng', desc:'Tiêu đề trắng cực đậm, to, chữ ôm sát nhau; phụ đề nghiêng mảnh ngay dưới; chữ ký nhỏ góc dưới bên phải; đáy ảnh tối dần. Kiểu ảnh viral tâm lý, tình cảm.',
    textPos:'bottom', align:'center', decor:'gradient-bottom', shade:0.92, gradFrom:0.40, font:'bevietnam-black', caps:false, color:'yellow', zone:[0.42,0.88], size:60, widthFrac:0.92, tracking:-0.04, subSize:44, subWeight:400, handleWeight:400, handleItalic:false, handlePos:'bottom-right' },
  { key:'bottom-center', label:'Chữ đáy - Căn giữa', desc:'Chữ lớn căn giữa phía dưới, nền tối mờ dần từ đáy lên. Hợp ảnh chân dung, thời trang, ảnh nói chuyện.',
    textPos:'bottom', align:'center', decor:'gradient-bottom', shade:0.8, font:'anton', caps:true, color:'yellow', zone:[0.40,0.86], size:60 },
  { key:'top-band', label:'Thanh chữ trên đầu', desc:'Dải nền tối ở đầu ảnh chứa tiêu đề + chữ ký, phần ảnh bên dưới để trống cho mặt người.',
    textPos:'top', align:'center', decor:'solid-bar-top', shade:0.6, font:'anton', caps:true, color:'yellow', zone:[0.03,0.42], size:56 },
  { key:'top-center', label:'Chữ trên - Mờ dần', desc:'Chữ căn giữa phía trên, nền tối mờ dần từ đỉnh xuống. Hợp ảnh có trời, không gian, phong cảnh.',
    textPos:'top', align:'center', decor:'gradient-top', shade:0.65, font:'anton', caps:true, color:'yellow', zone:[0.07,0.46], size:56 },
  { key:'caption-bar', label:'Thanh chú thích đáy', desc:'Thanh nền tối liền khối ở đáy ảnh, chữ nằm gọn trong đó. Hợp ảnh phỏng vấn, chân dung.',
    textPos:'bottom', align:'center', decor:'solid-bar', shade:0.9, font:'anton', caps:true, color:'yellow', zone:[0.60,0.97], size:48 },
  { key:'caption-box', label:'Hộp chữ vàng góc trái', desc:'Hộp đen ôm sát chữ vàng đậm ở góc trái dưới, chữ ký nhỏ ở góc phải trên — kiểu ảnh hội thảo, bài chia sẻ.',
    textPos:'bottom', align:'left', decor:'tight-box', shade:0.92, font:'montserrat', caps:true, color:'yellow', handleColor:'#FFFFFF', zone:[0.62,0.90], size:42, handlePos:'top-right', widthFrac:0.68, insetX:30, invert:true },
  { key:'highlight-lines', label:'Chữ nền bút dạ', desc:'Mỗi dòng chữ nằm trên một dải xanh đậm như đánh dấu bút dạ, canh trái. Rất nổi trên ảnh sáng, nhiều chi tiết.',
    textPos:'middle', align:'left', decor:'line-boxes', shade:0.88, font:'montserrat', caps:true, color:'yellow', zone:[0.48,0.88], size:46, widthFrac:0.84, insetX:26, boxRGB:'18,32,88' },
  { key:'quote-gold', label:'Trích dẫn dấu ngoặc vàng', desc:'Dấu ngoặc kép vàng lớn, chữ trắng đậm xen chữ vàng, vạch vàng bên trái. Hợp câu nói, lời khuyên có sức nặng.',
    textPos:'bottom', align:'left', decor:'quote-gold', shade:0.85, font:'montserrat', caps:true, color:'amber', zone:[0.48,0.90], size:48, widthFrac:0.74, insetX:34, boxRGB:'10,20,52' },
  { key:'dark-quote', label:'Câu nói - Nền tối', desc:'Cả ảnh phủ tối xanh đen, câu nói căn giữa ở giữa với dấu ngoặc vàng nhỏ ở hai đầu, chữ ký ở đáy. Sâu lắng, điện ảnh.',
    textPos:'middle', align:'center', decor:'dark-veil', shade:0.72, font:'montserrat', caps:false, color:'amber', zone:[0.30,0.72], size:46, widthFrac:0.8, handlePos:'bottom-center', boxRGB:'8,14,40' },
  { key:'glass-card', label:'Thẻ kính trắng', desc:'Thẻ trắng mờ nằm giữa ảnh, chữ tối bên trong. Nhẹ nhàng, thanh lịch — hợp câu trích dẫn trên ảnh phong cảnh.',
    textPos:'middle', align:'center', decor:'glass', shade:0.82, font:'montserrat', caps:false, color:'pink', zone:[0.30,0.70], size:44, widthFrac:0.7, textColor:'#1F2A44', handleColor:'#5B6478' },
  { key:'quote-left', label:'Trích dẫn - Vạch bên trái', desc:'Khung nền tối ôm cả khối chữ, có vạch màu nhấn bên trái. Hợp ảnh triết lý, quan điểm.',
    textPos:'middle', align:'left', decor:'accent-bar', shade:0.55, font:'anton', caps:true, color:'yellow', zone:[0.26,0.74], size:48 },
  { key:'plain-center', label:'Chữ nổi trực tiếp', desc:'Chữ in thẳng lên ảnh, không nền, không thanh. Hợp ảnh đã đủ tương phản (trời, ảnh sáng).',
    textPos:'middle', align:'center', decor:'none', font:'anton', caps:true, color:'yellow', zone:[0.44,0.80], size:56 },
  { key:'script-accent', label:'Chữ nghiêng sang trọng', desc:'Chữ trắng gọn, riêng từ khoá hiện bằng chữ nghiêng cong màu vàng kim — kiểu tạp chí. Hợp ảnh nền hoa, ảnh nghệ thuật.',
    textPos:'middle', align:'center', decor:'flat-veil', shade:0.28, font:'montserrat', caps:false, color:'amber', zone:[0.40,0.78], size:52, accentSerif:true, widthFrac:0.8 },
  { key:'light-card', label:'Nền trắng - chữ xanh', desc:'Không cần ảnh: nền trắng, chữ xanh đậm, chữ ký cam. Hợp câu trích dẫn, mẹo ngắn, ảnh đăng sạch sẽ.',
    textPos:'middle', align:'center', decor:'light-card', shade:1, font:'montserrat', caps:true, color:'orange', zone:[0.30,0.72], size:44, widthFrac:0.78, textColor:'#14274E', handleColor:'#F59E0B', light:true },
  { key:'listicle-dark', label:'Thẻ dài - Liệt kê', desc:'Cả thẻ nền tối, tiêu đề lớn + nội dung nhiều dòng. Hợp bài dài, checklist, lời khuyên nhiều ý.',
    textPos:'middle', align:'center', decor:'card-list', shade:0.82, font:'anton', caps:false, color:'yellow', zone:[0.1,0.9], size:46 },
];

// Màu nền khi CHƯA có ảnh (chị Quỳnh 23/12: khoái nền hoàng hôn, muốn chọn thêm đen/xanh...).
// stops = 3 nấc dọc từ trên xuống; glow = vầng sáng mềm (hoặc null).
// Màu LỚP NỀN dưới chữ (dải tối/hộp/lớp phủ) — khác "màu nền" khi chưa có ảnh. Chị Quỳnh 22/12: "màu nền
// là màu phông nền bên dưới chữ". null = dùng màu gốc của mẫu.
const BACKDROPS = [
  { key:'#000000', label:'Đen' }, { key:'#0C1840', label:'Xanh navy' }, { key:'#0A3C5A', label:'Xanh biển' },
  { key:'#0A3830', label:'Xanh ngọc' }, { key:'#461224', label:'Đỏ rượu' }, { key:'#281654', label:'Tím' }, { key:'#38220F', label:'Nâu' },
  { key:'#8A3B12', label:'Cam cháy' }, { key:'#6B4A1E', label:'Vàng đất' }, { key:'#FFF4E2', label:'Kem' }, { key:'#FFFFFF', label:'Trắng' },
];
function hexToRgbStr(h){ const n = parseInt(h.slice(1),16); return `${(n>>16)&255},${(n>>8)&255},${n&255}`; }

const BACKGROUNDS = [
  { key:'sunset', label:'Hoàng hôn', stops:['#6E8CAA','#C8956A','#3A3A4A'], glow:'255,224,170' },
  { key:'black', label:'Đen', stops:['#2B2B30','#131316','#000000'], glow:null },
  { key:'night', label:'Xanh đêm', stops:['#22367A','#121E4A','#070B1F'], glow:'130,170,255' },
  { key:'ocean', label:'Xanh biển', stops:['#2F9DB5','#17607A','#0A2B3A'], glow:'170,240,255' },
  { key:'emerald', label:'Xanh ngọc', stops:['#3C8E7C','#235A4E','#0E2722'], glow:'190,255,230' },
  { key:'wine', label:'Đỏ rượu', stops:['#9A2F44','#521628','#1E0910'], glow:'255,160,160' },
  { key:'violet', label:'Tím', stops:['#7658C0','#40307E','#160F33'], glow:'210,190',  },
  { key:'cream', label:'Kem', stops:['#F8EEDD','#EAD7B6','#CDB48A'], glow:'255,255,255' },
];
function shadeHex(hex, f){
  const n = parseInt(hex.slice(1),16);
  const c = k => Math.max(0, Math.min(255, Math.round(((n >> k) & 255) * f)));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

// Font chữ — đều hỗ trợ tiếng Việt có dấu. Anton + Montserrat lấy đúng từ 2 file Canva của chị Quỳnh.
const FONTS = [
  { key:'anton', label:'Chữ khối (Anton)', family:'Anton', weight:400 },
  { key:'montserrat', label:'Đậm gọn (Montserrat)', family:'Montserrat', weight:700 },
  { key:'montserrat-xb', label:'Rất đậm (Montserrat)', family:'Montserrat', weight:800 },
  { key:'bevietnam-black', label:'Tròn, rất đậm', family:'Be Vietnam Pro', weight:800 },
  { key:'playfair', label:'Thanh lịch (có chân)', family:'Playfair Display', weight:800 },
];

// Màu nhấn — áp cho từ khoá tô nổi bật (**...**) và vạch/dấu trang trí. #FFC100 và #FFBD59 lấy đúng
// hex trong các mẫu Canva thật.
const COLORS = [
  { key:'yellow', label:'Vàng cam', hex:'#FFC100' },
  { key:'amber', label:'Vàng kim', hex:'#FFBD59' },
  { key:'pink', label:'Hồng', hex:'#E5457D' },
  { key:'blue', label:'Xanh dương', hex:'#4FC3F7' },
  { key:'orange', label:'Cam', hex:'#F59E0B' },
  { key:'red', label:'Đỏ cam', hex:'#FF6B4A' },
  { key:'green', label:'Xanh lá', hex:'#8BD17C' },
];

// Tách theo **...** (tô màu nhấn) và __...__ (chữ nghiêng) — 2 dấu độc lập, bọc lồng nhau được
// (vd **__từ__**). Trạng thái bật/tắt được GIỮ xuyên qua các dòng Enter để đánh dấu kéo dài nhiều
// dòng không bị mất giữa chừng. Giữ nguyên chữ hoa/thường người dùng gõ.
function parseParagraphs(text){
  let highlight = false, italic = false, bold = false;
  return String(text||'').split('\n').map(p => {
    const words = [];
    let pendingSpace = true; // đầu đoạn coi như có khoảng trắng; từ dính liền dấu ** / __ thì noSpace (vd "__tiết kiệm__!")
    p.split(/(\*\*|__|\^\^)/).forEach(part => {
      if(part === '**') highlight = !highlight;
      else if(part === '__') italic = !italic;
      else if(part === '^^') bold = !bold;
      else (part.match(/\S+|\s+/g) || []).forEach(tok => {
        if(/^\s+$/.test(tok)) pendingSpace = true;
        else { words.push({ text:tok, highlight, italic, bold, noSpace: !pendingSpace && words.length > 0 }); pendingSpace = false; }
      });
    });
    return words;
  });
}

// fontOf(từ) trả chuỗi font đúng cho TỪNG TỪ: chữ nghiêng đo/vẽ bằng font italic (rộng khác chữ thẳng);
// mẫu "chữ nghiêng sang trọng" vẽ từ khoá bằng serif nghiêng cong (accentSerif).
function makeFontOf(fontFamily, fontWeight, fontSize, accentSerif, track){
  const f = w => {
    if(accentSerif && w && w.highlight) return `italic 700 ${Math.round(fontSize*1.08)}px 'Playfair Display', serif`;
    // Chữ đậm (^^...^^): đẩy độ đậm lên 800, font đã 800+ thì lên 900 (Anton chỉ có 1 độ đậm nên trình duyệt tự làm đậm giả).
    const wt = w && w.bold ? (fontWeight >= 800 ? 900 : 800) : fontWeight;
    return `${w && w.italic ? 'italic ' : ''}${wt} ${fontSize}px '${fontFamily}', sans-serif`;
  };
  f.track = track || 0; f.size = fontSize;
  return f;
}

// Đặt font + giãn chữ (letterSpacing, tính theo em) cho từng từ — mẫu "Chữ trắng to" ôm sát chữ như Canva.
// Trình duyệt chưa hỗ trợ ctx.letterSpacing thì bỏ qua giãn chữ (chữ rộng hơn chút, không lỗi).
function applyFont(ctx, fontOf, w){
  ctx.font = fontOf(w);
  if('letterSpacing' in ctx) ctx.letterSpacing = fontOf.track ? (fontOf.track * fontOf.size).toFixed(2) + 'px' : '0px';
}

function lineWidthOf(ctx, line, fontOf){
  applyFont(ctx, fontOf, null);
  const sp = ctx.measureText(' ').width;
  return line.reduce((sum, w, i) => { applyFont(ctx, fontOf, w); return sum + ctx.measureText(w.text).width + (i>0 && !w.noSpace ? sp : 0); }, 0);
}

function wrapWords(ctx, words, maxWidth, fontOf){
  applyFont(ctx, fontOf, null);
  const spaceWidth = ctx.measureText(' ').width;
  const lines = [];
  let current = [];
  let currentWidth = 0;
  words.forEach(w => {
    applyFont(ctx, fontOf, w);
    const wWidth = ctx.measureText(w.text).width;
    const addWidth = current.length ? (w.noSpace ? 0 : spaceWidth) + wWidth : wWidth;
    if(currentWidth + addWidth > maxWidth && current.length && !w.noSpace){
      lines.push(current);
      current = [w];
      currentWidth = wWidth;
    } else {
      current.push(w);
      currentWidth += addWidth;
    }
  });
  if(current.length) lines.push(current);
  return lines;
}

// Tôn trọng dấu xuống dòng (Enter) người dùng gõ: mỗi đoạn xuống dòng riêng, chỉ tự wrap trong đoạn đó.
function wrapTitle(ctx, title, maxWidth, fontOf){
  const lines = [];
  parseParagraphs(title).forEach(words => {
    if(words.length === 0) lines.push([]);
    else lines.push(...wrapWords(ctx, words, maxWidth, fontOf));
  });
  return lines;
}

// Tự co cỡ chữ để khối chữ luôn nằm vừa trong vùng cao tối đa cho phép — tránh chữ tràn ra ngoài/đè lên vùng khác.
function fitTitle(ctx, title, { maxWidth, maxHeight, baseFontSize, minFontSize, lineHeightRatio, fontFamily, fontWeight, accentSerif, grow, tracking }){
  let fontSize = baseFontSize;
  let lines, lineHeight, fontOf;
  while(true){
    fontOf = makeFontOf(fontFamily, fontWeight, fontSize, accentSerif, tracking);
    lines = wrapTitle(ctx, title, maxWidth, fontOf);
    lineHeight = Math.round(fontSize * lineHeightRatio);
    const blockHeight = Math.max(lines.length, 1) * lineHeight;
    if(blockHeight <= maxHeight || fontSize <= minFontSize) break;
    fontSize -= 2;
  }
  // Tiêu đề ngắn thì phóng chữ to lên (tối đa 1,3 lần cỡ gốc) miễn là không thêm dòng và vẫn vừa vùng —
  // chữ quá bé trên ảnh là lỗi chị Quỳnh báo 23/12 (câu 1 dòng chỉ chiếm 65% bề ngang).
  if(grow && fontSize >= baseFontSize){
    const nLines = lines.length;
    while(fontSize + 2 <= baseFontSize * 1.3){
      const f2 = makeFontOf(fontFamily, fontWeight, fontSize + 2, accentSerif, tracking);
      const l2 = wrapTitle(ctx, title, maxWidth, f2);
      const lh2 = Math.round((fontSize + 2) * lineHeightRatio);
      if(l2.length !== nLines || Math.max(l2.length,1) * lh2 > maxHeight) break;
      fontSize += 2; fontOf = f2; lines = l2; lineHeight = lh2;
    }
  }
  return { fontSize, lineHeight, lines, fontOf };
}

// Thông số vùng crop để kéo-thả ảnh nền bằng tay quy đổi đúng từ pixel màn hình sang offset (-1..1).
function imageCropInfo(img, w, h, zoom){
  const imgRatio = img.width / img.height, boxRatio = w / h;
  let baseW, baseH;
  if(imgRatio > boxRatio){ baseH = img.height; baseW = baseH * boxRatio; }
  else { baseW = img.width; baseH = baseW / boxRatio; }
  const z = Math.max(1, zoom || 1);
  const sw = baseW / z, sh = baseH / z;
  return { sw, sh, maxX: img.width - sw, maxY: img.height - sh };
}

// zoom>1 phóng to ảnh gốc (crop vùng nhỏ hơn), offsetX/offsetY (-1..1) dịch vùng crop đó sang
// trái/phải/lên/xuống trong phần dư ra sau khi zoom — để người dùng tự chỉnh đúng phần ảnh muốn
// lấy nét (mặt người, sản phẩm...) thay vì luôn bị crop cứng ở chính giữa.
function drawImageCover(ctx, img, x, y, w, h, transform){
  const zoom = Math.max(1, (transform && transform.zoom) || 1);
  const offsetX = (transform && transform.offsetX) || 0;
  const offsetY = (transform && transform.offsetY) || 0;
  const c = imageCropInfo(img, w, h, zoom);
  const sx = Math.min(Math.max(0, (c.maxX / 2) * (1 + offsetX)), c.maxX);
  const sy = Math.min(Math.max(0, (c.maxY / 2) * (1 + offsetY)), c.maxY);
  ctx.drawImage(img, sx, sy, c.sw, c.sh, x, y, w, h);
}

// Vẽ các dòng chữ, trả về bề rộng dòng rộng nhất. Đổ bóng đen mềm giống hiệu ứng "Đổ bóng" trong Canva
// (kiểm trực tiếp: hiệu ứng Đổ bóng màu #000000 trên tiêu đề).
function drawLines(ctx, lines, opts){
  ctx.shadowColor = opts.noShadow ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = opts.shadowBlur != null ? opts.shadowBlur : 8;
  ctx.shadowOffsetY = opts.noShadow ? 0 : (opts.shadowBlur != null ? opts.shadowBlur : 8) * 0.3;
  let maxLineW = 0;
  applyFont(ctx, opts.fontOf, null);
  const spaceWidth = ctx.measureText(' ').width;
  lines.forEach((line, i) => {
    const y = opts.startY + i * opts.lineHeight;
    const lw = lineWidthOf(ctx, line, opts.fontOf);
    if(lw > maxLineW) maxLineW = lw;
    let x = opts.align === 'center' ? opts.x - lw / 2 : opts.x;
    line.forEach(w => {
      applyFont(ctx, opts.fontOf, w);
      ctx.fillStyle = w.highlight ? opts.highlightColor : (opts.baseColor || '#FFFFFF');
      ctx.fillText(w.text, x, y);
      x += ctx.measureText(w.text).width + spaceWidth;
      if(line[line.indexOf(w)+1] && line[line.indexOf(w)+1].noSpace) x -= spaceWidth;
    });
  });
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  if('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  return maxLineW;
}

function paintDesignInner(cx, W, H, { pos, layoutKey, fontKey, colorKey, caps, bgPreset, bgCustom, backdrop, title, subtitle, body, handle, bgImage, imgZoom, imgOffsetX, imgOffsetY, subtitleItalic, handleItalic, handlePos, shade, fontScale }){
  const layout = LAYOUTS.find(l=>l.key===layoutKey) || LAYOUTS[0];
  const font = FONTS.find(f=>f.key===fontKey) || FONTS[0];
  const color = COLORS.find(c=>c.key===colorKey) || COLORS[0];
  const scale = W / CANVAS_W;
  // Chị Quỳnh 23/12: chữ mặc định đang bé. TEXT_BOOST nâng cỡ gốc của mọi mẫu lên ~18%, fontScale là thanh
  // "Cỡ chữ" người dùng tự kéo (0.7–1.6). fitTitle vẫn tự thu nhỏ nếu chữ không vừa vùng an toàn của mẫu.
  const fs = (typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1) * TEXT_BOOST;
  const marginX = 64 * scale;
  const handleGap = 14 * scale;
  // Nền dưới chữ sáng (kem/trắng) thì chữ phải đổi sang tối, không thì chữ trắng chìm mất.
  const bdOn = !!(backdrop && /^#[0-9a-f]{6}$/i.test(backdrop));
  const bdLum = bdOn ? (()=>{ const n=parseInt(backdrop.slice(1),16); return 0.299*((n>>16)&255)+0.587*((n>>8)&255)+0.114*(n&255); })() : 0;
  const bdLight = bdOn && bdLum > 165 && layout.decor !== 'card-list';
  // Có chọn màu nền dưới chữ thì chữ tự đổi theo độ sáng của nền (kể cả mẫu thẻ trắng/kính vốn dùng chữ tối).
  const baseColor = bdLight ? '#111827' : (bdOn && layout.decor !== 'card-list' ? '#FFFFFF' : (layout.invert ? color.hex : (layout.textColor || '#FFFFFF')));
  const hlColor = bdLight ? '#C2410C' : (bdOn ? color.hex : (layout.invert ? '#FFFFFF' : color.hex));
  const handleColor = layout.handleColor || baseColor;
  const noShadow = !!layout.light || layout.decor === 'glass';
  const subStyle = subtitleItalic === false ? '' : 'italic ';
  const handleStyle = handleItalic === false ? '' : 'italic ';
  const hp = handlePos || layout.handlePos || 'under';
  const handleDetached = hp !== 'under';
  const shadeA = typeof shade === 'number' ? shade : (layout.shade != null ? layout.shade : 0);
  const T = s => caps ? String(s||'').toUpperCase() : String(s||'');
  const hasHandle = !!(handle && handle.trim());

  // Mỗi khối chữ (tiêu đề / tiêu đề phụ / chữ ký / nội dung) có độ dời RIÊNG so với vị trí mặc định của
  // mẫu — người dùng tự kéo từng khối trên ảnh xem trước (chị Quỳnh 22/12). Đơn vị dx/dy là đơn vị canvas
  // 1080 rộng nên nhân scale cho mọi kích thước vẽ. rects trả về để bắt đúng khối đang chạm.
  const P = pos || {};
  const off = k => ({ x: ((P[k] && P[k].dx) || 0) * scale, y: ((P[k] && P[k].dy) || 0) * scale });
  const rects = {};
  const setRect = (k, x, y, w, h) => { rects[k] = { x, y, w, h }; };

  // Chữ ký đặt ở góc/cạnh ảnh (mẫu nào mặc định tách riêng thì dùng chỗ này) hoặc ngay dưới tiêu đề.
  function drawHandleAt(pos2, size){
    if(!hasHandle) return;
    const o = off('handle');
    if('letterSpacing' in cx) cx.letterSpacing = '0px';
    cx.font = `${handleStyle}${layout.handleWeight || 500} ${size}px 'Montserrat', sans-serif`;
    cx.fillStyle = handleColor;
    cx.shadowColor = noShadow ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.6)'; cx.shadowBlur = 8*scale;
    const hw = cx.measureText(handle).width;
    const x = (pos2.endsWith('left') ? marginX : pos2.endsWith('right') ? W - marginX - hw : W/2 - hw/2) + o.x;
    const y = (pos2.startsWith('top') ? 46*scale + size : H - 46*scale) + o.y;
    cx.fillText(handle, x, y);
    cx.shadowBlur = 0;
    setRect('handle', x, y - size*0.9, hw, size*1.2);
  }

  cx.clearRect(0,0,W,H);
  if(bgImage) drawImageCover(cx, bgImage, 0, 0, W, H, { zoom: imgZoom, offsetX: imgOffsetX, offsetY: imgOffsetY });
  else if(layout.light){ cx.fillStyle = '#FFFFFF'; cx.fillRect(0,0,W,H); }
  else {
    // Chưa có ảnh: nền màu chọn từ bảng (mặc định hoàng hôn) để thấy rõ lớp phủ/thanh nền của từng mẫu.
    const g = cx.createLinearGradient(0,0,0,H);
    let stops, glow;
    if(bgPreset === 'custom' && /^#[0-9a-f]{6}$/i.test(bgCustom||'')){ stops = [shadeHex(bgCustom,1.15), shadeHex(bgCustom,0.85), shadeHex(bgCustom,0.45)]; glow = '255,255,255'; }
    else { const bgp = BACKGROUNDS.find(x=>x.key===bgPreset) || BACKGROUNDS[0]; stops = bgp.stops; glow = bgp.glow; }
    g.addColorStop(0,stops[0]); g.addColorStop(0.55,stops[1]); g.addColorStop(1,stops[2]);
    cx.fillStyle = g; cx.fillRect(0,0,W,H);
    if(glow){
      const rg = cx.createRadialGradient(W*0.7,H*0.28,0,W*0.7,H*0.28,W*0.45);
      rg.addColorStop(0,`rgba(${glow.indexOf(',')===glow.lastIndexOf(',')?glow+',255':glow},0.55)`); rg.addColorStop(1,`rgba(${glow.indexOf(',')===glow.lastIndexOf(',')?glow+',255':glow},0)`);
      cx.fillStyle = rg; cx.fillRect(0,0,W,H);
    }
  }
  cx.textBaseline = 'alphabetic';
  if('letterSpacing' in cx) cx.letterSpacing = '0px';
  const rgb = (backdrop && /^#[0-9a-f]{6}$/i.test(backdrop)) ? hexToRgbStr(backdrop) : (layout.boxRGB || '0,0,0');

  // Thẻ dài - nền tối: tự vẽ hết tiêu đề/nội dung/chữ ký rồi dừng (khác shape dữ liệu: tiêu đề + nội dung).
  if(layout.decor === 'card-list'){
    cx.fillStyle = (bdOn && bdLum <= 165) ? `rgba(${hexToRgbStr(backdrop)},${bgImage ? shadeA : 1})` : (bgImage ? `rgba(8,8,6,${shadeA})` : '#15130F');
    cx.fillRect(0,0,W,H);

    const padX = 72*scale, maxW = W - padX*2;
    const topPad = 64*scale, bottomPad = 56*scale;
    const eyebrowSize = Math.round(26*scale);

    let cursorY = Math.max(24*scale, topPad);
    if(hasHandle){
      const oH = off('handle');
      cx.font = `${handleStyle}800 ${eyebrowSize}px 'Montserrat', sans-serif`;
      cx.fillStyle = '#FFFFFF';
      const hw = cx.measureText(handle).width;
      cx.fillText(handle, W/2 - hw/2 + oH.x, cursorY + eyebrowSize*0.8 + oH.y);
      setRect('handle', W/2 - hw/2 + oH.x, cursorY + oH.y, hw, eyebrowSize*1.1);
      cursorY += eyebrowSize + 22*scale;
    }

    const titleFit = fitTitle(cx, T(title), {
      maxWidth: maxW, maxHeight: (H - topPad - bottomPad) * 0.42,
      baseFontSize: layout.size*scale*fs, minFontSize: 24*scale, lineHeightRatio: 1.22,
      fontFamily: font.family, fontWeight: font.weight,
    });
    const titleStartY = cursorY + titleFit.fontSize*0.85;
    const oT = off('title');
    const tW = drawLines(cx, titleFit.lines, { fontOf: titleFit.fontOf, align:'center', x: W/2 + oT.x, startY: titleStartY + oT.y, lineHeight: titleFit.lineHeight, highlightColor: color.hex });
    setRect('title', W/2 + oT.x - tW/2, titleStartY + oT.y - titleFit.fontSize*0.85, tW, (titleFit.lines.length-1)*titleFit.lineHeight + titleFit.fontSize*1.1);
    cursorY = titleStartY + (titleFit.lines.length-1)*titleFit.lineHeight + titleFit.lineHeight*0.62 + 28*scale;

    const bodyFit = fitTitle(cx, body||'', {
      maxWidth: maxW, maxHeight: Math.max(H - bottomPad - cursorY, 24*scale),
      baseFontSize: 30*scale*fs, minFontSize: 16*scale, lineHeightRatio: 1.45,
      fontFamily: 'Montserrat', fontWeight: 700,
    });
    const bodyStartY = cursorY + bodyFit.fontSize*0.85;
    const oB = off('body');
    const bW = drawLines(cx, bodyFit.lines, { fontOf: bodyFit.fontOf, align:'center', x: W/2 + oB.x, startY: bodyStartY + oB.y, lineHeight: bodyFit.lineHeight, highlightColor: color.hex, shadowBlur: 4 });
    if(body && body.trim()) setRect('body', W/2 + oB.x - bW/2, bodyStartY + oB.y - bodyFit.fontSize*0.85, bW, (bodyFit.lines.length-1)*bodyFit.lineHeight + bodyFit.fontSize*1.1);
    return { rects };
  }

  // ---- Các mẫu còn lại: 1 khối tiêu đề (+ tiêu đề phụ + chữ ký) đặt theo vùng an toàn của mẫu ----
  const insetX = (layout.insetX || 0) * scale;
  const widthFrac = layout.widthFrac || ((W - marginX*2) / W);
  const maxTextWidth = W * widthFrac - (layout.decor === 'accent-bar' ? 24*scale : 0);
  const handleFontSize = Math.round((layout.decor==='solid-bar' ? 26 : 30) * scale * Math.min(fs, 1.5));
  const subtitleGap = 10 * scale;
  const subtitleFontSize = layout.subSize ? Math.round(layout.subSize * scale * Math.min(fs, 1.5)) : Math.round(handleFontSize * 1.2);
  const hasSubtitle = !!(subtitle && subtitle.trim());
  const bottomExtra = (handleDetached ? 0 : (hasHandle ? handleFontSize + handleGap : 0)) + (hasSubtitle ? subtitleFontSize + subtitleGap : 0);

  const zoneTop = layout.zone[0]*H, zoneBottom = layout.zone[1]*H;
  const baseFontSize = layout.size*scale*fs, minFontSize = 18*scale;
  const availableHeight = Math.max((zoneBottom - zoneTop) - bottomExtra, minFontSize*1.2);
  const { fontSize, lineHeight, lines, fontOf } = fitTitle(cx, T(title), {
    maxWidth: maxTextWidth, maxHeight: availableHeight,
    baseFontSize, minFontSize, lineHeightRatio: 1.2,
    fontFamily: font.family, fontWeight: font.weight, accentSerif: layout.accentSerif, grow: true, tracking: layout.tracking,
  });
  const blockHeight = Math.max(lines.length,1) * lineHeight;
  const alignX = layout.align === 'center' ? W/2 : marginX + insetX;
  const textW = lines.reduce((m, l) => Math.max(m, lineWidthOf(cx, l, fontOf)), 0);

  // startY = baseline của dòng đầu tiên.
  let startY;
  if(layout.textPos === 'bottom') startY = (zoneBottom - bottomExtra) - (lines.length-1)*lineHeight;
  else if(layout.textPos === 'top') startY = zoneTop + fontSize*0.85;
  else startY = zoneTop + ((zoneBottom - zoneTop) - blockHeight - bottomExtra)/2 + fontSize*0.85;

  // Chiều cao nội dung THẬT (từ đỉnh dòng đầu đến đáy dòng cuối cùng gắn kèm) — để mọi loại nền/hộp/thanh
  // ôm sát với đệm đều 4 phía, không còn chữ lệch xuống đáy hay sát mép.
  const capAscent = fontSize*0.85;
  const nextGap = lineHeight * (hasSubtitle ? 0.84 : 0.62); // chừa rộng hơn khi có tiêu đề phụ để không dính dòng cuối
  const lastToNext = (lines.length-1)*lineHeight + nextGap;
  let contentHeight;
  if(!handleDetached && hasHandle) contentHeight = capAscent + lastToNext + (hasSubtitle ? subtitleFontSize + subtitleGap : 0) + handleFontSize*0.3;
  else if(hasSubtitle) contentHeight = capAscent + lastToNext + subtitleFontSize*0.3;
  else contentHeight = capAscent + (lines.length-1)*lineHeight + fontSize*0.25;
  const oT = off('title');

  const D = layout.decor;
  if(D === 'gradient-bottom'){
    const gradStart = H * (layout.gradFrom || 0.42);
    const grad = cx.createLinearGradient(0, gradStart, 0, H);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, `rgba(${rgb},${shadeA})`);
    cx.fillStyle = grad; cx.fillRect(0, gradStart, W, H - gradStart);
  } else if(D === 'gradient-top'){
    const gradEnd = H * 0.48;
    const grad = cx.createLinearGradient(0, 0, 0, gradEnd);
    grad.addColorStop(0, `rgba(${rgb},${shadeA})`); grad.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = grad; cx.fillRect(0, 0, W, gradEnd);
  } else if(D === 'solid-bar'){
    const padding = 40*scale;
    const barHeight = contentHeight + padding*2;
    cx.fillStyle = `rgba(${backdrop ? rgb : '10,12,10'},${shadeA})`;
    cx.fillRect(0, H - barHeight, W, barHeight);
    startY = H - barHeight + padding + capAscent;
  } else if(D === 'solid-bar-top'){
    const padding = 34*scale;
    const barHeight = contentHeight + padding*2;
    cx.fillStyle = `rgba(${rgb},${shadeA})`;
    cx.fillRect(0, 0, W, barHeight);
    startY = padding + capAscent;
  } else if(D === 'accent-bar'){
    const padY = 34*scale, padLeft = 34*scale, padRight = 28*scale;
    const boxTop = startY - capAscent - padY + oT.y;
    const boxLeft = marginX - padLeft + oT.x;
    cx.fillStyle = `rgba(${backdrop ? rgb : '8,10,8'},${shadeA})`;
    cx.fillRect(boxLeft, boxTop, (marginX + maxTextWidth + padRight) - boxLeft, contentHeight + padY*2);
    cx.fillStyle = color.hex;
    cx.fillRect(boxLeft, boxTop, 8*scale, contentHeight + padY*2);
  } else if(D === 'tight-box'){
    const padX = 30*scale, padY = 26*scale;
    const boxW = textW + padX*2, boxH = contentHeight + padY*2;
    const bx = marginX + oT.x, by = startY - capAscent - padY + oT.y;
    cx.fillStyle = `rgba(${rgb},${shadeA})`;
    cx.fillRect(bx, by, boxW, boxH);
  } else if(D === 'line-boxes'){
    // Mỗi dòng 1 dải nền riêng (như bút dạ), rộng đúng bằng dòng đó.
    const padX = 22*scale;
    cx.fillStyle = `rgba(${rgb},${shadeA})`;
    lines.forEach((l, i) => {
      const lw = lineWidthOf(cx, l, fontOf);
      cx.fillRect(alignX - padX + oT.x, startY + i*lineHeight - fontSize*0.98 + oT.y, lw + padX*2, lineHeight*1.0);
    });
  } else if(D === 'quote-gold'){
    const g = cx.createLinearGradient(0, H*0.30, 0, H);
    g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(1, `rgba(${rgb},${shadeA})`);
    cx.fillStyle = g; cx.fillRect(0, H*0.30, W, H*0.70);
    // Dấu “ vàng lớn phía trên khối chữ + vạch vàng mảnh bên trái, đúng mẫu Canva.
    const gs = 170*scale;
    cx.font = `900 ${gs}px 'Playfair Display', serif`;
    cx.fillStyle = color.hex; cx.shadowBlur = 0;
    cx.fillText('\u201C', alignX - insetX + oT.x - 4*scale, startY - capAscent - 6*scale + gs*0.42 + oT.y);
    cx.fillRect(alignX - 22*scale + oT.x, startY - capAscent + oT.y, 5*scale, contentHeight);
  } else if(D === 'dark-veil'){
    cx.fillStyle = `rgba(${rgb},${shadeA})`; cx.fillRect(0, 0, W, H);
    // Dấu ngoặc đặt theo hộp chữ THẬT (đo bằng actualBoundingBox), cách chữ đều nhau 24px ở cả đầu và cuối —
    // trước đây neo theo baseline nên dấu mở dính sát chữ trên, dấu đóng lơ lửng xa chữ dưới (chị Quỳnh 22/12).
    const qs = 120*scale, gap = 12*scale;
    cx.font = `900 ${qs}px 'Playfair Display', serif`; cx.fillStyle = color.hex; cx.shadowBlur = 0;
    const mo = cx.measureText('\u201C'), mc = cx.measureText('\u201D');
    // Đáy chữ THẬT = dòng cuối (+ phụ đề nếu có) — contentHeight chừa dư chỗ cho chữ ký nên dùng nó thì dấu đóng bị trôi xa.
    const lastBase = startY + (lines.length-1)*lineHeight;
    const blockTop = startY - capAscent + oT.y, blockBottom = (hasSubtitle ? lastBase + nextGap + subtitleFontSize*0.25 : lastBase + fontSize*0.22) + oT.y;
    cx.fillText('\u201C', W/2 - textW/2 - 4*scale + oT.x, blockTop - gap - mo.actualBoundingBoxDescent);
    cx.fillText('\u201D', W/2 + textW/2 - mc.width + 4*scale + oT.x, blockBottom + gap*0.2 + mc.actualBoundingBoxAscent);
  } else if(D === 'glass'){
    const padX = 54*scale, padY = 50*scale;
    const cardW = Math.min(W - 2*marginX, textW + padX*2), cardH = contentHeight + padY*2;
    cx.fillStyle = `rgba(${backdrop ? rgb : '255,255,255'},${shadeA})`;
    cx.fillRect(W/2 - cardW/2 + oT.x, startY - capAscent - padY + oT.y, cardW, cardH);
  } else if(D === 'light-card'){
    cx.fillStyle = `rgba(${backdrop ? rgb : '255,255,255'},${shadeA})`; cx.fillRect(0, 0, W, H);
    // Vạch cam ngắn phía trên khối chữ làm điểm nhấn.
    cx.fillStyle = color.hex;
    cx.fillRect(W/2 - 36*scale + oT.x, startY - capAscent - 46*scale + oT.y, 72*scale, 6*scale);
  } else if(D === 'flat-veil'){
    cx.fillStyle = `rgba(${rgb},${shadeA})`; cx.fillRect(0, 0, W, H);
  }

  const tW = drawLines(cx, lines, { fontOf, align: layout.align, x: alignX + oT.x, startY: startY + oT.y, lineHeight, highlightColor: hlColor, baseColor, noShadow });
  setRect('title', (layout.align === 'center' ? alignX - tW/2 : alignX) + oT.x, startY + oT.y - fontSize*0.85, tW, (lines.length-1)*lineHeight + fontSize*1.1);

  let cursorY = startY + (lines.length-1)*lineHeight + nextGap;
  if(hasSubtitle){
    if('letterSpacing' in cx) cx.letterSpacing = '0px';
    cx.font = `${subStyle}${layout.subWeight || 600} ${subtitleFontSize}px '${layout.subFont || 'Montserrat'}', sans-serif`;
    cx.fillStyle = layout.light ? '#F59E0B' : baseColor;
    cx.shadowColor = noShadow ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.5)'; cx.shadowBlur = 6*scale;
    const oS = off('subtitle');
    const sw = cx.measureText(subtitle).width;
    const sx = (layout.align === 'center' ? W/2 - sw/2 : alignX) + oS.x;
    cx.fillText(subtitle, sx, cursorY + oS.y);
    cx.shadowBlur = 0;
    setRect('subtitle', sx, cursorY + oS.y - subtitleFontSize*0.9, sw, subtitleFontSize*1.2);
    cursorY += subtitleFontSize + subtitleGap;
  }

  if(handleDetached){ drawHandleAt(hp, handleFontSize); return { rects }; }
  if(hasHandle){
    if('letterSpacing' in cx) cx.letterSpacing = '0px';
    cx.font = `${handleStyle}${layout.handleWeight || 500} ${handleFontSize}px 'Montserrat', sans-serif`;
    cx.fillStyle = handleColor;
    cx.shadowColor = noShadow ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.5)'; cx.shadowBlur = 6*scale;
    const oH = off('handle');
    const hw = cx.measureText(handle).width;
    const hx = (layout.align === 'center' ? W/2 - hw/2 : alignX) + oH.x;
    cx.fillText(handle, hx, cursorY + oH.y);
    cx.shadowBlur = 0;
    setRect('handle', hx, cursorY + oH.y - handleFontSize*0.9, hw, handleFontSize*1.2);
  }
  return { rects };
}

// Vẽ thiết kế + (chỉ khi đang kéo) viền nét đứt quanh khối chữ đang được chọn — viền không bao giờ
// nằm trong ảnh tải về vì activeKey chỉ truyền cho khung xem trước lúc đang kéo.
function paintDesign(cx, W, H, opts){
  const info = paintDesignInner(cx, W, H, opts) || {};
  const r = opts.activeKey && info.rects && info.rects[opts.activeKey];
  if(r){
    const sc = W / CANVAS_W;
    cx.save(); cx.shadowBlur = 0; cx.setLineDash([10*sc, 8*sc]); cx.lineWidth = 3*sc; cx.strokeStyle = '#FFC100';
    cx.strokeRect(r.x - 10*sc, r.y - 8*sc, r.w + 20*sc, r.h + 16*sc);
    cx.restore();
  }
  return info;
}

function render(container, ctx){
  const pendingTitle = window.PendingImageTitle;
  window.PendingImageTitle = null;
  // "Sửa ảnh này" từ Lịch Đăng Bài (2026-09-03, chị Quỳnh: "cho mình được sửa" ảnh AI tự tạo) — ảnh
  // AI đã có chữ in sẵn lên nền, KHÔNG tách được thành lớp chữ/nền riêng để sửa tại chỗ, nên hướng đi
  // đã chốt là dùng thẳng ảnh đó làm ẢNH NỀN ở đây, người dùng tự gõ/chỉnh chữ mới đè lên như bình
  // thường — coi như "làm lại" từ ảnh cũ, không phải sửa từng chữ trong ảnh gốc.
  const pendingImageBg = window.PendingImageBg;
  window.PendingImageBg = null;
  const state = { bgImage:null, bgImageDataUrl:null, layout:'bottom-center', font:'anton', color:'yellow', caps:true, title:pendingTitle || DEMO_TITLE, subtitle:'', body:'', handle:DEMO_HANDLE, size:'doc',
    imgZoom:1, imgOffsetX:0, imgOffsetY:0, textOffsetY:0, subtitleItalic:true, handleItalic:true, handlePos:null, shade:null, bgPreset:'sunset', bgCustom:'#1f6feb', backdrop:null, fontScale:1, tab:'mau', pos:{}, activeKey:null, titleSavedAsHook:false };

  if(pendingImageBg){
    const img = new Image();
    img.onload = () => { state.bgImage = img; state.bgImageDataUrl = pendingImageBg; paintAll(); persistDraft(); };
    img.src = pendingImageBg;
  }

  // Giữ lại ảnh đã tải lên + toàn bộ tuỳ chỉnh (layout/font/màu/tiêu đề...) khi chuyển trang rồi
  // quay lại — trước đây mất trắng, phải tải ảnh lên lại từ đầu mỗi lần.
  const DRAFT_KEY = 'tao-anh';
  function persistDraft(){
    saveModuleDraft(ctx, DRAFT_KEY, {
      bgImageDataUrl: state.bgImageDataUrl, layout: state.layout, font: state.font, color: state.color,
      title: state.title, subtitle: state.subtitle, body: state.body, handle: state.handle, size: state.size,
      imgZoom: state.imgZoom, imgOffsetX: state.imgOffsetX, imgOffsetY: state.imgOffsetY, pos: state.pos,
      subtitleItalic: state.subtitleItalic, handleItalic: state.handleItalic, handlePos: state.handlePos, shade: state.shade, caps: state.caps, bgPreset: state.bgPreset, bgCustom: state.bgCustom, backdrop: state.backdrop, fontScale: state.fontScale,
    });
  }

  function sizeObj(){ return SIZES.find(s=>s.key===state.size) || SIZES[1]; }

  function draw(){ container.innerHTML = html(); bind(); ensureFontsThenPaint(); }

  async function ensureFontsThenPaint(){
    // Google Fonts cắt mỗi font thành nhiều gói theo bảng chữ (latin / vietnamese...), trình duyệt chỉ tải gói nào
    // có chữ được hỏi tới. Hỏi bằng "50px" thì chỉ tải gói latin → canvas vẽ Ư Ơ Đ Ả... bằng font dự phòng (chữ
    // lệch kiểu, tiêu đề Anton nhìn như lỗi font, chị Quỳnh báo 22/12). Phải kèm mẫu chữ tiếng Việt khi tải.
    const VN_SAMPLE = 'AaĂăÂâĐđÊêÔôƠơƯưẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲỴỶỸ';
    try{ await Promise.all([
      document.fonts.load("400 50px 'Anton'", VN_SAMPLE),
      document.fonts.load("700 50px 'Montserrat'", VN_SAMPLE),
      document.fonts.load("800 50px 'Montserrat'", VN_SAMPLE),
      document.fonts.load("italic 500 50px 'Montserrat'", VN_SAMPLE),
      document.fonts.load("italic 600 50px 'Montserrat'", VN_SAMPLE),
      document.fonts.load("italic 700 50px 'Playfair Display'", VN_SAMPLE),
      document.fonts.load("900 50px 'Playfair Display'", VN_SAMPLE),
      document.fonts.load("800 50px 'Playfair Display'", VN_SAMPLE),
      document.fonts.load("700 50px 'Be Vietnam Pro'", VN_SAMPLE),
      document.fonts.load("800 50px 'Be Vietnam Pro'", VN_SAMPLE),
    ]); } catch(e){}
    paintAll();
  }

  function pickerRow(title, items, activeKey, dataAttr, renderSwatch){
    return `
      ${title ? `<div class="ta-sec">${esc(title)}</div>` : ''}
      <div class="ta-hscroll">
        ${items.map(it => `
          <div data-${dataAttr}="${it.key}" style="cursor:pointer;text-align:center;">
            ${renderSwatch(it, it.key===activeKey)}
            <div style="font-size:12.5px;margin-top:4px;color:${it.key===activeKey?'var(--accent)':'var(--ink-soft)'};font-weight:${it.key===activeKey?700:400};">${esc(it.label)}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // Nút bọc chữ đang bôi đen: Tô màu = **...**, Nghiêng = __...__ (bấm lần nữa để bỏ). Người không biết
  // gõ dấu vẫn dùng được; chữ không bọc gì thì in thẳng, trắng.
  function fmtBar(targetId){
    return `<div style="display:flex;gap:8px;margin-bottom:6px;flex-wrap:wrap;align-items:center;">
      <button type="button" class="btn-ghost btn btn-sm" data-fmt="**" data-target="${targetId}" style="color:var(--accent);font-weight:700;">● Tô màu</button>
      <button type="button" class="btn-ghost btn btn-sm" data-fmt="^^" data-target="${targetId}" style="font-weight:900;">B Đậm</button>
      <button type="button" class="btn-ghost btn btn-sm" data-fmt="__" data-target="${targetId}" style="font-style:italic;font-weight:600;">I Nghiêng</button>
      <span style="font-size:13px;color:var(--ink-soft);">Bôi đen chữ rồi bấm. Chữ không bôi = thẳng, trắng.</span>
    </div>`;
  }

  // Đầu mục kiểu tạp chí: dấu ✦ vàng + chữ serif đậm + đường kẻ mảnh kéo dài (chị Quỳnh 23/12: đầu mục
  // phải "style, nghệ thuật" hơn).
  function lbl(t, extra){ return `<div class="ta-sec ${extra && extra.indexOf('margin-top:0')>=0 ? 'first' : ''}">${t}</div>`; }
  function hint(t){ return `<div style="font-size:14px;color:var(--ink-soft);margin-bottom:8px;line-height:1.5;">${t}</div>`; }
  function nextBtn(){
    const i = TABS.findIndex(t=>t.key===state.tab);
    const nx = TABS[i+1];
    return nx ? `<div class="ta-next"><button class="btn-ghost btn" data-tab="${nx.key}">Tiếp: ${esc(nx.label)} →</button></div>` : '';
  }
  function layoutDefaultShade(){ const l = LAYOUTS.find(x=>x.key===state.layout); return l && l.shade != null ? l.shade : null; }

  function tabNen(){ return `
    ${lbl('Ảnh nền','margin-top:0;')}
    <label class="ta-upload-btn" for="ta-upload">📷 ${state.bgImage ? 'Đổi ảnh nền' : 'Chọn ảnh nền từ máy'}</label>
    ${state.bgImage ? `<div class="ta-remove-img" data-action="remove-image">🗑 Xóa ảnh nền (dùng màu nền)</div>` : ''}
    <input type="file" accept="image/*" id="ta-upload" style="display:none;">
    ${lbl('Màu nền')}
    ${hint(state.bgImage ? 'Màu nền chỉ hiện khi KHÔNG có ảnh. Muốn dùng màu: bấm “Xóa ảnh nền” ở trên.' : 'Chưa có ảnh thì chọn một màu nền cho đẹp.')}
    <div class="ta-hscroll">
      ${BACKGROUNDS.map(b=>`<div data-bgp="${b.key}" class="ta-bgp ${state.bgPreset===b.key?'active':''}"><span style="background:linear-gradient(180deg,${b.stops[0]},${b.stops[1]} 55%,${b.stops[2]});"></span>${esc(b.label)}</div>`).join('')}
      <label class="ta-bgp ${state.bgPreset==='custom'?'active':''}"><span style="background:conic-gradient(#f43f5e,#f59e0b,#84cc16,#06b6d4,#6366f1,#d946ef,#f43f5e);position:relative;"><input type="color" id="ta-bg-custom" value="${esc(state.bgCustom)}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;"></span>Tự chọn màu</label>
    </div>
    ${state.bgImage ? `
      ${hint('Kéo ảnh nền ngay trên ảnh xem trước để dời; lăn chuột hoặc chụm 2 ngón để phóng to/thu nhỏ.')}
      <span style="display:inline-block;font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="reset-image-transform">Đặt lại vị trí và cỡ ảnh nền</span>
    ` : hint('Tải ảnh thật hoặc ảnh AI của bạn lên để làm nền.')}
    ${lbl('Cỡ ảnh xuất ra')}
    <div class="chips" style="margin-top:0;">
      ${SIZES.map(s=>`<div class="chip ${state.size===s.key?'selected':''}" data-size="${s.key}">${esc(s.label)}</div>`).join('')}
    </div>
    ${nextBtn()}`; }

  function tabNoiDung(){
    const def = layoutDefaultShade();
    const shadeNow = state.shade != null ? state.shade : def;
    return `
    ${lbl('Tiêu đề chính','margin-top:0;')}
    ${hint('Bôi đen chữ rồi bấm nút: chữ nào <b>tô màu</b>, <b>đậm</b> hay <i>nghiêng</i>, còn lại thẳng và trắng.')}
    ${fmtBar('ta-title')}
    <textarea id="ta-title" style="min-height:90px;">${esc(state.title)}</textarea>
    <div style="margin-top:6px;">
      <button class="btn-ghost btn btn-sm" data-action="save-title-as-hook" ${state.titleSavedAsHook?'disabled':''}>${state.titleSavedAsHook?'Đã lưu vào Kho Hook ✓':'Lưu tiêu đề này vào Kho Hook'}</button>
    </div>
    ${lbl('Kiểu chữ &amp; màu')}
    <label style="display:flex;align-items:center;gap:10px;font-size:15px;font-weight:600;margin:0 0 4px;"><input type="checkbox" id="ta-caps" ${state.caps?'checked':''}> CHỮ IN HOA tiêu đề <span style="font-weight:400;color:var(--ink-soft);font-size:13.5px;">(giống mẫu Canva)</span></label>
    ${pickerRow('', FONTS, state.font, 'font', (it, active)=>`
      <canvas class="ta-thumb-font" data-thumb-font="${it.key}" width="150" height="60"
        style="width:100px;height:auto;border-radius:8px;border:2px solid ${active?'var(--accent)':'var(--line)'};display:block;background:#1E2420;"></canvas>
    `)}
    ${pickerRow('', COLORS, state.color, 'color', (it, active)=>`
      <div style="width:36px;height:36px;border-radius:50%;background:${it.hex};border:3px solid ${active?'var(--ink)':'var(--line)'};"></div>
    `)}

    ${state.layout==='listicle-dark' ? `
      ${lbl('Nội dung (liệt kê)')}
      ${hint('Mỗi dòng 1 ý, dòng trống để ngắt đoạn. Bôi đen chữ để tô màu hoặc nghiêng.')}
      ${fmtBar('ta-body')}
      <textarea id="ta-body" placeholder="${esc('Điểm 1: Một khoản tiền cũ bất ngờ quay về tay bạn.\nĐiểm 2: Một người lâu không gặp chủ động tìm đến.\n\nGặp đủ, vận đã chuyển — bấm lưu và cmt ĐÃ ĐỌC để đón nhận.')}" style="min-height:140px;">${esc(state.body)}</textarea>
    ` : `
      ${lbl('Tiêu đề phụ <span style="font-weight:400;color:var(--ink-soft);">(không bắt buộc)</span>')}
      <input type="text" id="ta-subtitle" value="${esc(state.subtitle)}" placeholder="Ví dụ: Dựa trên số liệu nội bộ 2026" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;background:#FDFCF8;">
      <label style="display:flex;align-items:center;gap:8px;font-size:14.5px;margin-top:8px;"><input type="checkbox" id="ta-subtitle-italic" ${state.subtitleItalic?'checked':''}> Chữ nghiêng</label>
    `}
    ${lbl('Chữ ký (handle thương hiệu)')}
    <input type="text" id="ta-handle" value="${esc(state.handle)}" placeholder="@tenban" style="width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:10px;font-size:16px;background:#FDFCF8;">
    <label style="display:flex;align-items:center;gap:8px;font-size:14.5px;margin-top:8px;"><input type="checkbox" id="ta-handle-italic" ${state.handleItalic?'checked':''}> Chữ nghiêng</label>
    ${lbl('Cỡ chữ')}
    <div style="display:flex;align-items:center;gap:12px;"><span style="font-size:15px;color:var(--ink-soft);">A</span><input type="range" id="ta-fontscale" min="0.7" max="1.6" step="0.05" value="${state.fontScale}" style="flex:1;"><span style="font-size:24px;font-weight:700;color:var(--ink-soft);line-height:1;">A</span><span id="ta-fontscale-pct" style="font-size:14px;color:var(--ink-soft);min-width:46px;text-align:right;">${Math.round(state.fontScale*100)}%</span></div>
    ${lbl('Vị trí chữ')}
    ${hint('Bấm mũi tên để dời cả khối chữ, hoặc chạm giữ đúng dòng chữ trên ảnh rồi kéo.')}
    <div class="ta-nudge">
      <button type="button" class="btn-ghost btn" data-nudge="0,-40" aria-label="Lên">↑</button>
      <button type="button" class="btn-ghost btn" data-nudge="-40,0" aria-label="Trái">←</button>
      <button type="button" class="btn-ghost btn" data-nudge="40,0" aria-label="Phải">→</button>
      <button type="button" class="btn-ghost btn" data-nudge="0,40" aria-label="Xuống">↓</button>
    </div>
    <span style="display:inline-block;margin-top:8px;color:var(--accent);cursor:pointer;font-weight:600;font-size:14px;" data-action="reset-text-pos">Đặt lại vị trí các chữ</span>
    ${def!=null ? `
      ${lbl('Độ đậm của nền tối')}
      ${hint('Ảnh đã tối sẵn thì kéo nhạt bớt cho đỡ đen xì; ảnh sáng thì kéo đậm để chữ nổi.')}
      <div style="display:flex;align-items:center;gap:12px;"><input type="range" id="ta-shade" min="0" max="1" step="0.05" value="${shadeNow}" style="flex:1;"><span id="ta-shade-pct" style="font-size:14px;color:var(--ink-soft);min-width:42px;text-align:right;">${Math.round(shadeNow*100)}%</span></div>
      ${lbl('Màu nền dưới chữ')}
      ${hint('Đổi màu dải/hộp nền nằm bên dưới chữ cho hợp với ảnh của bạn.')}
      <div class="ta-hscroll">
        <div data-bd="" class="ta-bgp ${!state.backdrop?'active':''}"><span style="background:conic-gradient(#111 0 50%,#fff 0);"></span>Gốc mẫu</div>
        ${BACKDROPS.map(b=>`<div data-bd="${b.key}" class="ta-bgp ${state.backdrop===b.key?'active':''}"><span style="background:${b.key};"></span>${esc(b.label)}</div>`).join('')}
        <label class="ta-bgp ${state.backdrop && !BACKDROPS.some(b=>b.key===state.backdrop)?'active':''}"><span style="background:conic-gradient(#f43f5e,#f59e0b,#84cc16,#06b6d4,#6366f1,#d946ef,#f43f5e);position:relative;"><input type="color" id="ta-bd-custom" value="${state.backdrop||'#000000'}" style="position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;"></span>Tự chọn</label>
      </div>
      <span style="display:inline-block;margin-top:6px;font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="reset-shade">Về mức gợi ý (${Math.round(def*100)}%)</span>
    ` : ''}
    ${nextBtn()}`; }

  function tabMau(){
    const def = layoutDefaultShade();
    const shadeNow = state.shade != null ? state.shade : def;
    return `
    ${lbl('Chọn mẫu','margin-top:0;')}
    ${(()=>{ const cur = LAYOUTS.find(l=>l.key===state.layout)||{}; return `<div style="font-size:14px;color:var(--ink-soft);margin-bottom:12px;line-height:1.5;"><b style="color:var(--accent);">${esc(cur.label||'')}</b> — ${esc(cur.desc||'')}</div>`; })()}
    <div class="ta-tpl-grid">
      ${LAYOUTS.map(it=>`
        <div class="ta-tpl ${it.key===state.layout?'active':''}" data-layout="${it.key}">
          <canvas class="ta-thumb-layout" data-thumb-layout="${it.key}" width="220" height="${Math.round(220*sizeObj().h/CANVAS_W)}"></canvas>
          <div class="ta-tpl-name">${esc(it.label)}</div>
        </div>`).join('')}
    </div>
    ${nextBtn()}`; }



  function html(){
    const body = state.tab==='mau' ? tabMau() : state.tab==='nen' ? tabNen() : tabNoiDung();
    return `
      <span class="tour-trigger" id="ta-start-tour">❓ Hướng dẫn</span>
      <div class="page-head ta-head"><div class="ta-eyebrow">✦ Studio ảnh thương hiệu</div><h1>Tạo Ảnh <em>Thương Hiệu</em></h1><p>Chọn mẫu, thả ảnh, gõ chữ — xong ngay một tấm ảnh đăng content có gu.</p></div>
      <div class="ta-layout">
        <div class="card ta-panel">
          <div class="ta-tabs" id="ta-tabs">
            ${TABS.map(t=>`<div class="ta-tab ${state.tab===t.key?'active':''}" data-tab="${t.key}"><span class="ta-tab-n">${t.n}</span><span class="ta-tab-l">${esc(t.label)}</span></div>`).join('')}
          </div>
          <div class="ta-tabbody">${body}</div>
          <div class="btn-row ta-dl-mobile"><button class="btn" data-action="download">Tải ảnh PNG</button><button class="btn-ghost btn" data-action="download-jpg">Tải JPG (nhẹ hơn)</button></div>
        </div>
        <div class="ta-preview">
          <canvas id="ta-canvas" width="${CANVAS_W}" height="${sizeObj().h}" style="width:340px;max-width:80vw;height:auto;aspect-ratio:${CANVAS_W}/${sizeObj().h};touch-action:none;cursor:grab;border-radius:12px;border:1px solid var(--line);background:#ddd;box-shadow:0 6px 24px rgba(0,0,0,.12);"></canvas>
          <div class="ta-hint" style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 10px;text-align:center;line-height:1.45;">Chạm vào chữ nào kéo chữ đó. Chạm ra ngoài chữ để kéo ảnh nền. Lăn chuột hoặc chụm 2 ngón để phóng to/thu nhỏ ảnh.</div>
          <button class="btn ta-dl-desktop" data-action="download" style="width:100%;">Tải ảnh PNG</button>
          <button class="btn-ghost btn ta-dl-desktop" data-action="download-jpg" style="width:100%;margin-top:8px;">Tải JPG (nhẹ hơn, đăng nhanh)</button>
        </div>
      </div>
    `;
  }

  function imgTransform(){ return { imgZoom: state.imgZoom, imgOffsetX: state.imgOffsetX, imgOffsetY: state.imgOffsetY }; }

  function paintAll(){
    const main = container.querySelector('#ta-canvas');
    if(main){ const info = paintDesign(main.getContext('2d'), CANVAS_W, sizeObj().h, { layoutKey: state.layout, fontKey: state.font, colorKey: state.color, caps: state.caps, bgPreset: state.bgPreset, bgCustom: state.bgCustom, backdrop: state.backdrop, title: state.title, subtitle: state.subtitle, body: state.body, handle: state.handle, bgImage: state.bgImage, pos: state.pos, activeKey: state.activeKey, subtitleItalic: state.subtitleItalic, handleItalic: state.handleItalic, handlePos: state.handlePos, shade: state.shade, fontScale: state.fontScale, ...imgTransform() }); state.rects = (info && info.rects) || {}; }

    container.querySelectorAll('.ta-thumb-layout').forEach(c=>{
      const key = c.getAttribute('data-thumb-layout');
      const lay = LAYOUTS.find(l=>l.key===key);
      paintDesign(c.getContext('2d'), c.width, c.height, { layoutKey: key, fontKey: lay.font, colorKey: lay.color, caps: lay.caps, bgPreset: state.bgPreset, bgCustom: state.bgCustom, backdrop: state.backdrop, fontScale: 1, handleItalic: lay.handleItalic, subtitleItalic: lay.subtitleItalic, title: DEMO_TITLE, subtitle: key==='big-white' ? 'Phụ đề nghiêng mảnh' : '', body: DEMO_BODY, handle: DEMO_HANDLE, bgImage: state.bgImage, ...imgTransform() });
    });
    container.querySelectorAll('.ta-thumb-font').forEach(c=>{
      const key = c.getAttribute('data-thumb-font');
      const font = FONTS.find(f=>f.key===key);
      const fx = c.getContext('2d');
      fx.clearRect(0,0,c.width,c.height);
      fx.fillStyle = '#1E2420'; fx.fillRect(0,0,c.width,c.height);
      fx.font = `${font.weight} 28px '${font.family}', sans-serif`;
      fx.fillStyle = '#FFFFFF';
      fx.textBaseline = 'middle';
      const txt = 'Ăn Vặt';
      const tw = fx.measureText(txt).width;
      fx.fillText(txt, (c.width-tw)/2, c.height/2 + 2);
    });
  }

  // Chạm kéo trực tiếp trên ảnh xem trước (chị Quỳnh 22/12: không muốn chỉ có thanh trượt): 1 ngón =
  // dời ảnh nền hoặc dời khối chữ lên/xuống tuỳ nút chế độ; lăn chuột / chụm 2 ngón = thu phóng ảnh nền.
  function bindCanvasGestures(){
    const cv = container.querySelector('#ta-canvas');
    if(!cv) return;
    const pts = new Map();
    let last = null, pinchDist = 0;
    const clamp = (v,a,b) => Math.min(b, Math.max(a, v));
    const unit = () => CANVAS_W / cv.getBoundingClientRect().width; // 1px màn hình = bao nhiêu đơn vị canvas
    // Khối chữ nào nằm dưới ngón tay — thứ tự ưu tiên khối nhỏ trước (chữ ký, phụ, nội dung) rồi mới tới
    // tiêu đề, vùng bắt rộng thêm để ngón tay chạm trúng dòng chữ nhỏ dễ hơn.
    function hitText(clientX, clientY){
      const r = cv.getBoundingClientRect(), k = unit();
      const x = (clientX - r.left) * k, y = (clientY - r.top) * k, pad = 28;
      for(const key of ['handle','subtitle','body','title']){
        const q = state.rects && state.rects[key];
        if(q && x >= q.x-pad && x <= q.x+q.w+pad && y >= q.y-pad && y <= q.y+q.h+pad) return key;
      }
      return null;
    }
    function zoomBy(factor){
      if(!state.bgImage) return;
      state.imgZoom = clamp(state.imgZoom * factor, 1, 3);
    }
    function moveBy(dx, dy){
      const k = unit(), H = sizeObj().h;
      if(state.activeKey){
        const cur = state.pos[state.activeKey] || { dx:0, dy:0 };
        state.pos[state.activeKey] = { dx: clamp(cur.dx + dx*k, -CANVAS_W, CANVAS_W), dy: clamp(cur.dy + dy*k, -H, H) };
      } else if(state.bgImage){
        const c = imageCropInfo(state.bgImage, CANVAS_W, H, state.imgZoom);
        // Kéo ảnh sang phải dx => vùng crop lùi sang trái: sx giảm dx*k*(sw/W).
        if(c.maxX > 0) state.imgOffsetX = clamp(state.imgOffsetX - (dx*k*c.sw/CANVAS_W) / (c.maxX/2), -1, 1);
        if(c.maxY > 0) state.imgOffsetY = clamp(state.imgOffsetY - (dy*k*c.sh/H) / (c.maxY/2), -1, 1);
      }
    }
    cv.onpointerdown = e => {
      cv.setPointerCapture(e.pointerId);
      pts.set(e.pointerId, { x:e.clientX, y:e.clientY });
      last = { x:e.clientX, y:e.clientY };
      if(pts.size === 1){ state.activeKey = hitText(e.clientX, e.clientY); paintAll(); }
      if(pts.size === 2){ const [a,b] = [...pts.values()]; pinchDist = Math.hypot(a.x-b.x, a.y-b.y); state.activeKey = null; }
      cv.style.cursor = 'grabbing';
    };
    cv.onpointermove = e => {
      if(!pts.has(e.pointerId)){ cv.style.cursor = hitText(e.clientX, e.clientY) ? 'move' : 'grab'; return; }
      pts.set(e.pointerId, { x:e.clientX, y:e.clientY });
      if(pts.size >= 2){
        const [a,b] = [...pts.values()]; const d = Math.hypot(a.x-b.x, a.y-b.y);
        if(pinchDist > 0) zoomBy(d / pinchDist);
        pinchDist = d;
      } else if(last){
        moveBy(e.clientX - last.x, e.clientY - last.y);
        last = { x:e.clientX, y:e.clientY };
      }
      paintAll();
    };
    const end = e => {
      pts.delete(e.pointerId);
      if(pts.size === 1){ const p = [...pts.values()][0]; last = { x:p.x, y:p.y }; pinchDist = 0; }
      if(pts.size === 0){ last = null; pinchDist = 0; state.activeKey = null; cv.style.cursor = 'grab'; paintAll(); persistDraft(); }
    };
    cv.onpointerup = end; cv.onpointercancel = end;
    cv.onwheel = e => { if(!state.bgImage) return; e.preventDefault(); zoomBy(Math.exp(-e.deltaY*0.002)); paintAll(); persistDraft(); };
  }

  function bind(){
    const tourBtn = container.querySelector('#ta-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(TOUR_STEPS);

    container.querySelectorAll('[data-tab]').forEach(el=>{ el.onclick = () => { state.tab = el.getAttribute('data-tab'); draw(); const t = container.querySelector('#ta-tabs'); if(t && t.scrollIntoView && window.innerWidth>820) {} }; });
    bindCanvasGestures();
    container.querySelectorAll('[data-bgp]').forEach(el=>{ el.onclick = () => { state.bgPreset = el.getAttribute('data-bgp'); draw(); persistDraft(); }; });
    const bgCustomInput = container.querySelector('#ta-bg-custom');
    if(bgCustomInput){
      bgCustomInput.oninput = () => { state.bgCustom = bgCustomInput.value; state.bgPreset = 'custom'; paintAll(); persistDraft(); };
      bgCustomInput.onchange = () => { draw(); };
    }
    const capsInput = container.querySelector('#ta-caps');
    if(capsInput) capsInput.onchange = () => { state.caps = capsInput.checked; paintAll(); persistDraft(); };
    container.querySelectorAll('[data-bd]').forEach(el=>{ el.onclick = () => { state.backdrop = el.getAttribute('data-bd') || null; draw(); persistDraft(); }; });
    const bdCustom = container.querySelector('#ta-bd-custom');
    if(bdCustom){ bdCustom.oninput = () => { state.backdrop = bdCustom.value; paintAll(); persistDraft(); }; bdCustom.onchange = () => draw(); }
    const shadeInput = container.querySelector('#ta-shade');
    if(shadeInput) shadeInput.oninput = () => {
      state.shade = Number(shadeInput.value);
      const pct = container.querySelector('#ta-shade-pct'); if(pct) pct.textContent = Math.round(state.shade*100)+'%';
      paintAll(); persistDraft();
    };
    const fsInput = container.querySelector('#ta-fontscale');
    if(fsInput) fsInput.oninput = () => {
      state.fontScale = Number(fsInput.value);
      const pct = container.querySelector('#ta-fontscale-pct'); if(pct) pct.textContent = Math.round(state.fontScale*100)+'%';
      paintAll(); persistDraft();
    };
    // Mũi tên dời cả khối chữ (tiêu đề + phụ đề + nội dung); chữ ký giữ chỗ riêng vì nhiều mẫu đặt ở góc.
    container.querySelectorAll('[data-nudge]').forEach(el=>{ el.onclick = () => {
      const [dx,dy] = el.getAttribute('data-nudge').split(',').map(Number);
      ['title','subtitle','body'].forEach(k=>{ const o = state.pos[k] || { dx:0, dy:0 }; state.pos[k] = { dx:(o.dx||0)+dx, dy:(o.dy||0)+dy }; });
      paintAll(); persistDraft();
    }; });
    const resetShade = container.querySelector('[data-action="reset-shade"]');
    if(resetShade) resetShade.onclick = () => { state.shade = null; draw(); persistDraft(); };

    const upload = container.querySelector('#ta-upload');
    if(upload) upload.onchange = () => {
      const file = upload.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          state.bgImage = img;
          state.bgImageDataUrl = reader.result;
          state.imgZoom = 1; state.imgOffsetX = 0; state.imgOffsetY = 0;
          draw();
          persistDraft();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };

    const resetTextPos = container.querySelector('[data-action="reset-text-pos"]');
    if(resetTextPos) resetTextPos.onclick = () => { state.pos = {}; paintAll(); persistDraft(); };
    const removeImg = container.querySelector('[data-action="remove-image"]');
    if(removeImg) removeImg.onclick = () => { state.bgImage = null; state.bgImageDataUrl = null; state.imgZoom = 1; state.imgOffsetX = 0; state.imgOffsetY = 0; draw(); persistDraft(); };
    const resetTransformBtn = container.querySelector('[data-action="reset-image-transform"]');
    if(resetTransformBtn) resetTransformBtn.onclick = () => { state.imgZoom = 1; state.imgOffsetX = 0; state.imgOffsetY = 0; draw(); persistDraft(); };


    container.querySelectorAll('[data-size]').forEach(el=>{ el.onclick = () => { state.size = el.getAttribute('data-size'); draw(); persistDraft(); }; });
    container.querySelectorAll('[data-layout]').forEach(el=>{ el.onclick = () => {
      // Chọn mẫu = nhận luôn bộ mặc định của mẫu (font, IN HOA, màu nhấn, chỗ chữ ký, độ đậm nền) giống Canva.
      const lay = LAYOUTS.find(l=>l.key===el.getAttribute('data-layout'));
      state.layout = lay.key; state.font = lay.font; state.caps = !!lay.caps; state.color = lay.color;
      state.handleItalic = lay.handleItalic !== false; state.subtitleItalic = lay.subtitleItalic !== false;
      state.shade = null; state.backdrop = null; state.pos = {}; state.handlePos = null;
      draw(); persistDraft();
    }; });
    container.querySelectorAll('[data-font]').forEach(el=>{ el.onclick = () => { state.font = el.getAttribute('data-font'); draw(); persistDraft(); }; });
    container.querySelectorAll('[data-color]').forEach(el=>{ el.onclick = () => { state.color = el.getAttribute('data-color'); draw(); persistDraft(); }; });

    const titleInput = container.querySelector('#ta-title');
    if(titleInput) titleInput.oninput = () => { state.title = titleInput.value; state.titleSavedAsHook = false; paintAll(); persistDraft(); };

    const saveTitleHookBtn = container.querySelector('[data-action="save-title-as-hook"]');
    if(saveTitleHookBtn) saveTitleHookBtn.onclick = async () => {
      if(state.titleSavedAsHook || !state.title.trim()) return;
      const hookText = state.title.replace(/\*\*|__/g, ''); // bỏ dấu ** đánh dấu màu nhấn, giữ hook sạch chữ
      await ctx.supabase.from('hooks_bank_personal').insert({
        user_id: ctx.user.id, hook_text: hookText, note: 'Tiêu đề Tạo Ảnh Thương Hiệu',
      });
      state.titleSavedAsHook = true; draw();
    };

    // Nhớ vùng bôi đen cuối cùng của ô chữ: trên iPhone, bấm nút (ngoài ô) làm ô mất tiêu điểm và vùng chọn
    // hay bị coi là rỗng — trước đây nút Tô màu/Nghiêng "không ra" vì đúng lỗi này (chị Quỳnh 23/12).
    container._lastSel = container._lastSel || {};
    container.querySelectorAll('#ta-title, #ta-body').forEach(ta => {
      const keep = () => { if(ta.selectionStart !== ta.selectionEnd) container._lastSel[ta.id] = { a:ta.selectionStart, b:ta.selectionEnd, v:ta.value }; };
      ['select','keyup','mouseup','touchend','pointerup','blur'].forEach(ev => ta.addEventListener(ev, keep));
    });
    if(!document._taSelBound){
      document._taSelBound = true;
      document.addEventListener('selectionchange', () => {
        const el = document.activeElement;
        if(el && (el.id === 'ta-title' || el.id === 'ta-body') && el.selectionStart !== el.selectionEnd){
          const host = document.querySelector('#main-content') || document;
          const c = host._taContainer; if(c && c._lastSel) c._lastSel[el.id] = { a:el.selectionStart, b:el.selectionEnd, v:el.value };
        }
      });
    }
    (document.querySelector('#main-content') || document)._taContainer = container;
    container.querySelectorAll('[data-fmt]').forEach(btn => {
      btn.onmousedown = e => e.preventDefault(); // giữ vùng bôi đen trong ô, không bị mất khi bấm nút
      btn.onclick = () => {
        const ta = container.querySelector('#' + btn.getAttribute('data-target'));
        if(!ta) return;
        const m = btn.getAttribute('data-fmt');
        const v = ta.value;
        let a = ta.selectionStart, b = ta.selectionEnd;
        if(a === b){
          const ls = container._lastSel[ta.id];
          if(ls && ls.v === v && ls.a !== ls.b){ a = ls.a; b = ls.b; }
          else {
            // Chưa bôi đen gì: áp cho CẢ TỪ đang đặt con trỏ (bấm vào từ rồi bấm nút).
            let x = a, y = a;
            while(x > 0 && !/\s/.test(v[x-1])) x--;
            while(y < v.length && !/\s/.test(v[y])) y++;
            if(x === y){ ta.focus(); return; }
            a = x; b = y;
          }
        }
        const sel = v.slice(a, b);
        let nv, na, nb;
        if(sel.startsWith(m) && sel.endsWith(m) && sel.length >= m.length*2){ nv = v.slice(0,a) + sel.slice(m.length, -m.length) + v.slice(b); na = a; nb = b - m.length*2; }
        else if(v.slice(a-m.length, a) === m && v.slice(b, b+m.length) === m){ nv = v.slice(0,a-m.length) + sel + v.slice(b+m.length); na = a - m.length; nb = b - m.length; }
        else { nv = v.slice(0,a) + m + sel + m + v.slice(b); na = a + m.length; nb = b + m.length; }
        ta.value = nv; ta.focus(); ta.setSelectionRange(na, nb);
        delete container._lastSel[ta.id];
        ta.dispatchEvent(new Event('input'));
      };
    });
    const subItalic = container.querySelector('#ta-subtitle-italic');
    if(subItalic) subItalic.onchange = () => { state.subtitleItalic = subItalic.checked; paintAll(); persistDraft(); };
    const handleItalicEl = container.querySelector('#ta-handle-italic');
    if(handleItalicEl) handleItalicEl.onchange = () => { state.handleItalic = handleItalicEl.checked; paintAll(); persistDraft(); };

    const subtitleInput = container.querySelector('#ta-subtitle');
    if(subtitleInput) subtitleInput.oninput = () => { state.subtitle = subtitleInput.value; paintAll(); persistDraft(); };

    const bodyInput = container.querySelector('#ta-body');
    if(bodyInput) bodyInput.oninput = () => { state.body = bodyInput.value; paintAll(); persistDraft(); };

    const handleInput = container.querySelector('#ta-handle');
    if(handleInput) handleInput.oninput = () => { state.handle = handleInput.value; paintAll(); persistDraft(); };

    // PNG giữ nguyên chất lượng, JPG nhẹ hơn để tải lên nhanh — nơi nào cũng nhận được 1 trong 2.
    const doDownload = (mime, ext) => {
      const canvas = container.querySelector('#ta-canvas');
      if(navigator.canShare){
        // Máy có hỗ trợ Web Share API (chủ yếu mobile) — mở đúng bảng chia sẻ "Lưu ảnh" của hệ điều
        // hành. Cần toBlob (bất đồng bộ) để tạo File, nhưng share() trên mobile vẫn tôn trọng thao
        // tác bấm dù có độ trễ nhỏ này.
        canvas.toBlob(async (blob) => {
          if(!blob) return;
          const file = new File([blob], 'anh-thuong-hieu.'+ext, { type:mime });
          if(navigator.canShare({ files:[file] })){
            try{ await navigator.share({ files:[file], title:'Ảnh thương hiệu' }); return; }
            catch(e){ if(e && e.name==='AbortError') return; }
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.download = 'anh-thuong-hieu.'+ext;
          a.href = url;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(()=>URL.revokeObjectURL(url), 30000);
        }, mime, 0.93);
      } else {
        // Desktop (không có Share API) — tải bằng toDataURL, ĐỒNG BỘ và bấm ngay trong cùng 1 lúc
        // với thao tác click của người dùng. Trước đây dùng toBlob (bất đồng bộ) rồi mới a.click()
        // trong callback — một số trình duyệt desktop (đặc biệt Safari) coi thao tác bấm đã "hết
        // hạn" sau khoảng trễ bất đồng bộ đó và ÂM THẦM chặn tải xuống, không báo lỗi gì cả.
        const dataUrl = canvas.toDataURL(mime, 0.93);
        const a = document.createElement('a');
        a.download = 'anh-thuong-hieu.'+ext;
        a.href = dataUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    };
    container.querySelectorAll('[data-action="download"]').forEach(b => b.onclick = () => doDownload('image/png','png'));
    container.querySelectorAll('[data-action="download-jpg"]').forEach(b => b.onclick = () => doDownload('image/jpeg','jpg'));

  }

  draw();

  // Không có tín hiệu Pending* nào truyền sang — khôi phục bản đang làm dở lần trước, đỡ phải tải
  // ảnh lên lại và chỉnh lại layout/màu/font từ đầu chỉ vì lỡ chuyển sang trang khác. Có PendingImageBg
  // thì PHẢI bỏ qua bản nháp cũ (không chỉ pendingTitle) — nếu không, ảnh nền cũ trong draft sẽ tải
  // đè lên ngay sau ảnh mới vừa gán ở trên (2 lần img.onload chạy đua nhau), có lúc thắng có lúc thua.
  if(!pendingTitle && !pendingImageBg){
    loadModuleDraft(ctx, DRAFT_KEY).then(draft => {
      if(!draft) return;
      Object.assign(state, {
        layout: draft.layout || state.layout, font: draft.font || state.font, color: draft.color || state.color,
        title: draft.title || state.title, subtitle: draft.subtitle || state.subtitle, body: draft.body || state.body, handle: draft.handle || state.handle, size: draft.size || state.size,
        imgZoom: draft.imgZoom != null ? draft.imgZoom : state.imgZoom,
        imgOffsetX: draft.imgOffsetX != null ? draft.imgOffsetX : state.imgOffsetX,
        imgOffsetY: draft.imgOffsetY != null ? draft.imgOffsetY : state.imgOffsetY,
        pos: draft.pos || state.pos,
        subtitleItalic: draft.subtitleItalic != null ? draft.subtitleItalic : state.subtitleItalic,
        handleItalic: draft.handleItalic != null ? draft.handleItalic : state.handleItalic,
        handlePos: draft.handlePos != null ? draft.handlePos : state.handlePos,
        caps: draft.caps != null ? draft.caps : state.caps,
        backdrop: draft.backdrop || null, bgPreset: draft.bgPreset || state.bgPreset, bgCustom: draft.bgCustom || state.bgCustom,
        shade: draft.shade != null ? draft.shade : state.shade,
      });
      if(draft.bgImageDataUrl){
        const img = new Image();
        img.onload = () => { state.bgImage = img; state.bgImageDataUrl = draft.bgImageDataUrl; draw(); };
        img.src = draft.bgImageDataUrl;
      } else {
        draw();
      }
    });
  }
}

window.Modules = window.Modules || {};
window.Modules['tao-anh'] = { title:'Tạo Ảnh Thương Hiệu', render };
// Cho các module khác (vd Sửa Kênh) tái dùng để vẽ ảnh bìa gợi ý.
window.TaoAnhEngine = { paintDesign, LAYOUTS, FONTS, COLORS };
})();
