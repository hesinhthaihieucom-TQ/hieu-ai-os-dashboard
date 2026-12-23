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
  function points(t) {
    var parts = String(t == null ? '' : t).replace(SENT, '$1|').split('|').map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length < 2) return '<p class="lead-p">' + leadWords(parts[0] || '') + '</p>';
    return '<ul class="pts">' + parts.map(function (x) { return '<li><i></i><span>' + leadWords(x) + '</span></li>'; }).join('') + '</ul>';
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
    function box(list, cls, mark, title) { return '<div class="gb ' + cls + '"><div class="gb-h"><span>' + mark + '</span>' + esc(title) + '</div><ul>' + list.map(function (x) { return '<li><i>' + mark + '</i><span>' + rich(x) + '</span></li>'; }).join('') + '</ul></div>'; }
    return '<div class="gbs">' + (g && g.length ? box(g, 'good', '✓', gt || 'Nên') : '') + (b && b.length ? box(b, 'bad', '✗', bt || 'Tránh') : '') + '</div>';
  }
  /* checklist tick được, nhớ trên máy */
  var CK = 'hm-ck';
  function ckState() { try { return JSON.parse(localStorage.getItem(CK) || '{}'); } catch (e) { return {}; } }
  function hash(s) { var h = 0, i; for (i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'c' + (h >>> 0).toString(36); }
  function check(items, title) {
    var st = ckState(), done = 0;
    var li = items.map(function (x) { var k = hash(x), on = !!st[k]; if (on) done++; return '<li class="ck' + (on ? ' done' : '') + '" data-k="' + k + '" tabindex="0" role="checkbox" aria-checked="' + on + '"><span class="box">✓</span><span class="tx">' + rich(x) + '</span></li>'; }).join('');
    return '<div class="ckl">' + (title ? '<div class="ckl-h"><b>' + esc(title) + '</b><span class="ckl-n"><em>' + done + '</em>/' + items.length + '</span></div><div class="ckl-bar"><div style="width:' + Math.round(done * 100 / items.length) + '%"></div></div>' : '') + '<ul>' + li + '</ul></div>';
  }
  /* đo mức dạng nửa vòng */
  function gauge(score, label, sub, color) {
    var a = Math.PI * (1 - score / 100), x = 100 + 80 * Math.cos(a), y = 100 - 80 * Math.sin(a);
    return '<div class="gau"><svg viewBox="0 0 200 118" class="hmv" role="img" aria-label="' + esc(label) + '"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#EDE3FB" stroke-width="16" stroke-linecap="round"/><path d="M20 100 A80 80 0 0 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + '" fill="none" stroke="' + color + '" stroke-width="16" stroke-linecap="round"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9" fill="#fff" stroke="' + color + '" stroke-width="4"/><text x="100" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="' + color + '">' + esc(label) + '</text><text x="100" y="112" text-anchor="middle" font-size="12" font-weight="700" fill="#5B5270">' + esc(sub) + '</text></svg></div>';
  }
  /* đường mốc dọc có chấm màu */
  function path(steps) {
    return '<ol class="pth">' + steps.map(function (s, i) { return '<li style="--c:' + (s.c || '#6D35D9') + '"><span class="dt">' + esc(s.dot == null ? i + 1 : s.dot) + '</span><div class="bd"><b>' + esc(s.t) + '</b>' + (s.sub ? '<small>' + esc(s.sub) + '</small>' : '') + '<div>' + (s.html || '<p>' + rich(s.x) + '</p>') + '</div></div></li>'; }).join('') + '</ol>';
  }
  /* khối số liệu 3 ô */
  function stats(a) { return '<div class="stat-row">' + a.map(function (x) { return '<div class="stat"><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>'; }).join('') + '</div>'; }
  /* nhãn mục có biểu tượng màu */
  function head(ic, title, sub, c) { return '<div class="sh"><span class="sh-ic" style="--c:' + (c || '#6D35D9') + '">' + ic + '</span><div><h3>' + esc(title) + '</h3>' + (sub ? '<p class="muted">' + esc(sub) + '</p>' : '') + '</div></div>'; }
  /* khung làm nổi: nền tối, chữ vàng */
  function callout(ic, title, html) { return '<div class="callout"><div class="co-h"><span>' + ic + '</span>' + esc(title) + '</div>' + html + '</div>'; }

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
  V.check = check; V.gauge = gauge; V.path = path; V.stats = stats; V.head = head; V.callout = callout;
})();
