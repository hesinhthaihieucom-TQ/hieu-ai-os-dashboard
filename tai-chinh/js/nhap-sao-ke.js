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

function render(container, ctx, opts){
  opts = opts || {};
  const state = {
    stage: 'pick',           // pick | review | done
    busy: false, error: null,
    fileName: '',
    rows: [],                // giao dịch đã đọc + quyết định của người dùng
    cats: [],                // tc_categories của người dùng
    sheetIdx: null,
    saving: false, savedCount: 0, newCats: 0,
    queue: [], qi: 0, applySame: true, classified: 0, customOpen: false, // bước hỏi từng giao dịch chưa rõ sau khi nhập
    mg: { rows:[], sel:{}, f:'khac', month:'all', shown:60, sheet:false, custom:false, loading:false, edit:null }, // màn quản lý hàng loạt
    keepIds: {},             // id các khoản chị chủ động "Giữ nguyên ở Khác" — lưu ở module_drafts (vibe_reason hiện ra trong Ghi Chép nên không dùng được)
    pending: 0,              // số giao dịch đã lưu nhưng vẫn ở 'Khác' (màn hỏi từng cái mất khi chuyển trang → cho làm tiếp)
  };
  const draw = ()=>{ container.innerHTML = html(); bind(); };
  draw();
  if(opts.manage) openManage(); // vào từ ô 🗂 Quản lý giao dịch trong menu
  const KEEP_KEY = 'nhap-sao-ke-giu-khac';
  async function loadKeep(){ const d = await loadModuleDraft(ctx, KEEP_KEY); state.keepIds = {}; ((d&&d.ids)||[]).forEach(i=>{ state.keepIds[i]=1; }); }
  const saveKeep = ()=>saveModuleDraft(ctx, KEEP_KEY, { ids: Object.keys(state.keepIds) });
  // Quỳnh 07/12: "mất rồi, mở lại đi" — màn phân loại chỉ nằm trong bộ nhớ trang, rời đi là mất, nên đếm các dòng còn ở 'Khác' (trừ các khoản đã bấm Giữ) để có nút làm tiếp.
  loadKeep().then(()=>ctx.supabase.from('tc_finance_entries').select('id').eq('user_id',ctx.user.id).eq('category_label','Khác').in('type',['income','expense']).limit(1500))
    .then(({data})=>{ const n = (data||[]).filter(e=>!state.keepIds[e.id]).length; if(n>0 && state.stage==='pick'){ state.pending = n; draw(); } }).catch(()=>{});

  // ---------- quản lý hàng loạt (Quỳnh 07/12: "màn hình quản lý từng giao dịch vừa nhập, không cần vào từng giao dịch") ----------
  async function openManage(){
    state.stage = 'manage'; state.mg.loading = true; state.mg.sel = {}; state.mg.shown = 60; state.mg.sheet = false; state.mg.custom = false; draw();
    await loadCats(); await loadKeep();
    const { data, error } = await ctx.supabase.from('tc_finance_entries').select('id,entry_date,type,amount,description,category_label,category,vibe,vibe_reason').eq('user_id',ctx.user.id).order('entry_date',{ascending:false}).limit(1500);
    state.mg.rows = (data||[]).map(e=>({ id:e.id, date:e.entry_date, type:e.type, amount:Math.round(Number(e.amount)), desc:e.description||'', label:e.category_label||'', cls:e.category||'', vibe:e.vibe||'', reason:e.vibe_reason||'' }));
    state.mg.loading = false; if(error) state.error = 'Không tải được danh sách — thử lại.'; draw();
  }
  function mgVisible(){
    const m = state.mg;
    return m.rows.filter(r=>{
      if(m.f==='khac' && (!(r.label==='Khác' && (r.type==='income'||r.type==='expense')) || state.keepIds[r.id])) return false;
      if(m.f==='income' && r.type!=='income') return false;
      if(m.f==='expense' && r.type!=='expense') return false;
      if(m.month!=='all' && r.date.slice(0,7)!==m.month) return false;
      return true;
    });
  }
  const mgSelIds = ()=>Object.keys(state.mg.sel).filter(k=>state.mg.sel[k]);
  function manageHtml(){
    const m = state.mg;
    if(m.loading) return `<div style="text-align:center;padding:60px 0;font-size:18px;color:var(--ink-soft);">⏳ Đang tải…</div>`;
    const vis = mgVisible(); const shown = vis.slice(0, m.shown);
    const months = [...new Set(m.rows.map(r=>r.date.slice(0,7)))].sort().reverse();
    const nSel = mgSelIds().length;
    const allOn = vis.length>0 && vis.every(r=>m.sel[r.id]);
    const selStyle = 'width:100%;padding:12px 14px;border:1px solid var(--line);border-radius:12px;font-size:16px;font-family:inherit;background:var(--input-bg);color:var(--ink);';
    const rowHtml = r=>{
      const on = !!m.sel[r.id]; const col = r.type==='income' ? 'var(--accent)' : r.type==='tich_luy' ? 'var(--gold)' : 'var(--danger)';
      return `<div data-mg-row="${r.id}" style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;border:1px solid ${on?'var(--accent)':'var(--line)'};background:${on?'var(--accent-soft)':'var(--panel)'};cursor:pointer;">
        <div data-mg-chk="${r.id}" style="width:36px;height:36px;margin:-4px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;"><div style="width:28px;height:28px;border-radius:50%;border:2px solid ${on?'var(--accent)':'var(--line)'};background:${on?'var(--accent)':'transparent'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;">${on?'✓':''}</div></div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:16px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(r.desc||'(không ghi nội dung)')}</div>
          <div style="font-size:14px;color:var(--ink-soft);">${esc(r.date.split('-').reverse().slice(0,2).join('/'))} · ${categoryIcon(r.label, r.type)} ${esc(r.label||'—')}</div>
        </div>
        <div style="font-size:16px;font-weight:900;color:${col};flex:none;">${r.type==='income'?'+':'−'}${esc(fmtMoneyShort(r.amount))}</div>
      </div>`;
    };
    const selTypes = [...new Set(m.rows.filter(r=>m.sel[r.id]).map(r=>r.type))];
    const mixed = selTypes.length>1;
    const catType = selTypes[0] || 'expense';
    const mine = catLabels(catType);
    const extra = mine.length>=8 ? [] : RULES.filter(x=>x[2]===catType).map(x=>x[1]).filter(l=>!catMatch(l, catType) && !mine.some(q=>norm(q)===norm(l)));
    const list = [...mine, ...extra];
    return `
      <div style="display:flex;align-items:center;gap:10px;margin:4px 0 12px;"><button class="btn btn-ghost" id="mg-back" style="margin:0;flex:none;">◀</button><div style="flex:1;font-size:22px;font-weight:900;text-align:center;padding-right:48px;">🗂 Quản lý giao dịch</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
        <select id="mg-f" style="${selStyle}">
          <option value="khac" ${m.f==='khac'?'selected':''}>❓ Chưa rõ (Khác)</option>
          <option value="all" ${m.f==='all'?'selected':''}>📋 Tất cả</option>
          <option value="expense" ${m.f==='expense'?'selected':''}>💸 Chỉ khoản chi</option>
          <option value="income" ${m.f==='income'?'selected':''}>💰 Chỉ khoản thu</option>
        </select>
        <select id="mg-month" style="${selStyle}">
          <option value="all">📅 Mọi tháng</option>
          ${months.map(x=>`<option value="${x}" ${m.month===x?'selected':''}>Tháng ${esc(x.slice(5))}/${esc(x.slice(0,4))}</option>`).join('')}
        </select>
      </div>
      ${state.error ? `<div class="error-box" style="margin-bottom:10px;">${esc(state.error)}</div>` : ''}
      <div style="font-size:15px;color:var(--ink-soft);margin:0 2px 8px;">✎ Bấm vào giao dịch để sửa · bấm vòng tròn để chọn nhiều</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin:6px 2px 10px;font-size:16px;">
        <label id="mg-all" style="display:flex;align-items:center;gap:10px;cursor:pointer;font-weight:800;"><span style="width:26px;height:26px;border-radius:50%;border:2px solid ${allOn?'var(--accent)':'var(--line)'};background:${allOn?'var(--accent)':'transparent'};color:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;">${allOn?'✓':''}</span> Chọn hết</label>
        <span style="color:var(--ink-soft);">${vis.length} giao dịch</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;padding-bottom:${nSel?150:30}px;">
        ${shown.length ? shown.map(rowHtml).join('') : `<div style="text-align:center;padding:40px 0;color:var(--ink-soft);font-size:17px;">🎉 Không còn giao dịch nào ở mục này</div>`}
        ${vis.length>shown.length ? `<button class="btn btn-ghost btn-full" id="mg-more" style="margin:6px 0 0;">Xem thêm ${vis.length-shown.length} giao dịch</button>` : ''}
      </div>
      ${nSel ? `<div style="position:fixed;left:0;right:0;bottom:calc(92px + env(safe-area-inset-bottom));z-index:150;display:flex;justify-content:center;padding:0 12px;"><div style="width:100%;max-width:680px;display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:10px;box-shadow:0 8px 28px rgba(0,0,0,.25);">
        <b style="font-size:16px;padding:0 6px;flex:none;">Đã chọn ${nSel}</b>
        <button class="btn btn-full" id="mg-cat" style="margin:0;white-space:nowrap;padding-left:8px;padding-right:8px;">🏷 Đổi mục</button>
        ${m.f==='khac' ? `<button class="btn btn-full btn-ghost" id="mg-keep" style="margin:0;white-space:nowrap;padding-left:8px;padding-right:8px;">✓ Giữ</button>` : ''}
        <button class="btn btn-full" id="mg-del" style="margin:0;background:var(--danger);white-space:nowrap;padding-left:8px;padding-right:8px;">🗑 Xóa</button>
      </div></div>` : ''}
      <div class="gc-sheet ${m.sheet?'open':''}"><div class="gc-sheet-in">
        <div class="gc-sheet-head"><b>🏷 Chọn mục cho ${nSel} giao dịch</b><span class="gc-x" data-mg-close="1">✕</span></div>
        ${mixed ? `<div style="font-size:16px;color:var(--ink-soft);padding:14px 4px;line-height:1.5;">Đang chọn lẫn khoản thu và khoản chi. Chọn riêng từng loại (lọc “Chỉ khoản chi” hoặc “Chỉ khoản thu”) rồi đổi mục nhé.</div>` : `
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px 4px;">
          ${list.map(l=>{ const c = categoryColor(l); return `<div class="gc-bub" data-mg-cat="${esc(l)}" style="flex:none;"><i style="background:${c}26;">${categoryIcon(l,catType)}</i><b>${esc(l)}</b></div>`; }).join('')}
          <div class="gc-bub" id="mg-more-cat" style="flex:none;"><i style="background:var(--line);">➕</i><b>Thêm…</b></div>
        </div>
        ${m.custom ? `<input type="text" id="mg-custom" class="step-text" placeholder="VD: Quà biếu, Sửa xe…" style="margin:14px 0 10px;"><button class="btn btn-full" id="mg-custom-ok" style="margin:0;">✓ Dùng tên này</button>` : ''}`}
      </div></div>
      ${editSheetHtml()}`;
  }
  // ---------- sửa 1 giao dịch (Quỳnh 08/12: "cho sửa thông tin ở các giao dịch đã ghi, sửa được cả ngày") ----------
  const ED_CLS = [['tai_san','Tài sản'],['tieu_san','Tiêu sản']];
  const ED_VIBE = [['green','😊'],['red','😰'],['gray','😶']];
  function editSheetHtml(){
    const e = state.mg.edit; if(!e) return '';
    const inp = 'width:100%;box-sizing:border-box;padding:13px 14px;border:1px solid var(--line);border-radius:14px;font-size:17px;font-family:inherit;background:var(--input-bg);color:var(--ink);';
    const labels = catLabels(e.type); if(e.label && !labels.includes(e.label)) labels.unshift(e.label);
    const lab = t=>`<div style="font-size:15px;font-weight:800;color:var(--ink-soft);margin:14px 0 6px;">${t}</div>`;
    return `<div class="gc-sheet open"><div class="gc-sheet-in" id="ed-sheet-in">
      <div class="gc-sheet-head"><b>✎ Sửa giao dịch</b><span class="gc-x" data-ed-close="1">✕</span></div>
      <div class="chips" style="margin:0 0 4px;">${[['expense','💸 Chi'],['income','💰 Thu'],['tich_luy','🏦 Tích lũy']].map(([k,t])=>`<div class="chip ${e.type===k?'selected':''}" data-ed-type="${k}">${t}</div>`).join('')}</div>
      ${lab('📅 Ngày')}<input type="date" id="ed-date" value="${esc(e.date)}" style="${inp}">
      ${lab('💵 Số tiền')}<input type="text" inputmode="numeric" id="ed-amount" value="${esc(formatThousands(e.amount))}" autocomplete="off" style="${inp}font-weight:800;">
      ${lab('📝 Mô tả')}<input type="text" id="ed-desc" value="${esc(e.desc)}" placeholder="vd: tiền nhà" autocomplete="off" style="${inp}">
      ${lab('🏷 Mục')}
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px 4px;">
        ${labels.map(l=>{ const c = categoryColor(l); const on = e.label===l; return `<div class="gc-bub ${on?'sel':''}" data-ed-cat="${esc(l)}" style="flex:none;"><i style="background:${c}26;${on?`box-shadow:0 0 0 3px var(--bg),0 0 0 6px ${c};`:''}">${categoryIcon(l,e.type)}</i><b>${esc(l)}</b></div>`; }).join('')}
        <div class="gc-bub" id="ed-more-cat" style="flex:none;"><i style="background:var(--line);">➕</i><b>Thêm…</b></div>
      </div>
      ${e.custom ? `<input type="text" id="ed-custom" placeholder="Tên mục mới, vd: Quà biếu" autocomplete="off" style="${inp}margin-top:10px;">` : ''}
      ${e.type==='expense' ? `${lab('Tài sản hay Tiêu sản?')}<div class="chips" style="margin:0;">${ED_CLS.map(([k,t])=>`<div class="chip ${e.cls===k?'selected':''}" data-ed-cls="${k}">${t}</div>`).join('')}</div>` : ''}
      ${lab('😶 Cảm nhận lúc đó')}
      <div style="display:flex;gap:10px;">${ED_VIBE.map(([k,f])=>`<div data-ed-vibe="${k}" style="flex:1;text-align:center;font-size:30px;padding:8px 0;border-radius:16px;border:3px solid ${e.vibe===k?'var(--accent)':'var(--line)'};background:${e.vibe===k?'var(--accent-soft)':'var(--panel)'};cursor:pointer;">${f}</div>`).join('')}</div>
      ${e.vibe ? `<input type="text" id="ed-reason" value="${esc(e.reason)}" placeholder="💭 Vì sao bạn thấy vậy?" autocomplete="off" style="${inp}margin-top:10px;">` : ''}
      ${e.err ? `<div class="error-box" style="margin:12px 0 0;">${esc(e.err)}</div>` : ''}
      <div style="display:flex;gap:10px;margin-top:18px;">
        <button class="btn btn-ghost" id="ed-del" style="margin:0;flex:none;color:var(--danger);">🗑</button>
        <button class="btn btn-full" id="ed-save" style="margin:0;" ${e.saving?'disabled':''}>${e.saving?'…':'✓ Lưu'}</button>
      </div>
    </div></div>`;
  }
  function edDraw(){ const o = container.querySelector('#ed-sheet-in'); const t = o ? o.scrollTop : 0; draw(); const n = container.querySelector('#ed-sheet-in'); if(n) n.scrollTop = t; }
  function mgOpenEdit(id){
    const r = state.mg.rows.find(x=>x.id===id); if(!r) return;
    state.mg.edit = { id, type:r.type, date:r.date, amount:String(r.amount), desc: r.desc===NO_DESC_LABEL ? '' : r.desc, label:r.label, cls:r.cls||'', vibe:r.vibe||'', reason:r.reason||'', custom:false, saving:false, err:null };
    draw();
  }
  async function mgSaveEdit(){
    const e = state.mg.edit; if(!e || e.saving) return;
    const amt = parseInt(String(e.amount).replace(/\D/g,''),10);
    if(!amt){ e.err = '👆 Nhập số tiền.'; edDraw(); return; }
    if(!/^\d{4}-\d{2}-\d{2}$/.test(e.date)){ e.err = '👆 Chọn ngày.'; edDraw(); return; }
    const label = (e.label||'').trim() || (e.type==='tich_luy' ? '' : 'Khác');
    const payload = { entry_date:e.date, type:e.type, amount:amt, description:e.desc.trim() || label || null,
      category: (e.type==='expense' && e.cls) ? e.cls : null, category_label: label || null,
      vibe: e.vibe || null, vibe_reason: (e.vibe && e.reason.trim()) ? e.reason.trim() : null };
    e.saving = true; e.err = null; edDraw();
    const { error } = await ctx.supabase.from('tc_finance_entries').update(payload).eq('id', e.id).eq('user_id', ctx.user.id);
    if(error){ e.saving = false; e.err = 'Không lưu được — thử lại.'; edDraw(); return; }
    if(label && !state.cats.some(c=>c.type===e.type && c.label===label)){
      await ctx.supabase.from('tc_categories').insert({ user_id: ctx.user.id, type: e.type, label, default_classification: null });
      state.cats.push({ type:e.type, label });
    }
    const r = state.mg.rows.find(x=>x.id===e.id);
    if(r){ r.date = payload.entry_date; r.type = payload.type; r.amount = amt; r.desc = payload.description||''; r.label = label; r.cls = payload.category||''; r.vibe = payload.vibe||''; r.reason = payload.vibe_reason||''; r.date && state.mg.rows.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0); }
    state.mg.edit = null; draw();
  }
  async function mgDeleteOne(){
    const e = state.mg.edit; if(!e) return;
    const ok = await confirmModal('Xóa giao dịch này? Không khôi phục lại được.', 'Xóa'); if(!ok) return;
    const { error } = await ctx.supabase.from('tc_finance_entries').delete().eq('id', e.id).eq('user_id', ctx.user.id);
    if(error){ e.err = 'Không xóa được — thử lại.'; edDraw(); return; }
    state.mg.rows = state.mg.rows.filter(r=>r.id!==e.id); state.mg.edit = null; draw();
  }
  async function mgApplyLabel(label){
    const ids = mgSelIds(); if(!ids.length || !label) return;
    const type = state.mg.rows.find(r=>r.id===ids[0]).type;
    const { error } = await ctx.supabase.from('tc_finance_entries').update({ category_label: label }).in('id', ids).eq('user_id', ctx.user.id);
    if(error){ state.error = 'Không lưu được — thử lại.'; draw(); return; }
    if(!state.cats.some(c=>c.type===type && c.label===label)){
      await ctx.supabase.from('tc_categories').insert({ user_id: ctx.user.id, type, label, default_classification: null });
      state.cats.push({ type, label });
    }
    state.mg.rows.forEach(r=>{ if(state.mg.sel[r.id]) r.label = label; });
    state.mg.sel = {}; state.mg.sheet = false; state.mg.custom = false; state.error = null; draw();
  }
  // "Giữ nguyên ở Khác": khoản thật sự là khoản lặt vặt, không cần xếp mục — ẩn khỏi bộ lọc "Chưa rõ" và khỏi nút "Phân loại tiếp".
  async function mgKeep(){
    const ids = mgSelIds(); if(!ids.length) return;
    ids.forEach(i=>{ state.keepIds[i]=1; });
    await saveKeep();
    state.mg.sel = {}; state.error = null; draw();
  }
  async function mgDelete(){
    const ids = mgSelIds(); if(!ids.length) return;
    const ok = await confirmModal(`Xóa ${ids.length} giao dịch đã chọn? Không khôi phục lại được.`, 'Xóa');
    if(!ok) return;
    const { error } = await ctx.supabase.from('tc_finance_entries').delete().in('id', ids).eq('user_id', ctx.user.id);
    if(error){ state.error = 'Không xóa được — thử lại.'; draw(); return; }
    state.mg.rows = state.mg.rows.filter(r=>!state.mg.sel[r.id]); state.mg.sel = {}; state.error = null; draw();
  }
  async function resumeSort(){
    const { data } = await ctx.supabase.from('tc_finance_entries').select('id,entry_date,type,amount,description').eq('user_id',ctx.user.id).eq('category_label','Khác').in('type',['income','expense']).order('entry_date',{ascending:true}).limit(1000);
    await loadCats(); await loadKeep();
    state.queue = (data||[]).filter(e=>!state.keepIds[e.id]).map(e=>({ dbId:e.id, date:e.entry_date, type:e.type, amount:Math.round(Number(e.amount)), desc: e.description===NO_DESC_LABEL ? '' : (e.description||''), party:'' }));
    state.qi = 0; state.classified = 0; state.savedCount = 0; state.newCats = 0; state.applySame = true;
    state.stage = state.queue.length ? 'sort' : 'done'; draw();
  }

  async function loadCats(){
    const { data } = await ctx.supabase.from('tc_categories').select('*').eq('user_id', ctx.user.id);
    state.cats = data || [];
  }
  const catLabels = (type)=> state.cats.filter(c=>c.type===type).map(c=>c.label);
  // Quỳnh 07/12: "sao có mấy mục trùng với danh mục mình đã thiết lập" — nhãn gợi ý của luật (Di chuyển, Học tập…) phải DÙNG LẠI
  // danh mục có sẵn của người dùng (Di chuyển / Xăng xe, Giáo dục / Sách vở…), không tạo thêm bản trùng.
  const CAT_SYN = { 'hoc tap':'giao duc', 'dien nuoc':'hoa don' };
  function catMatch(label, type){
    const n = CAT_SYN[norm(label)] || norm(label); if(!n) return null;
    const mine = state.cats.filter(c=>c.type===type);
    return mine.find(c=>norm(c.label)===n) || mine.find(c=>{ const k = norm(c.label); return k.length>=4 && n.length>=4 && (k.includes(n) || n.includes(k)); }) || null;
  }

  // Học từ cách người dùng ĐÃ xếp (Quỳnh 07/12: "app nhớ cách mình xếp mục"): nội dung giống hệt (đã chuẩn hoá như groupKey) từng được xếp
  // vào mục nào thì lần nhập sau tự xếp vào mục đó. Chỉ tin khi ≥60% lần xếp trước cùng 1 mục — nội dung hay đổi mục thì để người dùng chọn.
  state.learned = {};
  async function loadLearned(){
    const { data } = await ctx.supabase.from('tc_finance_entries').select('description,type,category_label').eq('user_id', ctx.user.id).neq('category_label','Khác').in('type',['income','expense']).limit(4000);
    const tally = {};
    (data||[]).forEach(e=>{
      if(!e.category_label || !e.description || e.description===NO_DESC_LABEL) return;
      const k = groupKey({ desc:e.description, party:'', type:e.type, amount:0 }); if(k.charAt(0)!=='d') return;
      const b = tally[e.type+'|'+k] || (tally[e.type+'|'+k] = { n:0, by:{} }); b.n++; b.by[e.category_label] = (b.by[e.category_label]||0)+1;
    });
    state.learned = {};
    Object.entries(tally).forEach(([k,b])=>{ const top = Object.entries(b.by).sort((x,y)=>y[1]-x[1])[0]; if(top[1]/b.n>=0.6) state.learned[k] = top[0]; });
  }
  function learnedFor(t){
    for(const txt of [t.desc, t.party, (t.desc+' '+t.party).trim()]){
      if(!txt) continue; const k = groupKey({ desc:txt, party:'', type:t.type, amount:0 }); if(k.charAt(0)!=='d') continue;
      const hit = state.learned[t.type+'|'+k]; if(hit) return hit;
    }
    return null;
  }

  // Đoán danh mục: (0) cách người dùng đã xếp trước đây, (1) tên danh mục của chính người dùng xuất hiện trong nội dung, (2) luật từ khoá — ưu tiên đổi sang nhãn người dùng đã có.
  function guess(t){
    const text = norm(t.desc + ' ' + t.party);
    if(!text.trim()) return { label:null, type:t.type };
    const lr = learnedFor(t); if(lr) return { label:lr, type:t.type };
    for(const c of state.cats.filter(c=>c.type===t.type)){ const k = norm(c.label); if(k.length>=3 && text.includes(k)) return { label:c.label, type:t.type }; }
    for(const [re,label,type] of RULES){
      if(!re.test(text)) continue;
      if(type==='tich_luy' || type===t.type){
        const mine = catMatch(label, type);
        return { label: mine ? mine.label : label, type };
      }
    }
    return { label:null, type:t.type }; // có nội dung nhưng chưa đoán được → để người dùng chọn
  }

  async function handleFile(file){
    state.busy = true; state.error = null; draw();
    try{
      await loadCats(); await loadLearned();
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
        <div style="font-size:22px;font-weight:900;margin-top:12px;">Kết nối ngân hàng</div>
        <div style="font-size:16px;color:var(--ink-soft);margin-top:6px;">Nhập sao kê: tải file Excel hoặc CSV từ app ngân hàng</div>
      </div>
      <label id="ss-pick" class="btn btn-full" style="display:block;text-align:center;font-size:19px;cursor:pointer;margin:14px 0 8px;">${state.busy?'⏳ Đang đọc file…':'📂 Chọn file sao kê'}
        <input type="file" id="ss-file" accept=".xlsx,.xls,.csv,.txt,.tsv" style="display:none;" ${state.busy?'disabled':''}>
      </label>
      <div style="text-align:center;font-size:16px;color:var(--ink-soft);">🔒 File được đọc ngay trên máy bạn, không gửi đi đâu</div>
      <button class="btn btn-ghost btn-full" id="ss-manage" style="margin-top:14px;">🗂 Quản lý giao dịch đã nhập</button>
      ${state.pending ? `<button class="btn btn-ghost btn-full" id="ss-resume" style="margin-top:14px;">🔁 Phân loại tiếp ${state.pending} khoản chưa rõ</button>` : ''}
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
    // Hiện ĐỦ danh mục của người dùng (trước đây cắt còn 11 nên "Sức khỏe / Làm đẹp" bị ẩn); gợi ý của luật chỉ thêm khi họ có ít danh mục.
    const extra = mine.length>=8 ? [] : RULES.filter(x=>x[2]===r.type).map(x=>x[1]).filter(l=>!catMatch(l, r.type) && !mine.some(m=>norm(m)===norm(l)));
    const list = [...mine, ...extra];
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
        <div class="gc-bub" id="sort-more" style="flex:none;"><i style="background:var(--line);">➕</i><b>Thêm…</b></div>
      </div>
      ${same>0 ? `<label style="display:flex;align-items:center;justify-content:center;gap:10px;font-size:16px;margin-top:14px;cursor:pointer;"><input type="checkbox" id="sort-same" ${state.applySame?'checked':''} style="width:22px;height:22px;"> Áp dụng cho ${same} giao dịch giống</label>` : ''}
      <div style="display:flex;gap:10px;margin-top:14px;">
        <button class="btn btn-ghost" id="sort-prev" style="margin:0;flex:none;" ${state.qi===0?'disabled':''}>◀</button>
        <button class="btn btn-ghost btn-full" id="sort-skip" style="margin:0;">⏭ Để sau (giữ ở “Khác”)</button>
      </div>
      <button class="btn btn-ghost btn-full" id="sort-drop" style="margin:10px 0 0;color:var(--danger);">🗑 Bỏ khoản này${same>0&&state.applySame?` (+${same} khoản giống)`:''} — không ghi vào sổ</button>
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

  // Quỳnh 07/12: "khoản nào mình muốn bỏ thì sao?" — trong lúc hỏi từng khoản phải có đường bỏ hẳn (xóa khỏi sổ), không chỉ "Để sau".
  async function sortDrop(){
    const r = state.queue[state.qi]; if(!r) return;
    const key = groupKey(r);
    const targets = state.applySame ? state.queue.filter((x,i)=>i>=state.qi && groupKey(x)===key) : [r];
    if(targets.length>1 && !(await confirmModal(`Bỏ ${targets.length} khoản giống nhau này khỏi sổ? Không khôi phục lại được.`, 'Bỏ hết'))) return;
    const { error } = await ctx.supabase.from('tc_finance_entries').delete().in('id', targets.map(x=>x.dbId)).eq('user_id', ctx.user.id);
    if(error){ state.error = 'Không bỏ được — thử lại.'; draw(); return; }
    state.queue = state.queue.filter((x,i)=> i<state.qi || !targets.includes(x));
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
      <button class="btn btn-full" id="ss-manage" style="margin-top:14px;">🗂 Quản lý giao dịch đã nhập</button>
      <button class="btn btn-ghost btn-full" id="ss-again" style="margin-top:10px;">📥 Nhập file khác</button>`;
  }

  function html(){
    return `<span class="tour-trigger" id="ss-tour">❓</span>` + (state.stage==='pick' ? pickHtml() : state.stage==='review' ? reviewHtml() : state.stage==='sort' ? sortHtml() : state.stage==='manage' ? manageHtml() : doneHtml());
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
    const sDrop = container.querySelector('#sort-drop'); if(sDrop) sDrop.onclick = sortDrop;
    const sSkip = container.querySelector('#sort-skip'); if(sSkip) sSkip.onclick = ()=>{ state.qi++; if(state.qi >= state.queue.length) state.stage = 'done'; draw(); };
    const sPrev = container.querySelector('#sort-prev'); if(sPrev) sPrev.onclick = ()=>{ if(state.qi>0){ state.qi--; draw(); } };
    const back = container.querySelector('#ss-back'); if(back) back.onclick = ()=>{ state.stage='pick'; state.rows=[]; draw(); };
    const imp = container.querySelector('#ss-import'); if(imp) imp.onclick = doImport;
    const mgBtn = container.querySelector('#ss-manage'); if(mgBtn) mgBtn.onclick = openManage;
    if(state.stage==='manage'){
      const m = state.mg;
      container.querySelectorAll('[data-mg-row]').forEach(el=>{ el.onclick = ()=>mgOpenEdit(el.getAttribute('data-mg-row')); });
      container.querySelectorAll('[data-mg-chk]').forEach(el=>{ el.onclick = (ev)=>{ ev.stopPropagation(); const id = el.getAttribute('data-mg-chk'); m.sel[id] = !m.sel[id]; draw(); }; });
      const ed = m.edit;
      if(ed){
        const q = s=>container.querySelector(s);
        container.querySelectorAll('[data-ed-close]').forEach(el=>{ el.onclick = ()=>{ m.edit = null; draw(); }; });
        container.querySelectorAll('[data-ed-type]').forEach(el=>{ el.onclick = ()=>{ const t = el.getAttribute('data-ed-type'); if(t!==ed.type){ ed.type = t; if(!catLabels(t).includes(ed.label)) ed.label = ''; if(t!=='expense') ed.cls = ''; ed.custom = false; } edDraw(); }; });
        const dt = q('#ed-date'); if(dt) dt.oninput = e=>{ ed.date = e.target.value; };
        const am = q('#ed-amount'); if(am) am.oninput = e=>{ ed.amount = e.target.value.replace(/\D/g,''); e.target.value = formatThousands(ed.amount); };
        const ds = q('#ed-desc'); if(ds) ds.oninput = e=>{ ed.desc = e.target.value; };
        container.querySelectorAll('[data-ed-cat]').forEach(el=>{ el.onclick = ()=>{ ed.label = el.getAttribute('data-ed-cat'); ed.custom = false; edDraw(); }; });
        const mc2 = q('#ed-more-cat'); if(mc2) mc2.onclick = ()=>{ ed.custom = true; edDraw(); const i = q('#ed-custom'); if(i) i.focus(); };
        const cu = q('#ed-custom'); if(cu) cu.oninput = e=>{ ed.label = e.target.value; };
        container.querySelectorAll('[data-ed-cls]').forEach(el=>{ el.onclick = ()=>{ const k = el.getAttribute('data-ed-cls'); ed.cls = ed.cls===k ? '' : k; edDraw(); }; });
        container.querySelectorAll('[data-ed-vibe]').forEach(el=>{ el.onclick = ()=>{ const k = el.getAttribute('data-ed-vibe'); ed.vibe = ed.vibe===k ? '' : k; edDraw(); }; });
        const rs = q('#ed-reason'); if(rs) rs.oninput = e=>{ ed.reason = e.target.value; };
        const sv = q('#ed-save'); if(sv) sv.onclick = mgSaveEdit;
        const dl = q('#ed-del'); if(dl) dl.onclick = mgDeleteOne;
      }
      const f = container.querySelector('#mg-f'); if(f) f.onchange = ()=>{ m.f = f.value; m.sel = {}; m.shown = 60; draw(); };
      const mo = container.querySelector('#mg-month'); if(mo) mo.onchange = ()=>{ m.month = mo.value; m.sel = {}; m.shown = 60; draw(); };
      const all = container.querySelector('#mg-all'); if(all) all.onclick = ()=>{ const vis = mgVisible(); const on = !vis.every(r=>m.sel[r.id]); vis.forEach(r=>{ m.sel[r.id] = on; }); draw(); };
      const more = container.querySelector('#mg-more'); if(more) more.onclick = ()=>{ m.shown += 60; draw(); };
      const cat = container.querySelector('#mg-cat'); if(cat) cat.onclick = ()=>{ m.sheet = true; m.custom = false; draw(); };
      container.querySelectorAll('[data-mg-close]').forEach(el=>{ el.onclick = ()=>{ m.sheet = false; draw(); }; });
      container.querySelectorAll('[data-mg-cat]').forEach(el=>{ el.onclick = ()=>mgApplyLabel(el.getAttribute('data-mg-cat')); });
      const mc = container.querySelector('#mg-more-cat'); if(mc) mc.onclick = ()=>{ m.custom = true; draw(); const i = container.querySelector('#mg-custom'); if(i) i.focus(); };
      const mcOk = container.querySelector('#mg-custom-ok'); if(mcOk) mcOk.onclick = ()=>{ const v = (container.querySelector('#mg-custom').value||'').trim(); if(v) mgApplyLabel(v); };
      const mb = container.querySelector('#mg-back'); if(mb) mb.onclick = ()=>{ if(opts.manage){ location.hash = 'ghi-chep'; return; } state.stage='pick'; state.error=null; draw(); };
      const del = container.querySelector('#mg-del'); if(del) del.onclick = mgDelete;
      const keepB = container.querySelector('#mg-keep'); if(keepB) keepB.onclick = mgKeep;
    }
    const resume = container.querySelector('#ss-resume'); if(resume) resume.onclick = resumeSort;
    const again = container.querySelector('#ss-again'); if(again) again.onclick = ()=>{ state.stage='pick'; state.rows=[]; state.error=null; draw(); };
  }
}

window.Modules = window.Modules || {};
window.Modules['nhap-sao-ke'] = { title:'Kết nối ngân hàng', render };
window.Modules['quan-ly-gd'] = { title:'Quản lý giao dịch', render:(c,x)=>render(c,x,{ manage:true }) };
// Xuất để test thủ công (không dùng ở nơi khác)
window.__SaoKe = { parseAmount, parseDate, parseCsv, extractTransactions };
})();
