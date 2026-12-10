// App học Edit Video Bằng AI. Nội dung bài lấy từ ../api/edit-ai-hoc (chỉ trả khi sđt đã chuyển khoản).
// Tiến độ + ô tự kiểm tra lưu localStorage theo sđt (quy tắc "tự lưu trạng thái": F5 hay mở lại vẫn giữ chỗ đang học).
(function(){
  const $ = id => document.getElementById(id);
  const LS_PHONE = 'editai_hoc_phone';
  let phone = '', data = null, prog = { done:{}, checks:{}, last:'' };

  const lsGet = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
  const lsSet = (k,v) => { try { localStorage.setItem(k,v); } catch(e){} };
  const lsDel = k => { try { localStorage.removeItem(k); } catch(e){} };
  const progKey = () => 'editai_hoc_prog_' + phone;
  const saveProg = () => lsSet(progKey(), JSON.stringify(prog));
  function el(tag, attrs, kids){
    const n = document.createElement(tag);
    for (const k in (attrs||{})) { if (k === 'text') n.textContent = attrs[k]; else if (k === 'class') n.className = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids||[]).forEach(c => n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return n;
  }
  const flat = () => data.modules.flatMap(m => m.lessons.map(l => Object.assign({ mod:m }, l)));

  // Biểu tượng nét mảnh cho 7 module (màu theo chữ vàng của app)
  const ICON = {
    m1:'<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 19h16"/>',
    m2:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
    m3:'<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 18M8 15.5L20 6"/>',
    m4:'<path d="M4 20l4-1 11-11a2.1 2.1 0 00-3-3L5 16l-1 4z"/><path d="M14 7l3 3"/>',
    m5:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 9"/>',
    m6:'<path d="M5 12l4 4L19 7"/><rect x="3" y="3" width="18" height="18" rx="3"/>',
    m7:'<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
    m8:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>'
  };
  function svgIcon(id, size){
    const w = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    w.setAttribute('viewBox', '0 0 24 24'); w.setAttribute('width', size || 20); w.setAttribute('height', size || 20);
    w.setAttribute('fill', 'none'); w.setAttribute('stroke', 'currentColor'); w.setAttribute('stroke-width', '1.6');
    w.setAttribute('stroke-linecap', 'round'); w.setAttribute('stroke-linejoin', 'round'); w.setAttribute('class', 'ico');
    w.innerHTML = ICON[id] || ICON.m1; return w;
  }

  function showMsg(t){ const m = $('msg'); m.textContent = t; m.hidden = false; }

  async function enter(p){
    $('msg').hidden = true; $('go').disabled = true; $('go').textContent = 'Đang kiểm tra…';
    try {
      const r = await fetch('../api/edit-ai-hoc?phone=' + encodeURIComponent(p));
      const d = await r.json();
      if (!r.ok) { showMsg(d.error || 'Có lỗi, bạn thử lại nhé.'); return; }
      if (!d.paid) { showMsg('Chưa thấy khoản chuyển khoản của số này. Nếu bạn vừa chuyển, đợi 1–2 phút rồi thử lại. Cần hỗ trợ thì nhắn Zalo 0866 849 193.'); return; }
      phone = p; data = d; lsSet(LS_PHONE, p);
      try { prog = Object.assign({ done:{}, checks:{}, last:'' }, JSON.parse(lsGet(progKey()) || '{}')); } catch(e){}
      $('login').hidden = true; $('app').hidden = false;
      buildMenu(); openLesson(prog.last || '');
    } catch(e){ showMsg('Không kết nối được. Bạn kiểm tra mạng rồi thử lại.'); }
    finally { $('go').disabled = false; $('go').textContent = 'Vào học →'; }
  }

  function updateProgress(){
    const all = flat(), n = all.filter(l => prog.done[l.id]).length, pct = all.length ? Math.round(n / all.length * 100) : 0;
    $('barfill').style.width = pct + '%'; $('progtxt').textContent = pct + '%';
    document.querySelectorAll('#menu a.les').forEach(a => a.classList.toggle('done', !!prog.done[a.dataset.id]));
    document.querySelectorAll('#menu a.les .dot').forEach(d => { d.textContent = prog.done[d.parentNode.dataset.id] ? '✓' : ''; });
  }

  function buildMenu(){
    const menu = $('menu'); menu.textContent = '';
    const tog = el('button', { class:'ghost mnu-toggle', type:'button', text:'📚 Danh sách bài' });
    tog.onclick = () => menu.classList.toggle('collapsed');
    const inner = el('div', { id:'menuinner' });
    data.modules.forEach((m, i) => {
      const d = el('details'); if (i === 0) d.open = true; d.dataset.mod = m.id;
      d.appendChild(el('summary', {}, [ svgIcon(m.id, 20), el('span', { class:'sumtxt' }, [ document.createTextNode('Module ' + (i+1) + ': ' + m.title), el('small', { text: m.desc }) ]) ]));
      m.lessons.forEach(l => {
        const a = el('a', { class:'les', href:'#'+l.id }, [ el('span', { class:'dot' }), document.createTextNode(l.title) ]);
        a.dataset.id = l.id; a.onclick = ev => { ev.preventDefault(); openLesson(l.id); if (window.innerWidth <= 820) menu.classList.add('collapsed'); };
        d.appendChild(a);
      });
      inner.appendChild(d);
    });
    menu.appendChild(tog); menu.appendChild(inner);
    if (window.innerWidth <= 820) menu.classList.add('collapsed');
    updateProgress();
  }

  // Đổi link video (YouTube / Vimeo / Google Drive) thành link nhúng; link lạ hoặc để trống → không nhúng.
  function embedUrl(u){
    u = String(u || '').trim(); if (!u) return '';
    let m;
    if ((m = u.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/))) return 'https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0';
    if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return 'https://player.vimeo.com/video/' + m[1];
    if ((m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/))) return 'https://drive.google.com/file/d/' + m[1] + '/preview';
    return '';
  }
  function videoBox(l){
    // Video tự lưu trong thư mục hoc/video (quay màn hình điện thoại, dọc): phát bằng thẻ video, không qua YouTube
    if (/\.mp4(\?|$)/i.test(String(l.video || ''))) return el('div', { class:'video-file' }, [ el('video', { src:l.video + '?v=1', controls:'', playsinline:'', preload:'metadata' }) ]);
    const src = embedUrl(l.video);
    if (!src) return null;   // chưa có video thì KHÔNG hiện khung (Quỳnh 11/18: bỏ khung trống); gắn link vào content là khung tự hiện
    const f = el('iframe', { src:src, title:'Video bài: ' + l.title, loading:'lazy', allow:'accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen', allowfullscreen:'' });
    return el('div', { class:'video' }, [ f ]);
  }

  // Khung "Bắt đầu nhanh trong 10 phút": 5 bước nhìn là hiểu, bấm vào để xem bài chi tiết (Quỳnh 11/18: hướng dẫn đang khó quá)
  function quickStart(){
    const steps = [ ['🖥️', 'Cài Claude TRÊN MÁY TÍNH và mua gói Pro', 'claude.com/download (bản máy tính, không phải điện thoại), đăng nhập, gói Pro khoảng 20 USD/tháng'], ['🌐', 'Cài Claude vào Chrome', 'Chrome Web Store, bấm Add to Chrome'], ['📦', 'Tải và giải nén công cụ', 'Nút "Tải công cụ" ngay bên dưới'],
                    ['💬', 'Mở công cụ trong Claude, dán 1 câu để cài hết', 'Claude tự cài mọi thứ còn lại, bạn chỉ bấm Cho phép'], ['🎬', 'Gõ /hieukenh kèm đường dẫn video', 'Công cụ tự chọn cách dựng đúng cho bạn'] ];
    const list = el('ol', { class:'qs-list' });
    steps.forEach((s, i) => list.appendChild(el('li', {}, [ el('span', { class:'qs-ico', text:s[0] }), el('div', {}, [ el('b', { text:(i+1) + '. ' + s[1] }), el('div', { class:'meta', text:s[2] }) ]) ])));
    const b = el('button', { class:'btn qs-btn', type:'button', text:'Xem hướng dẫn chi tiết từng bước →' }); b.onclick = () => openLesson('m1-1');
    return el('div', { class:'box qs' }, [ el('h3', { text:'⚡ Cài đặt nhanh: 5 bước' }), list, b ]);
  }

  // Dải hình các bước (mỗi bài có `flow`: 3-4 ô biểu tượng nối nhau) — nhìn là hiểu, đỡ phải đọc chữ (Quỳnh 11/21)
  function flowStrip(items){
    const w = el('div', { class:'flow' });
    items.forEach((it, i) => {
      if (i) w.appendChild(el('span', { class:'flow-arr', text:'→' }));
      w.appendChild(el('div', { class:'flow-node' }, [ el('span', { class:'flow-ico', text:it[0] }), el('span', { class:'flow-lb', text:it[1] }) ]));
    });
    return w;
  }
  // Mỗi bước thành 1 thẻ có số lớn: câu đầu in đậm, phần giải thích thêm nằm nhỏ phía dưới (dài thì thu gọn "Xem chi tiết")
  function stepCard(text, n){
    const m = text.match(/^(.{10,95}?)(?:: |\. )([\s\S]+)$/);
    const lead = m ? m[1] : text, rest = m ? m[2] : '';
    const body = el('div', { class:'st-body' }, [ el('div', { class:'st-lead', text:lead + (m && text.slice(lead.length, lead.length + 1) === '.' ? '.' : '') }) ]);
    if (rest) {
      if (rest.length > 140) body.appendChild(el('details', { class:'st-more' }, [ el('summary', { text:'Xem chi tiết' }), el('div', { text:rest }) ]));
      else body.appendChild(el('div', { class:'st-rest', text:rest }));
    }
    return el('div', { class:'step' }, [ el('div', { class:'st-n', text:String(n) }), body ]);
  }
  function copyBox(c){
    const pre = el('div', { class:'copytext', text:c.text });
    const b = el('button', { class:'btn copy-btn', type:'button', text:'📋 Sao chép' });
    b.onclick = async () => {
      try { await navigator.clipboard.writeText(c.text); b.textContent = '✓ Đã sao chép'; }
      catch(e){ const r = document.createRange(); r.selectNodeContents(pre); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); b.textContent = 'Bấm Ctrl+C / Cmd+C để chép'; }
      setTimeout(() => { b.textContent = '📋 Sao chép'; }, 2500);
    };
    return el('div', { class:'box' }, [ el('h3', { text:'📋 ' + c.label }), pre, b ]);
  }

  // Thẻ các kiểu video (bài "Chọn kiểu video"): ảnh mẫu thật + trông thế nào + hợp/không hợp + lệnh có nút sao chép
  function typeCards(types){
    const grid = el('div', { class:'types' });
    types.forEach(t => {
      // Có video mẫu thật thì phát video (ảnh làm bìa, chỉ tải khi bấm); không có thì ảnh; không có cả hai thì ô trống
      const pic = t.vid
        ? el('video', { class:'ty-img ty-vid', src:'video/' + t.vid + '?v=3', poster: t.img ? 'img/' + t.img + '?v=3' : '', controls:'', playsinline:'', preload:'none', 'aria-label':'Video mẫu: ' + t.name })
        : t.img
          ? el('img', { class:'ty-img', src:'img/' + t.img + '?v=1', alt:'Ảnh mẫu: ' + t.name, loading:'lazy' })
          : el('div', { class:'ty-img ty-empty', text:'Chưa có video mẫu' });
      // phát video này thì dừng video khác đang phát
      if (t.vid) pic.addEventListener('play', () => document.querySelectorAll('video.ty-vid').forEach(v => { if (v !== pic) v.pause(); }));
      const media = el('div', { class:'ty-media' }, [ pic ].concat(t.vidNote ? [ el('div', { class:'ty-vnote', text:t.vidNote }) ] : []));
      const cmd = el('button', { class:'ty-cmd', type:'button', title:'Bấm để sao chép lệnh', text:t.cmd + '  📋' });
      cmd.onclick = async () => {
        try { await navigator.clipboard.writeText(t.cmd); cmd.textContent = '✓ Đã chép ' + t.cmd; } catch(e){ cmd.textContent = t.cmd; }
        setTimeout(() => { cmd.textContent = t.cmd + '  📋'; }, 2000);
      };
      grid.appendChild(el('div', { class:'ty' }, [ media, el('div', { class:'ty-body' }, [
        el('h4', { text:t.name }), cmd,
        el('p', { class:'ty-look', text:t.look }),
        el('div', { class:'ty-fit' }, [ el('b', { text:'Hợp với: ' }), document.createTextNode(t.fit) ]),
        el('div', { class:'ty-no' }, [ el('b', { text:'Không hợp: ' }), document.createTextNode(t.notFit) ])
      ]) ]));
    });
    return el('div', { class:'box' }, [ el('h3', { text:'🖼️ Các kiểu video của công cụ' }), grid ]);
  }

  // Cập nhật một chạm + bật tự cập nhật (Quỳnh 10/12): một nút vừa tải bản mới vừa chép câu lệnh kèm mã riêng.
  function capNhatBox(){
    if (!data.kitUrl || !data.maCapNhat) return null;
    const cau = 'Cập nhật công cụ và bật tự cập nhật giúp mình. Lưu mã này vào file ma-cap-nhat.txt trong thư mục đang mở: ' + data.maCapNhat +
      ' . Rồi lấy file Hieu-Kenh-Edit-Video-AI zip mới nhất trong thư mục Tải xuống, giải nén ra một thư mục tạm, chạy scripts/cap_nhat.py trong bản mới đó để cập nhật thư mục đang mở. Giữ nguyên hồ sơ, kênh và video của mình.';
    const note = el('div', { class:'meta' }), pre = el('div', { class:'copytext', text:cau }); pre.hidden = true;
    const b = el('button', { class:'btn', type:'button', text:'⬇️ Tải bản mới và chép câu lệnh' });
    b.onclick = async () => {
      let chep = true;
      try { await navigator.clipboard.writeText(cau); } catch(e){ chep = false; pre.hidden = false; }
      const a = el('a', { href:data.kitUrl, target:'_blank', rel:'noopener' }); document.body.appendChild(a); a.click(); a.remove();
      note.textContent = chep ? 'Đang tải bản mới. Giờ dán vào Claude rồi bấm Enter.' : 'Đang tải bản mới. Chép đoạn dưới đây rồi dán vào Claude.';
    };
    return el('div', { class:'box' }, [ el('h3', { text:'🔄 Cập nhật và bật tự cập nhật (làm 1 lần)' }),
      el('p', { text:'Cài công cụ xong, bấm nút rồi dán vào Claude, ở đúng thư mục công cụ đang dùng. Từ sau công cụ tự cập nhật, video và hồ sơ của bạn giữ nguyên.' }), b, note, pre ]);
  }
  function kitBox(){
    const kit = data.kitUrl
      ? el('a', { class:'btn', href:data.kitUrl, target:'_blank', rel:'noopener', text:'📦 Tải công cụ' })
      : el('span', { class:'meta', text:'Công cụ được gửi trong nhóm Zalo hỗ trợ.' });
    const grp = el('a', { class:'ghost', href:data.group, target:'_blank', rel:'noopener', text:'💬 Vào nhóm Zalo hỗ trợ' });
    const box = el('div', { class:'box kit' }, [ el('p', { text:'Công cụ Hiểu Kênh Edit Video AI và nhóm hỗ trợ.' }), kit, grp ]);
    const cn = capNhatBox(); if (cn) return el('div', {}, [ box, cn ]);
    return box;
  }

  function openLesson(id){
    const all = flat(); const i = all.findIndex(l => l.id === id);
    const main = $('main'); main.textContent = '';
    if (i < 0) {   // màn chào: chưa chọn bài thì gợi ý bài kế tiếp chưa học
      const next = all.find(l => !prog.done[l.id]) || all[0];
      main.appendChild(el('div', { class:'welcome' }, [
        el('div', { class:'crumb', text:'Chào mừng bạn' }), el('h2', { text:'Làm chủ edit video bằng AI, từng bước một' }),
        el('div', { class:'teacher' }, [ el('img', { src:'img/nguoi-day.jpg', alt:'Lê Tú Quỳnh', width:'72', height:'72' }), el('div', {}, [ el('b', { text:'Lê Tú Quỳnh' }), el('div', { class:'meta', text:'Người sáng lập Hệ Sinh Thái HIỂU · đồng hành cùng bạn trong khoá này' }), el('p', { text:'Mình sẽ cầm tay chỉ việc để bạn tự dựng được video bằng AI. Làm theo từng bước, chỗ nào vướng cứ nhắn mình trong nhóm Zalo lớp.' }) ]) ]),
        el('p', { class:'meta', text:data.modules.length + ' module · ' + all.length + ' bài ngắn. Làm theo thứ tự, mỗi bài có các bước cụ thể và danh sách tự kiểm tra.' }),
        quickStart(),
        kitBox(),
        (() => { const b = el('button', { class:'btn', type:'button', text:'Bắt đầu: ' + next.title + ' →' }); b.onclick = () => openLesson(next.id); return b; })()
      ]));
      document.querySelectorAll('#menu a.les').forEach(a => a.classList.remove('on')); return;
    }
    const l = all[i]; prog.last = id; saveProg();
    document.querySelectorAll('#menu a.les').forEach(a => a.classList.toggle('on', a.dataset.id === id));
    const mi = data.modules.indexOf(l.mod);
    document.querySelectorAll('#menu details').forEach(d => { if (d.dataset.mod === l.mod.id) d.open = true; });
    main.appendChild(el('div', { class:'crumb', text:'Module ' + (mi+1) + ' · ' + l.mod.title }));
    main.appendChild(el('h2', { text:l.title }));
    main.appendChild(el('div', { class:'meta', text:'⏱ khoảng ' + l.min + ' phút' }));
    if (l.flow) main.appendChild(flowStrip(l.flow));
    if (i === 0) main.appendChild(kitBox());
    const vb = videoBox(l); if (vb) main.appendChild(vb);
    if (l.image) main.appendChild(el('img', { class:'illu', src:'img/' + l.image + '?v=4', alt:'Hình minh hoạ: ' + l.title, loading:'lazy' }));
    if (l.shots) l.shots.forEach(function (sh) {
      const wrap = el('div', { class:'shot-wrap' + (sh.narrow ? ' narrow' : '') }, [ el('img', { class:'illu', src:'img/' + sh.src + '?v=6', alt:sh.cap, loading:'lazy' }) ]);
      (sh.marks || []).forEach(function (m) { wrap.appendChild(el('div', { class:'mark ' + m.t, style:'left:' + m.x + '%;top:' + m.y + '%;width:' + m.w + '%;height:' + m.h + '%', 'data-label':m.label || '' })); });
      main.appendChild(el('figure', { class:'shot' }, [ wrap, el('figcaption', { text:sh.cap }) ]));
    });
    main.appendChild(el('div', { class:'box goal' }, [ el('h3', { text:'🎯 Sau bài này bạn có' }), el('p', { text:l.goal }) ]));
    if (l.types) main.appendChild(typeCards(l.types));
    main.appendChild(el('div', { class:'box' }, [ el('details', {}, [ el('summary', { text:'💡 Vì sao quan trọng' }), el('p', { text:l.why }) ]) ]));
    if (l.sample) main.appendChild(el('div', { class:'box' }, [ el('h3', { text:'🖥️ ' + l.sample.title }), el('pre', { class:'term', text:l.sample.text }), l.sample.note ? el('p', { class:'meta', text:l.sample.note }) : el('span') ]));
    if (l.copy) main.appendChild(copyBox(l.copy));
    const sc = el('div', { class:'steps-cards' }); l.steps.forEach((s, k) => sc.appendChild(stepCard(s, k + 1)));
    main.appendChild(el('div', { class:'box' }, [ el('h3', { text:'🛠️ Các bước làm' }), sc ]));
    const saved = prog.checks[id] || [];
    const chk = el('div', { class:'checks' });
    l.check.forEach((c, k) => {
      const cb = el('input', { type:'checkbox' }); cb.checked = !!saved[k];
      cb.onchange = () => { const arr = (prog.checks[id] || []).slice(); arr[k] = cb.checked; prog.checks[id] = arr; saveProg(); };
      chk.appendChild(el('label', {}, [ cb, document.createTextNode(c) ]));
    });
    main.appendChild(el('div', { class:'box' }, [ el('h3', { text:'✅ Tự kiểm tra' }), chk ]));
    if (l.note) main.appendChild(el('div', { class:'note' }, [ el('b', { text:'🧠 Nhớ một điều: ' }), document.createTextNode(l.note) ]));
    const done = el('button', { class:'btn done-btn' + (prog.done[id] ? ' is-done' : ''), type:'button', text: prog.done[id] ? '✓ Đã học xong (bấm để bỏ)' : 'Đã học xong bài này' });
    done.onclick = () => { prog.done[id] = !prog.done[id]; saveProg(); updateProgress(); openLesson(id); };
    main.appendChild(done);
    const left = l.mod.lessons.filter(x => !prog.done[x.id]).length, allDone = data.modules.every(m => m.lessons.every(x => prog.done[x.id]));
    if (prog.done[id]) {
      const msg = allDone ? '🏆 Chúc mừng! Bạn đã hoàn thành cả khoá. Giờ hãy dựng video đều mỗi ngày và nhắn mình kết quả nhé.'
        : left === 0 ? '🎉 Bạn đã đi hết Module ' + (mi+1) + ': ' + l.mod.title + '. Còn ' + data.modules.filter(m => !m.lessons.every(x => prog.done[x.id])).length + ' module nữa.'
        : 'Còn ' + left + ' bài nữa là xong Module ' + (mi+1) + '.';
      main.appendChild(el('div', { class:'cheer', text:msg }));
    }
    const pg = el('div', { class:'pager' });
    if (i > 0) { const b = el('button', { class:'ghost', type:'button', text:'← ' + all[i-1].title }); b.onclick = () => openLesson(all[i-1].id); pg.appendChild(b); }
    if (i < all.length - 1) { const b = el('button', { class:'ghost', type:'button', text:all[i+1].title + ' →' }); b.onclick = () => openLesson(all[i+1].id); pg.appendChild(b); }
    main.appendChild(pg);
    window.scrollTo({ top:0 });
  }

  $('go').onclick = () => { const p = $('phone').value.replace(/[\s.\-]/g, ''); if (!/^0\d{9}$/.test(p)) { showMsg('Số điện thoại cần đủ 10 số, bắt đầu bằng 0.'); return; } enter(p); };
  $('phone').addEventListener('keydown', e => { if (e.key === 'Enter') $('go').click(); });
  $('logout').onclick = () => { lsDel(LS_PHONE); location.reload(); };
  $('helpbtn').onclick = () => { $('help').hidden = false; };
  $('helpclose').onclick = () => { $('help').hidden = true; lsSet('editai_hoc_help_seen', '1'); };

  const saved = lsGet(LS_PHONE);
  if (saved) { $('phone').value = saved; enter(saved).then(() => { if (!$('app').hidden && !lsGet('editai_hoc_help_seen')) $('help').hidden = false; }); }
  else { $('phone').focus(); }
})();
