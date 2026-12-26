// 2026-09-10, chị Quỳnh báo "mấy phần bình luận với đẩy bài ko copy được full câu mà chỉ copy đc dòng
// đầu tiên thui" — nguyên nhân thật: esc() trước đây KHÔNG escape dấu ngoặc kép ("), trong khi hầu hết
// mọi nơi trong app dùng esc() để chèn giá trị vào TRONG thuộc tính HTML bọc bởi "..." (vd
// data-copy-value="${esc(value)}"). Hễ nội dung AI sinh ra có 1 dấu " (rất hay gặp ở bình luận/CTA
// tự nhiên, người viết hay trích dẫn/nhấn mạnh bằng ngoặc kép) là trình duyệt hiểu nhầm đó là dấu đóng
// thuộc tính — mọi ký tự SAU dấu " đó bị cắt mất khỏi thuộc tính, nên copy ra chỉ còn đúng phần trước
// dấu " (thường trông như "chỉ 1 dòng"). Escape thêm " -> &quot; (và ' -> &#39; luôn cho an toàn, dù
// codebase hiện chỉ dùng ngoặc kép cho thuộc tính) để sửa TẬN GỐC cho MỌI nơi dùng esc(), không riêng
// gì phần bình luận/đẩy bài.
function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// Phóng to 1 ảnh minh hoạ nhỏ (VD ảnh mẫu ở Dạng Content) thành lightbox toàn màn hình — dùng
// chung cho mọi module cần xem ảnh rõ hơn, đóng bằng cách bấm ra ngoài hoặc nhấn Esc.
function openImageLightbox(src, alt){
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,24,20,.88);display:flex;align-items:center;justify-content:center;padding:24px;cursor:zoom-out;';
  overlay.innerHTML = `<img src="${esc(src)}" alt="${esc(alt||'')}" style="max-width:100%;max-height:100%;border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.4);">`;
  function close(){ overlay.remove(); document.removeEventListener('keydown', onKey); }
  function onKey(e){ if(e.key==='Escape') close(); }
  overlay.onclick = close;
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
}

// Popup xác nhận trước khi xoá dữ liệu đã lưu — rõ ràng, khó bấm nhầm hơn kiểu "bấm 2 lần" trước
// đây. Trả về Promise<boolean> — true nếu người dùng bấm xác nhận, false nếu huỷ/bấm ra ngoài/Esc.
function confirmModal(message, confirmLabel){
  return new Promise((resolve)=>{
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,24,20,.7);display:flex;align-items:center;justify-content:center;padding:20px;';
    overlay.innerHTML = `
      <div style="background:#fff;border-radius:14px;max-width:360px;width:100%;padding:22px;box-shadow:0 12px 40px rgba(0,0,0,.4);text-align:center;" onclick="event.stopPropagation();">
        <div style="font-size:16.5px;line-height:1.6;color:var(--ink);margin-bottom:20px;">${esc(message)}</div>
        <div style="display:flex;gap:10px;justify-content:center;">
          <span class="btn-ghost btn btn-sm" data-confirm-cancel="1">Huỷ</span>
          <button class="btn btn-sm" style="background:var(--danger);" data-confirm-ok="1">${esc(confirmLabel||'Xác nhận xoá')}</button>
        </div>
      </div>
    `;
    function close(result){ overlay.remove(); document.removeEventListener('keydown', onKey); resolve(result); }
    function onKey(e){ if(e.key==='Escape') close(false); }
    overlay.onclick = ()=>close(false);
    overlay.querySelector('[data-confirm-cancel]').onclick = ()=>close(false);
    overlay.querySelector('[data-confirm-ok]').onclick = ()=>close(true);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
  });
}

// Xem nhanh nội dung đầy đủ 1 bài đã lưu (VD từ ô đã xếp lịch) mà không cần rời khỏi trang hiện
// tại — có nút copy để tiện dán đi làm ảnh/đăng ngay. Đóng bằng bấm ra ngoài hoặc Esc.
function openTextModal(title, body, imageDataUrl){
  const overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(20,24,20,.7);display:flex;align-items:center;justify-content:center;padding:20px;';
  overlay.innerHTML = `
    <div style="background:#fff;border-radius:14px;max-width:560px;width:100%;max-height:85vh;display:flex;flex-direction:column;box-shadow:0 12px 40px rgba(0,0,0,.4);" onclick="event.stopPropagation();">
      <div style="padding:18px 20px 12px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
        <h3 style="margin:0;font-size:17px;">${esc(title||'Bài viết')}</h3>
        <span data-close-text-modal="1" style="cursor:pointer;color:var(--ink-soft);font-size:20px;line-height:1;">&times;</span>
      </div>
      <div style="padding:16px 20px;overflow-y:auto;">
        ${imageDataUrl?`<img src="${imageDataUrl}" alt="Ảnh AI tạo cho bài này" style="width:100%;border-radius:10px;margin-bottom:14px;display:block;">`:''}
        <div style="white-space:pre-line;font-size:16px;line-height:1.7;">${esc(body||'')}</div>
      </div>
      <div style="padding:12px 20px;border-top:1px solid var(--line);display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-sm" data-copy-text-modal="1">Copy nội dung</button>
        ${title?`<span class="btn-ghost btn btn-sm" data-copy-title-modal="1">Copy tiêu đề</span>`:''}
        ${imageDataUrl?`<span class="btn-ghost btn btn-sm" data-download-img-modal="1">Tải ảnh xuống</span>`:''}
        ${imageDataUrl?`<span class="btn-ghost btn btn-sm" data-edit-img-modal="1">Sửa ảnh này →</span>`:''}
      </div>
    </div>
  `;
  function close(){ overlay.remove(); document.removeEventListener('keydown', onKey); }
  function onKey(e){ if(e.key==='Escape') close(); }
  overlay.onclick = close;
  overlay.querySelector('[data-close-text-modal]').onclick = close;
  const copyBtn = overlay.querySelector('[data-copy-text-modal]');
  copyBtn.onclick = async ()=>{
    try{ await navigator.clipboard.writeText(body||''); copyBtn.textContent = 'Đã copy ✓'; setTimeout(()=>{ copyBtn.textContent = 'Copy nội dung'; }, 1500); } catch(e){}
  };
  const copyTitleBtn = overlay.querySelector('[data-copy-title-modal]');
  if(copyTitleBtn) copyTitleBtn.onclick = async ()=>{
    try{ await navigator.clipboard.writeText(title||''); copyTitleBtn.textContent = 'Đã copy ✓'; setTimeout(()=>{ copyTitleBtn.textContent = 'Copy tiêu đề'; }, 1500); } catch(e){}
  };
  // Tải ảnh AI đã tạo cho bài này (2026-09-03, chị Quỳnh: "cho mình được sửa với tải về") — cùng
  // khuôn Web Share/`<a download>` đã dùng ở tao-anh.js, chỉ khác imageDataUrl ở đây ĐÃ SẴN là data
  // URL (lấy thẳng từ posts.image_data), không cần bước canvas.toDataURL() như bên đó.
  const downloadImgBtn = overlay.querySelector('[data-download-img-modal]');
  if(downloadImgBtn) downloadImgBtn.onclick = () => {
    const filename = 'bai-viet-' + Date.now() + '.jpg';
    if(navigator.canShare){
      fetch(imageDataUrl).then(r=>r.blob()).then(async (blob)=>{
        const file = new File([blob], filename, { type: blob.type || 'image/jpeg' });
        if(navigator.canShare({ files:[file] })){
          try{ await navigator.share({ files:[file], title: title||'Ảnh bài viết' }); return; }
          catch(e){ if(e && e.name==='AbortError') return; }
        }
        const a = document.createElement('a');
        a.download = filename; a.href = imageDataUrl;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      });
    } else {
      const a = document.createElement('a');
      a.download = filename; a.href = imageDataUrl;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
    }
  };
  // "Sửa ảnh này" (2026-09-03, chị Quỳnh) — ảnh AI đã in sẵn chữ lên nền, không tách được lớp riêng
  // để sửa tại chỗ, nên hướng đã chốt là mở sang Tạo Ảnh Thương Hiệu, dùng thẳng ảnh này làm ẢNH NỀN
  // để tự gõ/chỉnh chữ mới đè lên (coi như làm lại từ ảnh cũ). Xem window.PendingImageBg ở tao-anh.js.
  const editImgBtn = overlay.querySelector('[data-edit-img-modal]');
  if(editImgBtn) editImgBtn.onclick = () => {
    window.PendingImageBg = imageDataUrl;
    if(title) window.PendingImageTitle = title;
    location.hash = 'tao-anh';
    close();
  };
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
}

// Escape rồi in đậm các đoạn được AI bọc trong **...** — dùng cho các đoạn giải thích dài
// để nhấn từ khoá quan trọng, đỡ phải đọc hết cả đoạn mới nắm được ý chính.
function escBold(s){
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
}

// Một số bản định vị cũ lưu "kết luận định vị" dạng cả đoạn dài nhiều câu dính liền nhau
// (trước khi siết prompt chỉ còn đúng 1 câu) — tách xuống dòng theo từng câu cho dễ đọc.
// AI đôi khi hiểu nhầm chỉ dẫn "xuống dòng bằng \n\n" theo nghĩa đen và in ra 4 ký tự
// \, n, \, n thay vì 1 dòng mới thật — chuẩn hoá về xuống dòng thật trước khi tách câu.
function breakSentences(s){
  const str = String(s==null?'':s).replace(/\\n+/g, '\n\n');
  return str.replace(/([.!?]['"'"”]?)\s+(?=[A-ZÀ-Ỹ"'"“])/g, '$1\n\n');
}

// Lấy đúng câu đầu tiên — dùng khi cần hiển thị ngắn gọn dạng tiêu đề (vd bản cũ dài nhiều câu).
function firstSentence(s){
  const str = String(s==null?'':s).trim();
  const m = /^[^.!?]*[.!?]/.exec(str);
  return m ? m[0].trim() : str;
}

// Rút gọn nội dung dài cho danh sách duyệt nhanh (vd "Bài đã viết") — không hiện nguyên cả bài,
// tránh trang dài lê thê, người dùng bấm vào mới cần xem đủ (qua Lịch Đăng/chỉnh sửa).
function excerpt(s, maxLen){
  const str = String(s==null?'':s).trim();
  if(str.length <= maxLen) return str;
  return str.slice(0, maxLen).trim() + '…';
}

// PushManager.subscribe() cần applicationServerKey dạng Uint8Array, nhưng VAPID public key ta có
// là chuỗi base64url — chuyển đổi qua lại theo đúng chuẩn (thêm padding '=' bị chuẩn base64url bỏ,
// đổi -/_ về +//). Dùng chung cho tai-khoan.js lúc bật thông báo.
function urlBase64ToUint8Array(base64String){
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for(let i = 0; i < rawData.length; i++) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

function fmtDate(d){
  const dt = (d instanceof Date) ? d : new Date(d);
  return dt.toLocaleDateString('vi-VN', { weekday:'short', day:'2-digit', month:'2-digit' });
}

function isoDate(d){
  const dt = (d instanceof Date) ? d : new Date(d);
  const tzOffset = dt.getTimezoneOffset() * 60000;
  return new Date(dt - tzOffset).toISOString().slice(0,10);
}

// "chỗ nào cũng làm theo quy tắc đó... quy tắc chung cho toàn bộ các app làm sau này" (chị Quỳnh
// 2026-09-04) — RÚT GỌN mặc định + "Đọc thêm" mới xổ hết, dùng CHUNG cho MỌI khối nội dung dài trong
// TOÀN BỘ app (không riêng 1 trang) — cùng cơ chế excerpt()+toggle đã chứng minh ổn ở kho-content.js/
// kho-hook.js (contentBodyHtml/data-toggle-full/expandedIds Set), viết thành 1 hàm DÙNG CHUNG ở đây
// (util.js, global, không module-scoped) để module khác gọi được thay vì tự viết lại logic riêng.
// rawText: text THÔ (không HTML) — quyết định có cần cắt hay không (>maxLen) VÀ dùng để cắt khi thu
// gọn. renderFn(text): nơi gọi tự quyết định render đoạn text đó ra HTML thế nào (escBold+breakSentences
// cho đoạn văn dài, esc() thường cho text đơn giản...) — hàm này không tự áp 1 kiểu render cố định.
// expandedIds: 1 Set do module gọi tự giữ trong state riêng của nó (mỗi module 1 Set độc lập) — bấm
// "Đọc thêm"/"Thu gọn" chỉ cần add/delete đúng key rồi vẽ lại, xem ví dụ bind() ở dinh-vi.js.
function collapsibleTextHtml(key, rawText, expandedIds, renderFn, maxLen){
  const text = String(rawText||'');
  const isExpanded = expandedIds.has(key);
  const preview = excerpt(text, maxLen || 220);
  const needsToggle = text.length > preview.length;
  const shown = isExpanded ? text : preview;
  const toggle = needsToggle
    ? `<span data-toggle-full="${esc(key)}" style="display:inline-block;margin-top:6px;color:var(--accent);font-size:14px;font-weight:600;cursor:pointer;">${isExpanded?'Thu gọn ↑':'Đọc thêm →'}</span>`
    : '';
  return `${renderFn(shown)}${toggle}`;
}

// Y HỆT currentCycleKey() ở api/_lib/quota-cycle.js (server) — PHẢI giữ đúng công thức giống nhau,
// xem giải thích đầy đủ ở file đó. "tính theo tháng kể từ ngày người dùng đăng ký chứ không phải
// theo tháng trên lịch" (chị Quỳnh 2026-09-01) — paid_ai_month đổi từ chuỗi tháng lịch 'YYYY-MM'
// sang chỉ số chu kỳ 30 ngày kể từ profiles.created_at, mỗi user có mốc reset riêng.
function currentCycleKey(createdAtIso){
  const createdAt = new Date(createdAtIso).getTime();
  const days = Math.floor((Date.now() - createdAt) / 86400000);
  return String(Math.max(0, Math.floor(days / 30)));
}

// Mốc neo ĐÚNG cho chu kỳ trả phí của 1 profile — first_paid_at (mốc bắt đầu trả phí) nếu có, fallback
// created_at cho ai chưa từng trả phí hoặc trả phí TỪ TRƯỚC KHI cột first_paid_at tồn tại (null trong
// DB). "tính cho họ từ thời điểm họ nâng cấp chứ không phải từ thời điểm đăng ký" (chị Quỳnh
// 2026-09-07) — dùng hàm này ở MỌI nơi gọi currentCycleKey()/currentCycleRangeLabel() thay vì tự viết
// "p.first_paid_at || p.created_at" rải rác từng chỗ, đỡ sót nếu sau này còn sửa công thức lần nữa.
// Y HỆT paidCycleAnchor() ở api/_lib/quota-cycle.js (server).
function paidCycleAnchor(p){
  return (p && (p.first_paid_at || p.created_at)) || null;
}

// Chuỗi "dd/mm - dd/mm" của đúng chu kỳ 30 ngày HIỆN TẠI (tính từ created_at) — thay cho nhãn
// "tháng này" giờ không còn đúng nữa (chu kỳ không trùng tháng lịch, xem currentCycleKey() ở trên).
// Chị Quỳnh 2026-09-03: "không nên ghi tháng này mà là ghi từ ngày bao nhiêu đến ngày bao nhiêu".
function currentCycleRangeLabel(createdAtIso){
  const createdAt = new Date(createdAtIso).getTime();
  const cycleIndex = Number(currentCycleKey(createdAtIso));
  const start = new Date(createdAt + cycleIndex * 30 * 86400000);
  const end = new Date(start.getTime() + 29 * 86400000);
  const fmt = (d) => `${d.getDate()}/${d.getMonth()+1}`;
  return `${fmt(start)} - ${fmt(end)}`;
}

// % tiến trình ước lượng cho các màn chờ AI (1-2 phút) — API không stream nên không có % thật từ
// server, tính theo thời gian đã trôi qua so với thời gian trung bình của tác vụ đó. Dừng dưới
// 100% (cap) cho tới khi có kết quả thật, tránh cảm giác "treo" khi phải chờ lâu.
//
// animateProgressButton: chạy % ngay trên nút bấm đang có sẵn (đổi màu nền chạy dần + hiện số %
// trong chữ) — dùng cho các nút "Đang viết…"/"Đang lên lịch…" đã tồn tại, không cần thêm gì mới.
function animateProgressButton(btnEl, estimatedSeconds, baseLabel){
  if(!btnEl) return ()=>{};
  const startedAt = Date.now();
  const cap = 96;
  let dots = 0;
  const tick = ()=>{
    const elapsed = (Date.now() - startedAt) / 1000;
    const pct = Math.min(cap, (elapsed / estimatedSeconds) * cap);
    btnEl.style.background = `linear-gradient(to right, #EA580C ${pct}%, #3A2E24 ${pct}%)`;
    btnEl.style.color = '#fff';
    // Số % đứng yên ở 96% khi AI mất lâu hơn ước tính (vẫn xảy ra bình thường, nhất là bài dài) dễ
    // bị hiểu nhầm là treo máy — sau khi vượt quá thời gian ước tính, đổi sang chữ chạy dấu chấm để
    // báo vẫn đang xử lý chứ không đứng yên.
    if(elapsed > estimatedSeconds * 1.25){
      dots = (dots + 1) % 4;
      btnEl.textContent = `${baseLabel} — vẫn đang xử lý${'.'.repeat(dots)}`;
    } else {
      btnEl.textContent = `${baseLabel} ${Math.round(pct)}%`;
    }
  };
  tick();
  const timer = setInterval(tick, 500);
  return () => clearInterval(timer);
}

// Đổi nội dung 1 hint-box theo mốc thời gian đã chờ thực tế — chủ động giải thích lý do đang chờ
// lâu thay vì im lặng, đỡ cảm giác "treo máy" khi AI xử lý lâu hơn ước tính (bài dài, nhiều bước,
// server đang tải cao...). "stages" là mảng {atSeconds, html} tăng dần, hiện đúng mốc gần nhất đã
// qua. Dùng chung với animateProgressButton (chạy song song, không thay thế).
function startWaitReassurance(el, stages){
  if(!el) return ()=>{};
  const startedAt = Date.now();
  let shown = -1;
  const tick = ()=>{
    const elapsed = (Date.now() - startedAt) / 1000;
    let idx = -1;
    stages.forEach((s, i) => { if(elapsed >= s.atSeconds) idx = i; });
    if(idx !== shown && idx >= 0){
      shown = idx;
      el.innerHTML = stages[idx].html;
    }
  };
  tick();
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}

// progressBarHtml/animateProgressBar: thanh ngang cho các màn chờ toàn màn hình (không có nút nào
// để bám vào lúc đó) — thay cho vòng xoay tĩnh, cũng chạy theo % ước lượng như trên.
// Nhớ/khôi phục vị trí cuộn NGANG của các dải thẻ vuốt (bộ thẻ Định Vị, Sửa Kênh, Dạng Content…): mở trang đọc rồi bấm Quay lại
// là cả trang vẽ lại (innerHTML) nên dải thẻ bị trả về thẻ đầu tiên — chị Quỳnh 22/12: "back ra cứ về thẻ đầu, phải kéo lại hoài".
const HSCROLL_SEL = '.dv-deck,.ad-deck,.ad-cards,.fd-cards,.sg-deck,.rv-swipe,.jm-scroll';
function hscrollSave(root){ const o = {}; (root||document).querySelectorAll(HSCROLL_SEL).forEach((el,i)=>{ o[i] = el.scrollLeft; }); return o; }
function hscrollRestore(root, o){
  if(!o) return;
  (root||document).querySelectorAll(HSCROLL_SEL).forEach((el,i)=>{ if(o[i] != null){ el.style.scrollBehavior = 'auto'; el.scrollLeft = o[i]; } });
}
// Chỗ "Đang tải…" nhỏ (thẻ, danh sách, ô tải ảnh): viên thuốc kem có 3 chấm vàng nhảy + chữ; skel=true thêm 2 thanh xương lấp lánh
// bên dưới để chỗ đó không trống trơn trong lúc chờ (chị Quỳnh 22/12: "đổi nốt mấy chỗ Đang tải nhỏ").
function miniLoadingHtml(text, skel){
  return `<div class="ml"><span class="ml-pill"><span class="ml-dots"><i></i><i></i><i></i></span><span class="ml-t">${text}</span></span>${skel?'<div class="ml-skel"></div><div class="ml-skel s2"></div>':''}</div>`;
}
function progressBarHtml(percent, info){
  // Màn chờ AI dạng "thẻ tiến độ" (chị Quỳnh 22/12: chờ AI phải hấp dẫn, người dùng không sốt ruột và biết đang tới đâu):
  // số % lớn, thanh vàng cam có vệt sáng chạy, 4 chặng đánh dấu ✓ / đang làm / chưa tới, dòng "còn khoảng N giây" + nhắc đừng thoát trang.
  // 4 chặng là ước lượng theo %, không phải tiến độ thật từ server (API không stream) — chỉ để người dùng thấy máy đang đi đúng hướng.
  const pct = Math.max(0, Math.min(100, percent));
  const STAGES = [
    { at:0,  t:'Đã nhận thông tin của bạn' },
    { at:12, t:'AI đang đọc và phân tích' },
    { at:42, t:'AI đang viết kết quả' },
    { at:80, t:'Hoàn thiện và kiểm tra lại' },
  ];
  let cur = 0;
  STAGES.forEach((st,i)=>{ if(pct >= st.at) cur = i; });
  const rows = STAGES.map((st,i)=>{
    const cls = i < cur ? 'done' : (i === cur ? 'cur' : '');
    return `<li class="${cls}"><span class="aiw-dot">${i < cur ? '✓' : ''}</span>${st.t}</li>`;
  }).join('');
  let note = 'Đừng thoát trang nhé — xong là hiện ngay.';
  if(info && typeof info.remaining === 'number'){
    note = info.remaining > 0
      ? `Còn khoảng <b>${info.remaining} giây</b> nữa · đừng thoát trang nhé`
      : 'Lần này AI làm lâu hơn một chút — vẫn đang chạy, đừng thoát trang nhé';
  }
  return `<div class="aiw">
    <div class="aiw-top"><span class="aiw-pct">${Math.round(pct)}<small>%</small></span><span class="aiw-tag">AI ĐANG LÀM VIỆC</span></div>
    <div class="aiw-bar"><i style="width:${pct}%"></i></div>
    <ul class="aiw-stages">${rows}</ul>
    <div class="aiw-note">${note}</div>
  </div>`;
}
function animateProgressBar(el, estimatedSeconds){
  if(!el) return ()=>{};
  const startedAt = Date.now();
  const cap = 96;
  const tick = ()=>{
    const elapsed = (Date.now() - startedAt) / 1000;
    const pct = Math.min(cap, (elapsed / estimatedSeconds) * cap);
    el.innerHTML = progressBarHtml(pct, { remaining: Math.max(0, Math.ceil(estimatedSeconds - elapsed)) });
  };
  tick();
  const timer = setInterval(tick, 350);
  return () => clearInterval(timer);
}

// Giữ màn hình điện thoại không tự khoá trong lúc đang chờ AI (1-2 phút) — nếu màn hình khoá giữa
// chừng, trình duyệt di động thường tạm dừng/ngắt kết nối mạng của trang đang chạy nền, khiến yêu
// cầu đang chờ bị lỗi khi mở lại máy. Chỉ hỗ trợ trên trình duyệt có Wake Lock API (Safari 16.4+,
// Chrome Android) — trình duyệt cũ hơn thì bỏ qua, không chặn tính năng chính.
let _wakeLock = null;
async function acquireWakeLock(){
  try{
    if('wakeLock' in navigator) _wakeLock = await navigator.wakeLock.request('screen');
  } catch(e){ /* bị từ chối (vd tab không ở foreground) — bỏ qua */ }
}
function releaseWakeLock(){
  if(_wakeLock){ try{ _wakeLock.release(); } catch(e){} _wakeLock = null; }
}

// Bọc 1 truy vấn Supabase (dạng {data, error}, KHÔNG throw) với trần thời gian chờ — supabase-js
// không tự có timeout, nên khi mạng chập chờn (rất hay gặp trên di động) hoặc Supabase đang quá
// tải, request có thể treo VÔ THỜI HẠN — cả trang đứng ở màn hình "Đang tải…"/vòng xoay mãi mãi,
// không có cách nào thoát hay thử lại (phát hiện 2026-08-24: nhiều khách báo app "quay quay không
// vào được" trên điện thoại). Hết giờ thì coi như lỗi (trả object cùng hình dạng {data:null,
// error}), để chỗ gọi xử lý y hệt mọi lỗi mạng khác, không cần biết riêng đây là do timeout.
function withTimeout(promise, ms, timeoutMessage){
  return Promise.race([
    promise,
    new Promise(resolve => setTimeout(()=> resolve({ data:null, error:{ message: timeoutMessage || 'Kết nối mạng chậm/không ổn định, thử lại giúp mình.' } }), ms)),
  ]);
}

function startOfWeek(d){
  const dt = new Date(d);
  const day = dt.getDay(); // 0=Sun
  const diff = (day === 0 ? -6 : 1) - day; // move to Monday
  dt.setDate(dt.getDate() + diff);
  dt.setHours(0,0,0,0);
  return dt;
}

async function callApiOnce(relativePath, body, timeoutMs){
  const { data: sessionData } = await supabaseClient.auth.getSession();
  const token = sessionData && sessionData.session ? sessionData.session.access_token : null;
  // Không có timeout thì nếu server treo/không phản hồi (vd hết hạn hàm serverless mà kết nối
  // không đóng gọn gàng), trình duyệt sẽ chờ vô thời hạn — màn hình đứng ở "Đang xử lý…" mãi mãi,
  // không báo lỗi, không có cách nào tự thoát. Đặt trần thời gian để luôn có phản hồi cho người dùng.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs || 150000);
  try{
    return await fetch(relativePath, {
      method:'POST',
      headers:{
        'content-type':'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch(e){
    if(e.name === 'AbortError') throw new Error(`Yêu cầu mất quá lâu (quá ${Math.round((timeoutMs||150000)/1000)} giây) — server có thể đang quá tải, thử lại giúp mình.`);
    throw new Error('Không kết nối được tới server — kiểm tra lại mạng và thử lại.');
  } finally {
    clearTimeout(timer);
  }
}

async function callApi(path, body, timeoutMs, opts){
  // Đường dẫn tương đối (bỏ dấu "/" đầu) để hoạt động đúng dù web được host ở
  // gốc domain (Vercel) hay dưới 1 thư mục con qua reverse proxy (vd Cloudflare Worker
  // tại hesinhthaihieu.com/webxaynhanhieu) — trình duyệt sẽ tự nối theo đúng thư mục hiện tại.
  const relativePath = path.replace(/^\//, '');
  let resp = await callApiOnce(relativePath, body, timeoutMs);
  if(resp.status === 401){
    // Access token đôi khi hết hạn ngay trước lúc gọi mà SDK chưa kịp tự làm mới (hay gặp sau khi
    // tab đứng yên/nằm nền 1 lúc) — chủ động làm mới phiên rồi thử lại đúng 1 lần, tránh báo "cần
    // đăng nhập" oan trong khi người dùng vẫn đang đăng nhập bình thường.
    await supabaseClient.auth.refreshSession();
    resp = await callApiOnce(relativePath, body, timeoutMs);
  }
  let data;
  try{
    data = await resp.json();
  } catch(e){
    // Server trả về trang lỗi không phải JSON (vd trang 504 timeout của Vercel khi hàm chạy quá
    // lâu) — báo rõ nguyên nhân thay vì để lộ ra lỗi kỹ thuật khó hiểu kiểu "Unexpected token '<'".
    throw new Error(resp.status >= 500
      ? 'Server xử lý quá lâu và bị ngắt giữa chừng — thử lại giúp mình, nếu vẫn vậy báo lại nhé.'
      : 'Không đọc được phản hồi từ server — thử lại giúp mình.');
  }
  if(!resp.ok) throw new Error(data.error || 'Có lỗi xảy ra.');
  // Báo cho app-shell.js biết vừa gọi thành công 1 endpoint để tự cập nhật số lượt còn lại ở
  // sidebar ngay lập tức — không cần đợi load lại trang/chuyển trang mới thấy số mới.
  // opts.skipGatedCallback: dùng khi 1 endpoint được gọi nhiều lần cho CÙNG 1 hành động chỉ trừ
  // lượt 1 lần phía server (vd Lượt 2 của Định Vị, xem api/dinh-vi.js) — nếu không bỏ qua, sidebar
  // sẽ cộng dồn optimistic 2 lần dù server chỉ trừ 1 lần, hiện sai số lượt đã dùng.
  // opts.gatedWeight: dùng cho endpoint tốn lượt BIẾN THIÊN theo từng lần gọi (vd api/auto-fill-week
  // — số bài viết được + cách lấy nguồn quyết định số lượt, không cố định như GATED_API_WEIGHTS) —
  // truyền 1 hàm (data)=>number để đọc đúng số lượt THẬT server vừa trừ từ response, thay vì tra
  // bảng trọng số cố định theo đường dẫn.
  if(window.onGatedApiSuccess && !(opts && opts.skipGatedCallback)){
    const weight = opts && typeof opts.gatedWeight === 'function' ? opts.gatedWeight(data) : (opts && opts.gatedWeight);
    window.onGatedApiSuccess(relativePath, weight);
  }
  return data;
}

// Lưu/đọc/xoá trạng thái đang làm dở của 1 module (kết quả AI, input đang nhập...) vào bảng
// module_drafts — giữ nguyên khi rời trang rồi quay lại, chỉ mất khi module tự gọi clearModuleDraft
// (bấm Reset/"làm cái khác"...). key gợi ý dùng đúng route key của module (vd 'viet-content').
async function loadModuleDraft(ctx, key){
  try{
    const { data } = await ctx.supabase.from('module_drafts').select('data').eq('user_id', ctx.user.id).eq('module_key', key).maybeSingle();
    return data ? data.data : null;
  } catch(e){ return null; }
}
// Gom lần lưu: chờ người dùng ngừng thao tác 3 giây mới ghi 1 lần, bỏ qua nếu nội dung y hệt lần
// trước. Trước đây mỗi lần gõ/bấm là 1 lần upsert cả bản nháp (có thể kèm ảnh) → 02/12 đo được 120
// lần ghi trong vài phút, cạn Disk IO Budget gói Nano, Supabase trả 522 và cả khoá học không đăng nhập
// được. Đóng/ẩn tab thì ghi ngay phần còn chờ để không mất chữ.
const _draftPending = {};
const _draftLast = {};
async function _draftWrite(ctx, key, data){
  try{
    await ctx.supabase.from('module_drafts').upsert({
      user_id: ctx.user.id, module_key: key, data, updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,module_key' });
  } catch(e){}
}
function _draftFlushAll(){
  Object.keys(_draftPending).forEach(k=>{
    const p = _draftPending[k]; clearTimeout(p.timer); delete _draftPending[k];
    _draftWrite(p.ctx, p.key, p.data);
  });
}
if(typeof window !== 'undefined' && !window._draftFlushBound){
  window._draftFlushBound = true;
  window.addEventListener('pagehide', _draftFlushAll);
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState === 'hidden') _draftFlushAll(); });
}
function saveModuleDraft(ctx, key, data){
  try{
    const id = (ctx.user && ctx.user.id) + '|' + key;
    const sig = JSON.stringify(data);
    if(_draftPending[id]) clearTimeout(_draftPending[id].timer);
    else if(_draftLast[id] === sig) return Promise.resolve();
    _draftPending[id] = { ctx, key, data, timer: setTimeout(()=>{
      delete _draftPending[id]; _draftLast[id] = sig; _draftWrite(ctx, key, data);
    }, 3000) };
  } catch(e){}
  return Promise.resolve();
}
async function clearModuleDraft(ctx, key){
  try{ const id=(ctx.user&&ctx.user.id)+'|'+key; if(_draftPending[id]){ clearTimeout(_draftPending[id].timer); delete _draftPending[id]; } delete _draftLast[id]; }catch(e){}
  try{ await ctx.supabase.from('module_drafts').delete().eq('user_id', ctx.user.id).eq('module_key', key); } catch(e){}
}

// Icon minh hoạ tiêu đề từng màn — chị Quỳnh 2026-11-28: "icon minh hoạ kiểu công thức vẽ cho dễ
// nhìn, làm hết đi". Dùng chung 1 "công thức vẽ" cho mọi icon (SVG nét đơn, viewBox 24x24, stroke
// currentColor 1.6, không fill, không emoji) để nhất quán xuyên suốt app — đặt trong util.js vì dùng
// chung nhiều module, giống bindPassToggles trước đây. Key khớp đúng route key đăng ký ở window.Modules.
const PAGE_ICON_SVG = {
  'dinh-vi': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
  'sua-kenh': '<path d="M4 7h3l2-2h6l2 2h3v12H4z"/><circle cx="12" cy="13" r="3.4"/>',
  'dinh-dang-content': '<rect x="3" y="3" width="7.5" height="7.5" rx="1.2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.2"/>',
  'kho-content': '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M9.5 12h5"/>',
  'kho-hook': '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>',
  'viet-content': '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  'tai-che-viral': '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M8 16H3v5"/>',
  'cham-diem-content': '<path d="m12 2.5 2.9 6 6.6 1-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5-4.8-4.6 6.6-1Z"/>',
  'cham-diem-hook': '<path d="m12 2.5 2.9 6 6.6 1-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5-4.8-4.6 6.6-1Z"/>',
  'lich-dang': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  'day-bai': '<path d="M3 17l6-6 4 4 7-8"/><path d="M15 6h5v5"/>',
  'tao-anh': '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-4 4-3-3-6 6"/>',
  'tai-khoan': '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/>',
};
// size mặc định 40px (khớp icon bước ở Trang chủ) — truyền size nhỏ hơn (vd 30) cho tiêu đề phụ.
function pageIconHtml(key, size){
  const px = size || 40;
  const svgPx = Math.round(px * 0.475);
  const path = PAGE_ICON_SVG[key];
  if(!path) return '';
  return `<div style="flex-shrink:0;width:${px}px;height:${px}px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--accent-soft);color:var(--accent);">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="width:${svgPx}px;height:${svgPx}px;">${path}</svg>
  </div>`;
}


// Ảnh chụp kênh DÙNG CHUNG giữa Định Vị và Sửa Kênh (chị Quỳnh 22/12: tải 1 lần, 2 chỗ cùng dùng) — lưu trong
// module_drafts với key riêng 'kenh-anh', không cần bảng mới. data: { anh_dai_dien, anh_bia, profile_day_du:[..], bai_ghim, bio, platform }.
const KENH_ANH_KEY = 'kenh-anh';
async function loadKenhAnh(ctx){
  try{ const d = await loadModuleDraft(ctx, KENH_ANH_KEY); return d && typeof d==='object' ? d : {}; }catch(e){ return {}; }
}
function saveKenhAnh(ctx, data){ return saveModuleDraft(ctx, KENH_ANH_KEY, data); }
// Nén ảnh về JPEG ≤1000px ngang — y hệt cách Sửa Kênh vẫn làm, để payload gửi AI không quá nặng.
function kenhAnhCompress(file){
  return new Promise((resolve, reject)=>{
    const reader = new FileReader();
    reader.onload = ()=>{
      const img = new Image();
      img.onload = ()=>{
        const scale = Math.min(1, 1000 / img.width);
        const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        c.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject; img.src = reader.result;
    };
    reader.onerror = reject; reader.readAsDataURL(file);
  });
}

// "Bài mẫu mới" trong Kho Content (chị Quỳnh 26/12): bài mới đẩy lên nổi trên đầu + có số báo, mở đọc
// rồi thì về đúng chỗ A→Z. Nhớ theo tài khoản ở module_drafts (khoá 'kho-seen') nên đổi máy vẫn đúng.
// Lần đầu chỉ tính bài trong 3 ngày gần nhất, và không bài nào "mới" quá 14 ngày — tránh cả kho thành mới.
async function khoSeenLoad(ctx){
  if(window._khoSeen && window._khoSeen.uid===ctx.user.id) return window._khoSeen;
  const saved = await loadModuleDraft(ctx, 'kho-seen');
  const seen = { uid:ctx.user.id, since:(saved && saved.since) || new Date(Date.now()-3*864e5).toISOString(), ids:(saved && saved.ids) || [] };
  window._khoSeen = seen;
  if(!saved) saveModuleDraft(ctx, 'kho-seen', { since:seen.since, ids:seen.ids });
  return seen;
}
function khoCutoff(seen){
  return new Date(Math.max(Date.parse(seen.since), Date.now()-14*864e5)).toISOString();
}
function khoIsNew(seen, b){
  return !!seen && Date.parse(b.created_at) > Date.parse(khoCutoff(seen)) && !seen.ids.includes(b.id);
}
function khoMarkSeen(ctx, ids){
  const seen = window._khoSeen; if(!seen) return;
  const add = ids.filter(id=>!seen.ids.includes(id)); if(!add.length) return;
  seen.ids = seen.ids.concat(add).slice(-600);
  saveModuleDraft(ctx, 'kho-seen', { since:seen.since, ids:seen.ids });
  if(window._khoNewIds) khoBadge(window._khoNewIds.filter(id=>!seen.ids.includes(id)).length);
}
// Số đỏ trên ô "Kho Content" ở menu + chấm ở nút mở menu (điện thoại).
function khoBadge(n){
  const tile = document.querySelector('.sidebar-item[data-key="kho-content"]');
  const btn = document.querySelector('#menu-toggle-btn');
  [[tile, n>0 ? n+' mới' : ''], [btn, n>0 ? '●' : '']].forEach(([host, text])=>{
    if(!host) return;
    let b = host.querySelector('.kho-new-badge');
    if(!text){ if(b) b.remove(); return; }
    if(!b){ b = document.createElement('span'); b.className = 'kho-new-badge'; host.appendChild(b); }
    b.textContent = text;
    b.style.cssText = host===btn ? 'color:#DC2626;font-size:12px;margin-left:4px;vertical-align:top;'
      : 'display:inline-block;background:#DC2626;color:#fff;font-size:11.5px;font-weight:800;border-radius:999px;padding:1px 7px;margin-top:3px;';
  });
}
async function khoRefreshBadge(ctx){
  try{
    const seen = await khoSeenLoad(ctx);
    if(!window._khoNewIds || window._khoNewUid!==ctx.user.id){
      const { data } = await ctx.supabase.from('content_bank_shared').select('id').gt('created_at', khoCutoff(seen));
      window._khoNewIds = (data || []).map(x=>x.id); window._khoNewUid = ctx.user.id;
    }
    khoBadge(window._khoNewIds.filter(id=>!seen.ids.includes(id)).length);
  } catch(e){}
}
