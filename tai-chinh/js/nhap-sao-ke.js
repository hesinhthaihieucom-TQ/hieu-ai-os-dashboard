(function(){
// "Nhập sao kê" — người dùng tải file Excel/CSV sao kê từ app ngân hàng, app ĐỌC NGAY TRÊN MÁY (không gửi file đi đâu),
// đoán danh mục theo nội dung, người dùng chỉnh rồi nhập hàng loạt vào tc_finance_entries (06/12/2026, Quỳnh: "có nhập sao kê").
// Không cần đổi schema: chống nhập trùng bằng cách so ngày+loại+số tiền với giao dịch đã có trong khoảng ngày của file.
// Vibe mặc định 'gray' (vô cảm/tự động) vì giao dịch từ sao kê không có cảm xúc lúc phát sinh — người dùng sửa sau ở Ghi Chép nếu muốn.

const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const NO_DESC_LABEL = 'Giao dịch ngân hàng (không ghi nội dung)';

// Bỏ dấu + hạ chữ thường để so khớp tên cột/nội dung không phụ thuộc cách gõ dấu của từng ngân hàng.
function norm(s){ return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ').trim(); }

// Tên cột các ngân hàng VN hay dùng (VCB, TCB, MB, BIDV, VietinBank, ACB...) — khớp theo "chứa từ khoá".
const COLS = {
  date:   ['ngay giao dich','ngay gd','ngay hach toan','ngay hieu luc','thoi gian giao dich','thoi gian','ngay','date','transaction date','posting date'],
  debit:  ['ghi no','so tien no','phat sinh no','so tien chi','tien ra','rut ra','chi ra','debit','withdrawal','so tien rut'],
  credit: ['ghi co','so tien co','phat sinh co','tien vao','gui vao','nop vao','credit','deposit','so tien nap'],
  amount: ['so tien giao dich','so tien gd','so tien','gia tri giao dich','amount','gia tri'],
  desc:   ['noi dung giao dich','noi dung chuyen khoan','noi dung','dien giai giao dich','dien giai','mo ta','chi tiet giao dich','chi tiet','description','details','ghi chu','narrative'],
  party:  ['ten nguoi nhan','ten doi tac','doi tac','ten tai khoan doi ung','nguoi chuyen','nguoi nhan','ben doi ung','counterparty'],
};
function findCol(header, keys, skip){
  for(const key of keys){
    for(let i=0;i<header.length;i++){
      if(skip && skip.includes(i)) continue;
      if(header[i] && (header[i]===key || header[i].includes(key))) return i;
    }
  }
  return -1;
}

function parseAmount(v){
  if(v==null || v==='') return null;
  if(typeof v === 'number') return isFinite(v) ? v : null;
  let s = String(v).replace(/[^\d.,\-+()]/g,'').trim();
  if(!s) return null;
  let neg = /^-|^\(.*\)$/.test(s); s = s.replace(/[-+()]/g,'');
  const lastDot = s.lastIndexOf('.'), lastComma = s.lastIndexOf(',');
  if(lastDot>=0 && lastComma>=0){ // cả 2 dấu: dấu đứng sau cùng là phần thập phân
    const dec = Math.max(lastDot,lastComma); s = s.slice(0,dec).replace(/[.,]/g,'') + '.' + s.slice(dec+1);
  } else if(lastDot>=0 || lastComma>=0){
    const sep = lastDot>=0 ? '.' : ',', parts = s.split(sep);
    // nhiều dấu, hoặc đúng 3 chữ số sau dấu → dấu phân cách hàng nghìn (kiểu VN 1.234.567); còn lại → thập phân
    if(parts.length>2 || parts[parts.length-1].length===3) s = parts.join(''); else s = parts.join('.');
  }
  const n = parseFloat(s); if(!isFinite(n)) return null;
  return neg ? -n : n;
}

function ymd(y,m,d){
  if(y<100) y += 2000;
  if(m<1||m>12||d<1||d>31||y<2000||y>2100) return null;
  return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
}
function parseDate(v){
  if(v==null || v==='') return null;
  if(v instanceof Date){ const t = new Date(v.getTime()+12*3600000); return ymd(t.getFullYear(), t.getMonth()+1, t.getDate()); } // +12h tránh lệch ngày do múi giờ của SheetJS
  if(typeof v === 'number' && v>20000 && v<80000){ const t = new Date(Math.round((v-25569)*86400000)); return ymd(t.getUTCFullYear(), t.getUTCMonth()+1, t.getUTCDate()); }
  const s = String(v).trim();
  let m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/); if(m) return ymd(+m[1],+m[2],+m[3]);
  m = s.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})/); if(m) return ymd(+m[3],+m[2],+m[1]); // định dạng VN: ngày/tháng/năm
  return null;
}

// CSV: tự dò dấu phân cách (, ; tab), xử lý ô trong ngoặc kép có dấu phân cách/xuống dòng.
function parseCsv(text){
  text = text.replace(/^﻿/,'');
  const first = text.split(/\r?\n/).slice(0,10).join('\n');
  const cnt = c=>(first.match(new RegExp(c==='\t'?'\t':'\\'+c,'g'))||[]).length;
  const delim = [',',';','\t'].sort((a,b)=>cnt(b)-cnt(a))[0];
  const rows=[]; let row=[], cell='', q=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(q){ if(ch==='"'){ if(text[i+1]==='"'){ cell+='"'; i++; } else q=false; } else cell+=ch; }
    else if(ch==='"') q=true;
    else if(ch===delim){ row.push(cell); cell=''; }
    else if(ch==='\n'){ row.push(cell); rows.push(row); row=[]; cell=''; }
    else if(ch!=='\r') cell+=ch;
  }
  if(cell!==''||row.length){ row.push(cell); rows.push(row); }
  return rows;
}

function loadXlsxLib(){
  if(window.XLSX) return Promise.resolve();
  return new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=XLSX_URL; s.onload=res; s.onerror=()=>rej(new Error('Không tải được bộ đọc Excel — kiểm tra mạng rồi thử lại, hoặc dùng file CSV.')); document.head.appendChild(s); });
}

async function fileToRows(file){
  const name = (file.name||'').toLowerCase();
  if(/\.(xlsx|xls|xlsm)$/.test(name)){
    await loadXlsxLib();
    const wb = window.XLSX.read(await file.arrayBuffer(), { type:'array', cellDates:true });
    // Lấy sheet có nhiều dòng nhất (nhiều ngân hàng để trang bìa/tóm tắt ở sheet đầu)
    let best=[], bestLen=0;
    wb.SheetNames.forEach(n=>{ const r = window.XLSX.utils.sheet_to_json(wb.Sheets[n], { header:1, raw:true, defval:'' }); if(r.length>bestLen){ best=r; bestLen=r.length; } });
    return best;
  }
  if(/\.(csv|txt|tsv)$/.test(name)) return parseCsv(await file.text());
  throw new Error('Mình đọc được file Excel (.xlsx/.xls) hoặc CSV. File PDF thì chưa đọc được — trong app ngân hàng hãy chọn xuất Excel/CSV nhé.');
}

// Dò dòng tiêu đề + gán cột, rồi đổi mỗi dòng thành giao dịch {date,type,amount,desc,party}.
function extractTransactions(rows){
  let hi=-1, map=null;
  for(let i=0;i<Math.min(rows.length,60);i++){
    const header = rows[i].map(norm);
    const date = findCol(header, COLS.date); if(date<0) continue;
    const debit = findCol(header, COLS.debit), credit = findCol(header, COLS.credit);
    const amount = (debit<0 && credit<0) ? findCol(header, COLS.amount, [date]) : -1;
    if(debit<0 && credit<0 && amount<0) continue;
    map = { date, debit, credit, amount, desc: findCol(header, COLS.desc, [date,debit,credit,amount]), party: findCol(header, COLS.party, [date,debit,credit,amount]) };
    hi = i; break;
  }
  if(!map) throw new Error('Mình chưa nhận ra cột Ngày / Số tiền trong file này. Hãy tải file sao kê gốc (Excel hoặc CSV) từ app ngân hàng, đừng sửa gì trong file rồi thử lại.');
  const out=[];
  for(let i=hi+1;i<rows.length;i++){
    const r = rows[i]; const date = parseDate(r[map.date]); if(!date) continue;
    let type=null, amount=null;
    if(map.debit>=0 || map.credit>=0){
      const d = map.debit>=0 ? parseAmount(r[map.debit]) : null, c = map.credit>=0 ? parseAmount(r[map.credit]) : null;
      if(d && Math.abs(d)>0){ type='expense'; amount=Math.abs(d); } else if(c && Math.abs(c)>0){ type='income'; amount=Math.abs(c); }
    } else {
      const a = parseAmount(r[map.amount]); if(a){ type = a<0 ? 'expense' : 'income'; amount = Math.abs(a); }
    }
    if(!type || !amount) continue;
    const desc = map.desc>=0 ? String(r[map.desc]||'').replace(/\s+/g,' ').trim() : '';
    const party = map.party>=0 ? String(r[map.party]||'').replace(/\s+/g,' ').trim() : '';
    out.push({ date, type, amount: Math.round(amount), desc, party });
  }
  if(out.length===0) throw new Error('Không thấy giao dịch nào trong file này. Kiểm tra lại đúng file sao kê chưa nhé.');
  return out;
}

// Luật đoán danh mục theo nội dung (không dấu). Nhãn trả về sẽ ưu tiên khớp danh mục sẵn có của người dùng.
const RULES = [
  [/luong|salary|payroll/, 'Lương', 'income'],
  [/thuong|bonus/, 'Thưởng', 'income'],
  [/grab ?food|shopee ?food|now\b|baemin|highlands|starbucks|phuc long|cafe|coffee|ca phe|tra sua|nha hang|quan an|an uong|com |bun |pho |lau |bbq/, 'Ăn uống', 'expense'],
  [/grab|be ?group|xanh sm|gojek|taxi|xang|petrolimex|gui xe|ve xe|bus|vetc|epass/, 'Di chuyển', 'expense'],
  [/shopee|lazada|tiki|tiktok ?shop|sendo|winmart|vinmart|coopmart|bach hoa|aeon|mua sam|dien may|the gioi di dong|fpt shop/, 'Mua sắm', 'expense'],
  [/evn|tien dien|tien nuoc|nuoc sach|viettel|vnpt|mobifone|vinaphone|fpt telecom|internet|cuoc|wifi|gas\b/, 'Điện nước', 'expense'],
  [/tien nha|thue nha|thue phong|nha tro|chung cu|phi quan ly/, 'Thuê nhà', 'expense'],
  [/hoc phi|khoa hoc|truong|sach|udemy|english|tieng anh/, 'Học tập', 'expense'],
  [/benh vien|phong kham|nha thuoc|pharmacity|long chau|thuoc|bao hiem|y te/, 'Sức khỏe', 'expense'],
  [/netflix|spotify|youtube|cgv|lotte cinema|game|steam|giai tri|du lich|khach san|booking|agoda|ve may bay|vietjet|bamboo/, 'Giải trí', 'expense'],
  [/lai tien gui|lai suat|interest/, 'Lãi tiền gửi', 'income'],
  [/tiet kiem|gui tiet kiem|tich luy/, 'Tiết kiệm', 'tich_luy'],
  [/tra no|vay|the tin dung|credit card|fecredit|home credit|tra gop/, 'Trả nợ', 'expense'],
];

// Chuyển tiền giữa các tài khoản CỦA CHÍNH NGƯỜI DÙNG (Quỳnh 06/12: "chuyển sang tài khoản khác cùng tên thì bỏ qua") không phải thu/chi
// thật — nhập vào sẽ làm thu và chi cùng phồng lên. Nhận diện: (1) tên người dùng nằm trong nội dung/người nhận, (2) từ khoá chuyển nội bộ,
// (3) có 1 khoản chi + 1 khoản thu CÙNG NGÀY CÙNG SỐ TIỀN trong file. Chỉ là mặc định bỏ chọn — người dùng tích lại được nếu bị nhận nhầm.
const INTERNAL_RE = /chuyen (khoan )?noi bo|giua (cac )?(tai khoan|vi)|tai khoan (cua )?(ban|minh|chinh minh)|nap tien (vao )?vi|rut tien (tu )?vi|self transfer|own account/;
function markInternal(rows, fullName){
  const tokens = norm(fullName).split(' ').filter(t=>t.length>1);
  rows.forEach(r=>{
    const text = norm(r.desc+' '+r.party);
    r.internal = INTERNAL_RE.test(text) || (tokens.length>=2 && tokens.every(t=>text.includes(t)));
  });
  const pending = {}; // khoá ngày|số tiền → các dòng chi/thu chưa ghép
  rows.forEach(r=>{
    if(r.internal || (r.type!=='expense' && r.type!=='income')) return;
    const k = r.date+'|'+r.amount; const other = r.type==='expense' ? 'income' : 'expense';
    const bucket = pending[k] || (pending[k] = { expense:[], income:[] });
    if(bucket[other].length){ const m = bucket[other].shift(); m.internal = true; r.internal = true; } else bucket[r.type].push(r);
  });
}

// Gom nhóm "giống nhau" để áp 1 lần cho nhiều dòng: có nội dung → theo nội dung đã chuẩn hoá (bỏ số dài như mã GD); không nội dung → theo số tiền.
function groupKey(t){
  const d = norm(t.desc + ' ' + t.party).replace(/\d{5,}/g,'').replace(/\b(ft|mbvcb|ibft|ck|chuyen khoan|chuyen tien)\b/g,'').trim();
  return d.length>=3 ? 'd:'+d.slice(0,30) : 'a:'+t.type+':'+t.amount;
}

function render(container, ctx){
  const state = {
    stage: 'pick',           // pick | review | done
    busy: false, error: null,
    fileName: '',
    rows: [],                // giao dịch đã đọc + quyết định của người dùng
    cats: [],                // tc_categories của người dùng
    sheetIdx: null,
    saving: false, savedCount: 0, newCats: 0,
    queue: [], qi: 0, applySame: true, classified: 0, customOpen: false, // bước hỏi từng giao dịch chưa rõ sau khi nhập
  };
  const draw = ()=>{ container.innerHTML = html(); bind(); };
  draw();

  async function loadCats(){
    const { data } = await ctx.supabase.from('tc_categories').select('*').eq('user_id', ctx.user.id);
    state.cats = data || [];
  }
  const catLabels = (type)=> state.cats.filter(c=>c.type===type).map(c=>c.label);

  // Đoán danh mục: (1) tên danh mục của chính người dùng xuất hiện trong nội dung, (2) luật từ khoá — ưu tiên đổi sang nhãn người dùng đã có.
  function guess(t){
    const text = norm(t.desc + ' ' + t.party);
    if(!text.trim()) return { label:null, type:t.type };
    for(const c of state.cats.filter(c=>c.type===t.type)){ const k = norm(c.label); if(k.length>=3 && text.includes(k)) return { label:c.label, type:t.type }; }
    for(const [re,label,type] of RULES){
      if(!re.test(text)) continue;
      if(type==='tich_luy' || type===t.type){
        const mine = state.cats.find(c=>c.type===type && norm(c.label)===norm(label));
        return { label: mine ? mine.label : label, type };
      }
    }
    return { label:null, type:t.type }; // có nội dung nhưng chưa đoán được → để người dùng chọn
  }

  async function handleFile(file){
    state.busy = true; state.error = null; draw();
    try{
      await loadCats();
      const tx = extractTransactions(await fileToRows(file));
      // Chống trùng: so với giao dịch đã có trong khoảng ngày của file (cùng ngày + loại + số tiền; đếm theo số lượng)
      const dates = tx.map(t=>t.date).sort(); const from = dates[0], to = dates[dates.length-1];
      const { data: existing } = await ctx.supabase.from('tc_finance_entries').select('entry_date,type,amount').eq('user_id', ctx.user.id).gte('entry_date', from).lte('entry_date', to);
      const have = {}; (existing||[]).forEach(e=>{ const k = e.entry_date+'|'+e.type+'|'+Math.round(Number(e.amount)); have[k] = (have[k]||0)+1; });
      markInternal(tx, (ctx.profile && ctx.profile.full_name) || '');
      state.rows = tx.map((t,i)=>{
        const g = guess(t); const k = t.date+'|'+t.type+'|'+t.amount;
        const dup = have[k]>0; if(dup) have[k]--;
        const unknown = !g.label;
        // Mặc định NHẬP HẾT (Quỳnh 06/12: phần lớn giao dịch sao kê là chưa rõ) — chỉ bỏ chọn dòng ĐÃ CÓ (trùng).
        // Dòng chưa rõ vào danh mục 'Khác', người dùng chỉnh sau nếu muốn.
        return { id:i, ...t, type:g.type, label:g.label, dup, unknown, on: !dup && !t.internal };
      });
      state.fileName = file.name; state.stage = 'review';
    } catch(e){ state.error = e.message || 'Không đọc được file — thử lại giúp mình.'; }
    state.busy = false; draw();
  }

  async function doImport(){
    const pick = state.rows.filter(r=>r.on);
    if(pick.length===0 || state.saving) return;
    state.saving = true; state.error = null; draw();
    const payload = pick.map(r=>({
      user_id: ctx.user.id, entry_date: r.date, type: r.type, amount: r.amount,
      description: (r.desc || r.party || NO_DESC_LABEL).slice(0,120),
      category: null, category_label: r.label || 'Khác', vibe: 'gray', vibe_reason: null,
    }));
    for(let i=0;i<payload.length;i+=200){
      const { data, error } = await ctx.supabase.from('tc_finance_entries').insert(payload.slice(i,i+200)).select('id');
      if(error){ state.saving=false; state.error='Không lưu được — thử lại. ('+error.message+')'; draw(); return; }
      (data||[]).forEach((d,j)=>{ if(pick[i+j]) pick[i+j].dbId = d.id; }); // giữ id để lát nữa đổi danh mục từng giao dịch chưa rõ
    }
    // Danh mục mới dùng ở đây thì lưu vào tc_categories để lần sau hiện lại (giống Ghi Chép)
    const need = {}; payload.forEach(p=>{ if(!state.cats.some(c=>c.type===p.type && c.label===p.category_label)) need[p.type+'|'+p.category_label] = { user_id: ctx.user.id, type:p.type, label:p.category_label, default_classification:null }; });
    const newCats = Object.values(need);
    if(newCats.length) await ctx.supabase.from('tc_categories').insert(newCats);
    state.savedCount = payload.length; state.newCats = newCats.length; state.saving = false;
    // Giao dịch chưa rõ vừa nhập vào 'Khác' → hỏi từng cái (mỗi màn 1 giao dịch) để người dùng chọn danh mục đúng
    state.queue = pick.filter(r=>!r.label && r.dbId); state.qi = 0; state.classified = 0; state.applySame = true;
    state.stage = state.queue.length ? 'sort' : 'done'; draw();
  }

  // ---------- giao diện ----------
  function pickHtml(){
    return `
      <div style="text-align:center;padding:18px 0 8px;">
        <div style="font-size:64px;line-height:1;">🏦📥</div>
        <div style="font-size:22px;font-weight:900;margin-top:12px;">Nhập sao kê ngân hàng</div>
        <div style="font-size:16px;color:var(--ink-soft);margin-top:6px;">Tải file Excel hoặc CSV từ app ngân hàng</div>
      </div>
      <label id="ss-pick" class="btn btn-full" style="display:block;text-align:center;font-size:19px;cursor:pointer;margin:14px 0 8px;">${state.busy?'⏳ Đang đọc file…':'📂 Chọn file sao kê'}
        <input type="file" id="ss-file" accept=".xlsx,.xls,.csv,.txt,.tsv" style="display:none;" ${state.busy?'disabled':''}>
      </label>
      <div style="text-align:center;font-size:16px;color:var(--ink-soft);">🔒 File được đọc ngay trên máy bạn, không gửi đi đâu</div>
      ${state.error ? `<div class="error-box" style="margin-top:14px;">${esc(state.error)}</div>` : ''}
      <details id="ss-howto" style="margin-top:20px;">
        <summary style="cursor:pointer;font-size:17px;font-weight:800;color:var(--accent);padding:8px 0;">❓ Tải sao kê ở đâu?</summary>
        <div style="font-size:16px;line-height:1.7;padding:6px 2px;">
          <div>🏦 Mở app ngân hàng → <b>Tài khoản</b> → <b>Sao kê / Lịch sử giao dịch</b></div>
          <div>📅 Chọn khoảng thời gian (vd 1 tháng gần nhất)</div>
          <div>📊 Chọn xuất file <b>Excel</b> hoặc <b>CSV</b> (không chọn PDF)</div>
          <div>📱 Lưu về máy rồi bấm "Chọn file" ở trên</div>
        </div>
      </details>`;
  }

  function reviewHtml(){
    const rows = state.rows;
    const pick = rows.filter(r=>r.on);
    const sum = t=>pick.filter(r=>r.type===t).reduce((s,r)=>s+r.amount,0);
    const unk = rows.filter(r=>r.unknown && !r.label && !r.internal).length;
    const internals = rows.filter(r=>r.internal).length;
    const dups = rows.filter(r=>r.dup).length;
    const tile = (ic,val,label,color)=>`<div style="background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:10px 2px;text-align:center;"><div style="font-size:22px;">${ic}</div><div style="font-size:17px;font-weight:900;${color?`color:${color};`:''}">${val}</div><div style="font-size:15px;color:var(--ink-soft);">${label}</div></div>`;
    return `
      <div class="ss-sum" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;">
        ${tile('💰',fmtMoneyShort(sum('income')),'Thu','var(--accent)')}
        ${tile('💸',fmtMoneyShort(sum('expense')),'Chi','var(--danger)')}
        ${tile('🏦',fmtMoneyShort(sum('tich_luy')),'Tích lũy')}
      </div>
      <div style="font-size:16px;color:var(--ink-soft);margin-bottom:10px;line-height:1.5;">📄 ${esc(state.fileName)} · ${rows.length} giao dịch${dups?` · <b>${dups}</b> đã có sẵn`:''}${internals?` · <b>${internals}</b> chuyển giữa TK của bạn (bỏ qua)`:''}${unk?` · <b>${unk}</b> chưa rõ`:''}</div>
      ${state.error ? `<div class="error-box">${esc(state.error)}</div>` : ''}
      <div id="ss-list" style="display:flex;flex-direction:column;gap:8px;">
        ${rows.map(r=>{
          const unknown = !r.label && !r.internal;
          const ic = r.internal ? '🔁' : unknown ? '❓' : categoryIcon(r.label, r.type);
          const col = r.type==='income' ? 'var(--accent)' : r.type==='tich_luy' ? 'var(--gold)' : 'var(--danger)';
          const title = r.desc || r.party || 'Không ghi nội dung';
          return `<div class="ss-row" style="display:flex;align-items:center;gap:10px;background:${unknown?'var(--gold-soft)':'var(--panel)'};border:1px solid var(--line);border-radius:16px;padding:10px 10px;${r.on?'':'opacity:.55;'}">
            <span data-ss-toggle="${r.id}" style="flex:none;width:30px;height:30px;border-radius:50%;border:2px solid ${r.on?'var(--accent)':'var(--line)'};background:${r.on?'var(--accent)':'transparent'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:17px;cursor:pointer;">${r.on?'✓':''}</span>
            <div data-ss-edit="${r.id}" style="flex:1;min-width:0;cursor:pointer;">
              <div style="font-size:16px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${r.desc||r.party?'':'color:var(--ink-soft);font-style:italic;'}">${esc(title)}</div>
              <div style="font-size:15px;color:var(--ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(r.date.slice(8)+'/'+r.date.slice(5,7))} · ${ic} ${r.internal?'<b>Chuyển giữa TK của bạn</b>':unknown?'<b>Chưa rõ → vào “Khác”</b> · chạm để chọn':esc(r.label)}${r.dup?' · <b>đã có</b>':''}</div>
            </div>
            <div data-ss-edit="${r.id}" style="flex:none;font-size:17px;font-weight:900;color:${col};cursor:pointer;">${r.type==='income'?'+':'−'}${fmtMoneyShort(r.amount)}</div>
          </div>`;
        }).join('')}
      </div>
      <div style="position:sticky;bottom:calc(var(--bn-h,76px) + 8px);margin-top:14px;display:flex;gap:10px;">
        <button class="btn btn-ghost" id="ss-back" style="margin:0;flex:none;">◀</button>
        <button class="btn btn-full" id="ss-import" style="margin:0;" ${pick.length===0||state.saving?'disabled':''}>${state.saving?'Đang nhập…':`✓ Nhập ${pick.length} giao dịch`}</button>
      </div>
      ${sheetHtml()}`;
  }

  function sheetHtml(){
    const r = state.rows.find(x=>x.id===state.sheetIdx);
    if(!r) return `<div class="gc-sheet"></div>`;
    const key = groupKey(r);
    const same = state.rows.filter(x=>x.id!==r.id && groupKey(x)===key).length;
    const labels = catLabels(r.type);
    const bub = (label,ic,col)=>`<div class="gc-bub ${r.label===label?'sel':''}" data-ss-cat="${esc(label)}" style="flex:none;"><i style="background:${col}26;${r.label===label?`box-shadow:0 0 0 3px ${col};`:''}">${ic}</i><b>${esc(label)}</b></div>`;
    const sugg = RULES.filter(x=>x[2]===r.type).map(x=>x[1]).filter(l=>!labels.some(m=>norm(m)===norm(l)));
    return `<div class="gc-sheet open"><div class="gc-sheet-in">
      <div class="gc-sheet-head"><b style="font-size:18px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(r.desc||r.party||'Không ghi nội dung')}</b><span class="gc-x" data-ss-close="1">✕</span></div>
      <div style="font-size:16px;color:var(--ink-soft);margin-bottom:10px;">${esc(r.date.split('-').reverse().join('/'))} · <b>${r.type==='income'?'+':'−'}${r.amount.toLocaleString('vi-VN')}đ</b></div>
      <div class="seg" style="margin-bottom:12px;">${[['income','💰 Thu'],['expense','💸 Chi'],['tich_luy','🏦 Tích lũy']].map(([k,l])=>`<div class="${r.type===k?'on':''}" data-ss-type="${k}" style="font-size:16px;font-weight:800;">${l}</div>`).join('')}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px 4px;margin-bottom:12px;">
        ${labels.map(l=>bub(l,categoryIcon(l,r.type),categoryColor(l))).join('')}
        ${sugg.map(l=>bub(l,categoryIcon(l,r.type),categoryColor(l))).join('')}
      </div>
      <input type="text" id="ss-custom" class="step-text" placeholder="➕ Danh mục khác (gõ tên)" style="margin-bottom:10px;">
      ${same>0 ? `<label style="display:flex;align-items:center;gap:10px;font-size:16px;margin-bottom:12px;cursor:pointer;"><input type="checkbox" id="ss-apply-same" checked style="width:22px;height:22px;"> Áp dụng cho ${same} giao dịch giống</label>` : ''}
      <div style="display:flex;gap:10px;">
        <button class="btn btn-ghost btn-full" id="ss-skip" style="margin:0;">🚫 Bỏ qua dòng này</button>
        <button class="btn btn-full" id="ss-custom-ok" style="margin:0;">✓ Dùng tên này</button>
      </div>
    </div></div>`;
  }

  // ---------- hỏi từng giao dịch chưa rõ ----------
  function sortHtml(){
    const r = state.queue[state.qi];
    const total = state.queue.length;
    const key = groupKey(r);
    const same = state.queue.slice(state.qi+1).filter(x=>groupKey(x)===key).length;
    const mine = catLabels(r.type);
    const extra = RULES.filter(x=>x[2]===r.type).map(x=>x[1]).filter(l=>!mine.some(m=>norm(m)===norm(l)));
    const list = [...mine, ...extra].slice(0,11);
    const col = r.type==='income' ? 'var(--accent)' : r.type==='tich_luy' ? 'var(--gold)' : 'var(--danger)';
    return `
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
        <div style="flex:1;height:10px;border-radius:5px;background:var(--line);overflow:hidden;"><div style="width:${Math.round(state.qi/total*100)}%;height:100%;background:var(--accent);border-radius:5px;"></div></div>
        <b style="font-size:17px;">${state.qi+1}/${total}</b>
      </div>
      <div style="text-align:center;padding:6px 0 12px;">
        <div style="font-size:15px;color:var(--ink-soft);">${esc(r.date.split('-').reverse().join('/'))}</div>
        <div style="font-size:38px;font-weight:900;color:${col};line-height:1.15;">${r.type==='income'?'+':'−'}${r.amount.toLocaleString('vi-VN')}đ</div>
        <div style="font-size:17px;font-weight:700;margin-top:6px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;${r.desc||r.party?'':'color:var(--ink-soft);font-style:italic;'}">${esc(r.desc||r.party||'Không ghi nội dung')}</div>
      </div>
      <div style="font-size:18px;font-weight:900;text-align:center;margin-bottom:10px;">${r.type==='income'?'Khoản thu này là gì?':'Khoản chi này là gì?'}</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px 4px;">
        ${list.map(l=>{ const c = categoryColor(l); return `<div class="gc-bub" data-sort-cat="${esc(l)}" style="flex:none;"><i style="background:${c}26;">${categoryIcon(l,r.type)}</i><b>${esc(l)}</b></div>`; }).join('')}
        <div class="gc-bub" id="sort-more" style="flex:none;"><i style="background:var(--line);">➕</i><b>Khác…</b></div>
      </div>
      ${same>0 ? `<label style="display:flex;align-items:center;justify-content:center;gap:10px;font-size:16px;margin-top:14px;cursor:pointer;"><input type="checkbox" id="sort-same" ${state.applySame?'checked':''} style="width:22px;height:22px;"> Áp dụng cho ${same} giao dịch giống</label>` : ''}
      <div style="display:flex;gap:10px;margin-top:14px;">
        <button class="btn btn-ghost" id="sort-prev" style="margin:0;flex:none;" ${state.qi===0?'disabled':''}>◀</button>
        <button class="btn btn-ghost btn-full" id="sort-skip" style="margin:0;">⏭ Để sau (giữ ở “Khác”)</button>
      </div>
      <div class="gc-sheet ${state.customOpen?'open':''}"><div class="gc-sheet-in">
        <div class="gc-sheet-head"><b>➕ Tên danh mục</b><span class="gc-x" data-sort-close="1">✕</span></div>
        <input type="text" id="sort-custom" class="step-text" placeholder="VD: Quà biếu, Sửa xe…" style="margin-bottom:12px;">
        <button class="btn btn-full" id="sort-custom-ok" style="margin:0;">✓ Dùng tên này</button>
      </div></div>`;
  }

  async function sortPick(label){
    const r = state.queue[state.qi]; if(!r || !label) return;
    const key = groupKey(r);
    const targets = state.applySame ? state.queue.filter((x,i)=>i>=state.qi && groupKey(x)===key) : [r];
    const ids = targets.map(x=>x.dbId);
    await ctx.supabase.from('tc_finance_entries').update({ category_label: label }).in('id', ids);
    if(!state.cats.some(c=>c.type===r.type && c.label===label)){
      await ctx.supabase.from('tc_categories').insert({ user_id: ctx.user.id, type: r.type, label, default_classification: null });
      state.cats.push({ type:r.type, label }); state.newCats++;
    }
    state.classified += targets.length;
    state.queue = state.queue.filter((x,i)=> i<state.qi || !targets.includes(x)); // bỏ các dòng vừa xử lý, qi giữ nguyên = dòng kế tiếp
    state.customOpen = false;
    if(state.qi >= state.queue.length) state.stage = 'done';
    draw();
  }

  function doneHtml(){
    return `
      <div style="text-align:center;padding:30px 0 10px;">
        <div style="font-size:72px;line-height:1;">🎉</div>
        <div style="font-size:22px;font-weight:900;margin-top:12px;">Đã nhập ${state.savedCount} giao dịch</div>
        ${state.classified?`<div style="font-size:16px;color:var(--ink-soft);margin-top:6px;">✅ Đã phân loại ${state.classified} giao dịch</div>`:''}
        ${state.newCats?`<div style="font-size:16px;color:var(--ink-soft);margin-top:6px;">+ ${state.newCats} danh mục mới</div>`:''}
        <div style="font-size:16px;color:var(--ink-soft);margin-top:8px;line-height:1.5;">Cảm xúc đặt mặc định là 😐 — vào Ghi chép chạm từng giao dịch để sửa nếu muốn.</div>
      </div>
      <div class="step-tiles two" style="margin-top:10px;">
        <div class="step-tile v" data-goto="ghi-chep"><i>✍️</i><span>Ghi chép</span></div>
        <div class="step-tile v" data-goto="tong-ket"><i>📊</i><span>Tổng kết</span></div>
      </div>
      <button class="btn btn-ghost btn-full" id="ss-again" style="margin-top:14px;">📥 Nhập file khác</button>`;
  }

  function html(){
    return `<span class="tour-trigger" id="ss-tour">❓</span>` + (state.stage==='pick' ? pickHtml() : state.stage==='review' ? reviewHtml() : state.stage==='sort' ? sortHtml() : doneHtml());
  }

  function applyLabel(r, label, type, toSame){
    const key = groupKey(r);
    const targets = toSame ? state.rows.filter(x=>groupKey(x)===key) : [r];
    targets.forEach(x=>{
      x.type = type; x.label = label; x.unknown = false;
      if(!x.dup) x.on = true;
    });
  }

  function bind(){
    const tour = container.querySelector('#ss-tour');
    if(tour) tour.onclick = ()=>{ if(window.startPageTour) window.startPageTour(state.stage==='pick'
      ? [{ selector:'#ss-pick', title:'Chọn file sao kê', text:'Chọn file Excel hoặc CSV đã tải từ app ngân hàng. File chỉ được đọc trên máy bạn.' }, { selector:'#ss-howto', title:'Chưa có file?', text:'Bấm vào đây xem cách tải sao kê từ app ngân hàng.' }]
      : state.stage==='sort' ? [{ selector:'.gc-bub', title:'Chọn danh mục', text:'Chạm 1 danh mục là xong, app tự sang giao dịch kế tiếp. Bấm “Để sau” nếu chưa biết.' }] : [{ selector:'.ss-sum', title:'Tổng nhanh', text:'Tổng thu / chi / tích lũy của các giao dịch đang được chọn.' }, { selector:'#ss-list', title:'Danh sách giao dịch', text:'Chạm vòng tròn bên trái để chọn/bỏ nhập. Chạm vào dòng để đổi danh mục. Dòng ❓ là giao dịch chưa rõ nội dung — vẫn được nhập vào “Khác”, bạn chạm vào để chọn danh mục đúng.' }, { selector:'#ss-import', title:'Nhập', text:'Bấm để nhập các giao dịch đã chọn vào Ghi chép. Xong app sẽ hỏi từng giao dịch chưa rõ để bạn chọn danh mục.' }]); };
    container.querySelectorAll('[data-goto]').forEach(el=>{ el.onclick = ()=>{ location.hash = el.getAttribute('data-goto'); }; });
    const file = container.querySelector('#ss-file');
    if(file) file.onchange = (e)=>{ const f = e.target.files && e.target.files[0]; if(f) handleFile(f); };
    container.querySelectorAll('[data-ss-toggle]').forEach(el=>{ el.onclick = ()=>{ const r = state.rows.find(x=>x.id===Number(el.getAttribute('data-ss-toggle'))); if(r){ r.on = !r.on; draw(); } }; });
    container.querySelectorAll('[data-ss-edit]').forEach(el=>{ el.onclick = ()=>{ state.sheetIdx = Number(el.getAttribute('data-ss-edit')); draw(); }; });
    container.querySelectorAll('[data-ss-close]').forEach(el=>{ el.onclick = ()=>{ state.sheetIdx = null; draw(); }; });
    const cur = ()=>state.rows.find(x=>x.id===state.sheetIdx);
    container.querySelectorAll('[data-ss-type]').forEach(el=>{ el.onclick = ()=>{ const r = cur(); if(r){ r.type = el.getAttribute('data-ss-type'); r.label = null; r.unknown = true; r.on = false; } draw(); }; });
    const same = ()=>{ const c = container.querySelector('#ss-apply-same'); return !!(c && c.checked); };
    container.querySelectorAll('[data-ss-cat]').forEach(el=>{ el.onclick = ()=>{ const r = cur(); if(r){ applyLabel(r, el.getAttribute('data-ss-cat'), r.type, same()); } state.sheetIdx = null; draw(); }; });
    const ok = container.querySelector('#ss-custom-ok');
    if(ok) ok.onclick = ()=>{ const r = cur(); const v = (container.querySelector('#ss-custom').value||'').trim(); if(r && v){ applyLabel(r, v, r.type, same()); state.sheetIdx = null; draw(); } };
    const skip = container.querySelector('#ss-skip');
    if(skip) skip.onclick = ()=>{ const r = cur(); if(r){ const targets = same() ? state.rows.filter(x=>groupKey(x)===groupKey(r)) : [r]; targets.forEach(x=>{ x.on = false; }); } state.sheetIdx = null; draw(); };
    container.querySelectorAll('[data-sort-cat]').forEach(el=>{ el.onclick = ()=>sortPick(el.getAttribute('data-sort-cat')); });
    const sameEl = container.querySelector('#sort-same'); if(sameEl) sameEl.onchange = ()=>{ state.applySame = sameEl.checked; };
    const sMore = container.querySelector('#sort-more'); if(sMore) sMore.onclick = ()=>{ state.customOpen = true; draw(); const i = container.querySelector('#sort-custom'); if(i) i.focus(); };
    container.querySelectorAll('[data-sort-close]').forEach(el=>{ el.onclick = ()=>{ state.customOpen = false; draw(); }; });
    const sOk = container.querySelector('#sort-custom-ok'); if(sOk) sOk.onclick = ()=>{ const v = (container.querySelector('#sort-custom').value||'').trim(); if(v) sortPick(v); };
    const sSkip = container.querySelector('#sort-skip'); if(sSkip) sSkip.onclick = ()=>{ state.qi++; if(state.qi >= state.queue.length) state.stage = 'done'; draw(); };
    const sPrev = container.querySelector('#sort-prev'); if(sPrev) sPrev.onclick = ()=>{ if(state.qi>0){ state.qi--; draw(); } };
    const back = container.querySelector('#ss-back'); if(back) back.onclick = ()=>{ state.stage='pick'; state.rows=[]; draw(); };
    const imp = container.querySelector('#ss-import'); if(imp) imp.onclick = doImport;
    const again = container.querySelector('#ss-again'); if(again) again.onclick = ()=>{ state.stage='pick'; state.rows=[]; state.error=null; draw(); };
  }
}

window.Modules = window.Modules || {};
window.Modules['nhap-sao-ke'] = { title:'Nhập sao kê', render };
// Xuất để test thủ công (không dùng ở nơi khác)
window.__SaoKe = { parseAmount, parseDate, parseCsv, extractTransactions };
})();
