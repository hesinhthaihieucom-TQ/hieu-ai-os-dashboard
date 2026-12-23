/* Hiểu Mệnh — bộ biểu tượng tự vẽ bằng nét mảnh (thay hết emoji/sticker).
   Mọi biểu tượng cùng lưới 24x24, nét 1.6, đầu tròn, đổi màu theo màu chữ (currentColor).
   HMV.ico(tên) trả về SVG; HMV.deemojiDom(root) đổi các emoji còn sót trong chữ thành biểu tượng tương ứng. */
(function () {
  'use strict';
  var V = window.HMV || (window.HMV = {});
  var P = {
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/><circle cx="12" cy="15.5" r="1"/>',
    work: '<path d="M3 8h18v11H3z"/><path d="M9 8V6.2A1.2 1.2 0 0110.2 5h3.6A1.2 1.2 0 0115 6.2V8"/><path d="M3 13h18"/>',
    money: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.8v10.4"/><path d="M14.6 9.4c-.6-.8-1.5-1.2-2.6-1.2-1.4 0-2.5.7-2.5 1.8s1 1.5 2.5 1.9 2.5.8 2.5 1.9-1.1 1.8-2.5 1.8c-1.1 0-2-.4-2.6-1.2"/>',
    love: '<circle cx="9" cy="12" r="5"/><circle cx="15" cy="12" r="5"/>',
    home: '<path d="M4 11l8-6.5L20 11"/><path d="M6 9.8V19h12V9.8"/><path d="M10 19v-5h4v5"/>',
    pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    spark: '<path d="M12 3c.6 5 2.4 7.4 9 9-6.6 1.6-8.4 4-9 9-.6-5-2.4-7.4-9-9 6.6-1.6 8.4-4 9-9z"/>',
    moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    leaf: '<path d="M5 19C5 9.5 10 5 20 5c0 10-5 14-13.5 14"/><path d="M5 19c3-4 6-7 10-9"/>',
    drop: '<path d="M12 3s6 6.4 6 11a6 6 0 01-12 0c0-4.6 6-11 6-11z"/>',
    hash: '<path d="M5 9h14M5 15h14M10 4L8 20M16 4l-2 16"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    battery: '<rect x="3" y="8" width="16" height="8" rx="2"/><path d="M21 11v2M6 11v2"/>',
    flame: '<path d="M12 3c3 3.5 5 6 5 9.2a5 5 0 01-10 0c0-1.8.8-3.2 2-4.5.1 1.5.8 2.4 1.7 2.8C10.2 8 11 5.5 12 3z"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-3 7a3 3 0 006 0L5 7zM19 7l-3 7a3 3 0 006 0l-3-7z"/>',
    peak: '<path d="M3 19l6-11 4 6 2-3 6 8z"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6M12 15v6M3 12h6M15 12h6M5.6 5.6l4.2 4.2M14.2 14.2l4.2 4.2M18.4 5.6l-4.2 4.2M9.8 14.2l-4.2 4.2"/>',
    diamond: '<path d="M12 4l8 8-8 8-8-8z"/>',
    frame: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M3 17l5-5 4 4 3-3 6 6"/>',
    yin: '<circle cx="12" cy="12" r="9"/><path d="M12 3a4.5 4.5 0 010 9 4.5 4.5 0 000 9"/><circle cx="12" cy="7.5" r=".6"/><circle cx="12" cy="16.5" r=".6"/>',
    desk: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    bed: '<path d="M3 19V7M3 15h18v4M21 15v-2a3 3 0 00-3-3h-7v5"/><circle cx="7" cy="12" r="1.5"/>',
    pot: '<path d="M5 11h14v6a3 3 0 01-3 3H8a3 3 0 01-3-3z"/><path d="M3 11h18M9 7c0-1.5 1.5-1.5 1.5-3M14 7c0-1.5 1.5-1.5 1.5-3"/>',
    door: '<path d="M6 21V4.5A1.5 1.5 0 017.5 3h9A1.5 1.5 0 0118 4.5V21"/><path d="M4 21h16"/><circle cx="14.5" cy="12.5" r=".7"/>',
    child: '<circle cx="12" cy="7.5" r="3.2"/><path d="M5.5 21c0-4 2.8-7 6.5-7s6.5 3 6.5 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    cross: '<path d="M6 6l12 12M18 6L6 18"/>',
    alert: '<path d="M12 3.5l10 17.5H2z"/><path d="M12 10v5M12 18h.01"/>',
    gem: '<path d="M6 4h12l4 5-10 12L2 9z"/><path d="M2 9h20M9 4L7 9l5 12 5-12-2-5"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.6a2.5 2.5 0 115 0c0 1.7-2.5 2-2.5 4M12 17h.01"/>',
    save: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 20h14"/>',
    arrows: '<path d="M7 8h11l-3-3M17 16H6l3 3"/>'
  };
  var MAP = {
    '💼': 'work', '💰': 'money', '❤️': 'love', '❤': 'love', '🏠': 'home', '🌿': 'leaf', '🌱': 'leaf', '✦': 'spark', '✨': 'spark', '⭐': 'spark', '★': 'spark',
    '🌙': 'moon', '🌗': 'moon', '☾': 'moon', '☯': 'yin', '🎯': 'target', '😨': 'alert', '⚠': 'alert', '👀': 'eye', '🧲': 'link', '🤝': 'link', '⚡': 'bolt',
    '🔋': 'battery', '📅': 'calendar', '🗓': 'calendar', '🕯': 'flame', '🔸': 'diamond', '◈': 'diamond', '🖼': 'frame', '🐾': 'wheel', '⚖': 'scale', '⚔': 'peak',
    '💡': 'bulb', '🎨': 'drop', '🔢': 'hash', '🧭': 'compass', '💎': 'gem', '🚫': 'ban', '✅': 'check', '✓': 'check', '✗': 'cross', '❓': 'help',
    '🖥': 'desk', '🛏': 'bed', '🍳': 'pot', '🚪': 'door', '🧒': 'child', '⇄': 'arrows'
  };
  function ico(name, size, cls) {
    name = String(name).replace(/[\uFE0E\uFE0F]/g, ''); var p = P[name] || P[MAP[name]] || P.spark, s = size || 22;
    return '<svg class="gi ' + (cls || '') + '" viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }
  var KEYS = Object.keys(MAP).sort(function (a, b) { return b.length - a.length; }).map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
  var RE = new RegExp('(?:' + KEYS.join('|') + ')[\\uFE0E\\uFE0F]?', 'g');
  /* đổi emoji trong chữ thành biểu tượng vẽ tay (chỉ đụng vào các nút chữ, không đụng script/style) */
  function deemojiDom(root) {
    root = root || document.body;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), hit = [], n;
    while ((n = w.nextNode())) { if (n.parentNode && !/^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE)$/.test(n.parentNode.nodeName) && RE.test(n.nodeValue)) hit.push(n); RE.lastIndex = 0; }
    hit.forEach(function (t) {
      var frag = document.createDocumentFragment(), s = t.nodeValue, last = 0, m; RE.lastIndex = 0;
      while ((m = RE.exec(s))) {
        if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var sp = document.createElement('span'); sp.className = 'gi-w'; sp.innerHTML = ico(m[0].replace(/[\uFE0E\uFE0F]/g, ''), 18); frag.appendChild(sp);
        last = m.index + m[0].length;
      }
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      t.parentNode.replaceChild(frag, t);
    });
  }
  V.icoRaw = function (n) { n = String(n).replace(/[\uFE0E\uFE0F]/g, ''); return P[n] || P[MAP[n]] || P.spark; }; V.ico = ico; V.icoMap = MAP; V.deemojiDom = deemojiDom;
})();
