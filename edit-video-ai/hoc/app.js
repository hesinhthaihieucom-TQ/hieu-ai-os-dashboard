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

  function showMsg(t, ok){ const m = $('msg'); m.textContent = t; m.classList.toggle('ok', !!ok); m.hidden = false; }
  // Học viên 1:1 (được tặng khoá) vào bằng tài khoản email chung của hệ sinh thái.
  const LS_EMAIL = 'editai_hoc_email';
  const sb = window.supabase ? window.supabase.createClient('https://ltcjlnvceuspnwldsbgi.supabase.co', 'sb_publishable_j0ohsTIc7Df5_dz5vDiniA_nB5jPYWy') : null;
  let cach = 'sdt', dangKy = false;
  function veVao(){
    document.querySelectorAll('#ltabs button').forEach(b => b.classList.toggle('on', b.dataset.m === cach));
    $('f-sdt').hidden = cach !== 'sdt'; $('f-email').hidden = cach !== 'email';
    $('em-sub').textContent = dangKy ? 'Dùng đúng email bạn đã đăng ký khoá Huấn Luyện 1:1.' : 'Đăng nhập bằng email và mật khẩu bạn đã dùng cho khoá Huấn Luyện 1:1.';
    $('pw').placeholder = dangKy ? 'Đặt mật khẩu, ít nhất 6 ký tự' : 'Mật khẩu';
    $('signbtn').textContent = dangKy ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký';
    $('forgot').hidden = dangKy;
    $('go').textContent = chuNut();
    $('msg').hidden = true;
  }
  const chuNut = () => cach === 'email' && dangKy ? 'Đăng ký →' : 'Vào học →';
  function moKhoa(id, d){
    phone = id; data = d;
    try { prog = Object.assign({ done:{}, checks:{}, last:'' }, JSON.parse(lsGet(progKey()) || '{}')); } catch(e){}
    $('login').hidden = true; $('app').hidden = false;
    updateProgress(); route();
  }
  async function enterEmail(){
    $('msg').hidden = true; $('go').disabled = true; $('go').textContent = 'Đang kiểm tra…';
    try {
      const s = (await sb.auth.getSession()).data.session;
      if (!s) { lsDel(LS_EMAIL); return; }
      const r = await fetch('../api/edit-ai-hoc', { headers:{ Authorization: 'Bearer ' + s.access_token } });
      const d = await r.json();
      if (!r.ok) { showMsg(d.error || 'Có lỗi, bạn thử lại nhé.'); return; }
      if (!d.paid) { showMsg('Tài khoản này chưa được mở khoá. Nếu bạn là học viên 1:1, nhắn Zalo 0866 849 193 để được mở.'); return; }
      lsSet(LS_EMAIL, '1'); lsDel(LS_PHONE);
      moKhoa('u' + s.user.id, d);
    } catch(e){ showMsg('Không kết nối được. Bạn kiểm tra mạng rồi thử lại.'); }
    finally { $('go').disabled = false; $('go').textContent = chuNut(); }
  }
  async function goEmail(){
    if (!sb) { showMsg('Không kết nối được hệ thống đăng nhập, bạn tải lại trang nhé.'); return; }
    const email = $('em').value.trim(), password = $('pw').value;
    if (!email || password.length < 6) { showMsg('Nhập email và mật khẩu (ít nhất 6 ký tự).'); return; }
    $('msg').hidden = true; $('go').disabled = true; $('go').textContent = 'Đang xử lý…';
    let r;
    try { r = dangKy ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password }); }
    catch(e){ r = { error: e }; }
    $('go').disabled = false; $('go').textContent = chuNut();
    if (r.error) {
      const m = String(r.error.message || '');
      showMsg(/invalid login/i.test(m) ? 'Email hoặc mật khẩu chưa đúng.' : /already registered/i.test(m) ? 'Email này đã có tài khoản, bạn bấm Đăng nhập nhé.' : /not confirmed/i.test(m) ? 'Email chưa xác nhận. Bạn mở hộp thư bấm link xác nhận trước nhé.' : 'Chưa làm được, bạn thử lại nhé.');
      return;
    }
    if (dangKy && !r.data.session) { dangKy = false; veVao(); showMsg('Đã tạo tài khoản. Mở email bấm link xác nhận rồi quay lại đăng nhập.', true); return; }
    enterEmail();
  }

  async function enter(p){
    $('msg').hidden = true; $('go').disabled = true; $('go').textContent = 'Đang kiểm tra…';
    try {
      const r = await fetch('../api/edit-ai-hoc?phone=' + encodeURIComponent(p));
      const d = await r.json();
      if (!r.ok) { showMsg(d.error || 'Có lỗi, bạn thử lại nhé.'); return; }
      if (!d.paid) { showMsg('Chưa thấy khoản chuyển khoản của số này. Nếu bạn vừa chuyển, đợi 1–2 phút rồi thử lại. Cần hỗ trợ thì nhắn Zalo 0866 849 193.'); return; }
      lsSet(LS_PHONE, p); lsDel(LS_EMAIL);
      moKhoa(p, d);
    } catch(e){ showMsg('Không kết nối được. Bạn kiểm tra mạng rồi thử lại.'); }
    finally { $('go').disabled = false; $('go').textContent = 'Vào học →'; }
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
    if (/\.mp4(\?|$)/i.test(String(l.video || ''))) return el('div', { class:'video-file' }, [ el('video', Object.assign({ src:l.video + '?v=2', controls:'', playsinline:'', preload:'metadata' }, l.videoPoster ? { poster:'img/' + l.videoPoster + '?v=2' } : {})) ]);
    const src = embedUrl(l.video);
    if (!src) return null;   // chưa có video thì KHÔNG hiện khung (Quỳnh 11/18: bỏ khung trống); gắn link vào content là khung tự hiện
    const f = el('iframe', { src:src, title:'Video bài: ' + l.title, loading:'lazy', allow:'accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; fullscreen', allowfullscreen:'' });
    return el('div', { class:'video' }, [ f ]);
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
    return el('div', { class:'box copybox' }, [ el('h3', { text:'📋 ' + c.label }), pre, b ]);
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
    return el('div', { class:'box' }, [ el('h3', { text:'🔄 Đã cài bản cũ từ trước? Cập nhật 1 lần' }),
      el('p', { text:'Chỉ dành cho bạn đã cài công cụ trước đây: bấm nút rồi dán vào Claude, ở đúng thư mục công cụ đang dùng, không cần cài lại. Từ sau công cụ tự cập nhật, video và hồ sơ của bạn giữ nguyên.' }), b, note, pre ]);
  }
  // Gắn sẵn mã cập nhật riêng của học viên vào file zip ngay trên trình duyệt (Quỳnh 24/12): giải nén ra là tự cập nhật,
  // khỏi dán câu lệnh. Máy chủ Vercel không trả được file 25MB nên không chèn ở server. Chỉ thêm 1 file nhỏ, không nén lại.
  function chenFile(zip, ten, chu){
    const bytes = s => Uint8Array.from(s, c => c.charCodeAt(0));
    const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    let e = zip.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('zip');
    const so = v.getUint16(e + 10, true), dai = v.getUint32(e + 12, true), dau = v.getUint32(e + 16, true);
    const name = bytes(ten), data = bytes(chu);
    let crc = -1;
    for (const b of data) { crc ^= b; for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1)); }
    crc = (crc ^ -1) >>> 0;
    const khoi = (n, truong) => { const u = new Uint8Array(n), d = new DataView(u.buffer); truong.forEach(([o, s, x]) => s === 2 ? d.setUint16(o, x, true) : d.setUint32(o, x, true)); return u; };
    const local = khoi(30 + name.length + data.length, [[0,4,0x04034b50],[4,2,20],[12,2,33],[14,4,crc],[18,4,data.length],[22,4,data.length],[26,2,name.length]]);
    local.set(name, 30); local.set(data, 30 + name.length);
    const muc = khoi(46 + name.length, [[0,4,0x02014b50],[4,2,788],[6,2,20],[14,2,33],[16,4,crc],[20,4,data.length],[24,4,data.length],[28,2,name.length],[38,4,0x81A40000],[42,4,dau]]);
    muc.set(name, 46);
    const cuoi = khoi(22, [[0,4,0x06054b50],[8,2,so + 1],[10,2,so + 1],[12,4,dai + muc.length],[16,4,dau + local.length]]);
    return [zip.subarray(0, dau), local, zip.subarray(dau, dau + dai), muc, cuoi];
  }
  async function taiKemMa(){
    const r = await fetch(data.kitUrl);
    if (!r.ok) throw new Error('tai');
    const parts = chenFile(new Uint8Array(await r.arrayBuffer()), 'Hieu-Kenh-Edit-Video-AI/ma-cap-nhat.txt', data.maCapNhat);
    const url = URL.createObjectURL(new Blob(parts, { type:'application/zip' }));
    const a = el('a', { href:url, download:'Hieu-Kenh-Edit-Video-AI.zip' }); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function kitBox(){
    // Cài lần đầu chỉ bấm tải (Quỳnh 24/12): mã đã nằm sẵn trong file. Không gắn được thì quay về cách dán câu lệnh.
    const cau = data.maCapNhat ? 'Bật tự cập nhật giúp mình. Lưu mã này vào file ma-cap-nhat.txt trong thư mục đang mở: ' + data.maCapNhat + ' . Không làm gì khác.' : '';
    const note = el('div', { class:'meta' }), pre = el('div', { class:'copytext', text:cau }); pre.hidden = true;
    let kit;
    if (data.kitUrl) {
      kit = el('button', { class:'btn', type:'button', text:'📦 Tải công cụ' });
      kit.onclick = async () => {
        if (cau) {
          kit.disabled = true; note.textContent = 'Đang chuẩn bị công cụ của riêng bạn, chờ một chút và đừng đóng trang…';
          try {
            await taiKemMa();
            note.textContent = 'Đã tải xong. Giải nén rồi mở Claude trong thư mục công cụ là dùng được, công cụ tự cập nhật.';
            kit.disabled = false; return;
          } catch(e){ kit.disabled = false; }
        }
        let chep = !!cau;
        if (cau) { try { await navigator.clipboard.writeText(cau); } catch(e){ chep = false; pre.hidden = false; } }
        const a = el('a', { href:data.kitUrl, target:'_blank', rel:'noopener' }); document.body.appendChild(a); a.click(); a.remove();
        note.textContent = !cau ? 'Đang tải công cụ.' : chep ? 'Đang tải. Giải nén, mở Claude trong thư mục công cụ, dán rồi bấm Enter để bật tự cập nhật (làm 1 lần).' : 'Đang tải. Giải nén, mở Claude trong thư mục công cụ, chép đoạn dưới đây dán vào rồi bấm Enter để bật tự cập nhật.';
      };
    } else kit = el('span', { class:'meta', text:'Công cụ được gửi trong nhóm Zalo hỗ trợ.' });
    const grp = el('a', { class:'ghost', href:data.group, target:'_blank', rel:'noopener', text:'💬 Vào nhóm Zalo hỗ trợ' });
    const box = el('div', { class:'box kit' }, [ el('p', { text:'Công cụ Hiểu Kênh Edit Video AI và nhóm hỗ trợ.' }), kit, note, pre, grp ]);
    const cn = capNhatBox(); if (cn) return el('div', {}, [ box, cn ]);
    return box;
  }

  // Nhạc nền (Quỳnh 24/12): nghe thử, chọn bài, chép câu dặn Claude. Little Things nằm sẵn trong bộ công cụ từ bản 1.6.
  function nhacBox(){
    const cau = 'Lồng nhạc nền public/music/little-things.m4a trong thư mục công cụ vào video vừa dựng cho mình, nhạc nhỏ hơn giọng nói.';
    const au = el('audio', { src:'video/little-things.m4a', controls:'', preload:'none', style:'width:100%' });
    return el('div', {}, [
      el('div', { class:'box' }, [ el('h3', { text:'🎵 Nhạc nền: Little Things' }),
        el('p', { text:'Bấm nghe thử. Ưng thì chép câu dưới đây rồi dán vào Claude. Công cụ tự cập nhật là có sẵn bài này.' }), au ]),
      copyBox({ label:'Câu chọn bài Little Things', text:cau }),
      el('div', { class:'box' }, [ el('h3', { text:'🎧 Muốn bài khác?' }),
        el('p', { text:'Vào kho nhạc miễn phí Mixkit, nghe và tải bài bạn thích, rồi kéo file vào Claude và dặn: "Lồng bài này làm nhạc nền".' }),
        el('a', { class:'ghost', href:'https://mixkit.co/free-stock-music/', target:'_blank', rel:'noopener', text:'Mở kho nhạc Mixkit →' }) ])
    ]);
  }

  function updateProgress(){
    const all = flat(), n = all.filter(l => prog.done[l.id]).length, pct = all.length ? Math.round(n / all.length * 100) : 0;
    $('barfill').style.width = pct + '%'; $('progtxt').textContent = pct + '%';
  }
  const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };
  function btn(cls, text, fn){ const b = el('button', { class:cls, type:'button', text }); b.onclick = fn; return b; }
  const soXong = m => m.lessons.filter(l => prog.done[l.id]).length;
  const baiTiep = () => flat().find(l => !prog.done[l.id]) || flat()[0];

  // ---------- Trang chính: học tiếp + 5 chặng ----------
  function viewHome(main){
    const next = baiTiep(), started = Object.values(prog.done).some(Boolean);
    main.appendChild(el('div', { class:'hero' }, [
      el('div', { class:'crumb', text: started ? 'Học tiếp' : 'Bắt đầu từ đây' }),
      el('h2', { text:next.title }),
      el('div', { class:'meta', text:next.mod.title + ' · khoảng ' + next.min + ' phút' }),
      btn('btn wide', started ? 'Học tiếp →' : 'Bắt đầu học →', () => go(next.id))
    ]));
    main.appendChild(el('h3', { class:'sec', text:'Lộ trình ' + data.modules.length + ' chặng' }));
    data.modules.forEach((m, i) => {
      const xong = soXong(m), full = xong === m.lessons.length;
      const a = el('a', { class:'stage' + (full ? ' full' : ''), href:'#bai/' + m.id }, [
        el('span', { class:'stage-n', text: full ? '✓' : String(i+1) }),
        el('span', { class:'stage-body' }, [ el('b', { text:m.title }), el('small', { text:m.desc }) ]),
        el('span', { class:'stage-count', text:xong + '/' + m.lessons.length })
      ]);
      main.appendChild(a);
    });
    main.appendChild(kitBox());
    main.appendChild(nhacBox());
    main.appendChild(el('div', { class:'teacher' }, [ el('img', { src:'img/nguoi-day.jpg', alt:'Lê Tú Quỳnh', width:'56', height:'56' }), el('div', {}, [ el('b', { text:'Lê Tú Quỳnh' }), el('div', { class:'meta', text:'Đồng hành cùng bạn. Vướng chỗ nào cứ nhắn trong nhóm Zalo.' }) ]) ]));
  }

  // ---------- Video mẫu: lệnh nào ra video nào ----------
  function viewMau(main){
    const types = (flat().find(l => l.types) || {}).types || [];
    main.appendChild(el('h2', { text:'Lệnh nào ra video nào' }));
    main.appendChild(el('div', { class:'meta', text:'Bấm ▶ để xem video mẫu, bấm vào lệnh để sao chép.' }));
    const ALL = 'Bạn làm ngành nào? (xem tất cả)';
    const nganhs = [...new Set(types.flatMap(t => t.loc))];
    const sel = el('select', { class:'pick', 'aria-label':'Lọc theo ngành nghề' }, [ALL].concat(nganhs).map(n => el('option', { value:n, text:n })));
    const grid = el('div', { class:'grid' });
    const draw = () => {
      grid.textContent = '';
      types.filter(t => sel.value === ALL || t.loc.includes(sel.value)).forEach(t => grid.appendChild(typeCard(t)));
    };
    sel.value = nganhs.includes(prog.loc) ? prog.loc : ALL;
    sel.onchange = () => { prog.loc = sel.value; saveProg(); draw(); };
    main.appendChild(sel); main.appendChild(grid); draw();
  }
  // Hiện ảnh bìa + nút ▶; bấm mới thay bằng video (thanh điều khiển của trình duyệt không đè lên chữ trên bìa).
  function player(vid, img, label){
    const b = el('button', { class:'cover', type:'button', 'aria-label':'Xem video mẫu: ' + label }, [ el('img', { class:'mau', src:'img/' + img + '?v=8', alt:label, loading:'lazy' }), el('span', { class:'play', text:'▶' }) ]);
    b.onclick = () => {
      const v = el('video', { class:'mau', src:'video/' + vid + '?v=5', controls:'', playsinline:'', 'aria-label':'Video mẫu: ' + label });
      v.addEventListener('play', () => document.querySelectorAll('video.mau').forEach(o => { if (o !== v) o.pause(); }));
      b.replaceWith(v); const p = v.play(); if (p) p.catch(() => {});
    };
    return b;
  }
  function cmdBtn(cmd){
    const b = btn('cmd', cmd, async () => {
      try { await navigator.clipboard.writeText(cmd); b.textContent = '✓ Đã chép'; } catch(e){ return; }
      setTimeout(() => { b.textContent = cmd; }, 1800);
    });
    b.title = 'Bấm để sao chép lệnh'; return b;
  }
  function typeCard(t){
    const pic = t.vid ? player(t.vid, t.img, t.name)
      : t.img ? el('img', { class:'mau', src:'img/' + t.img + '?v=8', alt:'Ảnh mẫu: ' + t.name, loading:'lazy' })
      : el('div', { class:'mau empty', text:'Chưa có video mẫu' });
    return el('article', { class:'card' }, [ pic,
      el('h4', { text:t.name }), el('p', { class:'nganh' }, [ el('b', { text:'Ngành: ' }), document.createTextNode(t.nganh) ]), cmdBtn(t.cmd),
      el('details', {}, [ el('summary', { text:'Kiểu này ra sao?' }), el('p', { text:t.look }), el('p', {}, [ el('b', { text:'Hợp: ' }), document.createTextNode(t.fit) ]), el('p', {}, [ el('b', { text:'Không hợp: ' }), document.createTextNode(t.notFit) ]) ]),
      btn('btn small', 'Cách làm →', () => go(t.lesson))
    ]);
  }

  // ---------- Danh sách bài ----------
  function viewBai(main, mod){
    main.appendChild(el('h2', { text:'Bài học' }));
    const moMod = mod || baiTiep().mod.id;
    data.modules.forEach((m, i) => {
      const d = el('details', { class:'mod' });
      if (m.id === moMod) d.open = true;
      d.appendChild(el('summary', {}, [ el('span', { class:'stage-n', text:String(i+1) }), el('span', { class:'stage-body' }, [ el('b', { text:m.title }), el('small', { text:'Đã xong ' + soXong(m) + '/' + m.lessons.length + ' bài' }) ]) ]));
      m.lessons.forEach(l => d.appendChild(el('a', { class:'les' + (prog.done[l.id] ? ' done' : ''), href:'#' + l.id }, [
        el('span', { class:'dot', text: prog.done[l.id] ? '✓' : '' }),
        el('span', { class:'les-t' }, [ document.createTextNode(l.title) ].concat(l.cmd ? [ el('code', { text:l.cmd }) ] : []))
      ])));
      main.appendChild(d);
      if (mod && m.id === mod) setTimeout(() => d.scrollIntoView({ block:'start' }), 0);
    });
  }

  // ---------- Một bài: video mẫu → câu lệnh → các bước → tự kiểm ----------
  function viewLesson(main, id){
    const all = flat(), i = all.findIndex(l => l.id === id), l = all[i];
    prog.last = id; saveProg();
    const mi = data.modules.indexOf(l.mod);
    main.appendChild(el('a', { class:'back', href:'#bai/' + l.mod.id, text:'← Chặng ' + (mi+1) + ': ' + l.mod.title }));
    main.appendChild(el('h2', { text:l.title }));
    main.appendChild(el('div', { class:'meta', text:'Bài ' + (l.mod.lessons.findIndex(x => x.id === id) + 1) + '/' + l.mod.lessons.length + ' · khoảng ' + l.min + ' phút' }));
    if (l.nganh) main.appendChild(el('p', { class:'box nganh-box' }, [ el('b', { text:'👥 Ngành phù hợp: ' }), document.createTextNode(l.nganh) ]));
    const vb = videoBox(l); if (vb) main.appendChild(vb);
    if (l.demo) main.appendChild(el('figure', { class:'demo' }, [ player(l.demo, l.poster, l.title), el('figcaption', { text:'Video mẫu: kết quả bạn sẽ nhận' }) ]));
    else if (l.poster) main.appendChild(el('figure', { class:'demo' }, [ el('img', { class:'mau', src:'img/' + l.poster + '?v=8', alt:l.title }), el('figcaption', { text:'Chưa có video mẫu cho kiểu này' }) ]));
    if (l.flow) main.appendChild(flowStrip(l.flow));
    if (id === 'm1-3') main.appendChild(kitBox());
    if (l.types) main.appendChild(btn('btn wide', '🎬 Xem video mẫu của từng lệnh', () => go('mau')));
    if (l.image) main.appendChild(el('img', { class:'illu', src:'img/' + l.image + '?v=4', alt:'Hình minh hoạ: ' + l.title, loading:'lazy' }));
    (l.shots || []).forEach(sh => {
      const wrap = el('div', { class:'shot-wrap' + (sh.narrow ? ' narrow' : '') }, [ el('img', { class:'illu', src:'img/' + sh.src + '?v=8', alt:sh.cap, loading:'lazy' }) ]);
      (sh.marks || []).forEach(m => wrap.appendChild(el('div', { class:'mark ' + m.t, style:'left:' + m.x + '%;top:' + m.y + '%;width:' + m.w + '%;height:' + m.h + '%', 'data-label':m.label || '' })));
      main.appendChild(el('figure', { class:'shot' }, [ wrap, el('figcaption', { text:sh.cap }) ]));
    });
    [].concat(l.copy || []).forEach(c => main.appendChild(copyBox(c)));
    main.appendChild(el('h3', { class:'sec', text:'Làm theo ' + l.steps.length + ' bước' }));
    const sc = el('div', { class:'steps-cards' }); l.steps.forEach((s, k) => sc.appendChild(stepCard(s, k + 1))); main.appendChild(sc);
    if (l.sample) main.appendChild(el('div', { class:'box' }, [ el('h3', { text:'🖥️ ' + l.sample.title }), el('pre', { class:'term', text:l.sample.text }), l.sample.note ? el('p', { class:'meta', text:l.sample.note }) : el('span') ]));
    const saved = prog.checks[id] || [], chk = el('div', { class:'checks' });
    l.check.forEach((c, k) => {
      const cb = el('input', { type:'checkbox' }); cb.checked = !!saved[k];
      cb.onchange = () => { const arr = (prog.checks[id] || []).slice(); arr[k] = cb.checked; prog.checks[id] = arr; saveProg(); };
      chk.appendChild(el('label', {}, [ cb, document.createTextNode(c) ]));
    });
    main.appendChild(el('div', { class:'box' }, [ el('h3', { text:'✅ Tự kiểm tra' }), chk ]));
    main.appendChild(el('details', { class:'box more' }, [ el('summary', { text:'💡 Bài này để làm gì, cần nhớ gì' }), el('p', { text:l.goal }), el('p', { text:l.why }) ].concat(l.note ? [ el('p', { class:'note', text:l.note }) ] : [])));
    if (l.quay) main.appendChild(el('details', { class:'box more quay' }, [ el('summary', { text:'🎥 Kịch bản quay (chỉ bạn thấy)' }), copyBox({ label:'Đọc hoặc chép để quay video hướng dẫn', text:l.quay }) ]));
    main.appendChild(btn('btn wide done-btn' + (prog.done[id] ? ' is-done' : ''), prog.done[id] ? '✓ Đã học xong (bấm để bỏ)' : 'Đã học xong bài này', () => {
      prog.done[id] = !prog.done[id]; saveProg(); updateProgress();
      if (prog.done[id] && i < all.length - 1) go(all[i+1].id); else route();
    }));
    const pg = el('div', { class:'pager' });
    if (i > 0) pg.appendChild(btn('ghost', '← Bài trước', () => go(all[i-1].id)));
    if (i < all.length - 1) pg.appendChild(btn('ghost', 'Bài sau →', () => go(all[i+1].id)));
    main.appendChild(pg);
  }

  // Địa chỉ #home · #mau · #bai/<chặng> · #<mã bài>: nút Quay lại của điện thoại dùng được, F5 vẫn giữ chỗ.
  function route(){
    if (!data) return;
    const h = location.hash.slice(1) || prog.view || 'home', main = $('main');
    const [v, sub] = h.split('/');
    main.textContent = ''; main.className = 'main' + (v === 'mau' ? ' wide-main' : '');
    let tab = 'bai';
    if (flat().some(l => l.id === v)) viewLesson(main, v);
    else if (v === 'mau') { tab = 'mau'; viewMau(main); }
    else if (v === 'bai') viewBai(main, sub);
    else { tab = 'home'; viewHome(main); }
    prog.view = h; saveProg();
    ['home','mau','bai'].forEach(t => $('tab-' + t).classList.toggle('on', t === tab));
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  // ---------- Hướng dẫn khoanh sáng ----------
  const TOUR = [
    ['tab-home', 'Trang chính: bấm "Học tiếp" là vào đúng bài đang học dở.'],
    ['tab-mau', 'Video mẫu: xem mỗi lệnh dựng ra video trông thế nào, bấm vào lệnh để sao chép.'],
    ['tab-bai', 'Bài học: 5 chặng, mỗi bài làm theo từng bước rồi bấm "Đã học xong".'],
    ['barfill', 'Thanh này là tiến độ của bạn, tự lưu trên máy đang dùng.']
  ];
  let buoc = 0;
  function veTour(){
    const t = TOUR[buoc], node = t[0] === 'barfill' ? $('barfill').parentNode : $(t[0]), r = node.getBoundingClientRect(), ring = $('tour-ring');
    ring.style.cssText = 'left:' + (r.left - 4) + 'px;top:' + (r.top - 4) + 'px;width:' + (r.width + 8) + 'px;height:' + (r.height + 8) + 'px';
    $('tour-text').textContent = t[1]; $('tour-next').textContent = buoc < TOUR.length - 1 ? 'Tiếp →' : 'Đã hiểu';
  }
  const dongTour = () => { $('tour').hidden = true; lsSet('editai_hoc_help_seen', '1'); };
  const moTour = () => { buoc = 0; window.scrollTo(0, 0); $('tour').hidden = false; veTour(); };
  $('tour-next').onclick = () => { if (++buoc >= TOUR.length) dongTour(); else veTour(); };
  $('tour-skip').onclick = dongTour;
  window.addEventListener('resize', () => { if (!$('tour').hidden) veTour(); });

  $('go').onclick = () => { if (cach === 'email') { goEmail(); return; } const p = $('phone').value.replace(/[\s.\-]/g, ''); if (!/^0\d{9}$/.test(p)) { showMsg('Số điện thoại cần đủ 10 số, bắt đầu bằng 0.'); return; } enter(p); };
  ['phone', 'pw'].forEach(id => $(id).addEventListener('keydown', e => { if (e.key === 'Enter') $('go').click(); }));
  document.querySelectorAll('#ltabs button').forEach(b => b.onclick = () => { cach = b.dataset.m; dangKy = false; veVao(); });
  $('signbtn').onclick = () => { dangKy = !dangKy; veVao(); };
  // Đặt lại mật khẩu dùng trang Lộ trình (đã xử lý sẵn link trong email, nằm trong danh sách link được phép của Supabase).
  $('forgot').onclick = async () => {
    const email = $('em').value.trim();
    if (!sb || !email) { showMsg('Gõ email vào ô Email trước, rồi bấm lại "Quên mật khẩu?".'); return; }
    const r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + '/lotrinh90ngay/' });
    if (r.error) showMsg('Chưa gửi được, bạn thử lại sau ít phút nhé.');
    else showMsg('Đã gửi. Mở email (xem cả mục Spam), bấm link đặt mật khẩu mới rồi quay lại đây đăng nhập.', true);
  };
  $('logout').onclick = async () => {
    if (lsGet(LS_EMAIL) && sb) { try { await sb.auth.signOut({ scope:'local' }); } catch(e){} }
    lsDel(LS_PHONE); lsDel(LS_EMAIL); location.hash = ''; location.reload();
  };
  $('helpbtn').onclick = moTour;

  const saved = lsGet(LS_PHONE);
  if (saved) { $('phone').value = saved; enter(saved).then(() => { if (!$('app').hidden && !lsGet('editai_hoc_help_seen')) moTour(); }); }
  else if (lsGet(LS_EMAIL) && sb) { cach = 'email'; veVao(); enterEmail().then(() => { if (!$('app').hidden && !lsGet('editai_hoc_help_seen')) moTour(); }); }
  else { $('phone').focus(); }
})();
