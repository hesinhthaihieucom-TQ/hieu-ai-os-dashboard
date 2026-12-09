// Bộ tiện ích dùng chung — rút gọn từ suc-khoe/js/util.js, bỏ phần biểu đồ/màu danh mục (không
// dùng ở app này), giữ đúng phần chung cho mọi app trong hệ sinh thái HIỂU (esc, modal, gọi API,
// lưu draft, ảnh xem to).
// esc() phải escape cả " và ' — đa số nơi dùng esc() để chèn giá trị vào thuộc tính HTML bọc bởi
// "..." (vd data-copy-value="${esc(value)}"), thiếu escape " sẽ khiến trình duyệt hiểu nhầm là đóng
// thuộc tính sớm, cắt mất phần còn lại (bug thật đã gặp bên nhan-hieu/js/util.js — cùng hàm y hệt,
// sửa đồng bộ luôn ở đây phòng trước).
function esc(s){
  return String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// PushManager.subscribe() cần applicationServerKey dạng Uint8Array, nhưng VAPID public key ta có
// là chuỗi base64url — chuyển đổi qua lại theo đúng chuẩn (copy nguyên từ nhan-hieu/js/util.js,
// dùng chung khi bật thông báo nhắc follow khách ở trang-chu.js).
function urlBase64ToUint8Array(base64String){
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for(let i = 0; i < rawData.length; i++) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

// Phóng to 1 ảnh (vd ảnh chụp màn hình chat) thành lightbox toàn màn hình — đóng bằng bấm ra ngoài
// hoặc Esc.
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

// Popup xác nhận trước khi xoá dữ liệu — Promise<boolean>, true nếu người dùng bấm xác nhận.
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

// % tiến trình ước lượng cho màn chờ dài (vd đợi AI phân tích ảnh chat) — copy nguyên từ
// suc-khoe/js/util.js, dùng chung cho mọi module gọi AI trong app này.
function animateProgressButton(btnEl, estimatedSeconds, baseLabel){
  if(!btnEl) return ()=>{};
  const startedAt = Date.now();
  const cap = 96;
  let dots = 0;
  const tick = ()=>{
    const elapsed = (Date.now() - startedAt) / 1000;
    const pct = Math.min(cap, (elapsed / estimatedSeconds) * cap);
    btnEl.style.background = `linear-gradient(to right, var(--accent) ${pct}%, #DCD8C9 ${pct}%)`;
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

async function callApiOnce(relativePath, body, timeoutMs){
  const { data: sessionData } = await supabaseClient.auth.getSession();
  const token = sessionData && sessionData.session ? sessionData.session.access_token : null;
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
    if (e.name === 'AbortError') throw new Error(`Yêu cầu mất quá lâu (quá ${Math.round((timeoutMs||150000)/1000)} giây) — server có thể đang quá tải, thử lại giúp mình.`);
    throw new Error('Không kết nối được tới server — kiểm tra lại mạng và thử lại.');
  } finally {
    clearTimeout(timer);
  }
}

async function callApi(path, body, timeoutMs){
  // Đường dẫn tương đối (bỏ dấu "/" đầu) để hoạt động đúng dù web được host ở gốc domain (Vercel)
  // hay dưới 1 thư mục con qua reverse proxy (vd Cloudflare Worker tại hesinhthaihieu.com).
  const relativePath = path.replace(/^\//, '');
  let resp = await callApiOnce(relativePath, body, timeoutMs);
  let hadSessionBeforeRetry = false;
  if(resp.status === 401){
    // 2026-08-30: đã gặp trường hợp người dùng RÕ RÀNG đang đăng nhập (đã dùng app bình thường)
    // vẫn bị 401 — nghi do access token vừa hết hạn giữa lúc thao tác (VD chụp/gõ lâu trước khi
    // bấm gửi) trong khi supabase-js đang TỰ auto-refresh nền của riêng nó; gọi thêm
    // refreshSession() thủ công đúng lúc đó có thể đụng race với refresh tự động (Supabase chỉ
    // cho dùng 1 refresh token đúng 1 lần, dùng trùng lúc sẽ báo lỗi và làm hỏng phiên đang có).
    // Né race: kiểm tra đã có session chưa TRƯỚC khi tự refresh, đợi 1 nhịp ngắn cho refresh nền
    // (nếu có) kịp xong, rồi mới thử lại — không gọi refreshSession() nếu chưa chắc cần.
    const { data: existing } = await supabaseClient.auth.getSession();
    hadSessionBeforeRetry = !!(existing && existing.session);
    if(hadSessionBeforeRetry){
      await new Promise(r => setTimeout(r, 400));
      const { data: stillCurrent } = await supabaseClient.auth.getSession();
      const stillExpired = !stillCurrent || !stillCurrent.session
        || (stillCurrent.session.expires_at && stillCurrent.session.expires_at * 1000 < Date.now());
      if(stillExpired) await supabaseClient.auth.refreshSession().catch(()=>{});
    }
    resp = await callApiOnce(relativePath, body, timeoutMs);
  }
  let data;
  try{
    data = await resp.json();
  } catch(e){
    throw new Error(resp.status >= 500
      ? 'Server xử lý quá lâu và bị ngắt giữa chừng — thử lại giúp mình, nếu vẫn vậy báo lại nhé.'
      : 'Không đọc được phản hồi từ server — thử lại giúp mình.');
  }
  if(!resp.ok){
    // Đã xác nhận có phiên đăng nhập nhưng vẫn bị 401 sau khi thử lại — không phải "chưa đăng
    // nhập" thật, khả năng cao là phiên bị lệch tạm thời. Tải lại trang là cách chắc ăn nhất để
    // nạp lại phiên từ đầu, đỡ gây hiểu lầm "phải đăng nhập lại bằng tài khoản" (mất công gõ lại).
    if(resp.status === 401 && hadSessionBeforeRetry){
      throw new Error('Phiên đăng nhập tạm thời bị gián đoạn (thường do mạng chập chờn) — tải lại trang rồi thử gửi lại giúp mình, ảnh/nội dung đang nhập vẫn được giữ nguyên.');
    }
    throw new Error(data.error || 'Có lỗi xảy ra.');
  }
  // Báo cho app-shell.js biết vừa gọi thành công 1 endpoint tính lượt để tự cập nhật số lượt còn
  // lại ở sidebar ngay lập tức, không cần đợi tải lại trang (xem GATED_API_WEIGHTS/onGatedApiSuccess).
  if(window.onGatedApiSuccess) window.onGatedApiSuccess(relativePath);
  return data;
}

// Lưu/đọc/xoá trạng thái đang làm dở của 1 module vào bảng module_drafts (dùng CHUNG với mọi app
// trong hệ sinh thái HIỂU) — giữ nguyên khi rời trang rồi quay lại.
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

// Y HỆT currentCycleKey()/paidCycleAnchor() ở nhan-hieu/js/util.js + api/_lib/quota-cycle.js (server)
// — PHẢI giữ đúng công thức giống nhau. "rà soát toàn bộ app... tính lượt... thì cũng phải làm hết
// với app CRM" (chị Quỳnh 2026-09-07) — crm_ai_month đổi từ chuỗi tháng lịch 'YYYY-MM' sang chỉ số
// chu kỳ 30 ngày kể từ mốc NÂNG CẤP (crm_first_paid_at), fallback created_at cho ai chưa từng trả phí
// hoặc trả phí TỪ TRƯỚC KHI cột crm_first_paid_at tồn tại.
function currentCycleKey(createdAtIso){
  const createdAt = new Date(createdAtIso).getTime();
  const days = Math.floor((Date.now() - createdAt) / 86400000);
  return String(Math.max(0, Math.floor(days / 30)));
}
function paidCycleAnchor(p){
  return (p && (p.crm_first_paid_at || p.created_at)) || null;
}
// Chuỗi "dd/mm - dd/mm" của đúng chu kỳ 30 ngày HIỆN TẠI (tính từ mốc neo) — thay cho nhãn "tháng
// này" không còn đúng nữa, y hệt currentCycleRangeLabel() bên nhan-hieu/js/util.js.
function currentCycleRangeLabel(anchorIso){
  const anchor = new Date(anchorIso).getTime();
  const cycleIndex = Number(currentCycleKey(anchorIso));
  const start = new Date(anchor + cycleIndex * 30 * 86400000);
  const end = new Date(start.getTime() + 29 * 86400000);
  const fmt = (d) => `${d.getDate()}/${d.getMonth()+1}`;
  return `${fmt(start)} - ${fmt(end)}`;
}
