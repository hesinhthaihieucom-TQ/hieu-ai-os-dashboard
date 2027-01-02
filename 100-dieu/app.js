// Cửa vào: đăng nhập → tải trang + ảnh riêng của mình về máy → mở trang.
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const $ = id => document.getElementById(id);
// màn đang mở sổ: mỗi lần một câu, giữ đủ lâu để mặt trời kịp mọc
const QUOTES = ['Hôm nay là một ngày đẹp để bắt đầu.', 'Mình xứng đáng với một năm thật rực rỡ.', 'Mỗi điều mình làm là một bông hoa nở thêm.', 'Điều tuyệt vời đang trên đường đến với mình.', 'Sống trọn từng ngày, yêu trọn từng phút.', 'Năm nay mình toả sáng theo cách của riêng mình.'];
let shownAt = 0;
const show = id => {
  ['auth', 'wait', 'setup'].forEach(x => { $(x).hidden = x !== id; });
  document.body.classList.toggle('opening', id === 'wait');
  if (id !== 'wait') return;
  shownAt = Date.now();
  $('quote').textContent = QUOTES[Math.floor(Math.random() * QUOTES.length)];
};
const progress = (done, all) => { $('progress').textContent = done + ' / ' + all; $('bar').style.width = done / all * 100 + '%'; };
const enter = () => setTimeout(() => location.replace('trang'), Math.max(0, 2600 - (Date.now() - shownAt)));
const note = t => { $('note').textContent = t; };
const CACHE = 'd100-files';
const local = path => new URL(path, location.href.split('?')[0]);
let mode = 'in';

document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
  mode = b.dataset.mode;
  document.querySelectorAll('[data-mode]').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('go').textContent = mode === 'in' ? 'Đăng nhập' : 'Đăng ký';
  note('');
});

$('form').onsubmit = async e => {
  e.preventDefault();
  const cred = { email: $('email').value.trim(), password: $('pass').value };
  note('Đang vào…');
  const { data, error } = mode === 'in' ? await sb.auth.signInWithPassword(cred) : await sb.auth.signUp(cred);
  if (error) return note(mode === 'in' ? 'Email hoặc mật khẩu chưa khớp.' : 'Chưa đăng ký được: ' + error.message);
  if (!data.session) return note('Mở email để xác nhận rồi quay lại đăng nhập nhé.');
  start(data.session);
};

// trang được nạp kèm cầu nối Supabase để lưu dữ liệu và ảnh
function wrap(html) {
  const head = '<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes">'
    + '<script src="https://unpkg.com/@supabase/supabase-js@2"><\/script><script src="supabase-client.js"><\/script><script src="shim.js"><\/script>';
  return new Response(html.replace('<head>', '<head>' + head), { headers: { 'content-type': 'text/html; charset=utf-8' } });
}

async function keep(cache, name, blob) {
  if (name === 'page.html') return cache.put(local('trang'), wrap(await blob.text()));
  const url = name.startsWith('_blob/') ? new URL('/' + name, location.origin) : local('img/' + name);
  return cache.put(url, new Response(blob, { headers: { 'content-type': blob.type } }));
}

async function download(uid) {
  const store = sb.storage.from('d100');
  const [top, mine] = await Promise.all([store.list(uid, { limit: 500 }), store.list(uid + '/_blob', { limit: 500 })]);
  if (top.error) throw top.error;
  const names = [...top.data.filter(f => f.id).map(f => f.name), ...(mine.data || []).map(f => '_blob/' + f.name)];
  if (!names.includes('page.html')) return false;
  const cache = await caches.open(CACHE);
  let done = 0;
  for (let i = 0; i < names.length; i += 6) {
    await Promise.all(names.slice(i, i + 6).map(async name => {
      // trang chính tải lại mỗi lần để có bản mới; ảnh đã có trên máy thì thôi
      const url = name.startsWith('_blob/') ? new URL('/' + name, location.origin) : local('img/' + name);
      if (name !== 'page.html' && await cache.match(url)) { done++; return; }
      let data, error;
      if (name === 'page.html') {
        // đường dẫn ký mỗi lần một khác: không bị kho trả bản cũ đã nhớ
        const signed = await store.createSignedUrl(uid + '/' + name, 60);
        if (signed.error) throw signed.error;
        const res = await fetch(signed.data.signedUrl, { cache: 'no-store' });
        if (!res.ok) throw new Error('chưa tải được sổ');
        data = await res.blob();
        localStorage.setItem('d100ver', top.data.find(f => f.name === name).updated_at);
      } else ({ data, error } = await store.download(uid + '/' + name));
      if (error) throw error;
      await keep(cache, name, data);
      progress(++done, names.length);
    }));
  }
  return true;
}

// lần đầu: chọn các tệp trong thư mục 100-DIEU-NAP để đưa vào kho riêng của mình
$('files').onchange = async e => {
  const files = [...e.target.files];
  if (!files.some(f => f.name === 'page.html')) return note('Chọn đủ mọi tệp trong thư mục, gồm cả page.html.');
  const { data: { session } } = await sb.auth.getSession();
  show('wait');
  const cache = await caches.open(CACHE);
  let done = 0;
  // page.html lên sau cùng: đứt giữa chừng thì lần sau vẫn hỏi nạp lại
  files.sort((a, b) => (a.name === 'page.html') - (b.name === 'page.html'));
  for (const f of files) {
    const { error } = await sb.storage.from('d100').upload(session.user.id + '/' + f.name, f, { upsert: true, contentType: f.type || 'text/html' });
    if (error) { show('setup'); return note('Chưa tải lên được ' + f.name + ': ' + error.message); }
    await cache.delete(local('img/' + f.name));
    await keep(cache, f.name, f);
    progress(++done, files.length);
  }
  enter();
};

async function ready() {
  if (!('serviceWorker' in navigator)) throw new Error('Trình duyệt này chưa mở được app.');
  await navigator.serviceWorker.register('sw.js');
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) await new Promise(r => navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }));
}

async function start(session) {
  show('wait');
  note('');
  try {
    await ready();
    if (new URLSearchParams(location.search).has('nap') || !await download(session.user.id)) return show('setup');
    enter();
  } catch (err) {
    // mất mạng mà trên máy đã có bản cũ thì vẫn mở được
    if (await (await caches.open(CACHE)).match(local('trang'))) return location.replace('trang');
    show('auth');
    note('Chưa mở được: ' + (err.message || 'kiểm tra mạng rồi thử lại.'));
  }
}

sb.auth.getSession().then(({ data }) => (data.session ? start(data.session) : show('auth')));
