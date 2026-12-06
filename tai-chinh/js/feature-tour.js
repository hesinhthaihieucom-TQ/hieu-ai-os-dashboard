(function(){
// Popup thông báo tính năng mới giữa màn hình + tuỳ chọn hướng dẫn từng bước — COPY nguyên vẹn từ
// nhan-hieu/js/feature-tour.js sang tai-chinh/ (2026-08-23, áp dụng quy tắc bên Xây Nhân Hiệu cho Sổ
// Dòng Tiền Tâm Thức), vì cơ chế trỏ sáng .sidebar-item[data-key] dùng chung cấu trúc sidebar giữa 2
// app. KHÔNG dùng chung bảng feature_announcements của nhan-hieu — tai-chinh có bảng riêng
// tc_feature_announcements (khác tính năng, khác nội dung), xem app-shell.js. Sửa file này ở đâu thì
// nhớ cân nhắc sửa luôn bên kia nếu là lỗi chung, nhưng đừng rename hàm để tránh phải sửa cả 2 nơi.

// ann: 1 dòng từ bảng tc_feature_announcements ({id, title, body, steps}). onDone: gọi khi popup
// đóng (bất kể bấm "Đã hiểu"/"Bỏ qua" hay đi hết các bước) — dùng để lưu tc_last_seen_announcement_id.
function startFeatureAnnouncement(ann, onDone){
  if(!ann) return;
  if(document.getElementById('fa-overlay')) return;
  // Nhường chỗ nếu onboarding tour (hướng dẫn lần đầu vào app) đang chạy — 2 overlay trỏ sáng cùng
  // sidebar chồng lên nhau sẽ rối; popup này sẽ tự hiện lại ở lần điều hướng tiếp theo.
  if(document.getElementById('onboarding-tour-overlay')) return;

  const steps = Array.isArray(ann.steps) ? ann.steps.filter(s => s && s.key && s.text) : [];
  const sidebarEl = document.querySelector('.sidebar');

  const overlay = document.createElement('div');
  overlay.id = 'fa-overlay';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;';
  document.body.appendChild(overlay);

  let idx = 0;
  let finished = false;

  function finish(){
    if(finished) return;
    finished = true;
    if(sidebarEl) sidebarEl.classList.remove('open');
    overlay.remove();
    window.removeEventListener('hashchange', finish);
    if(typeof onDone === 'function') onDone();
  }
  window.addEventListener('hashchange', finish);

  function renderIntro(){
    overlay.innerHTML = `
      <div style="position:fixed;inset:0;background:rgba(20,24,20,.78);display:flex;align-items:center;justify-content:center;padding:20px;">
        <div style="max-width:400px;width:100%;background:#fff;border-radius:14px;padding:26px 24px;text-align:center;box-shadow:0 12px 36px rgba(0,0,0,.3);">
          <div style="font-size:34px;margin-bottom:10px;">${esc(ann.emoji || '🎉')}</div>
          <div style="font-family:'Be Vietnam Pro',sans-serif;font-weight:900;font-size:20px;color:var(--ink);margin-bottom:10px;">${esc(ann.title)}</div>
          <div style="font-size:15.5px;line-height:1.6;color:var(--ink);margin-bottom:22px;white-space:pre-wrap;">${esc(ann.body)}</div>
          <div style="display:flex;gap:14px;justify-content:center;align-items:center;flex-wrap:wrap;">
            ${steps.length ? `
              <span id="fa-skip" style="font-size:14px;color:var(--ink-soft);cursor:pointer;">Bỏ qua</span>
              <button id="fa-tour" style="background:var(--accent, #2F6F62);color:#fff;border:none;border-radius:8px;padding:10px 20px;font-size:15px;font-weight:600;cursor:pointer;">Xem hướng dẫn →</button>
            ` : `
              <button id="fa-close" style="background:var(--accent, #2F6F62);color:#fff;border:none;border-radius:8px;padding:10px 20px;font-size:15px;font-weight:600;cursor:pointer;">Đã hiểu</button>
            `}
          </div>
        </div>
      </div>
    `;
    const skipBtn = overlay.querySelector('#fa-skip');
    if(skipBtn) skipBtn.onclick = finish;
    const closeBtn = overlay.querySelector('#fa-close');
    if(closeBtn) closeBtn.onclick = finish;
    const tourBtn = overlay.querySelector('#fa-tour');
    if(tourBtn) tourBtn.onclick = ()=>{
      idx = 0;
      if(sidebarEl){
        sidebarEl.classList.add('open');
        // Trên di động, sidebar là ngăn kéo trượt ra (CSS transition .22s) — đo vị trí NGAY sau khi
        // thêm class "open" sẽ bắt trúng lúc ngăn kéo còn đang ở ngoài màn hình, trỏ sáng sai chỗ.
        // Đợi hết animation rồi mới đo.
        setTimeout(renderStep, 240);
      } else {
        renderStep();
      }
    };
  }

  function renderStep(){
    const step = steps[idx];
    const target = document.querySelector(`.sidebar-item[data-key="${step.key}"]`);
    if(!target){ idx++; if(idx < steps.length) renderStep(); else finish(); return; }
    const r = target.getBoundingClientRect();
    const pad = 6;
    overlay.innerHTML = `
      <div style="position:fixed;top:${r.top-pad}px;left:${r.left-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px;
        border-radius:10px;box-shadow:0 0 0 9999px rgba(20,24,20,.78);pointer-events:none;transition:all .2s ease;"></div>
      <div style="position:fixed;top:${Math.min(r.top, window.innerHeight-220)}px;left:${Math.min(r.left+r.width+16, window.innerWidth-320)}px;
        width:280px;background:#fff;border-radius:12px;padding:16px 18px;box-shadow:0 8px 28px rgba(0,0,0,.25);pointer-events:auto;">
        <div style="font-family:'Be Vietnam Pro',sans-serif;font-size:12.5px;color:var(--ink-soft, var(--ink-soft));text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px;">Bước ${idx+1}/${steps.length}</div>
        <div style="font-size:15.5px;line-height:1.6;color:var(--ink);margin-bottom:14px;">${esc(step.text)}</div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span id="fa-skip2" style="font-size:14px;color:var(--ink-soft);cursor:pointer;">Bỏ qua</span>
          <button id="fa-next" style="background:var(--accent, #2F6F62);color:#fff;border:none;border-radius:8px;padding:8px 16px;font-size:14.5px;font-weight:600;cursor:pointer;">${idx===steps.length-1?'Xong':'Tiếp theo →'}</button>
        </div>
      </div>
    `;
    const skip2 = overlay.querySelector('#fa-skip2');
    if(skip2) skip2.onclick = finish;
    const nextBtn = overlay.querySelector('#fa-next');
    if(nextBtn) nextBtn.onclick = ()=>{
      idx++;
      if(idx < steps.length) renderStep(); else finish();
    };
  }

  renderIntro();
}

window.startFeatureAnnouncement = startFeatureAnnouncement;
})();
