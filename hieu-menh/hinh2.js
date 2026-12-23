/* Hiểu Mệnh — thành phần giao diện kiểu Xây Nhân Hiệu: thẻ lật, vuốt ngang, checklist tick được, tag, đo mức, đường mốc,
   khung tốt/xấu, đoạn dài tách thành ý có điểm nhấn. Chỉ dựng HTML, không chứa nội dung luận giải. */
(function () {
  'use strict';
  var V = window.HMV || (window.HMV = {});
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var UP = 'A-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚÝĂĐĨŨƠƯẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼẾỀỂỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪỬỮỰỲỴỶỸ';
  var SENT = new RegExp('([.!?;])\\s+(?=[' + UP + '“"(])', 'g');
  var MARK = /(“[^”]{2,60}”|"[^"]{2,60}"|\d+(?:[–-]\d+)?\s?(?:tuổi|tháng|ngày|năm|tuần|phút|giờ|%|lần)(?![\wÀ-ỹ]))/g;

  /* chữ có điểm nhấn: câu trong ngoặc kép thành chữ nghiêng màu, số kèm đơn vị thành nhãn vàng */
  function rich(t) {
    return String(t == null ? '' : t).split(MARK).map(function (p, i) {
      if (i % 2 === 0) return esc(p);
      return /^[“"]/.test(p) ? '<q>' + esc(p.replace(/^[“"]|[”"]$/g, '')) + '</q>' : '<mark>' + esc(p) + '</mark>';
    }).join('');
  }
  /* tách đoạn dài thành các ý ngắn, mỗi ý có chấm màu; "Từ khoá: nội dung" thì từ khoá được tô đậm */
  function points(t, all) {
    var parts = String(t == null ? '' : t).replace(SENT, '$1|').split('|').map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length < 2) return '<p class="lead-p">' + leadWords(parts[0] || '') + '</p>';
    function li(x) { return '<li><i></i><span>' + leadWords(x) + '</span></li>'; }
    if (all || parts.length <= 6) return '<ul class="pts">' + parts.map(li).join('') + '</ul>';
    return '<ul class="pts">' + parts.slice(0, 5).map(li).join('') + '</ul><details class="mr"><summary>Xem thêm ' + (parts.length - 5) + ' ý</summary><ul class="pts">' + parts.slice(5).map(li).join('') + '</ul></details>';
  }
  function leadWords(x) {
    var m = x.match(/^([^:.!?]{3,38}):\s+(.*)$/);
    return m ? '<b class="k">' + esc(m[1]) + '</b> ' + rich(m[2]) : rich(x);
  }
  /* câu đầu đậm màu, phần sau chữ thường */
  function lead(t) {
    var s = String(t == null ? '' : t), m = s.match(/^(.{20,160}?[.!?])\s+(.*)$/);
    return m ? '<p class="lead-p"><b class="k">' + rich(m[1]) + '</b> ' + rich(m[2]) + '</p>' : '<p class="lead-p">' + rich(s) + '</p>';
  }
  function chips(arr, cls) { return '<div class="chp">' + arr.map(function (x) { return '<span class="chip2 ' + (cls || '') + '">' + esc(x) + '</span>'; }).join('') + '</div>'; }
  function splitList(t) { return String(t || '').split(/[,;]\s*/).map(function (x) { return x.replace(/\.$/, '').trim(); }).filter(Boolean); }

  /* thẻ lật hai mặt (chạm để lật) */
  function flip(front, back, cls) {
    return '<div class="flip ' + (cls || '') + '" tabindex="0" role="button" aria-pressed="false"><div class="fl-in"><div class="fl-face front">' + front + '<div class="fl-hint">Chạm để lật ↻</div></div><div class="fl-face back">' + back + '<div class="fl-hint">↻ lật lại</div></div></div></div>';
  }
  /* hàng vuốt ngang */
  function swipe(cards, cap) { return '<div class="swp-wrap">' + (cap ? '<div class="swp-cap">' + esc(cap) + ' <span>vuốt ngang →</span></div>' : '') + '<div class="swp">' + cards.join('') + '</div></div>'; }
  /* hai khung tốt / xấu có dấu ✓ ✗ */
  function goodbad(g, b, gt, bt) {
    function box(list, cls, mark, title) { var m = V.ico(mark, 14); return '<div class="gb ' + cls + '"><div class="gb-h"><span>' + V.ico(mark, 16) + '</span>' + esc(title) + '</div><ul>' + list.map(function (x) { return '<li><i>' + m + '</i><span>' + rich(x) + '</span></li>'; }).join('') + '</ul></div>'; }
    return '<div class="gbs">' + (g && g.length ? box(g, 'good', 'check', gt || 'Nên') : '') + (b && b.length ? box(b, 'bad', 'cross', bt || 'Tránh') : '') + '</div>';
  }
  /* checklist tick được, nhớ trên máy */
  var CK = 'hm-ck';
  function ckState() { try { return JSON.parse(localStorage.getItem(CK) || '{}'); } catch (e) { return {}; } }
  function hash(s) { var h = 0, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'c' + (h >>> 0).toString(36); }
  function check(items, title) {
    var st = ckState(), done = 0;
    var li = items.map(function (x) { var k = hash(x), on = !!st[k]; if (on) done++; return '<li class="ck' + (on ? ' done' : '') + '" data-k="' + k + '" tabindex="0" role="checkbox" aria-checked="' + on + '"><span class="box">' + V.ico('check', 14) + '</span><span class="tx">' + rich(x) + '</span></li>'; }).join('');
    return '<div class="ckl">' + (title ? '<div class="ckl-h"><b>' + esc(title) + '</b><span class="ckl-n"><em>' + done + '</em>/' + items.length + '</span></div><div class="ckl-bar"><div style="width:' + Math.round(done * 100 / items.length) + '%"></div></div>' : '') + '<ul>' + li + '</ul></div>';
  }
  /* đo mức dạng nửa vòng */
  function gauge(score, label, sub, color) {
    var a = Math.PI * (1 - score / 100), x = 100 + 80 * Math.cos(a), y = 100 - 80 * Math.sin(a);
    return '<div class="gau"><svg viewBox="0 0 200 118" class="hmv" role="img" aria-label="' + esc(label) + '"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#EDE3FB" stroke-width="16" stroke-linecap="round"/><path d="M20 100 A80 80 0 0 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="' + color + '" stroke-width="16" stroke-linecap="round"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9" fill="#FFFFFF" stroke="' + color + '" stroke-width="4"/><text x="100" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="' + color + '">' + esc(label) + '</text><text x="100" y="112" text-anchor="middle" font-size="12" font-weight="700" fill="#5B5270">' + esc(sub) + '</text></svg></div>';
  }
  /* đường mốc dọc có chấm màu */
  function path(steps) {
    return '<ol class="pth">' + steps.map(function (s, i) { return '<li style="--c:' + (s.c || '#6D35D9') + '"><span class="dt">' + esc(s.dot == null ? i + 1 : s.dot) + '</span><div class="bd"><b>' + esc(s.t) + '</b>' + (s.sub ? '<small>' + esc(s.sub) + '</small>' : '') + '<div>' + (s.html || '<p>' + rich(s.x) + '</p>') + '</div></div></li>'; }).join('') + '</ol>';
  }
  /* khối số liệu 3 ô */
  function stats(a) { return '<div class="stat-row">' + a.map(function (x) { return '<div class="stat"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>'; }
  /* nhãn mục có biểu tượng màu */
  function head(ic, title, sub, c) { return '<div class="sh"><span class="sh-ic" style="--c:' + (c || '#6D35D9') + '">' + V.ico(ic, 26) + '</span><div><h3>' + esc(title) + '</h3>' + (sub ? '<p class="muted">' + esc(sub) + '</p>' : '') + '</div></div>'; }
  /* khung làm nổi: nền tối, chữ vàng */
  function callout(ic, title, html) { return '<div class="callout"><div class="co-h"><span>' + V.ico(ic, 20) + '</span>' + esc(title) + '</div>' + html + '</div>'; }


  /* hàng tab: mỗi tab một mảng, chỉ hiện một nội dung một lúc cho đỡ rối chữ */
  var TABN = 0;
  function tabs(items, c) {
    var id = 'tb' + (++TABN);
    return '<div class="tbx" style="--c:' + (c || '#6D35D9') + '"><div class="tab-bar" role="tablist">' + items.map(function (x, i) { return '<button type="button" class="tab-btn' + (i === 0 ? ' on' : '') + '" role="tab" aria-selected="' + (i === 0) + '" data-t="' + id + '" data-i="' + i + '">' + V.ico(x.ic, 20) + '<span>' + esc(x.t) + '</span></button>'; }).join('') + '</div>' +
      items.map(function (x, i) { return '<div class="tab-pn' + (i === 0 ? ' on' : '') + '" role="tabpanel" data-t="' + id + '" data-i="' + i + '">' + x.html + '</div>'; }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tab-btn'); if (!b) return;
    var box = b.closest('.tbx'), i = b.getAttribute('data-i');
    box.querySelectorAll('.tab-btn').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    box.querySelectorAll('.tab-pn').forEach(function (x) { x.classList.toggle('on', x.getAttribute('data-i') === i); });
  });
  /* số Đường đời trong vòng quỹ đạo, chữ serif vàng */
  function orbit(n) {
    var d = '', i, a, x, y;
    for (i = 0; i < 36; i++) { a = i * Math.PI / 18; x = 100 + 92 * Math.cos(a); y = 100 + 92 * Math.sin(a); d += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (i % 9 === 0 ? 2.4 : 1) + '" fill="#FFD3A8" opacity="' + (i % 9 === 0 ? 1 : .55) + '"/>'; }
    return '<svg class="orb" viewBox="0 0 200 200" role="img" aria-label="Số Đường đời ' + n + '"><defs><linearGradient id="og" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1DC"/><stop offset="1" stop-color="#F0A878"/></linearGradient></defs>' +
      '<circle cx="100" cy="100" r="92" fill="none" stroke="#FFD3A8" stroke-opacity=".35"/><circle cx="100" cy="100" r="72" fill="none" stroke="#FFD3A8" stroke-opacity=".5" stroke-dasharray="2 5"/><circle cx="100" cy="100" r="54" fill="rgba(255,211,168,.07)" stroke="#FFD3A8" stroke-opacity=".6"/>' + d +
      '<text x="100" y="128" text-anchor="middle" class="orb-n" fill="url(#og)">' + n + '</text></svg>';
  }
  /* hình minh hoạ năm hành bằng nét mảnh */
  var ELEM = {
    'Mộc': '<path d="M60 104V58"/><path d="M60 80c-15 0-24-8-26-22 13 0 24 7 26 22z"/><path d="M60 68c15 0 24-8 26-22-13 0-24 7-26 22z"/><path d="M60 54c-9-6-9-18 0-30 9 12 9 24 0 30z"/><path d="M34 104h52"/>',
    'Hỏa': '<path d="M60 16c15 17 27 31 27 52a27 27 0 01-54 0c0-13 6-23 15-32 2 8 6 13 11 15-2-13 0-23 1-35z"/><path d="M60 64c7 8 11 13 11 20a11 11 0 01-22 0c0-6 4-11 11-20z"/>',
    'Thổ': '<path d="M10 96l32-52 22 32 14-20 32 40z"/><path d="M10 96h100"/><circle cx="90" cy="30" r="9"/>',
    'Kim': '<path d="M28 50l15-22h34l15 22-32 44z"/><path d="M28 50h64M43 28l17 22 17-22M60 50v44"/>',
    'Thủy': '<path d="M12 44c12-12 24 10 36 0s24 10 36 0 20 8 24 2"/><path d="M12 64c12-12 24 10 36 0s24 10 36 0 20 8 24 2"/><path d="M12 84c12-12 24 10 36 0s24 10 36 0 20 8 24 2"/>'
  };
  function elemArt(h, size) {
    return '<svg class="elart" viewBox="0 0 120 120" width="' + (size || 120) + '" height="' + (size || 120) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="60" cy="60" r="56" stroke-opacity=".35"/><circle cx="60" cy="60" r="46" stroke-opacity=".2" stroke-dasharray="2 5"/>' + (ELEM[h] || '') + '</svg>';
  }

  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('.flip');
    if (f && !e.target.closest('a,button,details,summary')) { var on = f.classList.toggle('on'); f.setAttribute('aria-pressed', on); return; }
    var c = e.target.closest && e.target.closest('li.ck');
    if (c) toggleCk(c);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var t = e.target; if (!t.closest) return;
    var f = t.closest('.flip'), c = t.closest('li.ck');
    if (f) { e.preventDefault(); var on = f.classList.toggle('on'); f.setAttribute('aria-pressed', on); }
    else if (c) { e.preventDefault(); toggleCk(c); }
  });
  function toggleCk(li) {
    var st = ckState(), k = li.getAttribute('data-k'), on = li.classList.toggle('done'); li.setAttribute('aria-checked', on);
    if (on) st[k] = 1; else delete st[k];
    try { localStorage.setItem(CK, JSON.stringify(st)); } catch (e) {}
    var box = li.closest('.ckl'), all = box.querySelectorAll('li.ck'), n = box.querySelectorAll('li.ck.done').length, em = box.querySelector('.ckl-n em'), bar = box.querySelector('.ckl-bar div');
    if (em) em.textContent = n; if (bar) bar.style.width = Math.round(n * 100 / all.length) + '%';
  }

  V.rich = rich; V.points = points; V.lead = lead; V.chips = chips; V.splitList = splitList; V.flip = flip; V.swipe = swipe; V.goodbad = goodbad;
  V.tabs = tabs; V.orbit = orbit; V.elemArt = elemArt; V.check = check; V.gauge = gauge; V.path = path; V.stats = stats; V.head = head; V.callout = callout;
})();
