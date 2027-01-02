// Trang "100 điều" vốn chạy trên claude.ai (window.claude). Khi chạy trên web riêng, file này
// đóng vai window.claude bằng Supabase: dữ liệu ở bảng d100_docs, ảnh ở kho riêng tư "d100".
// Nội dung trang và ảnh KHÔNG nằm trong git (repo công khai), chỉ tải về sau khi đăng nhập.
(() => {
  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const uid = sb.auth.getSession().then(({ data }) => {
    if (!data.session) { location.replace('./'); return new Promise(() => {}); }
    return data.session.user.id;
  });

  const db = {
    collection: () => ({
      doc: id => ({
        set: async value => {
          const { error } = await sb.from('d100_docs').upsert({ user_id: await uid, doc_id: id, data: value, updated_at: new Date().toISOString() });
          if (error) throw error;
        },
      }),
      onSnapshot: async (next, fail) => {
        const { data, error } = await sb.from('d100_docs').select('doc_id,data').eq('user_id', await uid);
        if (error) return fail(error);
        next({ docs: data.map(r => ({ id: r.doc_id, data: () => r.data })), metadata: {} });
      },
    }),
  };

  // ảnh chị thêm: đẩy lên kho riêng rồi cất vào bộ nhớ máy để hiện ngay
  const assets = {
    upload: async blob => {
      const id = 'up-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      const { error } = await sb.storage.from('d100').upload(`${await uid}/_blob/${id}`, blob, { contentType: blob.type });
      if (error) throw error;
      const cache = await caches.open('d100-files');
      await cache.put(new URL('/_blob/' + id, location.origin), new Response(blob, { headers: { 'content-type': blob.type } }));
      return { id };
    },
  };

  const downloads = {
    save: async ({ filename, data }) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(data);
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    },
  };

  // app để nền rồi mở lại: có bản sổ mới thì tự nạp lại (đang gõ dở thì thôi)
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName)) return;
    const { data } = await sb.storage.from('d100').list(await uid, { search: 'page.html' });
    const ver = data?.find(f => f.name === 'page.html')?.updated_at;
    if (ver && ver !== localStorage.getItem('d100ver')) location.replace('./');
  });

  const user = { id: () => uid };
  window.claude = { use: async name => ({ db, assets, downloads, user }[name] || null) };
})();
