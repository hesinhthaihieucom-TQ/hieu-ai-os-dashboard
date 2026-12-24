// Khối "Tâm thức tiền" dùng chung cho Trang chủ, Tổng Kết Tuần, Tổng Kết Tháng.
// Lý do: cảm nhận lúc ghi là phần làm app khác sổ thu chi thường, nhưng trước đây chỉ hiện thành 1 icon
// nhỏ cạnh từng giao dịch nên người dùng không thấy "tâm thức" nằm ở đâu (Quỳnh 24/12).
(function(){
  const FEEL = {
    green: { face:'😊', name:'Biết ơn', color:'var(--accent)', soft:'var(--accent-soft)', say:'Phần lớn tiền đi qua trong <b>biết ơn</b>.', practice:'Giữ nhịp này: nhận hay cho đi đều nói “cảm ơn”.' },
    red:   { face:'😰', name:'Lo âu', color:'var(--danger)', soft:'var(--danger-soft)', say:'Phần lớn tiền đi qua trong <b>lo âu</b>.', practice:'Trước khoản chi tới: thở 1 nhịp, nói “cảm ơn” rồi mới trả.' },
    // "Tự động" gồm cả khoản nhập từ sao kê (mặc định gray), nên không gọi là "vô cảm".
    gray:  { face:'😶', name:'Tự động', color:'var(--ink-mute)', soft:'var(--line)', say:'Phần lớn tiền đi qua mà <b>không để ý</b>.', practice:'Khoản tới, dừng 1 nhịp và hỏi: mình đang thấy gì?' },
  };
  const KEYS = ['green','red','gray'];

  window.tamThucCardHtml = function(entries, periodLabel, opts){
    opts = opts || {};
    const list = (entries||[]).filter(e=>FEEL[e.vibe]);
    const head = `<div style="font-size:13px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--gold-dark);">🪷 Tâm thức tiền · ${periodLabel}</div>`;
    const wrap = body => `<div class="section tam-thuc" style="background:var(--gold-soft);border:2px solid var(--gold-line);">${head}${body}</div>`;
    if(!list.length) return wrap(`<div style="font-size:16px;line-height:1.5;margin-top:8px;">Ghi 1 khoản kèm cảm xúc để thấy lòng mình với tiền.</div>`);

    const count = {}; KEYS.forEach(k=>count[k] = list.filter(e=>e.vibe===k).length);
    // Làm tròn sao cho 3 số luôn cộng đúng 100%
    const pct = {}; KEYS.forEach(k=>pct[k] = Math.floor(count[k]/list.length*100));
    const rest = 100 - KEYS.reduce((t,k)=>t+pct[k],0);
    const top = KEYS.slice().sort((a,b)=>count[b]-count[a])[0];
    pct[top] += rest;

    const redBy = {};
    list.filter(e=>e.vibe==='red' && e.type==='expense').forEach(e=>{ const k = e.category_label || 'Khác'; redBy[k] = (redBy[k]||0) + Number(e.amount); });
    const worst = Object.keys(redBy).sort((a,b)=>redBy[b]-redBy[a])[0];
    const area = opts.weakestArea && typeof WEAKEST_AREA_INFO !== 'undefined' ? WEAKEST_AREA_INFO[opts.weakestArea] : null;
    const row = (icon, html, key) => `<div ${key?`data-key="${key}" `:''}style="display:flex;gap:10px;align-items:flex-start;background:var(--panel);border-radius:14px;padding:10px 12px;margin-top:8px;font-size:15.5px;line-height:1.45;${key?'cursor:pointer;':''}"><span style="font-size:20px;flex:none;">${icon}</span><span style="flex:1;">${html}</span>${key?'<span style="color:var(--ink-mute);">›</span>':''}</div>`;

    return wrap(`
      <div style="font-size:19px;line-height:1.4;margin:8px 0 12px;">${FEEL[top].say}</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
        ${KEYS.map(k=>`<div style="background:var(--panel);border:2px solid ${k===top?FEEL[k].color:'transparent'};border-radius:16px;padding:10px 2px;text-align:center;"><div style="font-size:28px;line-height:1;">${FEEL[k].face}</div><div style="font-size:20px;font-weight:900;color:${FEEL[k].color};margin-top:4px;">${pct[k]}%</div><div style="font-size:13.5px;color:var(--ink-soft);">${FEEL[k].name}</div></div>`).join('')}
      </div>
      <div style="display:flex;height:12px;border-radius:999px;overflow:hidden;margin:10px 0 4px;">${KEYS.map(k=>`<div style="width:${pct[k]}%;background:${FEEL[k].color};"></div>`).join('')}</div>
      ${worst ? row('⚡', `Lo âu nhiều nhất ở <b>${esc(String(worst).split(' / ')[0])}</b>`) : ''}
      ${area ? row('🔒', `Nút chặn đang kẹt: <b>${esc(area.label)}</b>`, 'thiet-lap-nhanh') : ''}
      ${row('🌱', `<b>Thực hành:</b> ${FEEL[top].practice}`)}
    `);
  };
})();
