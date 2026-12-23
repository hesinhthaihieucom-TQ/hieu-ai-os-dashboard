/* Hiểu Mệnh — khách tải ẢNH lá số / bản đồ sao có sẵn của họ lên, AI đọc rồi luận giải (api/hieumenh-doc-anh.js).
   Chỉ bộ đã mở khóa mới dùng được. Kết quả lưu theo mã băm của bộ thông tin để tải lại trang vẫn còn. */
(function () {
  var COPY = {
    'la-so': { t: 'Bạn đã có sẵn lá số của mình?', d: 'Tải ảnh chụp lá số Tử Vi bạn đang giữ (từ thầy, từ app khác hoặc file PDF chụp màn hình). Mình đọc từng cung rồi luận giải riêng cho lá số đó.' },
    'chiem-tinh': { t: 'Bạn đã có sẵn bản đồ sao của mình?', d: 'Tải ảnh bản đồ sao (natal chart) bạn đã lập ở nơi khác. Mình đọc vị trí các hành tinh, các nhà rồi luận giải riêng cho bản đồ đó.' }
  };
  var MAX_IMG = 3, MAX_SIDE = 1800, busy = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function st() { return (window.HMLock && window.HMLock.state && window.HMLock.state()) || {}; }
  function key(kind) { return 'hm-doc-' + (st().hash || 'x') + '-' + kind; }
  function load(kind) { try { return JSON.parse(localStorage.getItem(key(kind)) || 'null'); } catch (e) { return null; } }
  function save(kind, v) { try { localStorage.setItem(key(kind), JSON.stringify(v)); } catch (e) {} }
  function para(t) { return String(t || '').split(/\n+/).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }

  function card(kind) {
    var c = COPY[kind];
    return '<div class="card dg" data-dg="' + kind + '"><h4 class="ct">' + esc(c.t) + '</h4><p class="lead-p">' + esc(c.d) + '</p><div class="dg-body"></div></div>';
  }

  function resultHtml(r) {
    if (!r) return '';
    if (r.hop_le === false) return '<div class="dg-note dg-bad"><b>Mình chưa đọc được ảnh này.</b> ' + esc(r.ly_do || 'Ảnh chưa đúng loại hoặc quá mờ.') + ' Bạn thử chụp rõ hơn rồi tải lại nhé. Lần này chưa tính vào số lần đọc.</div>';
    var h = '';
    if (r.da_doc && r.da_doc.length) h += '<div class="dg-read"><b>Mình đọc được trong ảnh</b><ul>' + r.da_doc.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    h += '<div class="dg-sum">' + para(r.tong_quan) + '</div>';
    (r.phan || []).forEach(function (p, i) {
      h += '<div class="dg-sec"><span class="dg-n">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span><h5>' + esc(p.tieu_de) + '</h5>' + para(p.noi_dung) + (p.vi_du ? '<div class="dg-vd">' + esc(p.vi_du) + '</div>' : '') + '</div>';
    });
    if (r.viec_30_ngay && r.viec_30_ngay.length) h += '<div class="dg-do"><b>5 việc làm trong 30 ngày tới</b><ol>' + r.viec_30_ngay.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>';
    if (r.can_hoi_lai) h += '<div class="dg-note"><b>Chỗ mình chưa chắc:</b> ' + esc(r.can_hoi_lai) + '</div>';
    return h;
  }

  function form(kind, left) {
    return '<label class="dg-pick"><input type="file" accept="image/*" multiple data-dg-file><span>Chọn ảnh (tối đa ' + MAX_IMG + ' ảnh)</span></label>' +
      '<div class="dg-prev" data-dg-prev></div>' +
      '<button type="button" class="btn dg-go" data-dg-go disabled>Mình đọc và luận giải</button>' +
      '<p class="muted sm dg-st" data-dg-st>' + (left == null ? '' : 'Còn ' + left + ' lần đọc ảnh cho bộ này.') + '</p>';
  }

  function fill(el) {
    var kind = el.getAttribute('data-dg'), s = st(), body = el.querySelector('.dg-body'), saved = load(kind);
    var ok = s.paid || s.owner;
    if (!ok) { body.innerHTML = '<div class="dg-lock"><p>Tính năng này nằm trong bộ luận giải đã mở khóa.</p><button type="button" class="btn" data-unlock>Mở khóa bộ luận giải</button></div>'; return; }
    var left = saved && typeof saved.left === 'number' ? saved.left : null;
    body.innerHTML = form(kind, left) + '<div class="dg-res" data-dg-res>' + (saved ? resultHtml(saved.r) : '') + '</div>';
  }

  function hydrate() { document.querySelectorAll('#ket-qua .dg').forEach(fill); }

  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var rd = new FileReader();
      rd.onerror = function () { reject(new Error('Không đọc được ảnh.')); };
      rd.onload = function () {
        var im = new Image();
        im.onerror = function () { reject(new Error('Ảnh này không mở được, bạn thử ảnh JPG hoặc PNG nhé.')); };
        im.onload = function () {
          var k = Math.min(1, MAX_SIDE / Math.max(im.width, im.height)), w = Math.round(im.width * k), h = Math.round(im.height * k);
          var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(im, 0, 0, w, h);
          var q = 0.86, d = cv.toDataURL('image/jpeg', q);
          while (d.length > 1150000 && q > 0.45) { q -= 0.1; d = cv.toDataURL('image/jpeg', q); }
          resolve(d.split(',')[1]);
        };
        im.src = rd.result;
      };
      rd.readAsDataURL(file);
    });
  }

  function onPick(input) {
    var el = input.closest('.dg'), files = [].slice.call(input.files || []).slice(0, MAX_IMG);
    var prev = el.querySelector('[data-dg-prev]'), go = el.querySelector('[data-dg-go]'), stt = el.querySelector('[data-dg-st]');
    el.__imgs = null; go.disabled = true; prev.innerHTML = '';
    if (!files.length) return;
    stt.textContent = 'Đang chuẩn bị ảnh…';
    Promise.all(files.map(shrink)).then(function (arr) {
      el.__imgs = arr;
      prev.innerHTML = arr.map(function (b) { return '<img alt="Ảnh đã chọn" src="data:image/jpeg;base64,' + b + '">'; }).join('');
      go.disabled = false; stt.textContent = 'Sẵn sàng. Bấm nút để mình đọc.';
    }).catch(function (e) { stt.textContent = e.message || 'Có lỗi với ảnh này.'; });
  }

  function onGo(btn) {
    if (busy) return;
    var el = btn.closest('.dg'), kind = el.getAttribute('data-dg'), s = st(), res = el.querySelector('[data-dg-res]'), stt = el.querySelector('[data-dg-st]');
    if (!el.__imgs || !el.__imgs.length) return;
    busy = true; btn.disabled = true; stt.textContent = 'Mình đang đọc ảnh và viết luận giải, khoảng 1 đến 2 phút. Bạn đừng đóng trang nhé.';
    var t0 = Date.now(), tm = setInterval(function () { stt.textContent = 'Mình đang đọc ảnh và viết luận giải… ' + Math.round((Date.now() - t0) / 1000) + ' giây'; }, 1000);
    var ownerKey = ''; try { ownerKey = localStorage.getItem('hm-owner-key') || ''; } catch (e) {}
    fetch('api/hieumenh-doc-anh', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind: kind, hash: s.hash || '', owner_key: s.owner ? ownerKey : '', images: el.__imgs }) })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Chưa nhận được kết quả, bạn thử lại nhé.' }; }); })
      .then(function (j) {
        clearInterval(tm); busy = false; btn.disabled = false;
        if (!j || !j.ok) { stt.textContent = (j && j.error) || 'Có lỗi xảy ra, bạn thử lại nhé.'; return; }
        var left = typeof j.con_lai === 'number' ? j.con_lai : null;
        save(kind, { r: j.ketqua, left: left });
        res.innerHTML = resultHtml(j.ketqua);
        stt.textContent = j.ketqua && j.ketqua.hop_le === false ? '' : (left == null ? 'Xong rồi.' : 'Xong rồi. Còn ' + left + ' lần đọc ảnh cho bộ này.');
        res.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
      .catch(function () { clearInterval(tm); busy = false; btn.disabled = false; stt.textContent = 'Mất kết nối, bạn thử lại nhé.'; });
  }

  document.addEventListener('change', function (e) { if (e.target && e.target.matches && e.target.matches('[data-dg-file]')) onPick(e.target); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-dg-go]'); if (b) onGo(b); });
  window.HMDoc = { card: card, hydrate: hydrate };
})();
