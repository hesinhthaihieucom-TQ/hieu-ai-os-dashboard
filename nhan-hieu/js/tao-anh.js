(function(){
const TOUR_STEPS = [
  { selector: '#ta-tabs', title: '4 bước làm ảnh', text: 'Đi lần lượt: ① Chọn mẫu → ② Ảnh nền → ③ Nội dung chữ → ④ Kiểu chữ & màu. Bấm vào từng thẻ để chuyển, ảnh xem trước bên cạnh luôn hiện và đổi ngay.' },
  { selector: '#ta-canvas', title: 'Ảnh xem trước', text: 'Khung này luôn đứng yên khi bạn kéo xuống chỉnh. Chạm vào dòng chữ nào thì kéo dòng chữ đó đi chỗ khác; chạm ra ngoài thì kéo ảnh nền; lăn chuột hoặc chụm 2 ngón để thu phóng ảnh.' },
  { selector: '[data-action="download"]', title: 'Tải ảnh PNG', text: 'Ưng rồi thì bấm tải ảnh về máy, đăng ngay được.' },
];

const HANDLE_POSITIONS = [
  { key:'under', label:'Ngay dưới tiêu đề (mặc định)' },
  { key:'top-left', label:'Góc trên - bên trái' },
  { key:'top-center', label:'Trên cùng - giữa' },
  { key:'top-right', label:'Góc trên - bên phải' },
  { key:'bottom-left', label:'Góc dưới - bên trái' },
  { key:'bottom-center', label:'Dưới cùng - giữa' },
  { key:'bottom-right', label:'Góc dưới - bên phải' }
];

const TABS = [
  { key:'mau', label:'① Chọn mẫu' },
  { key:'nen', label:'② Ảnh nền' },
  { key:'noidung', label:'③ Nội dung' },
  { key:'kieu', label:'④ Kiểu chữ' },
];

const CANVAS_W = 1080, CANVAS_H = 1350;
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

// Bố cục chữ — vị trí/căn lề/kiểu nền, tổng hợp từ các mẫu Canva thực tế.
// 6 mẫu dưới lấy trực tiếp từ các template Canva thật của chị Quỳnh (link chị gửi 21/12, 7 trang —
// trang 1 là hướng dẫn dùng file, bỏ qua): bottom-center/top-center/quote-left/caption-bar đã có từ
// trước khớp đúng 4/6 mẫu (ảnh có chữ hook + handle). 2 mẫu mới thêm: plain-center (chữ nổi trực
// tiếp lên ảnh, KHÔNG có lớp mờ/thanh nền — mẫu "Sung túc về vật chất...") và listicle-dark (thẻ dài
// nền tối, tiêu đề + nội dung nhiều dòng kiểu liệt kê — mẫu "Điểm báo đầu năm..."). Mẫu còn lại (ảnh
// chụp màn hình thống kê/doanh thu ghép lên ảnh) KHÔNG đưa vào đây vì là ảnh chụp thật mỗi lần khác
// nhau, không phải bố cục lặp lại được.
const LAYOUTS = [
  { key:'bottom-center', shade:0.8, label:'Chữ dưới - căn giữa', desc:'Chữ đè lên ảnh, căn giữa phía dưới, nền mờ dần — giống mẫu ảnh thời trang/ảnh nói chuyện.', textPos:'bottom', align:'center', decor:'gradient-bottom' },
  { key:'top-center', shade:0.65, label:'Chữ trên - căn giữa', desc:'Chữ nằm phía trên ảnh, căn giữa — hợp ảnh có phần trên tối/rộng như ảnh bàn thờ, không gian, phong cảnh.', textPos:'top', align:'center', decor:'gradient-top' },
  { key:'quote-left', shade:0.55, label:'Trích dẫn - lề trái', desc:'Chữ lề trái có vạch nhấn bên cạnh, kiểu trích dẫn/quan điểm — giống mẫu ảnh triết lý, thông điệp sâu.', textPos:'middle', align:'left', decor:'accent-bar' },
  { key:'caption-bar', shade:0.9, label:'Thanh chú thích dưới', desc:'Thanh nền tối liền khối ở đáy ảnh, chữ nằm gọn trong đó — giống mẫu ảnh chân dung, phỏng vấn.', textPos:'bottom', align:'center', decor:'solid-bar' },
  { key:'plain-center', label:'Chữ nổi trực tiếp', desc:'Chữ in thẳng lên ảnh, không có lớp mờ hay thanh nền — hợp ảnh đã đủ tương phản (trời, ảnh chân dung sáng).', textPos:'middle', align:'center', decor:'none' },
  { key:'listicle-dark', shade:0.82, label:'Thẻ dài - nền tối', desc:'Cả thẻ nền tối (không bắt buộc có ảnh), tiêu đề lớn + nội dung nhiều dòng kiểu liệt kê — hợp bài dài, đầu năm, checklist, lời khuyên nhiều ý.', textPos:'middle', align:'center', decor:'card-list' },
];

// Font chữ — đều hỗ trợ tiếng Việt có dấu.
// 'anton' lấy đúng từ các template Canva thật của chị Quỳnh (21/12: kiểm bằng cách bấm vào chữ trong
// Canva, toolbar hiện đúng tên font "Anton" — dùng ở MỌI mẫu chữ-khối chị có, không phải Oswald như
// trước). 'bevietnam-black' (800) thêm cho mẫu "Tuyệt chiêu Dư Âm Cảm Xúc..." chị gửi sau đó — chữ
// tròn đậm, không viền/không tô màu từ khoá, chỉ IN HOA để nhấn.
const FONTS = [
  { key:'anton', label:'Chữ khối (giống mẫu Canva)', family:'Anton', weight:400 },
  { key:'bevietnam-black', label:'Tròn, rất đậm', family:'Be Vietnam Pro', weight:800 },
  { key:'playfair', label:'Thanh lịch', family:'Playfair Display', weight:800 },
  { key:'bevietnam', label:'Tròn, gần gũi', family:'Be Vietnam Pro', weight:700 },
];

// Màu nhấn — áp cho từ khoá tô nổi bật (**...**) và vạch trang trí. "Vàng cam" lấy đúng hex #FFC100
// từ chữ tô màu trong các template Canva thật (trước đây #FFC93C chỉ là màu gần đúng áng chừng).
const COLORS = [
  { key:'yellow', label:'Vàng cam', hex:'#FFC100' },
  { key:'pink', label:'Hồng', hex:'#FF7FAE' },
  { key:'blue', label:'Xanh dương', hex:'#4FC3F7' },
  { key:'orange', label:'Đỏ cam', hex:'#FF6B4A' },
  { key:'green', label:'Xanh lá', hex:'#8BD17C' },
];

// Tách theo **...** (tô màu nhấn) và __...__ (chữ nghiêng) — 2 dấu độc lập, bọc lồng nhau được
// (vd **__từ__**). Trạng thái bật/tắt được GIỮ xuyên qua các dòng Enter để đánh dấu kéo dài nhiều
// dòng không bị mất giữa chừng. Giữ nguyên chữ hoa/thường người dùng gõ.
function parseParagraphs(text){
  let highlight = false, italic = false;
  return String(text||'').split('\n').map(p => {
    const words = [];
    p.split(/(\*\*|__)/).forEach(part => {
      if(part === '**') highlight = !highlight;
      else if(part === '__') italic = !italic;
      else part.split(/\s+/).filter(Boolean).forEach(w => words.push({ text:w, highlight, italic }));
    });
    return words;
  });
}

// Chữ nghiêng đo/vẽ bằng font italic riêng (chiều rộng khác chữ thẳng) — nên mỗi từ phải đo đúng font của nó.
function makeFontOf(fontFamily, fontWeight, fontSize){
  return italic => `${italic ? 'italic ' : ''}${fontWeight} ${fontSize}px '${fontFamily}', sans-serif`;
}

function wrapWords(ctx, words, maxWidth, fontOf){
  ctx.font = fontOf(false);
  const spaceWidth = ctx.measureText(' ').width;
  const lines = [];
  let current = [];
  let currentWidth = 0;
  words.forEach(w => {
    ctx.font = fontOf(w.italic);
    const wWidth = ctx.measureText(w.text).width;
    const addWidth = current.length ? spaceWidth + wWidth : wWidth;
    if(currentWidth + addWidth > maxWidth && current.length){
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
function fitTitle(ctx, title, { maxWidth, maxHeight, baseFontSize, minFontSize, lineHeightRatio, fontFamily, fontWeight }){
  let fontSize = baseFontSize;
  let lines, lineHeight, fontOf;
  while(true){
    fontOf = makeFontOf(fontFamily, fontWeight, fontSize);
    lines = wrapTitle(ctx, title, maxWidth, fontOf);
    lineHeight = Math.round(fontSize * lineHeightRatio);
    const blockHeight = Math.max(lines.length, 1) * lineHeight;
    if(blockHeight <= maxHeight || fontSize <= minFontSize) break;
    fontSize -= 2;
  }
  return { fontSize, lineHeight, lines, fontOf };
}

// zoom>1 phóng to ảnh gốc (crop vùng nhỏ hơn), offsetX/offsetY (-1..1) dịch vùng crop đó sang
// trái/phải/lên/xuống trong phần dư ra sau khi zoom — để người dùng tự chỉnh đúng phần ảnh muốn
// lấy nét (mặt người, sản phẩm...) thay vì luôn bị crop cứng ở chính giữa.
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

function drawImageCover(ctx, img, x, y, w, h, transform){
  const zoom = Math.max(1, (transform && transform.zoom) || 1);
  const offsetX = (transform && transform.offsetX) || 0;
  const offsetY = (transform && transform.offsetY) || 0;
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let baseW, baseH;
  if(imgRatio > boxRatio){ baseH = img.height; baseW = baseH * boxRatio; }
  else { baseW = img.width; baseH = baseW / boxRatio; }
  const sw = baseW / zoom;
  const sh = baseH / zoom;
  const maxX = img.width - sw;
  const maxY = img.height - sh;
  const sx = Math.min(Math.max(0, (maxX / 2) * (1 + offsetX)), maxX);
  const sy = Math.min(Math.max(0, (maxY / 2) * (1 + offsetY)), maxY);
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawLines(ctx, lines, opts){
  ctx.font = opts.fontOf(false);
  const spaceWidth = ctx.measureText(' ').width;
  const lineWidth = line => line.reduce((sum,w,idx)=>{ ctx.font = opts.fontOf(w.italic); return sum + ctx.measureText(w.text).width + (idx>0?spaceWidth:0); }, 0);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  let maxLineW = 0;
  lines.forEach((line, i) => {
    const y = opts.startY + i * opts.lineHeight;
    const lw = lineWidth(line);
    if(lw > maxLineW) maxLineW = lw;
    let x = opts.align === 'center' ? opts.x - lw / 2 : opts.x;
    line.forEach(w => {
      ctx.font = opts.fontOf(w.italic);
      ctx.fillStyle = w.highlight ? opts.highlightColor : '#FFFFFF';
      ctx.fillText(w.text, x, y);
      x += ctx.measureText(w.text).width + spaceWidth;
    });
  });
  ctx.shadowBlur = 0;
  return maxLineW;
}

function paintDesignInner(cx, W, H, { pos, layoutKey, fontKey, colorKey, title, subtitle, body, handle, bgImage, imgZoom, imgOffsetX, imgOffsetY, textOffsetY, subtitleItalic, handleItalic, handlePos, shade }){
  const layout = LAYOUTS.find(l=>l.key===layoutKey) || LAYOUTS[0];
  const font = FONTS.find(f=>f.key===fontKey) || FONTS[0];
  const color = COLORS.find(c=>c.key===colorKey) || COLORS[0];
  const scale = W / CANVAS_W;
  const marginX = 64 * scale;
  const handleGap = 14 * scale;
  const isAccent = layout.decor === 'accent-bar';
  // Mặc định nghiêng như trước (mẫu Canva) — chỉ thẳng khi người dùng bỏ tích.
  const subStyle = subtitleItalic === false ? '' : 'italic ';
  const handleStyle = handleItalic === false ? '' : 'italic ';
  // Chữ ký (handle) có thể TÁCH khỏi khối chữ, đặt ở 1 trong 6 góc/cạnh ảnh (chị Quỳnh 22/12) —
  // 'under' (mặc định) giữ hành vi cũ: nằm ngay dưới tiêu đề.
  // Mỗi khối chữ (tiêu đề / tiêu đề phụ / chữ ký / nội dung) có độ dời RIÊNG so với vị trí mặc định của
  // mẫu — người dùng tự kéo từng khối trên ảnh xem trước (chị Quỳnh 22/12). Đơn vị dx/dy là đơn vị canvas
  // 1080 rộng nên nhân scale cho mọi kích thước vẽ. rects trả về để bắt đúng khối đang chạm.
  const P = pos || {};
  const off = k => ({ x: ((P[k] && P[k].dx) || 0) * scale, y: ((P[k] && P[k].dy) || 0) * scale });
  const rects = {};
  const setRect = (k, x, y, w, h) => { rects[k] = { x, y, w, h }; };
  const handleDetached = !!handlePos && handlePos !== 'under';
  // Độ đậm lớp nền tối: người dùng chỉnh được vì ảnh vốn đã tối thì nền đen đặc nhìn bí (chị Quỳnh 22/12).
  const shadeA = typeof shade === 'number' ? shade : (layout.shade != null ? layout.shade : 0);
  function drawHandleAt(pos, size){
    if(!handle || !handle.trim()) return;
    cx.font = `${handleStyle}500 ${size}px 'Be Vietnam Pro', sans-serif`;
    cx.fillStyle = '#FFFFFF';
    cx.shadowColor = 'rgba(0,0,0,0.6)'; cx.shadowBlur = 8*scale;
    const hw = cx.measureText(handle).width;
    const x = pos.endsWith('left') ? marginX : pos.endsWith('right') ? W - marginX - hw : W/2 - hw/2;
    const y = pos.startsWith('top') ? 46*scale + size : H - 46*scale;
    cx.fillText(handle, x, y);
    cx.shadowBlur = 0;
  }

  cx.clearRect(0,0,W,H);
  if(bgImage) drawImageCover(cx, bgImage, 0, 0, W, H, { zoom: imgZoom, offsetX: imgOffsetX, offsetY: imgOffsetY });
  else { cx.fillStyle = '#2F6F62'; cx.fillRect(0,0,W,H); }
  cx.textBaseline = 'alphabetic';

  // Thẻ dài - nền tối (mẫu "Điểm báo đầu năm..."): tự vẽ hết eyebrow/tiêu đề/nội dung rồi dừng, không
  // chạy chung với logic bottom/top/quote/caption-bar bên dưới (khác hẳn shape dữ liệu: 2 khối chữ cỡ
  // khác nhau thay vì 1 khối title + handle).
  if(layout.decor === 'card-list'){
    cx.fillStyle = bgImage ? `rgba(8,8,6,${shadeA})` : '#15130F';
    cx.fillRect(0,0,W,H);

    const padX = 72*scale, maxW = W - padX*2;
    const topPad = 64*scale, bottomPad = 56*scale;
    const eyebrowSize = Math.round(26*scale);

    // Dịch cả khối chữ lên/xuống theo "Vị trí chữ" (chị Quỳnh 21/12: tránh chữ đè lên mặt trong ảnh).
    let cursorY = Math.max(24*scale, topPad + (typeof textOffsetY === 'number' ? textOffsetY : 0) * H * 0.10);
    if(handle && handle.trim()){
      const oH = off('handle');
      cx.font = `${handleStyle}500 ${eyebrowSize}px 'Be Vietnam Pro', sans-serif`;
      cx.fillStyle = '#FFFFFF';
      const hw = cx.measureText(handle).width;
      cx.fillText(handle, W/2 - hw/2 + oH.x, cursorY + eyebrowSize*0.8 + oH.y);
      setRect('handle', W/2 - hw/2 + oH.x, cursorY + oH.y, hw, eyebrowSize*1.1);
      cursorY += eyebrowSize + 22*scale;
    }

    const titleFit = fitTitle(cx, title, {
      maxWidth: maxW, maxHeight: (H - topPad - bottomPad) * 0.42,
      baseFontSize: 46*scale, minFontSize: 24*scale, lineHeightRatio: 1.22,
      fontFamily: font.family, fontWeight: font.weight,
    });
    const titleStartY = cursorY + titleFit.fontSize*0.85;
    const oT = off('title');
    const tW = drawLines(cx, titleFit.lines, { fontOf: titleFit.fontOf, align:'center', x: W/2 + oT.x, startY: titleStartY + oT.y, lineHeight: titleFit.lineHeight, highlightColor: color.hex });
    setRect('title', W/2 + oT.x - tW/2, titleStartY + oT.y - titleFit.fontSize*0.85, tW, (titleFit.lines.length-1)*titleFit.lineHeight + titleFit.fontSize*1.1);
    cursorY = titleStartY + (titleFit.lines.length-1)*titleFit.lineHeight + titleFit.lineHeight*0.62 + 28*scale;

    const bodyFit = fitTitle(cx, body||'', {
      maxWidth: maxW, maxHeight: Math.max(H - bottomPad - cursorY, 24*scale),
      baseFontSize: 30*scale, minFontSize: 16*scale, lineHeightRatio: 1.45,
      fontFamily: 'Be Vietnam Pro', fontWeight: 500,
    });
    const bodyStartY = cursorY + bodyFit.fontSize*0.85;
    const oB = off('body');
    const bW = drawLines(cx, bodyFit.lines, { fontOf: bodyFit.fontOf, align:'center', x: W/2 + oB.x, startY: bodyStartY + oB.y, lineHeight: bodyFit.lineHeight, highlightColor: color.hex });
    if(body && body.trim()) setRect('body', W/2 + oB.x - bW/2, bodyStartY + oB.y - bodyFit.fontSize*0.85, bW, (bodyFit.lines.length-1)*bodyFit.lineHeight + bodyFit.fontSize*1.1);
    return { shiftRange: 0, rects };
  }

  const maxTextWidth = W - marginX*2 - (isAccent ? 24*scale : 0);
  const handleFontSize = Math.round((layout.decor==='solid-bar' ? 24 : 30) * scale);
  // Tiêu đề phụ — dòng riêng, TRẮNG + NGHIÊNG, nằm GIỮA khối tiêu đề chính và handle (chị Quỳnh
  // 2026-10-21: "có riêng 1 mục tiêu đề phụ luôn", không phải chỉnh màu handle như hiểu nhầm lần đầu).
  // Chỉ 1 dòng (không tự xuống dòng như tiêu đề chính) — cỡ chữ ở giữa tiêu đề chính và handle.
  const subtitleGap = 10 * scale;
  const subtitleFontSize = Math.round(handleFontSize * 1.2);
  const hasSubtitle = !!(subtitle && subtitle.trim());
  // Tổng khoảng trống cần chừa bên dưới khối tiêu đề chính — TRƯỚC đây chỉ tính riêng handle, giờ
  // cộng thêm tiêu đề phụ (nếu có) để mọi phép tính vùng/bố cục dưới đây tự động chừa đủ chỗ, không
  // bị đè lên nhau.
  const bottomExtra = (handleDetached ? 0 : handleFontSize + handleGap) + (hasSubtitle ? subtitleFontSize + subtitleGap : 0);

  // Vùng an toàn tối đa cho khối chữ theo từng bố cục (tỉ lệ theo chiều cao canvas).
  let zoneTop, zoneBottom, baseFontSize, minFontSize;
  if(layout.key === 'bottom-center'){ zoneTop = 0.40*H; zoneBottom = 0.86*H; baseFontSize = 58*scale; minFontSize = 24*scale; }
  else if(layout.key === 'top-center'){ zoneTop = 0.07*H; zoneBottom = 0.46*H; baseFontSize = 54*scale; minFontSize = 22*scale; }
  else if(layout.key === 'quote-left'){ zoneTop = 0.26*H; zoneBottom = 0.74*H; baseFontSize = 46*scale; minFontSize = 20*scale; }
  else if(layout.key === 'plain-center'){ zoneTop = 0.44*H; zoneBottom = 0.80*H; baseFontSize = 52*scale; minFontSize = 22*scale; }
  else { zoneTop = 0.60*H; zoneBottom = 0.97*H; baseFontSize = 44*scale; minFontSize = 18*scale; } // caption-bar

  const availableHeight = Math.max((zoneBottom - zoneTop) - bottomExtra, minFontSize*1.2);
  const { fontSize, lineHeight, lines, fontOf } = fitTitle(cx, title, {
    maxWidth: maxTextWidth, maxHeight: availableHeight,
    baseFontSize, minFontSize, lineHeightRatio: 1.2,
    fontFamily: font.family, fontWeight: font.weight,
  });
  const blockHeight = Math.max(lines.length,1) * lineHeight;

  // Dịch khối chữ lên/xuống trong đúng vùng an toàn đã tính cho bố cục này — "Vị trí chữ" (chị Quỳnh
  // 21/12: "nhỡ đâu chữ nó đè lên trên mặt mình thì làm thế nào?"). Giới hạn theo nửa khoảng trống còn
  // lại của vùng, để kéo hết cỡ cũng không đẩy chữ ra khỏi vùng an toàn hay đè lên handle/tiêu đề phụ.
  // Bỏ qua ở caption-bar (decor solid-bar) — khối chữ ở đó neo cứng theo thanh nền, dịch sẽ đẩy chữ ra
  // khỏi thanh.
  const textShiftRange = layout.decor === 'solid-bar' ? 0 : Math.max(0, ((zoneBottom - zoneTop) - blockHeight - bottomExtra) / 2);
  const textShift = (typeof textOffsetY === 'number' ? textOffsetY : 0) * textShiftRange;

  // startY = baseline của dòng đầu tiên.
  let startY;
  if(layout.textPos === 'bottom') startY = (zoneBottom - bottomExtra) - (lines.length-1)*lineHeight + textShift;
  else if(layout.textPos === 'top') startY = zoneTop + fontSize*0.85 + textShift;
  else startY = zoneTop + ((zoneBottom - zoneTop) - blockHeight)/2 + fontSize*0.75 + textShift;

  if(layout.decor === 'gradient-bottom'){
    const gradStart = H * 0.42;
    const grad = cx.createLinearGradient(0, gradStart, 0, H);
    grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, `rgba(0,0,0,${shadeA})`);
    cx.fillStyle = grad; cx.fillRect(0, gradStart, W, H - gradStart);
  } else if(layout.decor === 'gradient-top'){
    const gradEnd = H * 0.48;
    const grad = cx.createLinearGradient(0, 0, 0, gradEnd);
    grad.addColorStop(0, `rgba(0,0,0,${shadeA})`); grad.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = grad; cx.fillRect(0, 0, W, gradEnd);
  } else if(layout.decor === 'solid-bar' || layout.decor === 'accent-bar'){
    // Đo CHÍNH XÁC chiều cao nội dung (từ đỉnh dòng đầu đến đáy handle) rồi vẽ nền ôm quanh đó với
    // đệm đều 4 phía. Trước đây thanh dưới neo chữ sát đáy với chiều cao tối thiểu cố định (chữ lệch
    // xuống, trên trống), còn khung trích dẫn chỉ ôm vừa tiêu đề (handle/tiêu đề phụ nằm ngoài, sát mép).
    const capAscent = fontSize*0.85;
    const lastToNext = (lines.length-1)*lineHeight + lineHeight*0.62; // từ baseline dòng đầu tới dòng phụ kế tiếp
    let contentHeight;
    if(!handleDetached) contentHeight = capAscent + lastToNext + (hasSubtitle ? subtitleFontSize + subtitleGap : 0) + handleFontSize*0.3;
    else if(hasSubtitle) contentHeight = capAscent + lastToNext + subtitleFontSize*0.3;
    else contentHeight = capAscent + (lines.length-1)*lineHeight + fontSize*0.25;
    // Chữ ký đặt ở cạnh dưới + thanh chú thích: chừa hẳn 1 hàng riêng trong thanh để không đè lên tiêu đề.
    const reserveBottomHandle = handleDetached && handlePos.startsWith('bottom') && layout.decor === 'solid-bar' && handle && handle.trim();
    if(reserveBottomHandle) contentHeight += handleFontSize + 22*scale;
    if(layout.decor === 'solid-bar'){
      const padding = 40*scale;
      const barHeight = contentHeight + padding*2;
      cx.fillStyle = `rgba(10,12,10,${shadeA})`;
      cx.fillRect(0, H - barHeight, W, barHeight);
      startY = H - barHeight + padding + capAscent;

    } else {
      const padY = 34*scale, padLeft = 34*scale, padRight = 28*scale;
      const boxTop = startY - capAscent - padY + off('title').y;
      const boxHeight = contentHeight + padY*2;
      const boxLeft = marginX - padLeft + off('title').x;
      cx.fillStyle = `rgba(8,10,8,${shadeA})`;
      cx.fillRect(boxLeft, boxTop, (marginX + maxTextWidth + padRight) - boxLeft, boxHeight);
      cx.fillStyle = color.hex;
      cx.fillRect(boxLeft, boxTop, 8*scale, boxHeight);
    }
  }

  const alignX = layout.align === 'center' ? W/2 : marginX;
  const oT = off('title');
  const tW = drawLines(cx, lines, { fontOf, align: layout.align, x: alignX + oT.x, startY: startY + oT.y, lineHeight, highlightColor: color.hex });
  setRect('title', (layout.align === 'center' ? alignX - tW/2 : alignX) + oT.x, startY + oT.y - fontSize*0.85, tW, (lines.length-1)*lineHeight + fontSize*1.1);

  const lastLineBaseline = startY + (lines.length-1)*lineHeight;
  let cursorY = lastLineBaseline + lineHeight*0.62;

  if(hasSubtitle){
    cx.font = `${subStyle}600 ${subtitleFontSize}px 'Be Vietnam Pro', sans-serif`;
    cx.fillStyle = '#FFFFFF';
    cx.shadowColor = 'rgba(0,0,0,0.5)'; cx.shadowBlur = 6*scale;
    const oS = off('subtitle');
    const sw = cx.measureText(subtitle).width;
    const sx = (layout.align === 'center' ? W/2 - sw/2 : alignX) + oS.x;
    cx.fillText(subtitle, sx, cursorY + oS.y);
    setRect('subtitle', sx, cursorY + oS.y - subtitleFontSize*0.9, sw, subtitleFontSize*1.2);
    cursorY += subtitleFontSize + subtitleGap;
  }

  const paintInfo = { shiftRange: textShiftRange, rects };
  if(handleDetached){ drawHandleAt(handlePos, handleFontSize); return paintInfo; }

  cx.font = `${handleStyle}500 ${handleFontSize}px 'Be Vietnam Pro', sans-serif`;
  cx.fillStyle = '#FFFFFF';
  cx.shadowColor = 'rgba(0,0,0,0.5)'; cx.shadowBlur = 6*scale;
  const oH = off('handle');
  const hw = cx.measureText(handle).width;
  const hx = (layout.align === 'center' ? W/2 - hw/2 : alignX) + oH.x;
  cx.fillText(handle, hx, cursorY + oH.y);
  if(handle && handle.trim()) setRect('handle', hx, cursorY + oH.y - handleFontSize*0.9, hw, handleFontSize*1.2);
  cx.shadowBlur = 0;
  return paintInfo;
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
  const state = { bgImage:null, bgImageDataUrl:null, layout:'bottom-center', font:'anton', color:'yellow', title:pendingTitle || DEMO_TITLE, subtitle:'', body:'', handle:DEMO_HANDLE, size:'doc',
    imgZoom:1, imgOffsetX:0, imgOffsetY:0, textOffsetY:0, subtitleItalic:true, handleItalic:true, handlePos:'under', shade:null, tab:'mau', pos:{}, activeKey:null, titleSavedAsHook:false };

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
      subtitleItalic: state.subtitleItalic, handleItalic: state.handleItalic, handlePos: state.handlePos, shade: state.shade,
    });
  }

  function sizeObj(){ return SIZES.find(s=>s.key===state.size) || SIZES[1]; }

  function draw(){ container.innerHTML = html(); bind(); ensureFontsThenPaint(); }

  async function ensureFontsThenPaint(){
    try{ await Promise.all([
      document.fonts.load("400 50px 'Anton'"),
      document.fonts.load("800 50px 'Playfair Display'"),
      document.fonts.load("700 50px 'Be Vietnam Pro'"),
      document.fonts.load("800 50px 'Be Vietnam Pro'"),
    ]); } catch(e){}
    paintAll();
  }

  function pickerRow(title, items, activeKey, dataAttr, renderSwatch){
    return `
      ${title ? `<label style="display:block;font-size:14.5px;font-weight:700;color:var(--ink);margin:18px 0 8px;">${esc(title)}</label>` : ''}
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
      <button type="button" class="btn-ghost btn btn-sm" data-fmt="__" data-target="${targetId}" style="font-style:italic;font-weight:600;">I Nghiêng</button>
      <span style="font-size:13px;color:var(--ink-soft);">Bôi đen chữ rồi bấm. Chữ không bôi = thẳng, trắng.</span>
    </div>`;
  }

  function lbl(t, extra){ return `<label style="display:block;font-size:14.5px;font-weight:700;color:var(--ink);margin:18px 0 6px;${extra||''}">${t}</label>`; }
  function hint(t){ return `<div style="font-size:14px;color:var(--ink-soft);margin-bottom:8px;line-height:1.5;">${t}</div>`; }
  function nextBtn(){
    const i = TABS.findIndex(t=>t.key===state.tab);
    const nx = TABS[i+1];
    return nx ? `<div style="margin-top:22px;text-align:right;"><button class="btn btn-sm" data-tab="${nx.key}">Tiếp: ${esc(nx.label.slice(2))} →</button></div>` : '';
  }
  function layoutDefaultShade(){ const l = LAYOUTS.find(x=>x.key===state.layout); return l && l.shade != null ? l.shade : null; }

  function tabNen(){ return `
    ${lbl('Ảnh nền','margin-top:0;')}
    <input type="file" accept="image/*" id="ta-upload">
    ${state.bgImage ? `
      ${hint('Kéo ảnh nền ngay trên ảnh xem trước để dời; lăn chuột hoặc chụm 2 ngón để phóng to/thu nhỏ.')}
      <span style="display:inline-block;font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="reset-image-transform">Đặt lại vị trí và cỡ ảnh nền</span>
    ` : hint('Chưa có ảnh thì ảnh sẽ nền xanh trơn. Tải ảnh thật hoặc ảnh AI của bạn lên để làm nền.')}
    ${nextBtn()}`; }

  function tabNoiDung(){ return `
    ${lbl('Tiêu đề chính','margin-top:0;')}
    ${hint('Bôi đen chữ rồi bấm nút: chữ nào <b>tô màu</b>, chữ nào <i>nghiêng</i>, còn lại thẳng và trắng.')}
    ${fmtBar('ta-title')}
    <textarea id="ta-title" style="min-height:90px;">${esc(state.title)}</textarea>
    <div style="margin-top:6px;">
      <button class="btn-ghost btn btn-sm" data-action="save-title-as-hook" ${state.titleSavedAsHook?'disabled':''}>${state.titleSavedAsHook?'Đã lưu vào Kho Hook ✓':'Lưu tiêu đề này vào Kho Hook'}</button>
    </div>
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
    <div style="margin-top:16px;padding:12px 14px;background:var(--accent-soft,#f3efe6);border-radius:10px;font-size:14px;line-height:1.5;">👆 Muốn đặt chữ ở đâu thì <b>chạm giữ vào chính dòng chữ đó trên ảnh xem trước rồi kéo</b> — tiêu đề, tiêu đề phụ, chữ ký đều kéo riêng được. Chạm ra chỗ không có chữ thì kéo ảnh nền.
      <div><span style="display:inline-block;margin-top:6px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="reset-text-pos">Đặt lại vị trí các chữ</span></div></div>
    ${nextBtn()}`; }

  function tabMau(){
    const def = layoutDefaultShade();
    const shadeNow = state.shade != null ? state.shade : def;
    return `
    ${lbl('Chọn mẫu','margin-top:0;')}
    ${pickerRow('', LAYOUTS, state.layout, 'layout', (it, active)=>`
      <canvas class="ta-thumb-layout" data-thumb-layout="${it.key}" width="160" height="${Math.round(160*sizeObj().h/CANVAS_W)}"
        style="width:112px;height:auto;border-radius:8px;border:2px solid ${active?'var(--accent)':'var(--line)'};display:block;"></canvas>
    `)}
    ${hint(esc((LAYOUTS.find(l=>l.key===state.layout)||{}).desc||''))}
    ${lbl('Kích thước ảnh')}
    <div class="chips" style="margin-top:0;">
      ${SIZES.map(s=>`<div class="chip ${state.size===s.key?'selected':''}" data-size="${s.key}">${esc(s.label)}</div>`).join('')}
    </div>
    ${def!=null ? `
      ${lbl('Độ đậm của nền tối')}
      ${hint('Ảnh đã tối sẵn thì kéo nhạt bớt cho đỡ đen xì; ảnh sáng thì kéo đậm để chữ nổi.')}
      <div style="display:flex;align-items:center;gap:12px;"><input type="range" id="ta-shade" min="0" max="1" step="0.05" value="${shadeNow}" style="flex:1;"><span id="ta-shade-pct" style="font-size:14px;color:var(--ink-soft);min-width:42px;text-align:right;">${Math.round(shadeNow*100)}%</span></div>
      <span style="display:inline-block;margin-top:6px;font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="reset-shade">Về mức gợi ý (${Math.round(def*100)}%)</span>
    ` : ''}
    ${nextBtn()}`; }

  function tabKieu(){ return `
    ${pickerRow('Kiểu chữ (font)', FONTS, state.font, 'font', (it, active)=>`
      <canvas class="ta-thumb-font" data-thumb-font="${it.key}" width="150" height="60"
        style="width:100px;height:auto;border-radius:8px;border:2px solid ${active?'var(--accent)':'var(--line)'};display:block;background:#1E2420;"></canvas>
    `)}
    ${pickerRow('Màu nhấn', COLORS, state.color, 'color', (it, active)=>`
      <div style="width:36px;height:36px;border-radius:50%;background:${it.hex};border:3px solid ${active?'var(--ink)':'var(--line)'};"></div>
    `)}`; }

  function html(){
    const body = state.tab==='mau' ? tabMau() : state.tab==='nen' ? tabNen() : state.tab==='noidung' ? tabNoiDung() : tabKieu();
    return `
      <span class="tour-trigger" id="ta-start-tour">❓ Hướng dẫn</span>
      <div class="page-head"><div style="display:flex;align-items:center;gap:14px;">${pageIconHtml('tao-anh')}<h1>Tạo Ảnh Thương Hiệu</h1></div><p>Làm ảnh có chữ để đăng content — đi 4 bước, ảnh xem trước luôn hiện bên cạnh.</p></div>
      <div class="ta-layout">
        <div class="card ta-panel">
          <div class="ta-tabs" id="ta-tabs">
            ${TABS.map(t=>`<div class="ta-tab ${state.tab===t.key?'active':''}" data-tab="${t.key}">${esc(t.label)}</div>`).join('')}
          </div>
          <div class="ta-tabbody">${body}</div>
          <div class="btn-row ta-dl-mobile"><button class="btn" data-action="download">Tải ảnh PNG</button></div>
        </div>
        <div class="ta-preview">
          <canvas id="ta-canvas" width="${CANVAS_W}" height="${sizeObj().h}" style="width:340px;max-width:80vw;height:auto;aspect-ratio:${CANVAS_W}/${sizeObj().h};touch-action:none;cursor:grab;border-radius:12px;border:1px solid var(--line);background:#ddd;box-shadow:0 6px 24px rgba(0,0,0,.12);"></canvas>
          <div class="ta-hint" style="font-size:12.5px;color:var(--ink-soft);margin:6px 0 10px;text-align:center;line-height:1.45;">Chạm vào chữ nào kéo chữ đó. Chạm ra ngoài chữ để kéo ảnh nền. Lăn chuột hoặc chụm 2 ngón để phóng to/thu nhỏ ảnh.</div>
          <button class="btn ta-dl-desktop" data-action="download" style="width:100%;">Tải ảnh PNG</button>
        </div>
      </div>
    `;
  }

  function imgTransform(){ return { imgZoom: state.imgZoom, imgOffsetX: state.imgOffsetX, imgOffsetY: state.imgOffsetY }; }

  function paintAll(){
    const main = container.querySelector('#ta-canvas');
    if(main){ const info = paintDesign(main.getContext('2d'), CANVAS_W, sizeObj().h, { layoutKey: state.layout, fontKey: state.font, colorKey: state.color, title: state.title, subtitle: state.subtitle, body: state.body, handle: state.handle, bgImage: state.bgImage, pos: state.pos, activeKey: state.activeKey, subtitleItalic: state.subtitleItalic, handleItalic: state.handleItalic, handlePos: state.handlePos, shade: state.shade, ...imgTransform() }); state.rects = (info && info.rects) || {}; }

    container.querySelectorAll('.ta-thumb-layout').forEach(c=>{
      const key = c.getAttribute('data-thumb-layout');
      paintDesign(c.getContext('2d'), c.width, c.height, { layoutKey: key, fontKey: state.font, colorKey: state.color, title: DEMO_TITLE, body: DEMO_BODY, handle: DEMO_HANDLE, bgImage: state.bgImage, ...imgTransform() });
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
    const shadeInput = container.querySelector('#ta-shade');
    if(shadeInput) shadeInput.oninput = () => {
      state.shade = Number(shadeInput.value);
      const pct = container.querySelector('#ta-shade-pct'); if(pct) pct.textContent = Math.round(state.shade*100)+'%';
      paintAll(); persistDraft();
    };
    const resetShade = container.querySelector('[data-action="reset-shade"]');
    if(resetShade) resetShade.onclick = () => { state.shade = null; draw(); persistDraft(); };
    const handlePosSel = container.querySelector('#ta-handle-pos');
    if(handlePosSel) handlePosSel.onchange = () => { state.handlePos = handlePosSel.value; paintAll(); persistDraft(); };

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
    const resetTransformBtn = container.querySelector('[data-action="reset-image-transform"]');
    if(resetTransformBtn) resetTransformBtn.onclick = () => { state.imgZoom = 1; state.imgOffsetX = 0; state.imgOffsetY = 0; draw(); persistDraft(); };


    container.querySelectorAll('[data-size]').forEach(el=>{ el.onclick = () => { state.size = el.getAttribute('data-size'); draw(); persistDraft(); }; });
    container.querySelectorAll('[data-layout]').forEach(el=>{ el.onclick = () => { state.layout = el.getAttribute('data-layout'); state.shade = null; draw(); persistDraft(); }; });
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

    container.querySelectorAll('[data-fmt]').forEach(btn => {
      btn.onmousedown = e => e.preventDefault(); // giữ vùng bôi đen trong ô, không bị mất khi bấm nút
      btn.onclick = () => {
        const ta = container.querySelector('#' + btn.getAttribute('data-target'));
        if(!ta) return;
        const m = btn.getAttribute('data-fmt');
        const a = ta.selectionStart, b = ta.selectionEnd;
        if(a === b){ ta.focus(); return; }
        const v = ta.value, sel = v.slice(a, b);
        let nv, na, nb;
        if(sel.startsWith(m) && sel.endsWith(m) && sel.length >= m.length*2){ nv = v.slice(0,a) + sel.slice(m.length, -m.length) + v.slice(b); na = a; nb = b - m.length*2; }
        else if(v.slice(a-m.length, a) === m && v.slice(b, b+m.length) === m){ nv = v.slice(0,a-m.length) + sel + v.slice(b+m.length); na = a - m.length; nb = b - m.length; }
        else { nv = v.slice(0,a) + m + sel + m + v.slice(b); na = a + m.length; nb = b + m.length; }
        ta.value = nv; ta.focus(); ta.setSelectionRange(na, nb);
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

    container.querySelectorAll('[data-action="download"]').forEach(downloadBtn => downloadBtn.onclick = () => {
      const canvas = container.querySelector('#ta-canvas');
      if(navigator.canShare){
        // Máy có hỗ trợ Web Share API (chủ yếu mobile) — mở đúng bảng chia sẻ "Lưu ảnh" của hệ điều
        // hành. Cần toBlob (bất đồng bộ) để tạo File, nhưng share() trên mobile vẫn tôn trọng thao
        // tác bấm dù có độ trễ nhỏ này.
        canvas.toBlob(async (blob) => {
          if(!blob) return;
          const file = new File([blob], 'anh-thuong-hieu.png', { type:'image/png' });
          if(navigator.canShare({ files:[file] })){
            try{ await navigator.share({ files:[file], title:'Ảnh thương hiệu' }); return; }
            catch(e){ if(e && e.name==='AbortError') return; }
          }
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.download = 'anh-thuong-hieu.png';
          a.href = url;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(()=>URL.revokeObjectURL(url), 30000);
        }, 'image/png');
      } else {
        // Desktop (không có Share API) — tải bằng toDataURL, ĐỒNG BỘ và bấm ngay trong cùng 1 lúc
        // với thao tác click của người dùng. Trước đây dùng toBlob (bất đồng bộ) rồi mới a.click()
        // trong callback — một số trình duyệt desktop (đặc biệt Safari) coi thao tác bấm đã "hết
        // hạn" sau khoảng trễ bất đồng bộ đó và ÂM THẦM chặn tải xuống, không báo lỗi gì cả.
        const dataUrl = canvas.toDataURL('image/png');
        const a = document.createElement('a');
        a.download = 'anh-thuong-hieu.png';
        a.href = dataUrl;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    });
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
        handlePos: draft.handlePos || state.handlePos,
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
