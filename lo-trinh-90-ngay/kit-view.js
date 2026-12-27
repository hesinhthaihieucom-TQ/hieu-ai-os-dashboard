/* Hiển thị các bảng của bộ kit "Hiểu để Xây Kênh" trong trang Lộ trình 90 ngày của từng học viên.
   Dữ liệu do Claude của học viên đẩy lên (api/hieukenh-publish) và trả về qua api/lo-trinh-content (mode 'kit').
   Mọi chữ đưa vào trang đều qua esc(); link chỉ cho phép https/http để dữ liệu do học viên đẩy lên không chèn được mã. */
(function(){
  var TABS = [
    // Tên và thứ tự tab đổi 03/12 (Quỳnh): theo đúng thứ tự lệnh 1-7. Tab Bình luận tách khỏi Duyệt & đăng nhưng vẫn đọc
    // chung bảng duyet-dang (các mục tiêu đề "Bình luận: ..."), để khỏi thêm khoá bảng mới phải chạy lại SQL.
    // Tab Bắt đầu luôn có, không cần dữ liệu: hướng dẫn tự cài bộ kit cho người mới mua (Quỳnh 03/12, giống khoá Edit Video AI)
    { ic:'🚀', nhom:'Bắt đầu', key:'bat-dau',    ten:'Bắt đầu', tinh:true },
    // Quỳnh 22/12: học viên "chưa biết lúc nào nên làm gì", chưa biết cài trả lời bình luận tự động: một tab riêng chỉ để chỉ cách dùng.
    { ic:'🗓️', nhom:'Bắt đầu', key:'cach-dung',  ten:'Dùng mỗi ngày', tinh:true },
    // Quỳnh 22/12: dạy học viên tự huấn luyện Claude (giọng viết, tìm video mẫu...), để không chỉ phụ thuộc vào bộ kit
    { ic:'🎓', nhom:'Bắt đầu', key:'huan-luyen', ten:'Tự huấn luyện Claude', tinh:true },
    { ic:'🧰', nhom:'Bắt đầu', key:'cong-cu',    ten:'Bộ công cụ', tinh:true },
    // Quỳnh 27/12: mỗi chương trình một câu mời kèm link, bấm Copy là dán được vào nhóm/bình luận. Chỉ trang tu-quynh (chủ trang) thấy, học viên và khách xem thử không thấy.
    { ic:'💌', nhom:'Bắt đầu', key:'cau-moi',    ten:'Câu mời chương trình', tinh:true, chu:'tu-quynh' },
    { ic:'👤', nhom:'Mỗi tháng và khi cần', key:'ho-so',      ten:'Hồ sơ kênh',     lenh:'/hieukenh-1-phan-tich-kenh' },
    { ic:'🔗', nhom:'Mỗi tháng và khi cần', key:'bo-link',    ten:'Link & câu mời', lenh:'/hieukenh-3-bo-link' },
    { ic:'📅', nhom:'Mỗi tuần', key:'lich',       ten:'Lịch đăng tuần', lenh:'/hieukenh-2-lap-lich-chu-de' },
    { ic:'📊', nhom:'Mỗi tuần', key:'tuan',       ten:'Báo cáo tuần',   lenh:'/hieukenh-6-tuan' },
    { ic:'📝', nhom:'Mỗi ngày', key:'hom-nay',    ten:'Bài hôm nay',    lenh:'/hieukenh-4-hom-nay' },
    // Đổi tên 04/12 (Quỳnh): "Đăng tự động", chia 4 mục Facebook cá nhân / Fanpage / TikTok / YouTube. Khoá bảng giữ 'duyet-dang'
    // để dữ liệu và lệnh 7 của học viên cũ không phải đổi.
    { ic:'📤', nhom:'Mỗi ngày', key:'duyet-dang', ten:'Đăng tự động',   lenh:'/hieukenh-5-dang-va-tuong-tac' },
    { ic:'💬', nhom:'Mỗi ngày', key:'binh-luan',  ten:'Bình luận', src:'duyet-dang', lenh:'/hieukenh-7-binh-luan' },
    // Lịch KHÔNG phải làm 1 lần (Quỳnh 04/12): lệnh 2 lập lịch lần đầu, rồi mỗi tuần lệnh 6 làm lịch tuần sau, chạy mãi không giới hạn tuần
  ];
  // Mỗi mục dùng để làm gì, 1 dòng ngắn dưới tên mục trong menu (Quỳnh 04/12: học viên không phân biệt được các mục)
  var DUNG = { 'bat-dau':'Cài và chạy lần đầu', 'cach-dung':'Lúc nào làm gì, cài tự động', 'huan-luyen':'Câu mẫu để dạy Claude', 'cong-cu':'Công cụ đi kèm', 'cau-moi':'Copy câu mời từng chương trình', 'ho-so':'Kênh mình đang ở đâu', 'lich':'Mỗi tuần đăng gì, lúc nào', 'bo-link':'Link và câu mời khách', 'hom-nay':'Bài viết sẵn để đăng hôm nay', 'duyet-dang':'AI đăng bài giúp bạn', 'binh-luan':'AI trả lời khách bình luận', 'tuan':'Tuần qua kênh thế nào' };
  var NAME = { kt:'Kiến thức', ch:'Chuyện', bc:'Bằng chứng', ban:'Mời, bán' };
  var DAYS = ['Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7','CN'];

  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function safeUrl(u){ u = String(u||''); return /^https?:\/\//i.test(u) || /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u) ? u : '#'; }
  function el(t,c,h){ var e=document.createElement(t); if(c) e.className=c; if(h!=null) e.innerHTML=h; return e; }
  function txt(v){ return v && typeof v==='object' ? v.t : v; }
  function cls(c){ return /^(ok|bad|warn|info|brand)$/.test(c||'') ? c : ''; }
  function cell(v){
    if(v==null) return '';
    if(typeof v==='object'){
      if(v.u) return '<a href="'+esc(safeUrl(v.u))+'" target="_blank" rel="noopener noreferrer">'+esc(v.t)+' ↗</a>';
      if(v.c) return '<span class="kvb '+cls(v.c)+'">'+esc(v.t)+'</span>';
      return esc(v.t);
    }
    return esc(v);
  }

  var CSS = '#kit{max-width:1320px;margin:0 auto;padding:18px 14px 60px;color:var(--ink)}'+
  /* Menu dọc như app Xây Nhân Hiệu (Quỳnh 04/12): nhóm theo lúc làm, số = số lệnh trong Claude. Điện thoại thành ngăn kéo bấm ☰ */
  '#kit .kvlay{display:grid;grid-template-columns:250px minmax(0,1fr);gap:24px;align-items:start;margin-top:12px}'+
  '#kit .kvside{position:sticky;top:12px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:8px 8px 12px;box-shadow:0 4px 18px rgba(17,24,39,.06);max-height:calc(100vh - 24px);overflow-y:auto}'+
  '#kit .kvgr{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);margin:14px 12px 4px}#kit .kvgr:first-child{margin-top:6px}'+
  '#kit .kvit{display:flex;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;font-size:15.5px;font-weight:600;color:var(--ink);background:none;border:0;border-radius:11px;padding:9px 10px;cursor:pointer;line-height:1.25}'+
  '#kit .kvit:hover{background:rgba(234,88,12,.08)}#kit .kvit.on{background:var(--brand);color:#fff;font-weight:800}'+
  '#kit .kvit .n{flex:0 0 28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#FFEDD5;font-size:15px}#kit .kvit.on .n{background:#fff}'+
  '#kit .kvit .s{margin-left:auto;font-size:12px;font-weight:800;color:var(--mute);background:#F3F4F6;border-radius:6px;padding:1px 6px}#kit .kvit.on .s{background:rgba(255,255,255,.25);color:#fff}'+
  '#kit .kvmenu{display:none;position:sticky;top:0;z-index:40;width:100%;margin:10px 0 0;font:inherit;font-size:16px;font-weight:800;color:#fff;background:var(--brand);border:0;border-radius:12px;padding:11px 14px;text-align:left;cursor:pointer;box-shadow:0 4px 14px rgba(234,88,12,.25)}'+
  '#kit .kvov{display:none}'+
  '@media(max-width:860px){#kit .kvlay{grid-template-columns:1fr;gap:0}#kit .kvmenu{display:block}'+
  '#kit .kvside{position:fixed;top:0;left:0;bottom:0;width:282px;max-height:none;border-radius:0 16px 16px 0;z-index:61;transform:translateX(-105%);transition:transform .22s}#kit .kvside.mo{transform:none}'+
  '#kit .kvov.mo{display:block;position:fixed;inset:0;background:rgba(17,24,39,.4);z-index:60}}'+
  /* mục con trong 1 tab (4 nền tảng của Đăng tự động): kiểu nút gạt, khác hẳn menu chính cho khỏi lẫn */
  '#kit .kvseg{display:flex;flex-wrap:wrap;gap:4px;background:#F3F4F6;border-radius:13px;padding:4px;margin:4px 0 12px}'+
  '#kit .kvseg button{flex:1 1 140px;font:inherit;font-size:15px;font-weight:700;color:#4B5563;background:none;border:0;border-radius:10px;padding:9px 12px;cursor:pointer}'+
  '#kit .kvseg button.on{background:#fff;color:var(--brand);box-shadow:0 1px 4px rgba(17,24,39,.14)}'+
  '#kit .kvh{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;justify-content:space-between}'+
  '#kit .kvh h1{font-size:28px;line-height:1.15;font-weight:800}#kit .kvh h1 em{font-style:normal;color:var(--brand)}'+
  '#kit .kvbrand{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:13.5px;letter-spacing:.04em;color:#9A3412;margin:0 0 8px}#kit .kvbrand a{color:#EA580C;font-weight:800;text-decoration:none;letter-spacing:0}#kit .kvb-dot{width:9px;height:9px;border-radius:50%;background:#EA580C;display:inline-block}'+
  '#kit .kvfoot{margin:28px 0 8px;padding:18px 16px;border-radius:16px;background:#111827;color:#fff;text-align:center}#kit .kvf-h{font-size:17px}#kit .kvf-h b{color:#FDBA74}#kit .kvf-s{font-size:14.5px;color:#D1D5DB;margin-top:2px;line-height:1.5}#kit .kvf-l{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:12px}#kit .kvf-l a{background:#EA580C;color:#fff;text-decoration:none;font-weight:700;font-size:15px;padding:9px 14px;border-radius:999px}'+
  '#kit .kvx{font:inherit;font-weight:700;font-size:14px;background:#fff;border:1px solid var(--line);color:#9A3412;border-radius:999px;padding:5px 14px;cursor:pointer}'+
  '#kit .kvsub{color:var(--mute);font-size:14.5px;margin:4px 0 10px}'+
  '#kit .kvtabs{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}'+
  '#kit .kvtab{font:inherit;font-weight:800;font-size:15px;border:2px solid var(--brand);color:var(--brand);background:#fff;border-radius:999px;padding:6px 16px;cursor:pointer}'+
  '#kit .kvtab.on{background:var(--brand);color:#fff}'+
  '#kit .kvchips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#kit .kvchip{background:#fff;border:1px solid var(--line);border-radius:999px;padding:3px 12px;font-weight:700;font-size:14px}'+
  '#kit h2{font-size:21px;font-weight:800;margin:22px 0 2px}#kit .kvmo{color:var(--mute);font-size:14px;margin:0 0 8px}'+
  '#kit .kvcard{background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 12px 28px -24px rgba(234,88,12,.8)}'+
  '#kit .kvkpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}'+
  '#kit .kvkpi{padding:14px}#kit .kvkpi .l{font-weight:700;font-size:13.5px;color:var(--mute);text-transform:uppercase;letter-spacing:.04em}#kit .kvkpi .n{font-size:28px;font-weight:800;color:var(--brand);line-height:1.1}#kit .kvkpi .n.ok{color:#16A34A}#kit .kvkpi .n.bad{color:#DC2626}#kit .kvkpi .n.info{color:#0369A1}#kit .kvkpi .g{font-size:13.5px;color:var(--mute);margin-top:3px}'+
  '#kit .kvtw{overflow-x:auto;border-radius:18px;border:1px solid var(--line);background:#fff;box-shadow:0 12px 28px -24px rgba(234,88,12,.8)}'+
  '#kit table{border-collapse:collapse;width:100%;min-width:640px;font-size:15px}#kit th{background:var(--soft);color:#9A3412;text-align:left;font-weight:800;padding:9px 12px;white-space:nowrap;cursor:pointer;user-select:none}'+
  '#kit td{padding:9px 12px;border-top:1px solid #FFEBD6;vertical-align:top}#kit tr:hover td{background:#FFFBF5}'+
  '#kit .kvb{display:inline-block;white-space:nowrap;font-weight:800;font-size:12.5px;border-radius:999px;padding:2px 10px;background:var(--soft);color:#9A3412}'+
  '#kit .kvb.ok{background:#DCFCE7;color:#166534}#kit .kvb.bad{background:#FEE2E2;color:#991B1B}#kit .kvb.warn{background:#FEF3C7;color:#92400E}#kit .kvb.info{background:#E0F2FE;color:#075985}#kit .kvb.brand{background:var(--brand);color:#fff}'+
  '#kit a{color:var(--brand);font-weight:700;text-decoration:none}#kit a:hover{text-decoration:underline}'+
  '#kit .kvfil{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 8px}#kit .kvfil button{font:inherit;font-weight:700;font-size:13.5px;background:#fff;border:1px solid var(--line);color:#9A3412;border-radius:999px;padding:4px 14px;cursor:pointer}#kit .kvfil button.on{background:var(--brand);color:#fff;border-color:var(--brand)}'+
  '#kit .kvcards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}#kit .kvcc{padding:14px}#kit .kvcc h4{margin:0 0 6px;font-size:16px;font-weight:800}#kit .kvcc ul{margin:6px 0 0;padding-left:18px;font-size:14.5px}'+
  '#kit .kvempty{padding:28px 18px;text-align:center;color:var(--mute)}#kit .kvempty b{color:var(--ink)}#kit code{background:var(--soft);border-radius:6px;padding:1px 6px;font-size:13.5px}'+
  '#kit .kvnote{font-size:13px;color:var(--mute);margin-top:22px}'+
  /* lịch */
  '#kit .kvgold{display:flex;gap:10px;flex-wrap:wrap}#kit .kvg{flex:1;min-width:90px;text-align:center;background:var(--soft);border-radius:14px;padding:8px 6px}#kit .kvg b{display:block;font-size:26px;font-weight:800;color:var(--brand);line-height:1.1}#kit .kvg details{margin-top:4px}#kit .kvg summary{font-size:13px;font-weight:700;color:var(--brand);cursor:pointer;list-style:none}#kit .kvg summary::-webkit-details-marker{display:none}#kit .kvg details[open] summary{margin-bottom:4px}#kit .kvgold{align-items:flex-start}#kit .kvg span{font-size:12px;color:var(--mute)}'+
  '#kit .kvhero{display:grid;grid-template-columns:1.1fr 1fr;gap:12px;margin:10px 0}#kit .kvhero .kvcard{padding:14px}#kit .kvhero h3{margin:0 0 8px;font-size:13px;letter-spacing:.07em;text-transform:uppercase;color:var(--brand);font-weight:800}'+
  '#kit .kvstrip{display:grid;grid-template-columns:repeat(13,1fr);gap:4px;margin-top:4px}#kit .kvw{border-radius:10px;padding:5px 2px;text-align:center;color:#fff;font-weight:800;font-size:12px;line-height:1.2;position:relative}#kit .kvw small{display:block;font-weight:600;font-size:11px}#kit .kvw.p1{background:#EA580C}#kit .kvw.p2{background:#0EA5E9}#kit .kvw.p3{background:#16A34A}#kit .kvw.cur{outline:3px solid #111827;outline-offset:1px}#kit .kvw i{position:absolute;top:-8px;right:-3px;font-style:normal;font-size:12px}'+
  '#kit .kvph{display:flex;gap:4px;margin-top:6px}#kit .kvph div{font-size:12px;font-weight:700;text-align:center;border-radius:8px;padding:2px 0;color:#fff}'+
  '#kit .kvmix{display:flex;height:14px;border-radius:999px;overflow:hidden;margin:6px 0 4px;background:#eee}#kit .kvmix span{display:block}#kit .kvleg{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12.5px;color:var(--mute);margin-bottom:8px}#kit .kvleg i{display:inline-block;width:11px;height:11px;border-radius:4px;margin-right:4px;vertical-align:-1px}'+
  '#kit .kt{background:#FDBA74;color:#7C2D12}#kit .ch{background:#7DD3FC;color:#0C4A6E}#kit .bc{background:#86EFAC;color:#14532D}#kit .ban{background:#EA580C;color:#fff}'+
  '#kit .kvgrid{display:grid;grid-template-columns:54px repeat(7,1fr);gap:5px;min-width:760px}#kit .kvgh{font-weight:800;font-size:13px;text-align:center;padding:4px 0;color:var(--mute)}#kit .kvgh.today{color:var(--brand)}#kit .kvgt{font-weight:800;font-size:14px;color:var(--brand);display:flex;align-items:center;justify-content:center}'+
  '#kit .kvcell{border-radius:11px;padding:6px 7px;min-height:66px;font-size:13px;line-height:1.3}#kit .kvcell b{display:block;font-size:11px;font-weight:800;opacity:.85;text-transform:uppercase}#kit .kvcell span{font-weight:600}#kit .kvcell.kvsel{outline:3px solid #1F2937;outline-offset:1px}#kit .kvempt{background:repeating-linear-gradient(45deg,#f3ede4,#f3ede4 6px,#fbf6ee 6px,#fbf6ee 12px);color:var(--mute);display:flex;align-items:center;justify-content:center;font-size:12px}'+
  '#kit .kvscroll{overflow-x:auto;padding-bottom:4px}#kit details{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:10px 0}#kit summary{cursor:pointer;font-weight:800;color:var(--brand)}'+
  /* hôm nay */
  '#kit .hnrow{display:grid;grid-template-columns:70px 1.1fr 1.3fr 1.2fr 96px;gap:12px;align-items:center;padding:12px 14px}#kit .hnhead{background:var(--soft);font-weight:800;font-size:13px;color:#9A3412;text-transform:uppercase;letter-spacing:.04em;padding:8px 14px}#kit .hngio{font-size:20px;font-weight:800;color:var(--brand)}#kit .hntag{display:inline-block;font-size:12px;font-weight:800;border-radius:999px;padding:1px 9px;margin-bottom:4px}#kit .hncd{font-weight:800;font-size:16.5px;line-height:1.3}#kit .hndg{font-size:13px;color:var(--mute);font-weight:600}#kit .hnnums{font-size:13px;color:var(--mute);margin-top:2px}#kit .hnnums b{color:var(--ink)}#kit .hnct{font-size:14.5px;font-weight:600}#kit .hnbody{display:grid;grid-template-columns:1fr 1.4fr;gap:14px;padding:4px 0 14px}#kit .hnbox{background:#FFFBF5;border:1px solid #FFEBD6;border-radius:14px;padding:10px 12px}#kit .hnbox h5{margin:0 0 6px;font-size:12.5px;text-transform:uppercase;letter-spacing:.05em;color:#9A3412}#kit .hnbox ul{margin:0;padding-left:18px;font-size:14.5px}#kit .hntxt{white-space:pre-wrap;font-size:15px}#kit .hnbtn{font:inherit;font-weight:800;font-size:13.5px;color:#fff;background:var(--brand);border:0;border-radius:999px;padding:5px 14px;cursor:pointer;margin-top:8px}#kit .hnscore{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;font-size:12.5px;font-weight:700}#kit .hnscore span{background:#ECFDF5;color:#166534;border-radius:999px;padding:2px 10px}#kit .hndone .hncd,#kit .hndone .hnct{text-decoration:line-through;opacity:.55}'+
  '@media(max-width:860px){#kit .kvhero{grid-template-columns:1fr}#kit .hnrow{grid-template-columns:1fr 1fr;row-gap:8px}#kit .hnhead{display:none}#kit .hnbody{grid-template-columns:1fr}#kit .kvh h1{font-size:23px}}';

  CSS+='#kit .kvbd{display:grid;grid-template-columns:44px 1fr;gap:12px;padding:14px;border-top:1px solid var(--line,#F3D9C4)}#kit .kvbd:first-child{border-top:0}'+
  '#kit .kvbdt{width:36px;height:36px;border-radius:50%;border:2px solid #EA580C;background:#fff;color:#EA580C;font-weight:800;font-size:15px;cursor:pointer}#kit .kvbd.xong .kvbdt{background:#16A34A;border-color:#16A34A;color:#fff}#kit .kvbd.xong .lkt{color:#15803D}'+
  '#kit .lkc{grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) 150px}@media(max-width:700px){#kit .lkr.lkc{grid-template-columns:1fr}#kit .lkc .kvmo{text-align:left!important}}';
  // Link & câu mời dạng danh sách dòng gọn (Quỳnh 03/12 chê thẻ to, link dài lộn xộn): mỗi món 1 dòng, link rút ngắn 1 dòng
  CSS+='#kit .lkg{margin:18px 0 8px;font-size:17px;font-weight:800}#kit .lkg span{font-weight:600;color:var(--mute);font-size:14px}'+
  '#kit .lkls{border:1px solid var(--line,#F3D9C4);border-radius:14px;background:#fff;overflow:hidden}'+
  '#kit .lkr{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) 250px;gap:12px;align-items:center;padding:10px 14px;border-top:1px solid var(--line,#F3D9C4)}#kit .lkr:first-child{border-top:0}'+
  '#kit .lkt{font-weight:800;font-size:15.5px;line-height:1.35}#kit .lkt .kvb{margin-left:6px;font-size:11.5px;padding:1px 8px;vertical-align:1px}'+
  '#kit .lku{font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--mute)}#kit .lku a{color:inherit}'+
  '#kit .lkb{display:flex;gap:6px;white-space:nowrap;justify-content:flex-end}#kit .lkb button{padding:6px 12px;font-size:13.5px}'+
  '#kit .lkx{grid-column:1/-1;white-space:pre-line;font-size:14.5px;background:var(--soft);border-radius:10px;padding:10px 12px;display:none}#kit .lkr.mo .lkx{display:block}#kit .lke{grid-column:1/-1;display:none;gap:8px;flex-wrap:wrap}#kit .lkr.mo .lke{display:flex}'+
  '@media(max-width:700px){#kit .lkr{grid-template-columns:1fr}#kit .lkb{flex-wrap:wrap;justify-content:flex-start}}';
  // Giao diện APP điện thoại (Quỳnh 04/12 "thiết kế bản app điện thoại"): từ 860px trở xuống có thanh tab dưới đáy như app thật
  // (4 mục dùng hằng ngày + "Thêm" mở ngăn kéo các mục còn lại), tiêu đề trang dính trên, chừa vùng an toàn của iPhone.
  CSS += '#kit .kvdemo{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:linear-gradient(135deg,#FB923C,#EA580C);color:#fff;border-radius:16px;padding:12px 14px;margin:6px 0 10px;box-shadow:0 8px 20px rgba(234,88,12,.25)}'+
  '#kit .kvd-t{font-size:15.5px;line-height:1.4;flex:1 1 180px}#kit .kvd-b{display:flex;gap:8px;flex-wrap:wrap}#kit .kvd-b a{background:#fff;color:#EA580C;text-decoration:none;font-weight:800;font-size:14.5px;padding:8px 14px;border-radius:999px}#kit .kvd-b a.g{background:rgba(255,255,255,.2);color:#fff}'+
  '#kit .kvpwa{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:0 0 10px;font-size:15.5px}#kit .kvpwa summary{cursor:pointer;list-style:none}#kit .kvpwa summary::-webkit-details-marker{display:none}#kit .kvpb{margin-top:8px;line-height:1.6;font-size:15px}#kit .kvpb .kvx{display:inline-block;margin-top:6px}';
  CSS += '#kit .kvbar{display:none}'+
  '@media(max-width:860px){'+
  '#kit{padding-bottom:calc(92px + env(safe-area-inset-bottom))}'+
  '#kit .kvbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:55;gap:2px;background:rgba(255,255,255,.97);backdrop-filter:blur(10px);border-top:1px solid var(--line);padding:6px 6px calc(6px + env(safe-area-inset-bottom));box-shadow:0 -8px 22px rgba(17,24,39,.10)}'+
  '#kit .kvbar button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;font:inherit;font-size:12.5px;font-weight:700;color:#6B7280;padding:7px 2px 6px;border-radius:14px;cursor:pointer;-webkit-tap-highlight-color:transparent}'+
  '#kit .kvbar button i{font-style:normal;font-size:23px;line-height:1.1}#kit .kvbar button.on{color:var(--brand);background:#FFEDD5}'+
  '#kit .kvmenu{display:block;pointer-events:none;border-radius:14px;margin:8px 0 12px;font-size:19px;padding:12px 14px;background:var(--brand);color:#fff;border:0;box-shadow:0 6px 16px rgba(234,88,12,.3)}#kit .kvmo{font-size:13.5px}'+
  // Chỉ ẩn nút Thoát ở đầu trang; trước đây ẩn mọi .kvx làm mất nút Chọn bài/Đổi bài/Duyệt... trên điện thoại (Quỳnh 08/12)
  '#kit .kvh h1{font-size:22px}#kit .kvh>.kvx{display:none}'+
  '#kit .kvfoot{margin-bottom:16px}}'+
  '@media(max-width:860px) and (display-mode:standalone){#kit{padding-top:calc(8px + env(safe-area-inset-top))}}';
  // Bản WEB (Quỳnh 04/12 "nhìn chuyên nghiệp, đỡ rối mắt, sang hơn, ít chữ"): chỉ áp từ 861px, điện thoại giữ nguyên. Nền ấm nhạt,
  // thẻ phẳng viền mảnh, menu chọn bằng vạch cam thay vì khối cam đặc, bỏ các dòng giải thích phụ.
  CSS += '#kit .kvtx{display:flex;flex-direction:column;min-width:0}#kit .kvtx small{font-size:12.5px;font-weight:500;color:#78716C;line-height:1.3;margin-top:1px}#kit .kvit.on .kvtx small{color:rgba(255,255,255,.85)}';
  CSS += '@media(min-width:861px){'+
  '#kit{max-width:1240px;padding:22px 24px 70px}'+
  '#kit .kvh h1{font-size:32px}'+
  '#kit .kvlay{grid-template-columns:270px minmax(0,1fr);gap:28px}'+
  '#kit .kvit{font-size:17px;padding:10px 12px}#kit .kvtx small{font-size:13.5px;color:#78716C}#kit .kvit.on .kvtx small{color:rgba(255,255,255,.92)}'+
  '#kit .kvgr{font-size:13px;color:#57534E}'+
  '#kit .kvnw{margin:0 0 18px!important}'+
  '#kit .kvmo{font-size:14.5px;color:#57534E}'+
  '#kit .kvkpis{grid-template-columns:repeat(4,1fr)}#kit .kvkpi .n{font-size:32px!important;white-space:nowrap}'+
  '#kit h2{font-size:22px}'+
  '}';
  CSS += '.kvbuy{position:fixed;right:20px;bottom:22px;z-index:70;background:#EA580C;color:#fff!important;font-weight:800;font-size:16.5px;text-decoration:none;padding:14px 22px;border-radius:999px;box-shadow:0 10px 26px rgba(234,88,12,.45)}@media(max-width:860px){.kvbuy{left:12px;right:12px;text-align:center;bottom:calc(76px + env(safe-area-inset-bottom));padding:13px 16px}}';
  // Thẻ tóm tắt Hôm nay, biểu đồ cột, chế độ tối (Quỳnh 04/12)
  CSS += '#kit .kvhome{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:6px 0 16px}#kit .kvh1{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}'+
  '#kit .kvh1 span{font-size:12.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}#kit .kvh1 b{font-size:26px;line-height:1.15;color:var(--brand);font-weight:800}#kit .kvh1 small{font-size:13px;color:var(--mute);line-height:1.3}'+
  '#kit .kvfire{background:linear-gradient(135deg,#FFEDD5,#FED7AA);border-color:#FDBA74}#kit .kvbar2{height:8px;border-radius:99px;background:#FFEDD5;margin-top:8px;overflow:hidden}#kit .kvbar2 i{display:block;height:100%;background:var(--brand);border-radius:99px}'+
  '@media(max-width:700px){#kit .kvhome{grid-template-columns:1fr 1fr}#kit .kvh1 b{font-size:23px}}'+
  '#kit .kvchart{padding:14px 16px;margin:0 0 14px}#kit .kvchart h3{margin:0 0 10px;font-size:15px;color:var(--mute);text-transform:uppercase;letter-spacing:.06em}#kit .kvcr{margin:0 0 9px}#kit .kvct{font-size:14.5px;font-weight:600;line-height:1.3;margin-bottom:3px}'+
  '#kit .kvcb{position:relative;height:22px;background:#FFF1E6;border-radius:8px;overflow:hidden}#kit .kvcb i{display:block;height:100%;background:#FB923C;border-radius:8px}#kit .kvcb i.ok{background:#22C55E}#kit .kvcb i.bad{background:#F87171}#kit .kvcb b{position:absolute;right:8px;top:0;line-height:22px;font-size:13px;color:#1F2937}'+
  '#kit .kvdk{margin-left:auto;font:inherit;font-size:16px;background:#fff;border:1px solid var(--line);border-radius:999px;width:34px;height:34px;cursor:pointer;line-height:1}'+
  'html.kvdk-on body{background:#111827!important;color:#E5E7EB}html.kvdk-on #kit{--ink:#E5E7EB;--mute:#9CA3AF;--line:#374151;--soft:#1F2937}'+
  '#kit.kvdark .kvcard,#kit.kvdark .kvtw,#kit.kvdark details,#kit.kvdark .kvside,#kit.kvdark .kvh1,#kit.kvdark .lkls,#kit.kvdark .kvpwa,#kit.kvdark .kvdk,#kit.kvdark .kvx,#kit.kvdark .kvchip,#kit.kvdark .kvfil button{background:#1F2937!important;color:#E5E7EB;border-color:#374151!important}'+
  '#kit.kvdark .kvfire{background:linear-gradient(135deg,#3B2412,#4A2C14)!important}#kit.kvdark th{background:#273244!important;color:#FDBA74}#kit.kvdark td{border-color:#2F3B4D!important}#kit.kvdark tr:hover td{background:#243041!important}'+
  '#kit.kvdark .kvit{color:#D1D5DB}#kit.kvdark .kvit .n{background:#374151}#kit.kvdark .kvit.on{background:var(--brand);color:#fff}#kit.kvdark .kvmenu,#kit.kvdark .kvbar{background:#1F2937!important;color:#E5E7EB;border-color:#374151!important}#kit.kvdark .kvbar button{color:#9CA3AF}#kit.kvdark .kvbar button.on{background:#3B2412;color:#FDBA74}'+
  '#kit.kvdark .kvcb,#kit.kvdark .kvbar2{background:#374151}#kit.kvdark .kvcb b{color:#fff}#kit.kvdark .kvseg{background:#1F2937}#kit.kvdark .kvseg button.on{background:#374151;color:#FDBA74}#kit.kvdark .kvcell,#kit.kvdark .kvg{filter:brightness(.92)}'+
  '#kit.kvdark .kvnx{background:#2A1F14!important;color:#F3F4F6!important;border-color:#7C2D12!important}#kit.kvdark .kvh1 b,#kit.kvdark h2,#kit.kvdark .kvh h1{color:#F9FAFB}#kit.kvdark .kvh h1 em,#kit.kvdark .kvh1 b{color:#FDBA74}#kit.kvdark code{background:#374151;color:#FDE68A}#kit.kvdark .kvcard,#kit.kvdark .kvtw{box-shadow:none!important}#kit.kvdark .kvkpi .n.info{color:#7DD3FC}#kit.kvdark .kvkpi .n.ok{color:#4ADE80}#kit.kvdark .kvb{background:#374151;color:#FDE68A}';
  // Bố cục (Quỳnh 04/12: "không ở màu sắc mà ở cách trình bày và bố cục"): giữ nguyên màu, đổi cách xếp.
  // Điện thoại: bảng thành từng thẻ xếp dọc (không còn kéo ngang); tiêu đề mục có vạch cam, khoảng cách đều; thẻ KPI 2 cột.
  CSS += '#kit h2{display:flex;align-items:center;gap:10px;margin:28px 0 10px}#kit h2::before{content:"";width:5px;height:1.1em;border-radius:3px;background:var(--brand);flex:0 0 auto}'+
  '#kit .kvcard{margin-bottom:12px}#kit .kvkpis{gap:12px}'+
  '@media(max-width:700px){'+
  '#kit .kvkpis{grid-template-columns:1fr 1fr;gap:10px}#kit .kvkpi{padding:12px}#kit .kvkpi .n{font-size:24px}'+
  '#kit .kvtw{overflow:visible;border:0;background:transparent;box-shadow:none}#kit table{min-width:0;display:block}#kit thead{display:none}#kit tbody{display:block}'+
  '#kit tr{display:block;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin:0 0 10px;box-shadow:0 8px 20px -18px rgba(234,88,12,.8)}'+
  '#kit td{display:flex;justify-content:space-between;gap:14px;border:0;padding:5px 0;font-size:15px;text-align:right}#kit td::before{content:attr(data-l);flex:0 0 auto;max-width:42%;font-size:12.5px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--mute);text-align:left;padding-top:2px}'+
  '#kit td:first-child{display:block;text-align:left;font-weight:800;font-size:16px;padding:0 0 6px;margin-bottom:4px;border-bottom:1px dashed var(--line)}#kit td:first-child::before{display:block;margin-bottom:2px}'+
  '#kit tr:hover td{background:transparent}#kit .kvtw+.kvfil{margin-top:8px}'+
  '#kit td .kvb{white-space:normal;text-align:right}#kit .kvgrid{min-width:0}#kit.kvdark tr{background:#1F2937;border-color:#374151;box-shadow:none}}'+
  '@media(min-width:861px){#kit .kvlay{gap:32px}#kit .kvhome{gap:14px}#kit .kvh1{padding:16px 18px}#kit .kvh1 b{font-size:30px}}';
  CSS += '#kit .hnngay button{flex:1 1 0;min-width:0;padding:8px 4px}#kit .hnngay small{display:block;font-size:12px;font-weight:600;opacity:.75}'+
    '#kit .hndau{display:flex;gap:10px;align-items:center;flex-wrap:wrap}#kit .hndg{font-size:14px;color:var(--mute);font-weight:700;flex:1;min-width:0}#kit .hnxong{display:flex;gap:6px;align-items:center;font-weight:800;font-size:14.5px;white-space:nowrap}#kit .hnxong input{width:20px;height:20px}'+
    '#kit .hnphu{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#kit .hnnhan{font-size:12.5px;font-weight:800;color:#B45309;background:#FEF3C7;border-radius:999px;padding:2px 10px}#kit .hnnhan.ok{color:#15803D;background:#DCFCE7}'+
    '#kit .hnhanh{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-top:10px}#kit .hnhanh button{margin:0;width:100%;padding:11px 10px;font-size:15.5px}'+
    '#kit .hnmuc{margin-top:8px;border:1px solid var(--line);border-radius:12px;padding:10px 12px}#kit .hnmuc>summary{font-weight:800;font-size:15.5px;cursor:pointer}#kit .hnphuviec{border:0;padding:4px 0 0}#kit .hnphuviec>summary{font-size:14.5px;color:var(--mute)}';
  CSS += '#kit .kvtg{display:block;width:100%;margin:8px 0 0;font:inherit;font-weight:800;font-size:14.5px;color:var(--brand);background:#FFF7ED;border:1px dashed #FDBA74;border-radius:10px;padding:8px;cursor:pointer}#kit .kvthan{margin-top:10px}#kit.kvdark .kvtg{background:#2A1F14;border-color:#7C2D12}'+
  '#kit .kvdemo{margin:4px 0 8px}@media(max-width:860px){#kit .kvd-b{display:none}#kit .kvdemo{padding:9px 14px}#kit .kvd-t{font-size:14.5px}}';
  CSS += '#kit .kvnoti{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:#FFF7ED;border:1px dashed #FDBA74;border-radius:14px;padding:10px 14px;margin:0 0 14px;font-size:15px;font-weight:600}#kit.kvdark .kvnoti{background:#2A1F14;border-color:#7C2D12}';
  CSS += '#kit .kvempty2{text-align:center;padding:30px 20px}#kit .kve-i{font-size:46px;line-height:1}#kit .kvempty2 h3{margin:10px 0 6px;font-size:20px}#kit .kvempty2 p{color:var(--mute);max-width:440px;margin:0 auto 14px}'+
  '#kit .kve-c{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap}#kit .kve-c code{font-size:15px;padding:8px 12px;word-break:break-all}#kit .kve-l{display:inline-block;margin-top:14px;font-size:14.5px}'+
  '#kit .kvjour{padding:14px 16px;margin:0 0 14px}#kit .kvjour h3{margin:0 0 8px;font-size:17px;display:flex;justify-content:space-between}#kit .kvjour h3 span{color:var(--brand)}'+
  '#kit .kvjs{display:flex;align-items:center;gap:10px;padding:9px 4px;border-top:1px solid var(--line);font-weight:700;cursor:pointer}#kit .kvjs:first-of-type{margin-top:10px}#kit .kvjs i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#FFEDD5;color:var(--brand);flex:0 0 auto}#kit .kvjs.ok i{background:#16A34A;color:#fff}#kit .kvjs.ok span{color:var(--mute);text-decoration:line-through}#kit .kvjs em{margin-left:auto;font-style:normal;font-size:13px;color:var(--brand)}'+
  '.kvnew{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));z-index:90;background:#111827;color:#fff;border:0;border-radius:14px;padding:13px;font:inherit;font-weight:800;font-size:15.5px;box-shadow:0 10px 26px rgba(0,0,0,.35);cursor:pointer}';
  CSS += '#kit .kvso{padding:14px 16px;margin:0 0 14px}#kit .kvso h3{margin:0 0 10px;font-size:15px;color:var(--mute);text-transform:uppercase;letter-spacing:.06em}#kit .kvsot{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}'+
  '#kit .kvsot span{display:block;font-size:12.5px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;color:var(--mute)}#kit .kvsot b{display:block;font-size:26px;color:var(--brand);line-height:1.15}#kit .kvsot small{font-weight:800;font-size:13px}#kit .kvsot small.up{color:#16A34A}#kit .kvsot small.dn{color:#DC2626}'+
  '#kit .kvspark{display:flex;gap:6px;align-items:flex-end;height:90px;margin-top:14px}#kit .kvspark div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;min-width:0}#kit .kvspark i{display:block;width:100%;background:#FDBA74;border-radius:6px 6px 2px 2px}#kit .kvspark i.now{background:#EA580C}#kit .kvspark em{font-style:normal;font-size:11px;color:var(--mute);white-space:nowrap}';
  // Nền kem đào toàn trang như bản chị thích (Quỳnh 04/12 "vẫn như này, đã đổi đâu"): index.html đặt body xám trắng #F9FAFB cho cả app Lộ trình.
  CSS += 'html.kv-on body{background:linear-gradient(180deg,#FFEEDD 0,#FFF7ED 320px,#FFF7ED 100%) fixed}';
  // Thống nhất khung (Quỳnh 04/12): chỗ cần nổi bật dùng KHUNG ĐEN (nhãn đen + viền đen: điểm đặc biệt, chân trang), thẻ thường trắng viền cam nhạt, cam đặc chỉ cho nút và mục đang chọn.
  CSS += '#kit .kvnx{border-color:#111827}';
  // Tên chủ đề nổi màu (Quỳnh 04/12): mỗi dòng một màu nền nhạt + chữ đậm cùng tông, vòng 6 màu.
  CSS += '#kit .kvtp{display:inline-block;font-weight:800;font-size:16px;line-height:1.35;border-radius:10px;padding:4px 11px}#kit .kvtp.t0{background:#FFEDD5;color:#C2410C}#kit .kvtp.t1{background:#DBEAFE;color:#1D4ED8}#kit .kvtp.t2{background:#DCFCE7;color:#15803D}#kit .kvtp.t3{background:#F3E8FF;color:#7E22CE}#kit .kvtp.t4{background:#FEF3C7;color:#B45309}#kit .kvtp.t5{background:#FCE7F3;color:#BE185D}'+
  '@media(max-width:700px){#kit td:first-child .kvtp{font-size:16.5px}}#kit.kvdark .kvtp{filter:brightness(.95)}';
  // Khung đen cho chỗ đặc biệt cũng có ở trang thật của học viên (Quỳnh 04/12): ghi chú "điểm đặc biệt" mỗi mục + ô Bài kế tiếp ở Hôm nay.
  CSS += '#kit .kvhome .kvh1:first-child{border:2px solid #111827;background:#FFF1E3}#kit .kvhome .kvh1:first-child span{background:#111827;color:#FDE68A;align-self:flex-start;border-radius:6px;padding:2px 8px;letter-spacing:.04em}';
  CSS += '#kit td.kvtd{min-width:170px}#kit td.kvnum,#kit th.kvnum{width:1%;white-space:nowrap}@media(max-width:700px){#kit td.kvtd,#kit td.kvnum{min-width:0;width:auto}}';

  CSS += '#kit .kvday{display:none}@media(max-width:820px){#kit .kvscroll{display:none}#kit .kvday{display:block}}'+
  '#kit .kvdchips{display:grid;grid-template-columns:repeat(7,1fr);gap:5px;margin:2px 0 10px}#kit .kvdc{font:inherit;border:1px solid var(--line);background:#fff;border-radius:12px;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;color:var(--ink)}#kit .kvdc small{font-size:12px;font-weight:700;color:var(--mute)}#kit .kvdc b{font-size:19px;line-height:1.1}#kit .kvdc span{font-size:11px;font-weight:700;color:var(--mute)}'+
  '#kit .kvdc.today{border-color:var(--brand)}#kit .kvdc.on{background:var(--brand);border-color:var(--brand);color:#fff}#kit .kvdc.on small,#kit .kvdc.on span{color:#FFEDD5}#kit .kvdc.past{opacity:.45}'+
  '#kit .kvdh{font-weight:800;font-size:17px;margin:0 0 8px}#kit .kvdr{display:flex;gap:10px;align-items:stretch;margin:0 0 8px}#kit .kvdt{flex:0 0 58px;font-weight:800;font-size:15px;color:var(--brand);padding-top:10px;text-align:right}'+
  '#kit .kvday .kvcell{flex:1;min-width:0;background:#fff;color:var(--ink);border:1px solid var(--line);border-left:6px solid #FB923C;border-radius:14px;padding:10px 12px;min-height:0;display:flex;flex-direction:column;gap:5px;box-shadow:0 2px 8px -4px rgba(234,88,12,.5)}'+
  '#kit .kvday .kvcell.ch{border-left-color:#38BDF8}#kit .kvday .kvcell.bc{border-left-color:#4ADE80}#kit .kvday .kvcell.ban{border-left-color:#EA580C;background:#FFF7ED}#kit .kvday .kvcell.kvempt{background:#FEF3C7;font-size:14px}'+
  '#kit .kvday .kvfm{font-size:13.5px}#kit .kvday .kvtt{font-size:16px;-webkit-line-clamp:4}#kit .kvday .kvft em{font-size:12px}#kit .kvday .kvcell.kvsel{outline:3px solid #1F2937}';
  CSS += '#kit .kvgvl{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:8px}#kit .kvgvr{display:flex;flex-direction:column;align-items:center;gap:2px;background:var(--soft);border-radius:12px;padding:8px 6px;text-align:center}#kit .kvgvr b{font-size:24px;font-weight:800;color:var(--brand);line-height:1.1}#kit .kvgvr span{font-size:13px;color:var(--ink);text-transform:none;letter-spacing:0;font-weight:600}'+
  '#kit .kvnw{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}#kit .kvnt{font-size:16px;font-weight:700}#kit .kvnt b{font-size:34px;color:var(--brand);line-height:1}#kit .kvnt small{font-size:16px;color:var(--mute);font-weight:700}#kit .kvnp{background:#FFEDD5;color:#9A3412;font-weight:800;border-radius:999px;padding:2px 12px;font-size:14px}'+
  '#kit .kvpr{height:10px;background:#F3EDE4;border-radius:99px;overflow:hidden;margin:10px 0 8px}#kit .kvpr i{display:block;height:100%;background:linear-gradient(90deg,#EA580C,#0EA5E9,#16A34A);border-radius:99px}'+
  '#kit .kvrms{display:flex;gap:6px}#kit .kvrm{border-radius:10px;padding:5px 6px;text-align:center;background:#F3F4F6;color:var(--mute);border:2px solid transparent}#kit .kvrm b{display:block;font-size:13.5px}#kit .kvrm small{font-size:12px;font-weight:600}#kit .kvrm.on{background:#fff;border-color:var(--c);color:var(--ink);box-shadow:0 2px 8px -3px var(--c)}#kit .kvrm.done{background:var(--c);color:#fff}'+
  '#kit .kvnst{display:flex;gap:10px;margin-top:10px}#kit .kvnst div{flex:1;background:var(--soft);border-radius:12px;padding:8px 12px}#kit .kvnst small{display:block;font-size:13px;color:var(--mute);font-weight:700}#kit .kvnst b{font-size:24px;color:var(--brand)}';
  CSS += '#kit .kvdn{position:sticky;top:54px;z-index:6;background:var(--bg,#FFF7F0);padding:6px 0 8px;margin:0 0 8px}#kit .kvdnc{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}#kit .kvdnc::-webkit-scrollbar{display:none}'+
  '#kit .kvdnb{flex:0 0 auto;font:inherit;font-size:14.5px;font-weight:800;border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:999px;padding:7px 14px;cursor:pointer;white-space:nowrap}#kit .kvdnb.on{background:var(--brand);border-color:var(--brand);color:#fff}'+
  '#kit .kvdncnt{font-size:13px;font-weight:800;color:var(--mute);text-align:right;margin-top:4px}#kit .kvdac{display:flex;gap:10px;margin:16px 0 4px}#kit .kvdac button{flex:1;font:inherit;font-size:16px;font-weight:800;border-radius:14px;padding:12px 0;border:1px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}#kit .kvdac .kvdnx{background:var(--brand);border-color:var(--brand);color:#fff}#kit .kvdac button:disabled{opacity:.35}';
  CSS += '#kit .kvhdb{font:inherit;font-size:15px;font-weight:800;color:#EA580C;background:#FFF7ED;border:2px solid #FDBA74;border-radius:999px;padding:7px 16px;margin:0 0 12px;cursor:pointer}';
  CSS += '#kit .kvtlg{font-size:17px;margin:14px 0 6px}#kit .kvch{display:flex;flex-wrap:wrap;gap:22px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;margin:0 0 10px}#kit .kvchl{display:flex;gap:14px;align-items:center;flex-wrap:wrap}#kit .kvchr{flex:1;min-width:240px}';
  CSS += '#kit .kvtw.kvo{border:0;background:transparent;box-shadow:none;overflow:visible}#kit .kvtlh{margin:0 0 8px}'+
  '#kit .kvtl{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 14px;margin:0 0 8px}#kit .kvtl1{display:flex;justify-content:space-between;gap:10px;align-items:baseline}#kit .kvtl1 b{font-size:16px;line-height:1.35}#kit .kvtl1 span{font-weight:800;color:var(--brand);font-size:17px;white-space:nowrap}'+
  '#kit .kvtb{height:10px;background:#FFF1E6;border-radius:99px;overflow:hidden;margin:6px 0}#kit .kvtb i{display:block;height:100%;background:#FB923C;border-radius:99px}#kit .kvtb i.ok{background:#22C55E}#kit .kvtb i.bad{background:#EF4444}#kit .kvtb i.warn{background:#F59E0B}#kit .kvtb i.info{background:#60A5FA}'+
  '#kit .kvtl2{display:flex;flex-wrap:wrap;gap:6px;align-items:center}#kit .kvtl2 .kvb{white-space:normal;font-size:12.5px}#kit .kvtl2 .kvchip{font-size:13px;padding:2px 10px}'+
  '#kit .kvkn{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:8px}#kit .kvk{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 12px}'+
  '#kit .kvkno{flex:0 0 28px;height:28px;border-radius:50%;background:#FFEDD5;color:var(--brand);font-weight:800;font-size:14px;display:grid;place-items:center}#kit .kvkb{flex:1;min-width:0}#kit .kvkt{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}#kit .kvkt b{font-size:16px}#kit .kvkt small{color:var(--mute);font-size:13px}'+
  '#kit .kvkv small{color:var(--mute);font-weight:700}#kit .kvkv{font-size:14px;color:#4B5563;line-height:1.4;margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#kit .kvkf{flex:0 0 auto;background:var(--brand);color:#fff!important;font-weight:800;font-size:14px;text-decoration:none;border-radius:10px;padding:7px 12px}'+
  '#kit .kvkw{padding:12px 14px}#kit .kvkw>b{display:block;font-size:16px;margin:4px 0 2px}#kit .kvkw .kvchips{margin:6px 0 0}#kit .kvkw details{margin:6px 0 0;padding:0;border:0;background:none}#kit .kvkw summary{font-size:13.5px;font-weight:700;color:var(--brand);cursor:pointer}'+
  '#kit .kvvi{padding:4px 14px}#kit .kvv{display:flex;gap:10px;padding:9px 0;border-top:1px solid var(--line)}#kit .kvv:first-child{border-top:0}#kit .kvv>span{color:var(--brand);font-size:18px;line-height:1.3}#kit .kvv b{display:block;font-size:15.5px;line-height:1.35}#kit .kvv small{display:block;color:var(--mute);font-size:13.5px}'+
  '#kit .kvhelp{margin:-2px 0 10px}#kit .kvhelp summary{font-size:13.5px;font-weight:700;color:var(--brand);cursor:pointer;list-style:none}#kit .kvhelp summary::-webkit-details-marker{display:none}#kit .kvhelp p{margin:4px 0 0}';

  CSS += '#kit .kvtai{border-top:1px solid var(--line);padding:10px 0}#kit .kvtai:first-child{border-top:0}#kit .kvtai1{display:flex;gap:8px;align-items:center;flex-wrap:wrap}#kit .kvtai1 b{font-size:16px;flex:1;min-width:140px}#kit .kvtai1 .kvkf{font-size:13.5px;padding:5px 10px}'+
  '#kit .kvtcmd{display:flex;gap:8px;align-items:center;flex-wrap:wrap;background:#F8FAFC;border:1px solid var(--line);border-radius:10px;padding:6px 10px;margin-top:6px}#kit .kvccp{display:inline-block;flex:0 0 auto;font:inherit;font-weight:800;font-size:13.5px;color:#fff;background:var(--brand);border:0;border-radius:9px;padding:6px 12px;cursor:pointer}#kit .kvtcmd small{font-weight:800;color:var(--brand);min-width:64px}#kit .kvtcmd code{flex:1;min-width:160px;font-size:13px;word-break:break-all;white-space:pre-wrap}';

  CSS += '#kit .kvbl{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:0 0 8px}#kit .kvbl1{font-size:13.5px;font-weight:700;line-height:1.3;margin-bottom:4px}'+
  '#kit .kvblq{font-size:15.5px;font-weight:600;line-height:1.4}#kit .kvblr{font-size:14.5px;color:#4B5563;background:#F8FAFC;border-radius:10px;padding:6px 10px;margin-top:6px;line-height:1.45}'+
  '#kit .kvbl2{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}#kit .kvblb{display:inline-flex;gap:6px;margin-left:auto}#kit .kvbl .kvx{display:inline-block}';

  CSS += '#kit .kvgrid .kvcell[data-r]:not(.kvempt){background:#fff;color:var(--ink);border:1px solid var(--line);border-left:5px solid #FB923C;min-height:104px;display:flex;flex-direction:column;gap:4px;padding:8px 9px;box-shadow:0 2px 8px -4px rgba(234,88,12,.5)}'+
  '#kit .kvgrid .kvcell.ch{border-left-color:#38BDF8}#kit .kvgrid .kvcell.bc{border-left-color:#4ADE80}#kit .kvgrid .kvcell.ban{border-left-color:#EA580C;background:#FFF7ED}'+
  '#kit .kvfm{font-size:12px;font-weight:800;color:var(--mute);display:flex;gap:5px;align-items:center;line-height:1.2}#kit .kvfm span{font-size:15px}'+
  '#kit .kvtt{font-size:14px;font-weight:800;line-height:1.3;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}'+
  '#kit .kvft{display:flex;flex-wrap:wrap;gap:4px;margin-top:auto}#kit .kvft em{font-style:normal;font-size:11px;font-weight:800;border-radius:999px;padding:1px 7px;background:#FFEDD5;color:#9A3412}#kit .kvft em.kvok{background:#DCFCE7;color:#166534}#kit .kvft em.kvno{background:#FEE2E2;color:#991B1B}#kit .kvft em.kvwa{background:#FEF3C7;color:#92400E}#kit .kvtag{display:block;font-size:11.5px;font-weight:800}'+
  '#kit .kvgrid .kvcell.kvsel{outline:3px solid #1F2937}#kit .kvgrid .kvgt{font-size:15px}';

  CSS += '#kit .kvghim{margin-top:10px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:12px;padding:10px 12px}#kit .kvgh0{font-size:13px;font-weight:800;color:#92400E;text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px}'+
  '#kit .kvgm{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px dashed #FCD34D;font-size:15.5px;line-height:1.5;color:var(--ink)}#kit .kvgm:first-of-type{border-top:0}#kit .kvgm>span{flex:0 0 26px;height:26px;border-radius:50%;background:#F59E0B;color:#fff;font-weight:800;font-size:13.5px;display:grid;place-items:center;margin-top:1px}#kit .kvgm0{font-size:15.5px;line-height:1.55;margin-bottom:2px}';
  function injectCss(){ document.documentElement.classList.add('kv-on'); if(document.getElementById('kvcss')) return; var s=el('style'); s.id='kvcss'; s.textContent=CSS; document.head.appendChild(s); }


  /* ---------- bố cục gọn cho bảng Hồ sơ (Quỳnh 06/12: bảng đừng kéo dài lê thê) ----------
     Bảng có số đo (lượt xem) thành thanh tỷ lệ; bảng danh sách thành thẻ gọn. Nhận diện theo tên cột, bảng nào không khớp vẫn là bảng thường. */
  /* Bài mẫu gốc dài một khối (Quỳnh 06/12 "không xuống dòng cho dễ nhìn"): tách mỗi câu, mỗi "Bình luận N:" thành 1 dòng riêng */
  function xuongDong(t){ var x=String(t==null?'':t).replace(/\s*(Bình luận(?: ghim)?(?: của tác giả)?\s*\d*\s*:)/g,'\n$1').replace(/([.!?…]["”]?)\s+(?=["“(]?[A-ZÀ-ỸĐ0-9])/g,'$1\n');
    return x.split(/\n+/).map(function(l){ return l.trim(); }).filter(Boolean).map(function(l){ return '<div style="margin:0 0 6px">'+esc(l)+'</div>'; }).join(''); }
  /* Ô lịch gọn (Quỳnh 06/12: "dễ nhìn hơn và hấp dẫn hơn"): icon dạng bài + tên ngắn + tiêu đề, màu chỉ ở vạch bên trái; chi tiết dài xem khi bấm vào ô */
  function fmtIco(d){ d=String(d||'').toLowerCase(); return /reel|video/.test(d)?'🎬':/chữ nền|nền màu/.test(d)?'🎨':/dài/.test(d)?'📖':/ảnh|album/.test(d)?'🖼️':'📝'; }
  function fmtShort(d){ var t=String(d||'').split(/[(·:—]/)[0].trim(); return t.length>26?t.slice(0,25)+'…':t; }
  /* Bình luận ghim dồn 6 bình luận trong 1 đoạn (Quỳnh 06/12: "chữ vẫn ri rít"): mỗi [Bình luận N] thành 1 khối riêng, chữ 15px đậm màu thường */
  function ghimHtml(t){ t=String(t==null?'':t).trim(); if(!t) return '';
    var ps=t.split(/\s*\[Bình luận\s*(\d+)\]\s*/), out='';
    if(ps.length>2){ if(ps[0].trim()) out+='<div class="kvgm0">'+esc(ps[0].trim())+'</div>'; for(var i=1;i<ps.length;i+=2){ out+='<div class="kvgm"><span>'+esc(ps[i])+'</span><div>'+esc(ps[i+1]||'')+'</div></div>'; } }
    else out='<div class="kvgm0">'+xuongDong(t)+'</div>';
    return '<div class="kvghim"><div class="kvgh0">📌 Bình luận ghim</div>'+out+'</div>'; }
  function numV(v){ return parseFloat(String(txt(v)||'').replace(/\./g,'').replace(',','.'))||0; }
  function cotDo(cot){ var lb=cot[0].k, ok=cot.filter(function(c){ return c.k!==lb&&(c.k==='tv'||/lượt xem/i.test(c.t||'')); });
    return ok.filter(function(c){ return c.k==='tv'||/bình thường/i.test(c.t||''); })[0]||ok[0]||null; }
  var PIEC=['#EA580C','#0EA5E9','#16A34A','#A855F7','#EAB308','#EC4899','#14B8A6','#64748B'];
  function lyTyLe(rows, cot){
    var lb=cot[0].k, ms=cotDo(cot), mk=ms.k;
    // Quỳnh 06/12: quay lại kiểu biểu đồ "Chủ đề đang thắng" (vòng tròn tỷ lệ bài cao nhất + thanh lượt xem). Vòng tròn chia theo số bài lọt top (hoặc số bài), KHÔNG chia theo tổng của số trung vị (vô nghĩa)
    // Dạng bài và khung giờ nằm chung 1 bảng nhưng là 2 thứ khác nhau → tách hai nhóm
    var isGio=function(r){ return /^(sáng|trưa|chiều|tối|đêm|khuya)\b|\d\s*h\b/i.test(txt(r[lb])||''); };
    var gio=rows.filter(isGio), khac=rows.filter(function(r){ return !isGio(r); });
    var nhom=(gio.length&&khac.length)?[['Dạng bài',khac],['Khung giờ',gio]]:[['',rows]];
    var ctop=cot.filter(function(c){ return c.k!==lb&&/^trong\s/i.test(c.t||''); })[0];
    var cbai=cot.filter(function(c){ return c.k!==lb&&(/^số bài$/i.test(c.t||'')||c.k==='bai'||c.k==='n'); })[0];
    var cp=ctop||cbai, h='';
    nhom.forEach(function(g){ var rs=g[1], tot=0, ang=0, R=54, C=2*Math.PI*R, arcs='';
      rs.forEach(function(r){ tot+=cp?numV(r[cp.k]):1; }); tot=tot||1;
      var mx=Math.max.apply(null,rs.map(function(r){ return numV(r[mk]); }))||1;
      if(cp) rs.forEach(function(r,i){ var f=numV(r[cp.k])/tot; arcs+='<circle r="'+R+'" cx="70" cy="70" fill="none" stroke="'+PIEC[i%8]+'" stroke-width="26" stroke-dasharray="'+(f*C).toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="'+(-ang*C).toFixed(1)+'" transform="rotate(-90 70 70)"></circle>'; ang+=f; });
      h+=(g[0]?'<h3 class="kvtlg">'+esc(g[0])+'</h3>':'')+'<div class="kvch">';
      if(cp) h+='<div class="kvchl"><svg width="140" height="140" viewBox="0 0 140 140">'+arcs+'<text x="70" y="66" text-anchor="middle" style="font:800 22px Be Vietnam Pro,sans-serif;fill:#1F2937">'+tot+'</text><text x="70" y="84" text-anchor="middle" style="font:600 11px Be Vietnam Pro,sans-serif;fill:#6B7280">'+(ctop?'bài cao nhất':'bài')+'</text></svg><div>'+
        rs.map(function(r,i){ return '<div style="margin:4px 0;font-size:15px"><i style="display:inline-block;width:12px;height:12px;border-radius:4px;background:'+PIEC[i%8]+';margin-right:6px"></i><b>'+esc(txt(r[lb]))+'</b> '+Math.round(numV(r[cp.k])*100/tot)+'% <span class="kvmo">('+esc(txt(r[cp.k]))+' bài)</span></div>'; }).join('')+'</div></div>';
      h+='<div class="kvchr"><div style="font-weight:800;font-size:13px;color:var(--brand);text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px">'+esc(ms.t||'Lượt xem')+'</div>'+
        rs.map(function(r,i){ var bd=''; cot.forEach(function(c){ var v=r[c.k]; if(v&&typeof v==='object'&&v.c) bd+=' <span class="kvb '+cls(v.c)+'">'+esc(v.t)+'</span>'; });
          return '<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;gap:8px;font-size:14.5px"><b>'+esc(txt(r[lb]))+'</b><span>'+esc(txt(r[mk]))+'</span></div><div style="height:12px;border-radius:999px;background:#F3EDE4;overflow:hidden"><div style="height:100%;width:'+Math.max(3,numV(r[mk])*100/mx)+'%;background:'+PIEC[i%8]+'"></div></div>'+(bd?'<div style="margin-top:4px">'+bd+'</div>':'')+'</div>'; }).join('')+'</div></div>'; });
    return h; }
  function lyKenh(rows, cot){
    var T=function(re){ return cot.filter(function(c){ return re.test(c.t||''); })[0]||null; };
    var kc=T(/^kênh/i), nc=T(/ngách/i), tc=T(/người theo dõi/i), sc=/^(#|số|stt)$/i.test(cot[0].t||'')?cot[0]:null;
    var dung=[kc,nc,tc,sc], ex=cot.filter(function(c){ return dung.indexOf(c)<0&&c.k!=='theo'&&String(c.t||'').trim()!==''; });
    return '<div class="kvkn">'+rows.map(function(r,n){ var u=(r.theo&&r.theo.u)||(r[kc.k]&&r[kc.k].u)||'';
      var more=ex.map(function(c){ var v=txt(r[c.k]); if(v==null||v===''||/^chưa đếm$/i.test(String(v))) return ''; return '<div class="kvkv"><small>'+esc(c.t)+':</small> '+esc(v)+'</div>'; }).join('');
      return '<div class="kvk"><span class="kvkno">'+esc(sc?txt(r[sc.k]):n+1)+'</span><div class="kvkb"><div class="kvkt"><b>'+esc(txt(r[kc.k]))+'</b>'+(nc?'<span class="kvb info">'+esc(txt(r[nc.k]))+'</span>':'')+(tc?'<small>'+esc(txt(r[tc.k]))+' theo dõi</small>':'')+'</div>'+more+'</div>'+(u?'<a class="kvkf" href="'+esc(safeUrl(u))+'" target="_blank" rel="noopener noreferrer">Theo dõi</a>':'')+'</div>'; }).join('')+'</div>'; }
  function lyTuKhoa(rows){
    return '<div class="kvcards">'+rows.map(function(r){ var ks=String(txt(r.t)||'').split(/,\s*/).filter(Boolean), A=ks.slice(0,6), B=ks.slice(6);
      return '<div class="kvcard kvkw"><b>'+esc(txt(r.n))+'</b><div class="kvchips">'+A.map(function(k){ return '<span class="kvchip">'+esc(k)+'</span>'; }).join('')+'</div>'+(B.length?'<details><summary>+'+B.length+' từ khoá nữa ▾</summary><div class="kvchips">'+B.map(function(k){ return '<span class="kvchip">'+esc(k)+'</span>'; }).join('')+'</div></details>':'')+'</div>'; }).join('')+'</div>'; }
  function lyVai(rows){
    return '<div class="kvcards">'+rows.map(function(r){ var ng=String(txt(r.nganh)||''), i=ng.indexOf(':'), tt=i>0?ng.slice(0,i):ng, ph=i>0?ng.slice(i+1).trim():'';
      return '<div class="kvcard kvkw">'+cell(r.vai)+'<b>'+esc(tt)+'</b>'+(ph?'<div class="kvkv">'+esc(ph)+'</div>':'')+'<div class="kvmo" style="margin:4px 0 0">'+esc(txt(r.bc))+'</div></div>'; }).join('')+'</div>'; }
  function lyViec(rows){
    return '<div class="kvcard kvvi">'+rows.map(function(r){ return '<div class="kvv"><span>☐</span><div><b>'+esc(txt(r.v))+'</b><small>'+esc(txt(r.l))+'</small></div></div>'; }).join('')+'</div>'; }
  function lyBL(rows, cot, X){
    return rows.map(function(r){ var i=X.hang.indexOf(r), dang=/Đã đăng/i.test(txt(r.tt)||''), bt='';
      if(X.duyet&&dang) bt='<span class="kvmo" style="margin:0">Đã lên Facebook</span>';
      else if(X.duyet) bt='<span class="kvblb"><button type="button" class="kvx kvdy" data-i="'+i+'" data-v="ok">✓ Duyệt</button><button type="button" class="kvx kvdy" data-i="'+i+'" data-v="bo">✗ Bỏ</button>'+(X.sua?'<button type="button" class="kvx kvdy" data-i="'+i+'" data-v="sua">✏️ Sửa</button>':'')+'</span>';
      return '<div class="kvbl"><div class="kvbl1">'+cell(r.bai)+'</div><div class="kvblq">“'+esc(txt(r.bl))+'”</div>'+(r.tl?'<div class="kvblr">↳ '+esc(txt(r.tl))+'</div>':'')+'<div class="kvbl2">'+cell(r.nhom)+cell(r.tt)+bt+'</div></div>'; }).join(''); }
  function layoutOf(cot, duyet){
    var k=cot.map(function(c){ return c.k; }), j=k.join(',');
    if(j==='bai,bl,nhom,tl,tt') return lyBL;
    if(duyet) return null;
    var coKenh=cot.some(function(c){ return /^kênh/i.test(c.t||''); })&&cot.some(function(c){ return /người theo dõi/i.test(c.t||''); });
    if(coKenh&&!duyet) return lyKenh;
    if(k.indexOf('kq')<0&&cot.length>=3&&cotDo(cot)) return lyTyLe;
    if(j==='n,t') return lyTuKhoa;
    if(j==='vai,nganh,bc') return lyVai;
    if(j==='v,l') return lyViec;
    return null; }
  /* ---------- bảng chung (ho-so, duyet-dang, tuan) ---------- */
  function renderBang(root, D, opt){
    root.appendChild(phuGon(D.phu));
    if(D.chips && D.chips.length) root.appendChild(el('div','kvchips',D.chips.map(function(c){return '<span class="kvchip">'+esc(c)+'</span>';}).join('')));
    // So với tuần trước (Quỳnh 04/12): lệnh 6 giữ mảng lich_su (số thuần mỗi tuần) trong bảng tuan; từ 2 tuần trở lên mới vẽ.
    if(D.lich_su&&D.lich_su.length>=2){ var LS=D.lich_su.slice(-8), cu=LS[LS.length-1], truoc=LS[LS.length-2];
      var dl=function(k){ var a=+cu[k], b=+truoc[k]; if(!(b>0)||isNaN(a)) return ''; var p=Math.round(100*(a-b)/b); return '<small class="'+(p>=0?'up':'dn')+'">'+(p>=0?'▲ +':'▼ ')+p+'% so tuần trước</small>'; };
      var vn=function(n){ return (+n||0).toLocaleString('vi-VN'); };
      var mxx=Math.max.apply(null,LS.map(function(x){ return +x.xem||0; }))||1;
      var so=el('div','kvcard kvso','<h3>So với tuần trước</h3><div class="kvsot">'+[['xem','Lượt xem'],['tuong_tac','Tương tác'],['bai','Bài đã đăng'],['theo_doi','Người theo dõi mới']].filter(function(q){ return cu[q[0]]!=null; }).map(function(q){ return '<div><span>'+q[1]+'</span><b>'+vn(cu[q[0]])+'</b>'+dl(q[0])+'</div>'; }).join('')+'</div>'+
        '<div class="kvspark">'+LS.map(function(x,i){ return '<div title="'+esc(x.tuan)+': '+vn(x.xem)+' lượt xem"><i class="'+(i===LS.length-1?'now':'')+'" style="height:'+Math.max(6,Math.round(100*(+x.xem||0)/mxx))+'%"></i><em>'+esc(String(x.tuan).split(' ')[0])+'</em></div>'; }).join('')+'</div><div class="kvmo" style="margin:6px 0 0">Cột là lượt xem từng tuần, cột cam đậm là tuần này.</div>');
      root.appendChild(so); }
    // Thứ tự mục ở Hồ sơ (Quỳnh 06/12): số tổng → người xem → ngách → chủ đề/dạng bài/giờ đăng → bio → kênh viral → từ khoá → việc còn lại. Sắp theo tiêu đề nên áp cho mọi học viên.
    var MUC=(D.muc||[]).slice();
    var rkHS=function(m){ var t=String(m.tieu||'').toLowerCase(); if(m.loai==='kpi'||/một nhìn/.test(t)) return 0; if(/người xem/.test(t)) return 1; if(/ngách/.test(t)) return 2; if(/viral/.test(t)) return 7; if(/chủ đề/.test(t)) return 3; if(/dạng bài/.test(t)) return 4; if(/giờ đăng|khung giờ/.test(t)) return 5; if(/bio/.test(t)) return 6; if(/từ khoá|từ khóa/.test(t)) return 8; if(/việc còn lại/.test(t)) return 9; return 5.5; };
    if(opt&&opt.hoSo){ var rk=rkHS; var _unused=function(m){ var t=String(m.tieu||'').toLowerCase();
        if(m.loai==='kpi'||/một nhìn/.test(t)) return 0; if(/người xem/.test(t)) return 1; if(/ngách/.test(t)) return 2; if(/viral/.test(t)) return 7;
        if(/chủ đề/.test(t)) return 3; if(/dạng bài/.test(t)) return 4; if(/giờ đăng|khung giờ/.test(t)) return 5; if(/bio/.test(t)) return 6; if(/từ khoá|từ khóa/.test(t)) return 8; if(/việc còn lại/.test(t)) return 9; return 5.5; };
      // Biểu đồ Chủ đề/Dạng bài đang thắng (winCards) đã có sẵn → bỏ bảng trùng cùng nội dung (Quỳnh 06/12 "bị trùng 2 cái")
      var Lc=CTX.pages&&CTX.pages.lich&&CTX.pages.lich.data, coCD=!!(Lc&&Lc.chu_de_bieu_do&&(Lc.chu_de_bieu_do.nhom||[]).length), coDB=!!(Lc&&Lc.dang_bieu_do&&(Lc.dang_bieu_do.nhom||[]).length);
      MUC=MUC.filter(function(m){ var t=String(m.tieu||'').toLowerCase(); return !((coCD&&/chủ đề/.test(t)&&!/viral/.test(t))||(coDB&&/^dạng bài/.test(t))); });
      MUC=MUC.map(function(m,i){ return {m:m,i:i,r:rk(m)}; }).sort(function(a,b){ return a.r-b.r||a.i-b.i; }).map(function(x){ return x.m; }); }
    var daChen=!(opt&&opt.chen);
    MUC.forEach(function(m){
      if(!daChen&&opt.hoSo&&rkHS(m)>=5){ daChen=true; opt.chen(root); }
      root.appendChild(el('h2','',esc(m.tieu)));
      if(m.mo) root.appendChild(String(m.mo).length>70?el('details','kvhelp','<summary>ⓘ Cách đọc phần này ▾</summary><p class="kvmo">'+esc(m.mo)+'</p>'):el('p','kvmo',esc(m.mo)));
      if(m.loai==='kpi'){
        var k=el('div','kvkpis');
        (m.the||[]).forEach(function(x){ k.appendChild(el('div','kvcard kvkpi','<div class="l">'+esc(x.nhan)+'</div><div class="n '+cls(x.c)+'">'+esc(x.so)+'</div><div class="g">'+esc(x.ghi||'')+'</div>')); });
        root.appendChild(k);
      } else if(m.loai==='the'){
        var c=el('div','kvcards');
        (m.the||[]).forEach(function(x){ c.appendChild(el('div','kvcard kvcc','<h4>'+esc(x.tieu)+'</h4>'+(x.tag?'<span class="kvb info">'+esc(x.tag)+'</span>':'')+'<ul>'+(x.dong||[]).map(function(d){return '<li>'+esc(d)+'</li>';}).join('')+'</ul>')); });
        // Ở tab Đăng, bản đầy đủ nhắc lại đúng những gì bảng "Bài chờ duyệt" ngay trên đã có (Quỳnh 07/12: "sao có cái này làm gì") -> thu gọn, bấm mới mở
        if(opt&&opt.duyet&&(m.the||[]).length){ var dt=el('details','kvhelp','<summary>Xem nội dung đầy đủ của '+m.the.length+' bài ▾</summary>'); dt.appendChild(c); root.appendChild(dt); } else root.appendChild(c);
      } else if(m.loai==='bang'){
        // Biểu đồ cột lượt xem từng bài (Quỳnh 04/12 "làm hay hơn"): thấy bài nào thắng, bài nào chìm trong 1 giây
        var cotX=(m.cot||[]).some(function(c){ return c.k==='xem'; })&&(m.hang||[]).length>1&&(m.hang||[]).some(function(r){ return r.kq; });
        if(cotX){ var num=function(v){ return parseFloat(String(txt(v)||'').replace(/\./g,'').replace(',','.'))||0; }, hs=(m.hang||[]).filter(function(r){ return num(r.xem)>0; }).sort(function(a,b){ return num(b.xem)-num(a.xem); }).slice(0,8), mx=hs.length?num(hs[0].xem):1;
          var ch=el('div','kvcard kvchart'); ch.innerHTML='<h3>Lượt xem từng bài</h3>'+hs.map(function(r){ var c=(r.kq&&r.kq.c)||'', w=Math.max(3,Math.round(100*num(r.xem)/mx)); return '<div class="kvcr"><div class="kvct">'+esc(r.bai)+'</div><div class="kvcb"><i class="'+cls(c)+'" style="width:'+w+'%"></i><b>'+esc(txt(r.xem))+'</b></div></div>'; }).join(''); root.appendChild(ch); }
        var wrap=el('div'), cur='Tất cả', sk=null, asc=true, fb=null;
        if(m.loc){ fb=el('div','kvfil'); wrap.appendChild(fb); }
        var tw=el('div','kvtw'); wrap.appendChild(tw); root.appendChild(wrap);
        var cot=m.cot||[], hang=m.hang||[];
        var coDuyet=opt&&opt.duyet&&hang.some(function(r){ return r.tt&&/duyệt|Bỏ/i.test(txt(r.tt)||''); });
        var coSua=coDuyet&&cot.some(function(c){ return c.k==='tl'; });
        if(coDuyet){ var tb=el('div','kvfil'); tb.innerHTML='<button type="button" class="on">✓ Duyệt tất cả dòng đang chờ</button><span class="kvmo" style="margin:4px 0 0"></span>'; wrap.insertBefore(tb,tw); tb.querySelector('button').onclick=function(){ var bt=this, doi=[]; hang.forEach(function(r){ if(/Chờ duyệt/i.test(txt(r.tt)||'')){ r.tt={t:'Đã duyệt',c:'ok'}; doi.push({k:khoaDong(r),tt:r.tt}); } }); luu(bt,doi); }; }
        function luu(bt, doi){ var msg=wrap.querySelector('.kvfil .kvmo'); if(msg){ msg.textContent='Đang lưu...'; msg.style.color=''; } draw();
          capNhatDuyet(function(data){ var mm=(data.muc||[]).filter(function(x){ return x.tieu===(m.goc||m.tieu); })[0]; if(!mm) return; doi.forEach(function(d){ var r=(mm.hang||[]).filter(function(x){ return khoaDong(x)===d.k; })[0]; if(!r) return; r.tt=d.tt; if(d.tl!=null) r.tl=d.tl; }); },
            function(err){ if(err){ if(msg){ msg.textContent=err; msg.style.color='#B91C1C'; } return; } if(msg){ msg.textContent='Đã lưu ✓'; msg.style.color='#15803D'; } if(CTX.go) CTX.go(opt.tab); }); }
        function draw(){
          var rows=hang.slice();
          if(m.loc && cur!=='Tất cả') rows=rows.filter(function(r){ return txt(r[m.loc])===cur; });
          if(sk){ rows.sort(function(a,b){ var x=txt(a[sk]),y=txt(b[sk]); var nx=parseFloat(String(x).replace(/\./g,'').replace(',','.')), ny=parseFloat(String(y).replace(/\./g,'').replace(',','.')); var r=(!isNaN(nx)&&!isNaN(ny))?nx-ny:String(x).localeCompare(String(y),'vi'); return asc?r:-r; }); }
          if(fb){ var vals=['Tất cả'].concat(hang.map(function(r){return txt(r[m.loc]);}).filter(function(v,i,a){return a.indexOf(v)===i;})); fb.innerHTML=''; vals.forEach(function(v){ var b=el('button',v===cur?'on':'',esc(v)); b.onclick=function(){ cur=v; draw(); }; fb.appendChild(b); }); }
          var LY=layoutOf(cot,coDuyet); tw.className=LY?'kvtw kvo':'kvtw'; var LYH=LY?(rows.length?LY(rows,cot,{hang:hang,duyet:coDuyet,sua:coSua}):'<div class="kvmo">Chưa có dòng nào</div>'):null;
          var h='<table><thead><tr>'+cot.map(function(c){return '<th data-k="'+esc(c.k)+'"'+(/^(Số|STT|#)$/i.test(c.t||'')?' class="kvnum"':'')+'>'+esc(c.t)+(sk===c.k?(asc?' ▲':' ▼'):'')+'</th>';}).join('')+(coDuyet?'<th>Duyệt</th>':'')+'</tr></thead><tbody>';
          if(!rows.length) h+='<tr><td colspan="'+((cot.length||1)+(coDuyet?1:0))+'" class="kvmo">Chưa có dòng nào</td></tr>';
          rows.forEach(function(r){ var i=hang.indexOf(r); h+='<tr>'+cot.map(function(c){ var tp=/^(Chủ đề|Ngách)/i.test(c.t||'')&&!/(Kết luận)/i.test(c.t||''); var nm=/^(Số|STT|#)$/i.test(c.t||''); return '<td data-l="'+esc(c.t)+'"'+(tp?' class="kvtd"':(nm?' class="kvnum"':''))+'>'+(tp?'<span class="kvtp t'+(rows.indexOf(r)%6)+'">'+cell(r[c.k])+'</span>':cell(r[c.k]))+'</td>';}).join('')+(coDuyet&&/Đã đăng/i.test(txt(r.tt)||'')?'<td class="kvmo">Đã lên '+esc((opt&&opt.noiDang)||'Facebook')+'</td>':'')+(coDuyet&&!/Đã đăng/i.test(txt(r.tt)||'')?'<td style="white-space:nowrap"><button type="button" class="kvx kvdy" data-i="'+i+'" data-v="ok">✓ Duyệt</button> <button type="button" class="kvx kvdy" data-i="'+i+'" data-v="bo">✗ Bỏ</button>'+(coSua?' <button type="button" class="kvx kvdy" data-i="'+i+'" data-v="sua">✏️ Sửa</button>':'')+'</td>':'')+'</tr>'; });
          tw.innerHTML=LYH!=null?LYH:h+'</tbody></table>';
          Array.prototype.forEach.call(tw.querySelectorAll('.kvdy'),function(b){ b.onclick=function(){ var r=hang[+b.getAttribute('data-i')], v=b.getAttribute('data-v');
            if(v==='sua'){ var n=window.prompt('Sửa câu trả lời:', r.tl||''); if(n==null||!n.trim()) return; r.tl=n.trim(); r.tt={t:'Đã duyệt',c:'ok'}; }
            else r.tt=v==='ok'?{t:'Đã duyệt',c:'ok'}:{t:'Bỏ, không đăng',c:'bad'};
            luu(b,[{k:khoaDong(r),tt:r.tt,tl:v==='sua'?r.tl:null}]); }; });
          Array.prototype.forEach.call(tw.querySelectorAll('th'),function(t){ t.onclick=function(){ var kk=t.getAttribute('data-k'); if(sk===kk) asc=!asc; else { sk=kk; asc=true; } draw(); }; });
        }
        draw();
      }
    });
  }

  /* ---------- lịch 13 tuần ---------- */
  // Học viên bấm "Chọn bài này" ở ô lịch: lưu thẳng vào bảng hom-nay (da_chon) qua API publish bằng phiên đăng nhập của chính họ,
  // để chọn ở máy nào cũng thấy và lệnh 5 đọc được bài đã chọn (Quỳnh 02/12: không bắt chọn bằng câu hỏi trong Claude).
  var CTX={pages:{},name:''};
  // Bản xem thử: mỗi mục nói rõ điểm đặc biệt, vì khách nhìn tên mục dễ tưởng chỉ là bảng thường (Quỳnh 04/12: "lịch đăng tuần không chỉ xếp lịch")
  var DEMO_NOTE={
    'ho-so':'<b>AI chọn ngách và tìm kênh viral</b> cùng ngách để học, bạn không phải tự mò.',
    'lich':'<b>Không chỉ xếp lịch.</b> AI tìm bài viral, rút công thức rồi xếp lịch từng tuần. Giờ đăng cũng chỉnh mỗi tuần theo báo cáo số liệu thật.',
    'bo-link':'<b>Tự gắn link affiliate vào bài</b>: đúng món hợp chủ đề, bạn không phải tự dán.',
    'hom-nay':'<b>Bài viết sẵn mỗi sáng</b>, đúng giọng bạn, có link affiliate và cách làm từng dạng.',
    'duyet-dang':'<b>Duyệt xong AI đăng</b> lên Facebook, Fanpage, TikTok, YouTube, hẹn giờ.',
    'binh-luan':'<b>AI trả lời bình luận</b>, lọc người hỏi mua, chỉ ẩn khi bạn đồng ý.',
    'tuan':'<b>Biết bài nào thắng</b>, tuần sau nên tăng, giảm gì.'
  };

  var DEMO_MSG='Đây là bản xem thử, chỉ xem thôi nên không sửa được. Mua Hiểu Kênh để có trang riêng của bạn.';
  // Thẻ "Cách làm": dạng bài nên đăng + ảnh ví dụ (12 dạng content của app, như lộ trình chị Hạnh) + các bước + link công cụ (Quỳnh 02/12)
  // Ảnh ví dụ của thẻ Cách làm (Quỳnh 03/12): ưu tiên ảnh chụp CHÍNH bài viral mẫu (ho-so.anh_mau[mã mẫu]); ô nhân bản hoặc mẫu chưa có ảnh thì dùng ảnh dạng bài trong app
  function anhMau(id){ var hs=CTX.pages&&CTX.pages['ho-so']&&CTX.pages['ho-so'].data; var v=id&&hs&&hs.anh_mau&&hs.anh_mau[id]; return Array.isArray(v)?v.join(''):(v||''); } // API cắt chuỗi quá 6000 ký tự nên ảnh lưu thành mảng nhiều đoạn
  function lamHtml(l){ if(!l) return ''; var h='<details style="margin-top:10px;background:#F0F9FF;border:1px solid #BAE6FD;border-radius:12px;padding:10px 12px"><summary style="font-size:13px;font-weight:800;color:#0369A1;text-transform:uppercase;letter-spacing:.04em;cursor:pointer">Cách làm: '+esc(l.ten)+' ▾</summary>';
    var vd=anhMau(l.vi_du), src=vd||l.anh;
    if(src) h+='<figure style="margin:8px 0"><img loading="lazy" src="'+esc(safeUrl(src))+'" alt="Ví dụ dạng '+esc(l.ten)+'" style="display:block;max-width:280px;width:100%;border-radius:10px;border:1px solid #BAE6FD"><figcaption class="kvmo" style="margin:4px 0 0">'+(vd?'Ví dụ: chính bài mẫu viral'+(l.vi_du_ten?' "'+esc(l.vi_du_ten)+'"':'')+(/reel/i.test(l.ten||'')?' (4 khung hình trong video)':''):'Ví dụ dạng bài trong app Xây Nhân Hiệu')+'</figcaption></figure>';
    h+='<ol style="margin:6px 0 0;padding-left:22px;font-size:14.5px">'+(l.buoc||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>';
    if((l.cong_cu||[]).length) h+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">'+l.cong_cu.map(function(t){ return '<a href="'+esc(safeUrl(t.u))+'" target="_blank" rel="noopener noreferrer" style="font-weight:800;font-size:13.5px;background:#0369A1;color:#fff;border-radius:999px;padding:4px 12px;text-decoration:none">'+esc(t.t)+' ↗</a>'; }).join('')+'</div>';
    h+=hdHtml(l.id, l.ten, l.video_hd, l.tim);
    return h+'</details>'; }
  // Khối "Chưa biết làm? Xem video hướng dẫn": dùng chung cho thẻ Cách làm từng bài và mục 12 dạng bài ở Bộ công cụ (Quỳnh 08/12:
  // 12 dạng bài cũng phải có video, hướng dẫn cụ thể như từng bài). vids rỗng thì lấy video chọn sẵn của dạng trong DANG_HD.
  function hdHtml(id, ten, vids, tim0){
    var d=DANG_HD[id]||{}, h='';
    var tim=tim0||d.tim||TIM_HD[id]||('hướng dẫn làm '+String(ten||'').replace(/\s*\(.*\)\s*/g,'')+' trên điện thoại');
    var vh=((vids&&vids.length)?vids:(d.v||[]).map(function(x){ return {t:x[1],u:'https://www.youtube.com/watch?v='+x[0],ghi:x[2]}; })).filter(function(v){ return v&&v.u; });
    h+='<div style="margin-top:10px;border-top:1px dashed #BAE6FD;padding-top:8px"><div style="font-size:13px;font-weight:800;color:#0369A1">🎥 Chưa biết làm? Xem video hướng dẫn</div>';
    // Kênh mẫu học quay (Quỳnh 03/12): 100 Ngày Học Quay Vlog, mỗi Reel 1 góc quay, trên thành quả dưới góc quay
    var kh=KENH_HD[id]; if(kh) h+='<div style="margin:6px 0 0;font-size:14.5px">📺 <a href="'+esc(kh.u)+'" target="_blank" rel="noopener noreferrer" style="font-weight:800">Kênh mẫu: '+esc(kh.t)+' ↗</a> <span class="kvmo" style="display:inline;margin:0">'+esc(kh.ghi)+'</span></div>';
    if(vh.length) h+='<ul style="margin:6px 0 0;padding-left:20px;font-size:14.5px">'+vh.map(function(v){ return '<li><a href="'+esc(safeUrl(v.u))+'" target="_blank" rel="noopener noreferrer" style="font-weight:700">'+esc(v.t||'Video hướng dẫn')+' ↗</a>'+(v.ghi?' <span class="kvmo" style="display:inline;margin:0">'+esc(v.ghi)+'</span>':'')+'</li>'; }).join('')+'</ul>';
    h+='<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px"><a href="https://www.facebook.com/search/videos/?q='+encodeURIComponent(tim)+'" target="_blank" rel="noopener noreferrer" style="font-weight:800;font-size:13.5px;background:#1877F2;color:#fff;border-radius:999px;padding:4px 12px;text-decoration:none">Tìm trên Facebook ↗</a><a href="https://www.youtube.com/results?search_query='+encodeURIComponent(tim)+'" target="_blank" rel="noopener noreferrer" style="font-weight:800;font-size:13.5px;background:#DC2626;color:#fff;border-radius:999px;padding:4px 12px;text-decoration:none">Tìm trên YouTube ↗</a></div><div class="kvmo" style="margin:4px 0 0">Tìm với từ khoá: "'+esc(tim)+'"</div></div>';
    return h; }
  function ccHtml(list){ return (list&&list.length)?'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px">'+list.map(function(t){ return '<a href="'+esc(safeUrl(t.u))+'" target="_blank" rel="noopener noreferrer" style="font-weight:800;font-size:13.5px;background:#0369A1;color:#fff;border-radius:999px;padding:4px 12px;text-decoration:none">'+esc(t.t)+' ↗</a>'; }).join('')+'</div>':''; }
  // Video chọn sẵn cho 12 dạng bài (08/12): tiếng Việt, làm trên điện thoại là chính, ngắn trước dài sau. [mã YouTube, tên, ghi chú]
  var CC={anh:{t:'Tạo Ảnh Thương Hiệu',u:'https://hesinhthaihieu.com/webxaynhanhieu/#tao-anh'},canva:{t:'Canva',u:'https://www.canva.com/'},capcut:{t:'CapCut',u:'https://www.capcut.com/'},gemini:{t:'Gemini (tạo ảnh, video AI)',u:'https://gemini.google.com/'},gpt:{t:'ChatGPT',u:'https://chatgpt.com/'},trend:{t:'Xem trend đang lên (TikTok)',u:'https://ads.tiktok.com/business/creativecenter/inspiration/popular/hashtag/pc/vi'}};
  var DANG_HD={
    'text-anh-ai':{cc:[CC.gemini,CC.anh,CC.canva],v:[['UobMloNFe00','Gemini tạo ảnh AI, chữ tiếng Việt ít sai','6 phút'],['-OHDkOirM94','Tạo ảnh bằng AI ngay trong Canva','4 phút']]},
    'text-anh-that':{cc:[CC.canva,CC.anh],v:[['Sug7cq4sCao','Canva trên điện thoại: thêm chữ lên ảnh','10 phút'],['i5qNvze5p6c','Dùng Canva trên điện thoại từ đầu','19 phút']]},
    'text-video-ai':{cc:[CC.gemini,CC.capcut],tim:'cách tạo video AI miễn phí rồi chèn chữ bằng capcut',v:[['eZkiZW3aEkM','Tạo video AI trên Gemini bằng 1 câu lệnh','3 phút'],['vT2UHpmlS4Y','Tạo video AI miễn phí trên điện thoại','4 phút'],['JQQ2GgwV2WI','Chèn chữ vào video bằng CapCut','7 phút']]},
    'text-video-that':{cc:[CC.capcut],v:[['JQQ2GgwV2WI','Chèn chữ vào video bằng CapCut','7 phút'],['GvkEX61VTe4','Dựng video bằng CapCut trên điện thoại cho người mới','9 phút']]},
    'video-ngoi-noi':{cc:[CC.capcut],v:[['OXBLMcXoJ84','3 mẹo quay điện thoại đẹp hơn','5 phút'],['XjdbyRLYOik','5 mẹo quay video sắc nét bằng điện thoại','4 phút'],['57Sai3h2uaw','Lồng tiếng, chỉnh tiếng bằng CapCut','10 phút']]},
    'pov':{cc:[CC.capcut],tim:'cách quay video POV góc nhìn thứ nhất bằng điện thoại',v:[['hddp7zu2KOY','Quay góc nhìn thứ nhất (POV) mượt bằng điện thoại','2 phút'],['6Vo2IG4j3UA','Quay video tay đang làm (nấu ăn) bằng điện thoại','5 phút']]},
    'vlog':{cc:[CC.capcut],v:[['Z-zHtvgjTX8','Tự quay vlog một mình như thế nào','9 phút'],['1B_J5MJ0Po0','9 mẹo làm phim điện thoại cho người mới','9 phút']]},
    'take-note-ai':{cc:[CC.gpt,CC.canva,CC.anh],tim:'cách làm bài carousel nhiều ảnh bằng canva và chatgpt',v:[['2sJSpVMovQI','Cách làm bài nhiều ảnh (carousel) trên Facebook','4 phút'],['ZSceozT5Vck','Dùng Gemini + Canva làm slide tóm tắt kiến thức','13 phút']]},
    'ghi-chu-viet-tay-ai':{cc:[CC.gemini,CC.gpt],tim:'cách tạo ảnh chữ viết tay sổ tay bằng AI',v:[['zAsNMzJQCXw','Tạo ảnh viết tay, ảnh minh hoạ bằng ChatGPT, Gemini','13 phút'],['UobMloNFe00','Gemini tạo ảnh, chữ tiếng Việt ít sai','6 phút']]},
    'case-study':{cc:[CC.capcut,CC.canva],tim:'cách làm video trước và sau bằng capcut trên điện thoại',v:[['bCE5ipwCfwE','Chuyển cảnh trước/sau bằng CapCut trên điện thoại','4 phút'],['Aoc1jhV8K_o','Hiệu ứng Trước và Sau trong CapCut','2 phút']]},
    'livestream':{cc:[],tim:'hướng dẫn livestream facebook trên điện thoại cho người mới',v:[['hKTDecfv77Y','Phát trực tiếp Facebook bằng điện thoại','5 phút'],['L2Hs1JzOYww','Livestream Facebook trên điện thoại cho người mới','3 phút']]},
    'meme-trend':{cc:[CC.trend,CC.capcut],tim:'cách bắt trend làm video reels tiktok bằng capcut',v:[['GtNF3X_gHjA','Chèn đoạn video hài minh hoạ vào video','2 phút'],['Z50pgJ0M6ek','Làm video hài hước bắt trend bằng CapCut (máy tính)','7 phút']]}
  };
  var KENH_QUAY={t:'100 Ngày Học Quay Vlog',u:'https://www.facebook.com/profile.php?id=61590365654797&sk=reels_tab',ghi:'mỗi Reel dạy 1 góc quay: trên là thành quả, dưới là cách kê máy'};
  var KENH_HD={'vlog':KENH_QUAY,'chia-doi':KENH_QUAY};
  var TIM_HD={'chu-shock-cmt':'cách viết bài ngắn gây chú ý trên facebook','video-ngoi-noi':'hướng dẫn quay video ngồi nói bằng điện thoại cho người mới','text-video-that':'cách làm video chữ chạy trên video bằng capcut','chu-nen-mau':'cách đăng bài chữ trên nền màu facebook','text-anh-that':'cách làm ảnh có chữ bằng canva trên điện thoại','vlog':'hướng dẫn quay vlog bằng điện thoại cho người mới bắt đầu','chia-doi':'cách làm video chia đôi màn hình thành quả và góc quay bằng capcut','video-giong-doc':'cách làm video giọng đọc AI trên nền video bằng capcut','anh-ai':'cách tạo ảnh minh hoạ bằng AI miễn phí'};
  function sbToken(){ if(CTX&&CTX.demo) return null; try{ var k=Object.keys(localStorage).filter(function(x){return /^sb-.*-auth-token$/.test(x);})[0]; var v=JSON.parse(localStorage.getItem(k)||'null'); return v&&(v.access_token||(v.currentSession&&v.currentSession.access_token)); }catch(e){ return null; } }
  function pushPick(entry, done){
    var tok=sbToken(); if(!tok){ done(''+(CTX&&CTX.demo?DEMO_MSG:'Phiên đăng nhập hết hạn, tải lại trang rồi chọn lại.')+''); return; }
    var cur=(CTX.pages['hom-nay']&&CTX.pages['hom-nay'].data)||{bai:[]};
    var hn=JSON.parse(JSON.stringify(cur)); hn.da_chon=(hn.da_chon||[]).filter(function(x){ return !(x.ngay===entry.ngay&&x.gio===entry.gio); }); hn.da_chon.push(entry);
    hn.da_chon.sort(function(a,b){ return a.ngay===b.ngay?gioSo(a.gio)-gioSo(b.gio):(a.ngay<b.ngay?-1:1); });
    fetch((window.LT_BASE||'/lotrinh90ngay/')+'api/hieukenh-publish',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({ten:CTX.name,slug:window.LT_SLUG||undefined,pages:{'hom-nay':hn}})})
      .then(function(r){ return r.json().then(function(j){ return {ok:r.ok,j:j}; }); })
      .then(function(x){ if(!x.ok){ done((x.j&&x.j.error)||'Chưa lưu được, thử lại.'); return; } CTX.pages['hom-nay']={data:hn,updated_at:new Date().toISOString()}; done(null); }, function(){ done('Mất mạng, thử lại.'); });
  }
  // Đổi bài ngay trên lịch (Quỳnh 03/12): học viên không ưng bài gợi ý thì bấm đổi, lấy bài dự phòng lệnh 2 viết sẵn
  function pushLich(nd, done){
    var tok=sbToken(); if(!tok){ done((CTX&&CTX.demo?DEMO_MSG:'Phiên đăng nhập hết hạn, tải lại trang rồi bấm lại.')); return; }
    fetch((window.LT_BASE||'/lotrinh90ngay/')+'api/hieukenh-publish',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({ten:CTX.name,slug:window.LT_SLUG||undefined,pages:{'lich':nd}})})
      .then(function(r){ return r.json().then(function(j){ return {ok:r.ok,j:j}; }); })
      .then(function(x){ if(!x.ok){ done((x.j&&x.j.error)||'Chưa lưu được, thử lại.'); return; } CTX.pages['lich']={data:nd,updated_at:new Date().toISOString()}; done(null); }, function(){ done('Mất mạng, thử lại.'); });
  }
  // Câu mở = dòng đầu của bản; bản Reel bắt đầu bằng nhãn kỹ thuật thì bỏ nhãn đi
  function cauMo(t){ var ls=String(t||'').split('\n').map(function(x){return x.trim();}).filter(Boolean), x=ls[0]||'';
    if(/^CHỮ TRÊN ĐẦU/i.test(x)) x=ls[1]||x; x=x.replace(/^TIÊU ĐỀ CỐ ĐỊNH:\s*/i,''); return x; }
  // Số bài mỗi ngày do học viên chọn 1 đến 25 (Quỳnh 03/12). Ít hơn số khung thì ẩn bớt khung theo thứ tự ưu tiên:
  // uu_tien do Claude ghi, mặc định giữ thứ tự khung nhưng Reel dài buổi tối xếp thứ 4 (chọn từ 4 bài mới hiện)
  function khungHien(TN, n){ var sl=(TN&&TN.slots)||[], ut=(TN&&TN.uu_tien)||null;
    if(!ut){ var ngay=sl.filter(function(g){return gioCua(g)<19;}), toi=sl.filter(function(g){return gioCua(g)>=19;}); ut=ngay.slice(0,3).concat(toi,ngay.slice(3)); }
    ut=ut.concat(sl.filter(function(g){ return ut.indexOf(g)<0; }));
    var keep={}; ut.slice(0,Math.max(1,n||sl.length)).forEach(function(g){ keep[g]=1; }); return keep; }
  function gioCua(s){ var n=parseInt(String(s),10); return isNaN(n)?12:n; }
  // Reel dài chỉ vào khung tối, khung tối chỉ nhận Reel dài, Reel ngắn chỉ buổi sáng (luật REEL NGẮN SÁNG / REEL DÀI TỐI)
  function hopKhung(sp, slot){ var h=gioCua(slot), dai=/dài/i.test(sp.dang||''), reel=/^reel/i.test(sp.dang||''); if(dai) return h>=19; if(h>=19) return false; if(reel) return h<12; return true; }
  // ===== Tăng số bài mỗi ngày: trang TỰ thêm khung giờ và tự điền bài (Quỳnh 03/12: "chọn số lượng thì lịch phải gợi ý theo số lượng đó")
  // Bài điền thêm = NHÂN BẢN bài sẵn có trong tuần sang dạng khác (sáng Reel chữ trên video, chiều ảnh có chữ hoặc chữ nền màu, tối Reel ngồi nói).
  // 5 bản không chép lại (bảng tối đa 300KB) mà trỏ về ô gốc qua ban_tu; lần chạy lệnh 4 hoặc 5 Claude thay bằng bài viết riêng.
  var FMT='https://hesinhthaihieu.com/webxaynhanhieu/assets/formats/';
  var LAM_NB={
    sang:{id:'text-video-that',ten:'Reel chữ chạy trên video (nhân bản)',anh:FMT+'text-video-that.jpg',buoc:['Quay 10 đến 20 giây cảnh đẹp hoặc cảnh bạn đang làm việc (hoặc lấy video nền có sẵn trong CapCut).','Dán từng câu của bản bạn chọn thành chữ chạy giữa màn hình, mỗi câu 2 đến 3 giây, câu mở hiện ngay giây đầu.','Thêm nhạc nhẹ, xuất dọc 9:16, đăng buổi sáng.'],cong_cu:[{t:'CapCut',u:'https://www.capcut.com/'}]},
    anh:{id:'text-anh-that',ten:'Ảnh có chữ (nhân bản)',anh:FMT+'text-anh-that.jpg',buoc:['Lấy câu mở của bản bạn chọn làm tiêu đề to trên 1 ảnh thật của bạn, tô vàng 2 đến 3 từ khoá.','Phần lời còn lại làm chú thích.','Đăng, ghim bình luận.'],cong_cu:[{t:'Tạo Ảnh Thương Hiệu (app Xây Nhân Hiệu)',u:'https://hesinhthaihieu.com/webxaynhanhieu/#tao-anh'},{t:'Canva',u:'https://www.canva.com/'}]},
    nen:{id:'chu-nen-mau',ten:'Chữ trên nền màu Facebook (nhân bản)',anh:'https://hesinhthaihieu.com/lotrinh90ngay/assets/chu-nen-mau.jpg',buoc:['Rút bản bạn chọn còn 1 đến 5 dòng (giữ câu mở và câu chốt).','Facebook: bấm "Bạn đang nghĩ gì?", dán, bấm Aa nhiều màu và chọn đúng màu của bài nền màu gần nhất trên trang mình.','Đăng, ghim bình luận.'],cong_cu:[{t:'Mở Facebook',u:'https://www.facebook.com/'}]},
    toi:{id:'video-ngoi-noi',ten:'Reel ngồi nói (nhân bản)',anh:FMT+'video-ngoi-noi.jpg',buoc:['Đọc lại bản bạn chọn bằng giọng của bạn, nhìn thẳng camera, câu mở nói ngay giây đầu.','CapCut tự tạo phụ đề, tô vàng từ khoá, thêm chữ ký.','Xuất dọc 9:16, đăng buổi tối.'],cong_cu:[{t:'CapCut',u:'https://www.capcut.com/'}]}};
  var GIO_THEM=['12h00','19h00','21h30','6h30','13h30','9h30','16h00','18h00','22h30','7h30','11h30','14h30','11h00','12h30','16h30','18h30','7h00','9h00','13h00','14h00','21h00','22h00','6h00','23h00','19h30','8h00','10h00','15h30','17h30'];
  function phut(g){ var m=/(\d+)\s*h\s*(\d*)/i.exec(String(g||'')); return m?(+m[1])*60+(+(m[2]||0)):0; }
  // ô nhân bản tự động: 5 bản lấy từ ô gốc (không lưu lại để bảng nhẹ)
  function noiBan(TN){ if(!TN||!TN.o) return; TN.o.forEach(function(row){ row.forEach(function(c){ if(c&&c.ban_tu&&!c.ban){ var r=TN.slots.indexOf(c.ban_tu.gio), g=r>=0&&TN.o[r]&&TN.o[r][c.ban_tu.i]; if(g&&g.ban) Object.defineProperty(c,'ban',{value:g.ban,enumerable:false,configurable:true}); } }); }); }
  function themKhung(nd, n, colOk, tenNgay){
    var TN=nd.tuan_nay;
    // khung do trang tự thêm lần trước (toàn ô tu_dong) thì bỏ đi rồi tạo lại theo số bài mới
    var giu=TN.slots.map(function(g,r){ return !(TN.o[r]||[]).every(function(c){ return !c||c.tu_dong; }); });
    TN.o.forEach(function(row,r){ if(!giu[r]) (row||[]).forEach(function(c){ if(c&&!c.ban_tu){ delete c.tu_dong; (TN.du_phong=TN.du_phong||[]).push(c); } }); });
    TN.o=TN.o.filter(function(_,r){ return giu[r]; }); TN.slots=TN.slots.filter(function(_,r){ return giu[r]; });
    var sl=TN.slots.slice(), them=[];
    for(var k=0;k<GIO_THEM.length&&sl.length+them.length<n;k++){ var g=GIO_THEM[k], m=phut(g); if(sl.concat(them).every(function(x){ return Math.abs(phut(x)-m)>=30; })) them.push(g); }
    if(!them.length){ delete TN.cho_claude; TN.uu_tien=(TN.uu_tien||sl).filter(function(g){ return sl.indexOf(g)>=0; }); return 0; }
    var all=sl.concat(them).sort(function(a,b){ return phut(a)-phut(b); }), rowOf={}; sl.forEach(function(g,r){ rowOf[g]=TN.o[r]; });
    var dung={}, daDat={};
    them.forEach(function(g){ var h=phut(g)/60, kieu=h<12?'sang':(h>=19?'toi':null), row=[];
      for(var i=0;i<7;i++){ if(!colOk(i)){ row.push(null); continue; }
        // nguồn: bài không phải Reel, ưu tiên ngày trước đó (nhân bản sau bài gốc), mỗi bài gốc tối đa 2 lần
        // mỗi bài gốc ưu tiên nhân bản 1 lần; không để cùng chủ đề lặp ở cùng ngày hoặc 2 ngày liền nhau (Quỳnh thấy lặp 03/12)
        var gan={}; [i-1,i,i+1].forEach(function(x){ (daDat[x]||[]).forEach(function(t){ gan[t]=1; }); sl.forEach(function(gg,r){ var c0=TN.o[r]&&TN.o[r][x]; if(c0&&x>=0&&x<7&&colOk(x)) gan[c0.chude]=1; }); });
        // 1) bài dự phòng còn chưa dùng (bài mới hẳn, hợp khung giờ) -> đặt thẳng vào
        var dpk=-1; (TN.du_phong||[]).some(function(dp,k){ if(dp&&(dp.ban||[]).length&&!gan[dp.chude]&&hopKhung(dp,g)){ dpk=k; return true; } });
        if(dpk>=0){ var dp=TN.du_phong.splice(dpk,1)[0]; dp.tu_dong=true; row.push(dp); (daDat[i]=daDat[i]||[]).push(dp.chude); continue; }
        // 2) hết bài dự phòng: để trống, chờ Claude lướt newsfeed tìm bài viral mới (Quỳnh 03/12: không nhân bản/lặp bài trong cùng tuần,
        //    nhân bản chỉ dành cho bài đã chạy tốt tuần này, làm lại dạng khác ở tuần sau)
        row.push(null); }
      rowOf[g]=row; });
    TN.slots=all; TN.o=all.map(function(g){ return rowOf[g]; });
    TN.uu_tien=(TN.uu_tien||sl).filter(function(g){ return all.indexOf(g)>=0; }).concat(them); TN.cho_claude=them;
    return them.length; }
  function renderLich(root, D){
    noiBan(D.tuan_nay);
    var phases=D.phases||[], weeks=D.weeks||[];
    var start=new Date((D.start||'')+'T00:00:00'), today=new Date();
    // Hết 13 tuần lịch vẫn chạy tiếp (Quỳnh chốt 03/12): từ tuần 14 là Chặng 2 "giữ đà và bán đều", lệnh 6 vẫn làm lịch từng tuần
    var wkThat=Math.floor((today-start)/(7*86400000))+1; if(isNaN(wkThat)||wkThat<1) wkThat=1; var wk=Math.min(wkThat,13);
    var curW=weeks[wk-1]||{phase:1,daily:0,burst:0}, curP=curW.phase||1, dow=(today.getDay()+6)%7;
    root.appendChild(el('p','kvsub',esc((D.ngach||'')+(D.tuyen?' · '+D.tuyen:''))));
    var hero=el('div','kvhero');
    // Giờ vàng (Quỳnh 06/12 "vẫn lắm chữ"): chỉ còn giờ + nhãn 1-2 chữ, không viết câu
    var nhanGio=function(v){ v=String(v||''); var m=/gấp\s*(\d+)/i.exec(v); if(m) return '🔥 Gấp '+m[1]+' lần'; if(/reel dài/i.test(v)) return '🎬 Reel dài'; if(/sáng/i.test(v)) return '☀️ Sáng'; if(/ngang/i.test(v)) return 'Ngang TB'; return v.split(/[,.;(]/)[0].split(/\s+/).slice(0,3).join(' '); };
    var gold='<div class="kvcard"><h3>Giờ vàng để đăng <small style="font-weight:600;letter-spacing:0;text-transform:none;color:var(--mute)">· chỉnh lại mỗi tuần</small></h3><div class="kvgvl">'+(D.gio_vang||[]).map(function(x){return '<div class="kvgvr"><b>'+esc(x.gio)+'</b><span>'+esc(nhanGio(x.vi))+'</span></div>';}).join('')+'</div></div>';
    var phName=function(i){ return (phases[i-1]&&phases[i-1].name)||''; };
    var soBai=D.so_bai_ngay||curW.daily;
    // Thẻ "Bạn đang ở" (Quỳnh 06/12): bỏ dải 13 ô nhỏ hiện số bài KẾ HOẠCH (tuần 1 ghi 4 bài trong khi học viên đã chọn 8 bài/ngày) → thanh tiến độ 13 tuần + 3 chặng + số bài THẬT đang đăng
    var wShow=Math.min(wkThat,13), phCol=['#EA580C','#0EA5E9','#16A34A'];
    var rm=[[1,'Tuần 1-4',4],[2,'Tuần 5-8',4],[3,'Tuần 9-13',5]].map(function(a){ var xong=wkThat>(a[2]===5?13:(a[0]*4)), dang=!xong&&curP===a[0]&&wkThat<=13; return '<div class="kvrm'+(dang?' on':'')+(xong?' done':'')+'" style="--c:'+phCol[a[0]-1]+';flex:'+a[2]+'"><b>'+(xong?'✓ ':'')+esc(phName(a[0]))+'</b><small>'+a[1]+'</small></div>'; }).join('');
    var now='<div class="kvcard"><h3>Bạn đang ở</h3><div class="kvnw"><div class="kvnt">Tuần <b>'+wkThat+'</b>'+(wkThat<=13?' <small>/ 13</small>':'')+'</div><div class="kvnp">'+esc(wkThat>13?(phName(4)||'Chặng 2: giữ đà và bán đều'):phName(curP))+'</div></div>'+
      '<div class="kvpr"><i style="width:'+Math.round(100*Math.min(wShow,13)/13)+'%"></i></div><div class="kvrms">'+rm+'</div>'+
      '<div class="kvnst"><div><small>Mỗi ngày đăng</small><b>'+esc(soBai)+' bài</b></div>'+(curW.burst?'<div><small>Ngày bùng nổ</small><b>'+esc(curW.burst)+' bài</b></div>':'')+'</div></div>';
    hero.innerHTML=gold+now; root.appendChild(hero);
    var tabs=el('div','kvtabs'), plan=el('div','kvcard'); plan.style.padding='14px'; root.appendChild(tabs); root.appendChild(plan);
    // Mỗi ô lịch gắn 1 bài viral mẫu (c.mau) + câu mở theo giọng học viên (c.hook): Quỳnh góp ý 02/12 "gắn với phần lịch luôn cho dễ nhìn"
    var MAU=D.bai_viral||[], byId={}; MAU.forEach(function(x){ if(x.id) byId[x.id]=x; });
    // Bài mẫu lấy ở kênh nào (FB, TikTok, YouTube, web) cũng phải bấm xem được (Quỳnh 10/12; trước đây chỉ nhận link Facebook nên link TikTok/YouTube bị ẩn)
    var okLink=function(u){ return /^https:\/\/\S+$/i.test(u||'')?u:''; };
    var noiXem=function(u){ var h=(String(u).split('/')[2]||'').toLowerCase().replace(/^(www|m|web|vm|vt)\./,''); return /(^|\.)(facebook\.com|fb\.watch|fb\.com)$/.test(h)?' trên Facebook':/(^|\.)tiktok\.com$/.test(h)?' trên TikTok':/(^|\.)(youtube\.com|youtu\.be)$/.test(h)?' trên YouTube':/(^|\.)instagram\.com$/.test(h)?' trên Instagram':''; };
    var det=el('div'); det.style.marginTop='12px';
    // Học bài viral = học ĐIỂM THẮNG (Quỳnh 02/12): mổ xẻ 3 câu (dừng lại / cảm xúc mạnh nhất / vì sao chia sẻ), giữ đúng khuôn, chỉ thay chủ đề
    var LBL='font-size:13px;font-weight:800;color:var(--brand);text-transform:uppercase;letter-spacing:.04em;margin-top:10px';
    function moXe(m){ var x=m.mo_xe; if(!x) return (m.vi_sao||[]).length?'<ul style="margin:6px 0 0;padding-left:18px;font-size:14.5px">'+m.vi_sao.map(function(v){return '<li>'+esc(v)+'</li>';}).join('')+'</ul>':'';
      return '<div style="font-size:14.5px;margin-top:6px"><p style="margin:4px 0"><b>1. Vì sao người đọc dừng lại:</b> '+esc(x.dung_lai)+'</p><p style="margin:4px 0"><b>2. Chỗ chạm cảm xúc mạnh nhất:</b> '+esc(x.cam_xuc)+'</p><p style="margin:4px 0"><b>3. Vì sao người ta chia sẻ:</b> '+esc(x.chia_se)+'</p></div>'; }
    function baiMoi(m){ return (m.bai_moi||[]).length?'<details style="margin:8px 0 0;padding:6px 10px"><summary>'+m.bai_moi.length+' bài mới viết đúng công thức này</summary>'+m.bai_moi.map(function(t,k){return '<div style="white-space:pre-line;background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:8px 0;font-size:15px"><b>Bài '+(k+1)+'</b>\n'+esc(t)+'</div>';}).join('')+'</details>':''; }
    // Tái chế bài chạy (Quỳnh 03/12): bài mẫu viral nhờ dạng nào thì làm đúng dạng đó trước; bài mình đăng chạy tốt thì nhân bản cùng nội dung sang dạng khác
    function nhanBan(c){ var reel=/reel/i.test(c.dang||''), ds=reel?
        [['Chữ nền màu','rút lời thành câu ngắn tối đa 130 ký tự (dài hơn Facebook bỏ nền), đăng chữ trên đúng một màu nền quen của bạn (chọn từ nền có sẵn của Facebook)'],['Ảnh có chữ','câu mở làm tiêu đề trên ảnh thật của bạn, phần lời làm chú thích']]:
        [['Reel chữ trên video','đúng lời bài này làm chữ chạy trên video nền (cảnh đẹp hoặc video của bạn), 15 đến 30 giây, có nhạc'],['Reel ngồi nói','đọc lại bài bằng giọng của bạn, câu mở nói ngay giây đầu, phụ đề chạy dưới']];
      return '<details style="margin:10px 0 0;padding:6px 10px"><summary>♻️ Bài này chạy tốt thì nhân bản sang dạng khác</summary><div style="font-size:14.5px;margin-top:6px">Làm đúng dạng của bài mẫu trước. Đăng xong mà lượt xem vượt bài thường của bạn thì 2 đến 4 ngày sau đăng lại CÙNG nội dung bằng dạng khác (lịch tuần sau sẽ tự xếp ô nhân bản):<ul style="margin:6px 0 0;padding-left:20px">'+ds.map(function(x){ return '<li><b>'+esc(x[0])+':</b> '+esc(x[1])+'</li>'; }).join('')+'</ul></div></details>'; }
    function showCell(p,r,i){
      var c=p.tuan&&p.tuan[r]&&p.tuan[r][i]; if(!c){ det.innerHTML=''; return; }
      var m=byId[c.mau], lk=m&&okLink(m.link);
      var ngay=cellDate(i), picked=((CTX.pages['hom-nay']&&CTX.pages['hom-nay'].data&&CTX.pages['hom-nay'].data.da_chon)||[]).filter(function(x){return x.ngay===ngay&&x.gio===p.slots[r]&&x.chude===c.chude;})[0];
      var cdx=colDate(i), h='<div style="border:2px solid var(--brand);border-radius:16px;padding:14px;background:#FFFBF5"><div class="kvmo" style="margin:0">'+DAYS[i]+' '+('0'+cdx.getDate()).slice(-2)+'/'+('0'+(cdx.getMonth()+1)).slice(-2)+' · '+esc(p.slots[r])+' · '+esc(c.dang)+(c.nganh?' · '+esc(c.nganh):'')+(c.dung_lai_tu?' · ↻ Dời từ '+esc(c.dung_lai_tu)+' (chưa đăng)':'')+'</div><div style="font-weight:800;font-size:18px;margin:2px 0 4px">'+esc(picked?cauMo(picked.noi_dung):c.chude)+'</div>'+(c.nhan_ban_tu?'<div class="kvmo" style="margin:0 0 6px;color:#15803D;font-weight:700">♻️ Nhân bản từ bài đã chạy: '+esc(c.nhan_ban_tu)+'</div>':'');
      var tenO=DAYS[i]+' '+('0'+cdx.getDate()).slice(-2)+'/'+('0'+(cdx.getMonth()+1)).slice(-2)+' '+p.slots[r];
      h+='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 8px"><button type="button" class="kvx kvdoi">🔄 Đổi bài khác</button><button type="button" class="kvx kvcho">↕️ Chuyển sang ô khác</button>'+((c.ban||[]).length?'<button type="button" class="kvx kvvl">✍️ Viết 5 bản khác</button>':'')+'<span class="kvmo kvdoimsg" style="margin:0">Không ưng thì bấm Đổi bài khác.</span></div><div class="kvlenh"></div>';
      h+='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px">';
      if(m) h+='<div><div style="'+LBL+'">Bài mẫu gốc</div><div style="font-size:15px;line-height:1.55;background:#F3EDE4;border-radius:8px;padding:10px 12px 4px;margin-top:4px">'+xuongDong(m.goc||m.tieu_de)+'</div><div class="kvmo" style="margin:4px 0 0">'+esc(m.kenh)+' · '+esc(m.so)+(lk?' · <a href="'+esc(lk)+'" target="_blank" rel="noopener" style="font-weight:800;color:var(--brand)">Xem bài gốc'+noiXem(lk)+' ↗</a>':'')+'</div>'+(anhMau(m.id)?'<img loading="lazy" src="'+esc(safeUrl(anhMau(m.id)))+'" alt="Bài mẫu gốc" style="display:block;max-width:240px;width:100%;border-radius:10px;margin-top:6px;border:1px solid var(--line)">':'')+'</div>';
      var hook=picked?cauMo(picked.noi_dung):c.hook;
      if(hook) h+='<div><div style="'+LBL+'">'+(picked?'Câu mở bản bạn đã chọn ✓':'Câu mở của bạn, đúng khuôn')+'</div><div style="white-space:pre-line;font-size:16px;font-weight:700;background:#fff;border-left:4px solid var(--brand);border-radius:8px;padding:8px 12px;margin-top:4px">'+esc(hook)+'</div></div>';
      h+='</div>'; // Cách làm chỉ hiện ở tab Hôm nay (Quỳnh 03/12), lịch chỉ ghi dạng
      if(m){ if(m.diem_thang) h+='<div style="'+LBL+'">Điểm thắng phải giữ</div><div style="font-size:15px;font-weight:600;margin-top:2px">'+esc(m.diem_thang)+'</div>';
        h+='<div style="'+LBL+'">Khuôn bài</div><ol style="margin:4px 0 0;padding-left:22px;font-size:15px">'+(m.bo_cuc||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>';
        h+='<details style="margin:10px 0 0;padding:6px 10px"><summary>Mổ xẻ bài mẫu</summary>'+moXe(m)+'</details>'; }
      h+=nhanBan(c);
      // 5 bản theo đúng bài mẫu của ô; gợi ý từ kênh khác để MỤC RIÊNG, không trộn (Quỳnh 02/12)
      function list(arr,key,title){ if(!(arr||[]).length) return ''; var t='<div style="'+LBL+'">'+title+'</div>';
        arr.forEach(function(b,k){ var bm=byId[b.mau]||{}, on=picked&&picked.noi_dung===b.noi_dung;
          t+='<div style="background:#fff;border:'+(on?'3px solid #16A34A':'1px solid var(--line)')+';border-radius:12px;padding:10px 12px;margin:8px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><b>'+(key==='ban'?'Bản '+(k+1):'Gợi ý '+(k+1)+' · theo '+esc(bm.ten||b.mau))+'</b><button type="button" class="kvx kvpick" data-l="'+key+'" data-k="'+k+'"'+(on?' style="background:#16A34A;color:#fff;border-color:#16A34A"':'')+'>'+(on?'Đã chọn ✓':'Chọn bài này')+'</button></div><div class="kvtxt" style="white-space:pre-line;font-size:15px;margin-top:6px"></div>'+(b.ghim&&!(!b.cmt_tiep&&laChuoiCmt(b.ghim))?ghimHtml(b.ghim):'')+'</div>'; });
        return t; }
      if((c.ban||[]).length||(c.khac||[]).length){
        h+=list(c.ban,'ban',(c.ban||[]).length+' bản viết sẵn theo bài mẫu này, chọn bản bạn ưng nhất');
        if((c.khac||[]).length) h+='<div style="margin-top:14px;border-top:2px dashed var(--line);padding-top:4px">'+list(c.khac,'khac','Gợi ý thêm từ bài viral của kênh khác')+'</div>';
        h+='<div class="kvmo kvpickmsg" style="margin:4px 0 0">Bấm "Chọn bài này": bài được đưa sang tab Hôm nay, bạn vẫn ở lại trang lịch.</div>';
      } else h+='<div class="kvmo" style="margin:10px 0 0">5 bản viết sẵn cho ô này sẽ có khi chạy <code>/hieukenh-4-hom-nay</code> sáng hôm đó; bạn chọn bản ưng nhất ngay tại đây.</div>';
      det.innerHTML=h+'</div>';
      var txts=det.querySelectorAll('.kvtxt'), all=(c.ban||[]).concat(c.khac||[]); all.forEach(function(b,k){ if(!txts[k]) return; txts[k].textContent=b.noi_dung; var bx=cmtBox(b.cmt_tiep||c.cmt_tiep||(laChuoiCmt(b.ghim)?b.ghim:'')); if(bx) txts[k].parentNode.insertBefore(bx,txts[k].nextSibling); });
      var db=det.querySelector('.kvdoi'); if(db) db.onclick=function(){ doiBai(p,r,i,db); };
      var cb=det.querySelector('.kvcho'); if(cb) cb.onclick=function(){ CTX.dangChuyen={r:r,i:i}; var bn=document.querySelector('#kit .kvkeomsg'); if(bn){ bn.innerHTML='↕️ Đang chuyển ô <b>'+DAYS[i]+' '+esc(p.slots[r])+'</b>: bấm vào ô muốn đổi chỗ (ô trống cũng được). <button type="button" class="kvx kvhuy">Huỷ</button>'; bn.style.display='block'; bn.querySelector('.kvhuy').onclick=function(){ CTX.dangChuyen=null; bn.style.display='none'; }; bn.scrollIntoView({block:'center',behavior:'smooth'}); } };
      var vb=det.querySelector('.kvvl'); if(vb) vb.onclick=function(){ danhDau(p,r,i,vb,'viet_lai'); };
      if(c.viet_lai) hienLenh('viet_lai',tenO); else if(c.muon_doi) hienLenh('muon_doi',tenO);
      Array.prototype.forEach.call(det.querySelectorAll('.kvpick'),function(btn){ btn.onclick=function(){ var b=(btn.getAttribute('data-l')==='khac'?c.khac:c.ban)[+btn.getAttribute('data-k')], bm=byId[b.mau]||{}; btn.textContent='Đang lưu...'; btn.disabled=true;
        pushPick({ngay:ngay,thu:DAYS[i],gio:p.slots[r],dang:c.dang,nganh:c.nganh||'',loai:c.loai,chude:c.chude,mau:bm.ten||b.mau,noi_dung:b.noi_dung,cmt_tiep:b.cmt_tiep||c.cmt_tiep||'',ghim:b.ghim||'',hashtag:b.hashtag||c.hashtag||'',links:c.links||[],lam:c.lam||null},function(err){ if(err){ btn.disabled=false; btn.textContent='Chọn bài này'; det.querySelector('.kvpickmsg').textContent=err; return; } /* Quỳnh 09/12: chọn bài xong KHÔNG tự nhảy sang tab Hôm nay (nhảy trang làm giật, mất chỗ đang xem); bài vẫn đã được lưu sang Hôm nay, ở lại lịch để chọn tiếp ô khác */ var sy=window.pageYOffset; showCell(p,r,i); try{ window.scrollTo(0,sy); }catch(e){} var msg=det.querySelector('.kvpickmsg'); if(msg) msg.innerHTML='Đã đưa bài sang tab <b>Hôm nay</b> ✓ Bạn vẫn ở lại lịch, cứ chọn tiếp ô khác.'; }); }; });
    }
    // Kiểu A (Quỳnh chọn 03/12): trang không tự gọi AI; đánh dấu ô + đưa câu lệnh để học viên dán vào Claude của họ, Claude viết lại theo hồ sơ kênh rồi đẩy lên
    function hienLenh(loai,tenO){ var box=det.querySelector('.kvlenh'); if(!box) return;
      var cmd='/hieukenh-4-hom-nay '+(loai==='viet_lai'?'viết lại 5 bản ô ':'đổi bài ô ')+tenO;
      box.innerHTML='<div style="background:#FEF3C7;border:1px solid #F59E0B;border-radius:12px;padding:10px 12px;margin:0 0 10px"><b>'+(loai==='viet_lai'?'Ô này đang chờ viết lại 5 bản mới.':'Hết bài dự phòng cùng dạng với khung giờ này, ô đang chờ bài mới.')+'</b> Copy câu lệnh dưới đây, dán vào Claude (thư mục bộ kit), khoảng 1 đến 2 phút sau tải lại trang này.<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><code class="kvcmd" style="font-size:14.5px;background:#fff;border-radius:8px;padding:6px 10px;user-select:all"></code><button type="button" class="kvx kvcopy">Copy</button></div></div>';
      box.querySelector('.kvcmd').textContent=cmd;
      box.querySelector('.kvcopy').onclick=function(){ var b=this; try{ navigator.clipboard.writeText(cmd).then(function(){ b.textContent='Đã copy ✓'; },function(){ b.textContent='Bôi đen để copy'; }); }catch(e){ b.textContent='Bôi đen để copy'; } }; }
    function danhDau(p,r,i,btn,co){
      var src=(CTX.pages['lich']&&CTX.pages['lich'].data)||D, nd=JSON.parse(JSON.stringify(src)), TN=nd.tuan_nay; if(!TN||!TN.o||!TN.o[r][i]) return;
      TN.o[r][i][co]=true; btn.disabled=true; btn.textContent='Đang lưu...'; var msg=det.querySelector('.kvdoimsg');
      pushLich(nd,function(err){ if(err){ btn.disabled=false; btn.textContent='✍️ Viết 5 bản khác'; if(msg) msg.textContent=err; return; } CTX.moO={r:r,i:i}; if(CTX.go) CTX.go('lich'); setTimeout(function(){ var sel=document.querySelector('#kit .kvlenh'); if(sel) sel.scrollIntoView({block:'center'}); },50); });
    }
    function doiBai(p,r,i,btn){
      var src=(CTX.pages['lich']&&CTX.pages['lich'].data)||D, nd=JSON.parse(JSON.stringify(src)), TN=nd.tuan_nay; if(!TN||!TN.o) return;
      var old=TN.o[r][i], slot=TN.slots[r], dp=TN.du_phong||[], dem={};
      TN.o.forEach(function(row,rr){ row.forEach(function(c,ii){ if(c&&!(rr===r&&ii===i)) dem[c.mau]=(dem[c.mau]||0)+1; }); });
      // luật KHÔNG LẶP: một bài mẫu tối đa 2 ô mỗi tuần. Mỗi khung giờ một dạng bài (Quỳnh chốt 16/12/2026): đổi bài chỉ lấy đúng dạng của hàng giờ đó, không có thì đưa câu lệnh.
      function cd(x){ return String((x&&x.dang)||'').normalize('NFC').trim().toLowerCase(); }
      var soDang={}, tong=0; TN.o[r].forEach(function(c){ if(c&&c.dang){ soDang[cd(c)]=(soDang[cd(c)]||0)+1; tong++; } });
      var chinh=Object.keys(soDang).sort(function(a,b){ return soDang[b]-soDang[a]; })[0], dang=(chinh&&soDang[chinh]*2>tong)?chinh:cd(old);
      var ok=dp.map(function(x,k){return k;}).filter(function(k){ return cd(dp[k])===dang && !!dp[k].quote===!!old.quote && (dem[dp[k].mau]||0)<2 && dp[k].mau!==old.mau; });
      var msg=det.querySelector('.kvdoimsg'); btn.disabled=true; btn.textContent='Đang đổi...';
      if(ok.length){ var sp=dp.splice(ok[0],1)[0]; delete old.muon_doi; delete old.viet_lai; dp.push(old); TN.du_phong=dp; TN.o[r][i]=sp; }
      else { TN.o[r][i].muon_doi=true; }
      pushLich(nd,function(err){ if(err){ btn.disabled=false; btn.textContent='🔄 Đổi bài khác'; if(msg) msg.textContent=err; return; }
        CTX.moO={r:r,i:i}; if(CTX.go) CTX.go('lich'); setTimeout(function(){ var sel=(!ok.length&&document.querySelector('#kit .kvlenh'))||document.querySelector('#kit .kvcell.kvsel'); if(sel) sel.scrollIntoView({block:'center'}); },80);
});
    }
    function cellDate(i){ return isoD(colDate(i)); }
    // Lịch bắt đầu từ ngày chạy lệnh (Quỳnh 02/12): tuần có ngày đã qua thì bỏ các cột đó. Cột i = thu_hai + i ngày.
    function colDate(i){ var TN=D.tuan_nay||{}; var b=TN.thu_hai?new Date(TN.thu_hai+'T00:00:00'):new Date((D.start||'')+'T00:00:00'); if(!TN.thu_hai) b.setDate(b.getDate()+((TN.n||1)-1)*7); b.setDate(b.getDate()+i); return b; }
    function isoD(x){ return isNaN(x)?'':x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2); }
    function colShow(i){ var TN=D.tuan_nay||{}; return !TN.bat_dau || isoD(colDate(i))>=TN.bat_dau; }
    var todayIso=isoD(new Date());
    var cur=curP;
    (function draw(){
      tabs.innerHTML='';
      // Lịch làm TỪNG TUẦN (Quỳnh chốt 02/12): chỉ tuần này có lưới chi tiết, lệnh 6 làm tuần kế tiếp theo số liệu mới
      var TN=D.tuan_nay, p;
      if(TN&&TN.o){ var ph=phases[(TN.phase||1)-1]||phases[phases.length-1]||{}; p={goal:ph.goal, mix:ph.mix, slots:TN.slots, tuan:TN.o}; tabs.innerHTML='<h2 style="margin:0">Lịch tuần '+esc(TN.n)+(TN.tu?' <span class="kvmo" style="font-size:15px;font-weight:600">('+esc(TN.tu)+' đến '+esc(TN.den)+')</span>':'')+'</h2>'; if(TN.n!==wkThat) cur=-1; else cur=curP; }
      else { phases.forEach(function(q){ var b=el('button','kvtab'+(q.id===cur?' on':''),esc(q.name)+' · '+esc(q.weeks)); b.onclick=function(){ cur=q.id; draw(); }; tabs.appendChild(b); }); p=phases[cur-1]; }
      if(!p){ plan.innerHTML=''; return; }
      var nBai=Math.min(25,Math.max(1,+(D.so_bai_ngay||(p.slots||[]).length)||1)), KH=khungHien(TN,nBai), soKhung=(p.slots||[]).length;
      var h='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 8px;background:#FFF7ED;border:1px solid #FED7AA;border-radius:12px;padding:8px 12px"><label style="font-weight:800">Số bài mỗi ngày: <select class="kvsobai" style="font:inherit;font-weight:800;padding:2px 6px;border-radius:8px">'+Array.apply(null,{length:25}).map(function(_,k){ return '<option value="'+(k+1)+'"'+(k+1===nBai?' selected':'')+'>'+(k+1)+' bài</option>'; }).join('')+'</select></label><span class="kvmo kvsobaimsg" style="margin:0">'+(nBai<soKhung?'Đang ẩn '+(soKhung-nBai)+' khung giờ ít người xem nhất.':'Đăng nhiều hơn thì kênh lên nhanh hơn, nhưng chỉ chọn số bài bạn làm đều được mỗi ngày.')+'</span></div><div class="kvlenhsb"></div>';
      h+='<div style="font-weight:800;font-size:17px">'+esc(p.goal)+'</div>'+(TN&&TN.vi?'<details class="kvmo" style="margin:2px 0 0"><summary style="cursor:pointer;font-weight:700;color:var(--brand,#EA580C)">Vì sao xếp lịch tuần này như vậy? (đọc thêm)</summary><div style="margin-top:6px">'+esc(TN.vi)+'</div></details>':'')+'<div class="kvmix">';
      ['kt','ch','bc','ban'].forEach(function(k){ if(p.mix&&p.mix[k]) h+='<span class="'+k+'" style="width:'+Number(p.mix[k])+'%"></span>'; });
      h+='</div><div class="kvleg">'; ['kt','ch','bc','ban'].forEach(function(k){ h+='<span><i class="'+k+'"></i>'+NAME[k]+' '+esc((p.mix&&p.mix[k])||0)+'%</span>'; });
      var DA_CHON=(CTX.pages['hom-nay']&&CTX.pages['hom-nay'].data&&CTX.pages['hom-nay'].data.da_chon)||[];
      var CHO={}; ((D.tuan_nay&&D.tuan_nay.cho_claude)||[]).forEach(function(g){ CHO[g]=1; }); var conCho=0;
      var DAYH={}; var vis=[0,1,2,3,4,5,6]; // Quỳnh 02/12: vẫn hiện đủ 7 cột, ngày đã qua để trống ghi "đã qua"
      h+='</div><div class="kvscroll"><div class="kvgrid" style="grid-template-columns:54px repeat('+vis.length+',1fr);min-width:'+(110*vis.length+60)+'px"><div></div>';
      vis.forEach(function(i){ var cd=colDate(i); h+='<div class="kvgh'+(isoD(cd)===todayIso?' today':'')+'">'+DAYS[i]+'<br><span style="font-weight:600;font-size:12px'+(colShow(i)?'':';opacity:.5')+'">'+('0'+cd.getDate()).slice(-2)+'/'+('0'+(cd.getMonth()+1)).slice(-2)+'</span></div>'; });
      (p.slots||[]).forEach(function(s,r){ if(!KH[s]) return; h+='<div class="kvgt">'+esc(s)+'</div>';
        vis.forEach(function(i){ if(!colShow(i)){ h+='<div class="kvcell kvempt" style="opacity:.55">đã qua</div>'; return; } var c=p.tuan&&p.tuan[r]&&p.tuan[r][i]; var mm=c&&byId[c.mau];
          // Đã chọn bài thì ô hiện luôn tiêu đề bài đã chọn (Quỳnh 03/12)
          var pk=c&&DA_CHON.filter(function(x){return x.ngay===isoD(colDate(i))&&x.gio===s&&x.chude===c.chude;})[0], tde=pk&&cauMo(pk.noi_dung);
          if(tde&&tde.length>70) tde=tde.slice(0,68)+'…';
          var ce=c?'<div class="kvcell '+(/^(kt|ch|bc|ban)$/.test(c.loai)?c.loai:'')+'" draggable="true" data-r="'+r+'" data-i="'+i+'" style="cursor:grab'+(tde?';box-shadow:inset 0 0 0 3px #16A34A':'')+'" title="Bấm để xem câu mở và bố cục">'+(c.dung_lai_tu?'<small class="kvtag" style="color:#7C3AED">↻ Từ tuần trước</small>':'')+'<div class="kvfm"><span>'+fmtIco(c.dang)+'</span>'+esc(fmtShort(c.dang))+'</div><div class="kvtt">'+(tde?'✓ '+esc(tde):esc(c.chude))+'</div><div class="kvft">'+(NAME[c.loai]?'<em class="kvlo">'+esc(NAME[c.loai])+'</em>':'')+(tde?'<em class="kvok">Đã chọn</em>':'')+(c.nhan_ban_tu?'<em class="kvok">♻️ Nhân bản</em>':'')+(c.muon_doi?'<em class="kvno">Chờ đổi bài</em>':(c.viet_lai?'<em class="kvwa">Chờ viết lại</em>':''))+'</div></div>':(CHO[s]&&++conCho?'<div class="kvcell kvempt" data-r="'+r+'" data-i="'+i+'" data-trong="1" style="color:#B45309;font-weight:800;font-size:12.5px;line-height:1.35;padding:8px">⏳ Chờ Claude tìm bài viral mới</div>':'<div class="kvcell kvempt" data-r="'+r+'" data-i="'+i+'" data-trong="1">nghỉ</div>');
          h+=ce; if(c||(CHO[s]&&!c)) (DAYH[i]=DAYH[i]||[]).push('<div class="kvdr"><div class="kvdt">'+esc(s)+'</div>'+ce+'</div>'); }); });
      // Dạng xem từng ngày cho điện thoại (Quỳnh 06/12: lưới 7 cột phải cuộn ngang, khó nhìn): chọn ngày, bên dưới là các bài xếp theo giờ
      var selD=(CTX.lichDay!=null&&vis.indexOf(CTX.lichDay)>=0&&colShow(CTX.lichDay))?CTX.lichDay:vis.filter(function(i){ return isoD(colDate(i))===todayIso&&colShow(i); })[0]; if(selD==null) selD=vis.filter(colShow)[0]; if(selD==null) selD=0;
      var DV='<div class="kvday"><div class="kvdchips">'+vis.map(function(i){ var cd=colDate(i), n=(DAYH[i]||[]).length, hn=isoD(cd)===todayIso;
        return '<button type="button" class="kvdc'+(i===selD?' on':'')+(hn?' today':'')+(colShow(i)?'':' past')+'" data-d="'+i+'"><small>'+DAYS[i]+'</small><b>'+('0'+cd.getDate()).slice(-2)+'</b><span>'+(colShow(i)?(n?n+' bài':'nghỉ'):'đã qua')+'</span></button>'; }).join('')+'</div>'+
        vis.map(function(i){ var cd=colDate(i), L=DAYH[i]||[]; return '<div class="kvdp" data-d="'+i+'" style="display:'+(i===selD?'block':'none')+'"><div class="kvdh">'+(isoD(cd)===todayIso?'Hôm nay · ':'')+DAYS[i]+', '+('0'+cd.getDate()).slice(-2)+'/'+('0'+(cd.getMonth()+1)).slice(-2)+' · '+(colShow(i)?(L.length?L.length+' bài':'nghỉ'):'đã qua')+'</div>'+(L.length?L.join(''):'<div class="kvmo">Không có bài nào ngày này.</div>')+'</div>'; }).join('')+'</div>';
      plan.innerHTML='<div class="kvkeomsg" style="display:'+(CTX.keoMsg?'block':'none')+';position:sticky;top:6px;z-index:5;background:#EEF2FF;border:1px solid #818CF8;border-radius:12px;padding:8px 12px;margin:0 0 8px;font-weight:600">'+(CTX.keoMsg||'')+'</div>'+h+'</div></div>'+DV+(MAU.length?'<div class="kvmo" style="margin:8px 0 0">Bấm vào một ô để xem bài. Muốn đổi chỗ: kéo ô thả sang ô khác (điện thoại: bấm ô, chọn "↕️ Chuyển sang ô khác").</div>':'');
      CTX.keoMsg=null;
      plan.appendChild(det);
      Array.prototype.forEach.call(plan.querySelectorAll('.kvdc'),function(b){ b.onclick=function(){ var d=+b.getAttribute('data-d'); CTX.lichDay=d;
        Array.prototype.forEach.call(plan.querySelectorAll('.kvdc'),function(x){ x.classList.toggle('on',x===b); });
        Array.prototype.forEach.call(plan.querySelectorAll('.kvdp'),function(x){ x.style.display=(+x.getAttribute('data-d')===d)?'block':'none'; }); }; });
      var selB=plan.querySelector('.kvsobai'); if(selB) selB.onchange=function(){ var v=+selB.value, src=(CTX.pages['lich']&&CTX.pages['lich'].data)||D, nd=JSON.parse(JSON.stringify(src)); nd.so_bai_ngay=v; selB.disabled=true;
        themKhung(nd, v, colShow, function(j){ var d=colDate(j); return DAYS[j]+' '+('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2); });
        pushLich(nd,function(err){ if(err){ selB.disabled=false; plan.querySelector('.kvsobaimsg').textContent=err; return; } if(CTX.go) CTX.go('lich'); }); };
      if(conCho){ var lb=plan.querySelector('.kvlenhsb'), cmd='/hieukenh-4-hom-nay đổi số bài mỗi ngày thành '+nBai;
        lb.innerHTML='<div style="background:#FEF3C7;border:1px solid #F59E0B;border-radius:12px;padding:10px 12px;margin:0 0 10px"><b>Bạn chọn '+nBai+' bài mỗi ngày. Lịch đã thêm khung giờ và đặt bài dự phòng, còn '+conCho+' ô trống chờ bài mới.</b> Copy câu lệnh dưới đây, dán vào Claude (thư mục bộ kit). Claude sẽ lướt newsfeed tìm thêm bài viral cùng ngách và viết bài cho đủ (không lặp lại bài cũ), xong tải lại trang này.<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px"><code class="kvcmd" style="font-size:14.5px;background:#fff;border-radius:8px;padding:6px 10px;user-select:all"></code><button type="button" class="kvx kvcopy">Copy</button></div></div>';
        lb.querySelector('.kvcmd').textContent=cmd; lb.querySelector('.kvcopy').onclick=function(){ var b=this; try{ navigator.clipboard.writeText(cmd).then(function(){ b.textContent='Đã copy ✓'; },function(){ b.textContent='Bôi đen để copy'; }); }catch(e){ b.textContent='Bôi đen để copy'; } }; }
      // Kéo thả sắp xếp lại lịch (Quỳnh 03/12): thả ô vào ô khác = đổi chỗ; bài đã chọn đi theo ô
      function doiCho(a,b){ if(a.r===b.r&&a.i===b.i) return; var src=(CTX.pages['lich']&&CTX.pages['lich'].data)||D, nd=JSON.parse(JSON.stringify(src)), TN=nd.tuan_nay; if(!TN||!TN.o) return;
        var ca=TN.o[a.r][a.i]||null, cb=TN.o[b.r][b.i]||null; TN.o[a.r][a.i]=cb; TN.o[b.r][b.i]=ca;
        var na=cellDate(a.i), nb=cellDate(b.i), ga=TN.slots[a.r], gb=TN.slots[b.r];
        var hn0=(CTX.pages['hom-nay']&&CTX.pages['hom-nay'].data), hn=hn0&&JSON.parse(JSON.stringify(hn0)), doi=false;
        if(hn&&hn.da_chon) hn.da_chon.forEach(function(x){ if(ca&&x.ngay===na&&x.gio===ga&&x.chude===ca.chude){ x.ngay=nb; x.gio=gb; x.thu=DAYS[b.i]; doi=true; } else if(cb&&x.ngay===nb&&x.gio===gb&&x.chude===cb.chude){ x.ngay=na; x.gio=ga; x.thu=DAYS[a.i]; doi=true; } });
        var bn=plan.querySelector('.kvkeomsg'); if(bn){ bn.style.display='block'; bn.textContent='Đang lưu...'; }
        var luuY=[]; [[ca,gb],[cb,ga]].forEach(function(x){ if(x[0]&&!hopKhung(x[0],x[1])) luuY.push(x[0].dang+' lúc '+x[1]+(/dài/i.test(x[0].dang)?' (Reel dài nên đăng sau 19h)':/^reel/i.test(x[0].dang)?' (Reel ngắn chạy tốt nhất buổi sáng)':' (khung tối nên để Reel dài)')); });
        pushLich(nd,function(err){ if(err){ if(bn) bn.textContent=err; return; }
          function xong(){ CTX.keoMsg='✓ Đã đổi chỗ '+DAYS[a.i]+' '+esc(ga)+' ↔ '+DAYS[b.i]+' '+esc(gb)+'.'+(luuY.length?' Lưu ý: '+esc(luuY.join('; '))+'. Vẫn giữ theo ý bạn, muốn trả lại thì kéo về chỗ cũ.':''); CTX.moO=ca?{r:b.r,i:b.i}:null; if(CTX.go) CTX.go('lich'); }
          if(!doi){ xong(); return; } hn.da_chon.sort(function(x,y){ return x.ngay===y.ngay?gioSo(x.gio)-gioSo(y.gio):(x.ngay<y.ngay?-1:1); });
          var tok=sbToken(); fetch((window.LT_BASE||'/lotrinh90ngay/')+'api/hieukenh-publish',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({ten:CTX.name,slug:window.LT_SLUG||undefined,pages:{'hom-nay':hn}})}).then(function(r){ if(r.ok) CTX.pages['hom-nay']={data:hn,updated_at:new Date().toISOString()}; xong(); },xong); }); }
      var keoTu=null;
      Array.prototype.forEach.call(plan.querySelectorAll('.kvcell[data-r]'),function(e){ var me={r:+e.getAttribute('data-r'),i:+e.getAttribute('data-i')};
        if(e.getAttribute('draggable')) e.addEventListener('dragstart',function(ev){ keoTu=me; e.style.opacity='.45'; try{ ev.dataTransfer.effectAllowed='move'; ev.dataTransfer.setData('text/plain',me.r+','+me.i); }catch(x){} });
        e.addEventListener('dragend',function(){ e.style.opacity=''; });
        e.addEventListener('dragover',function(ev){ if(keoTu){ ev.preventDefault(); e.style.outline='3px dashed #6366F1'; } });
        e.addEventListener('dragleave',function(){ e.style.outline=''; });
        e.addEventListener('drop',function(ev){ ev.preventDefault(); e.style.outline=''; var a=keoTu; keoTu=null; if(a) doiCho(a,me); });
        if(e.getAttribute('data-trong')) e.onclick=function(){ var a=CTX.dangChuyen; if(a){ CTX.dangChuyen=null; doiCho(a,me); } };
      });
      Array.prototype.forEach.call(plan.querySelectorAll('.kvcell[data-r]:not([data-trong])'),function(e){ e.onclick=function(){ var a=CTX.dangChuyen; if(a){ CTX.dangChuyen=null; doiCho(a,{r:+e.getAttribute('data-r'),i:+e.getAttribute('data-i')}); return; } Array.prototype.forEach.call(plan.querySelectorAll('.kvcell.kvsel'),function(x){x.classList.remove('kvsel');}); Array.prototype.forEach.call(plan.querySelectorAll('.kvcell[data-r="'+e.getAttribute('data-r')+'"][data-i="'+e.getAttribute('data-i')+'"]'),function(x){x.classList.add('kvsel');}); if(e.closest('.kvday')&&det.scrollIntoView) setTimeout(function(){ det.scrollIntoView({behavior:'smooth',block:'nearest'}); },60); showCell(p,+e.getAttribute('data-r'),+e.getAttribute('data-i')); }; });
      // Mở sẵn ô đầu tiên của hôm nay để học viên thấy ngay cách dùng
      var ti=vis.filter(function(i){ return isoD(colDate(i))===todayIso; })[0]; var mo=CTX.moO; CTX.moO=null; var first=(mo&&plan.querySelector('.kvcell[data-r="'+mo.r+'"][data-i="'+mo.i+'"]:not([data-trong])'))||(ti!=null&&plan.querySelector('.kvcell[data-i="'+ti+'"][data-r]:not([data-trong])'))||plan.querySelector('.kvcell[data-r]:not([data-trong])'); if(first&&MAU.length) first.onclick(); else det.innerHTML='';
    })();
    if(D.tuan_nay&&phases.length){ var ovw=el('div','kvcards'); ovw.style.marginTop='12px'; ovw.style.alignItems='start';
      var PH=phases.slice(); if(PH.length<4) PH.push({id:4,name:'Chặng 2: giữ đà và bán đều',weeks:'từ tuần 14, không giới hạn',goal:'Hết 13 tuần lịch vẫn chạy tiếp: mỗi tuần lệnh 6 soi số, giữ dạng bài thắng, nhân bản bài chạy, mời mua đều đặn.',mix:(phases[2]&&phases[2].mix)||{}});
      PH.forEach(function(q){ var c=el('div','kvcard kvcc'); c.style.borderTop='5px solid '+['#EA580C','#0EA5E9','#16A34A','#7C3AED'][Math.min(3,(q.id||1)-1)];
        c.innerHTML='<h4>'+esc(q.name)+' <span class="kvmo" style="font-weight:600">· '+esc(q.weeks)+'</span>'+((D.tuan_nay.phase===q.id||(q.id===4&&wkThat>13&&D.tuan_nay.phase<4))?' <span class="kvb brand">đang ở đây</span>':'')+'</h4><div style="font-size:14.5px">'+esc(q.goal)+'</div><div class="kvleg" style="margin:6px 0 0">'+['kt','ch','bc','ban'].map(function(k){ return '<span><i class="'+k+'"></i>'+NAME[k]+' '+esc((q.mix&&q.mix[k])||0)+'%</span>'; }).join('')+'</div>'; ovw.appendChild(c); });
      root.appendChild(el('h2','','Các chặng xây kênh')); root.appendChild(el('p','kvmo','Cuối mỗi tuần chạy /hieukenh-6-tuan để làm lịch tuần sau.')); root.appendChild(ovw); }
    // Kho bài mẫu để tra lại; phần chính đã nằm trong từng ô lịch (bấm ô là thấy câu mở + bố cục + bài mẫu)
    if(MAU.length){ var dv=el('details'); dv.innerHTML='<summary>Kho bài viral mẫu ('+MAU.length+' bài, đã mổ xẻ)</summary>'+MAU.map(function(x){ var lk=okLink(x.link); return '<div style="border-top:1px solid var(--line);padding:10px 0"><b>'+esc(x.tieu_de)+'</b><div class="kvmo" style="margin:2px 0 0">'+esc(x.kenh)+' · '+esc(x.so)+(lk?' · <a href="'+esc(lk)+'" target="_blank" rel="noopener" style="font-weight:800;color:var(--brand)">Xem'+noiXem(lk)+' ↗</a>':'')+'</div>'+(x.diem_thang?'<div style="font-size:14.5px;margin-top:4px"><b>Điểm thắng:</b> '+esc(x.diem_thang)+'</div>':'')+(x.goc?'<details style="margin:6px 0 0;padding:6px 10px"><summary>Đọc bài</summary><div style="font-size:15px;line-height:1.55;margin-top:6px">'+xuongDong(x.goc)+'</div></details>':'')+moXe(x)+'</div>'; }).join(''); root.appendChild(dv); }
    // Dạng bài và chủ đề đang thắng: Quỳnh muốn biểu đồ tròn/tỷ lệ cho dễ nhìn (02/12) thay vì bảng chữ
    // Bỏ mục "25 chủ đề" (02/12): trùng với lịch, mỗi ô đã có chủ đề + câu mở + bài mẫu
    if(D.nguon) root.appendChild(el('p','kvnote','Nghiên cứu từ '+esc(D.nguon.kenh)+' kênh, '+esc(D.nguon.bai)+' bài, ngày '+esc(D.nguon.ngay)+'. Lịch cập nhật lại sau mỗi lần soi số.'));
  }

  /* ---------- bảng hôm nay ---------- */
  // Hôm nay gộp làm MỘT danh sách theo giờ (Quỳnh 03/12 hỏi "1 phần liệt kê 1 phần lịch theo giờ để làm gì"):
  // giờ nào học viên đã chọn bài ở Lịch thì hiện bài đã chọn, chưa chọn thì hiện bài gợi ý của lệnh 4; bài chọn cho ngày sau gom xuống dưới
  function gioSo(g){ var m=/(\d+)\s*[h:g]\s*(\d*)/i.exec(String(g||'')); return m?(+m[1])*60+(+(m[2]||0)):9999; }
  function isoL(x){ return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2); }
  function savePicks(list, done){
    var tok=sbToken(); if(!tok){ done((CTX&&CTX.demo?DEMO_MSG:'Phiên đăng nhập hết hạn, tải lại trang rồi bấm lại.')); return; }
    var hn=JSON.parse(JSON.stringify((CTX.pages['hom-nay']&&CTX.pages['hom-nay'].data)||{bai:[]})); hn.da_chon=list;
    fetch((window.LT_BASE||'/lotrinh90ngay/')+'api/hieukenh-publish',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({ten:CTX.name,slug:window.LT_SLUG||undefined,pages:{'hom-nay':hn}})})
      .then(function(r){ return r.json().then(function(j){ return {ok:r.ok,j:j}; }); })
      .then(function(x){ if(!x.ok){ done((x.j&&x.j.error)||'Chưa lưu được, thử lại.'); return; } CTX.pages['hom-nay']={data:hn,updated_at:new Date().toISOString()}; done(null); }, function(){ done('Mất mạng, thử lại.'); });
  }
  function saveHN(fn, done){ var tok=sbToken(); if(!tok){ done((CTX&&CTX.demo?DEMO_MSG:'Phiên đăng nhập hết hạn, tải lại trang rồi bấm lại.')); return; }
    var hn=JSON.parse(JSON.stringify((CTX.pages['hom-nay']&&CTX.pages['hom-nay'].data)||{bai:[]})); fn(hn);
    fetch((window.LT_BASE||'/lotrinh90ngay/')+'api/hieukenh-publish',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({ten:CTX.name,slug:window.LT_SLUG||undefined,pages:{'hom-nay':hn}})})
      .then(function(r){ return r.json().then(function(j){ return {ok:r.ok,j:j}; }); })
      .then(function(x){ if(!x.ok){ done((x.j&&x.j.error)||'Chưa lưu được, thử lại.'); return; } CTX.pages['hom-nay']={data:hn,updated_at:new Date().toISOString()}; done(null); }, function(){ done('Mất mạng, thử lại.'); }); }
  function media(body){ var tok=sbToken(); if(!tok) return Promise.reject(new Error((CTX&&CTX.demo?DEMO_MSG:'Phiên đăng nhập hết hạn, tải lại trang.')));
    return fetch((window.LT_BASE||'/lotrinh90ngay/')+'api/hieukenh-media',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify(body)}).then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error(j.error||'Lỗi tải file.'); return j; }); }); }
  function putFile(url, file, onP){ return new Promise(function(ok,no){ var x=new XMLHttpRequest(); x.open('PUT',url); x.setRequestHeader('content-type',file.type||'application/octet-stream'); x.upload.onprogress=function(e){ if(e.lengthComputable&&onP) onP(e.loaded/e.total); }; x.onload=function(){ x.status<300?ok():no(new Error('Tải lên lỗi, thử lại.')); }; x.onerror=function(){ no(new Error('Mất mạng khi tải lên.')); }; x.send(file); }); }
  // Ảnh/video đăng kèm (Quỳnh 03/12): học viên tải lên ở từng bài, lưu hom-nay.tep["ngày|giờ"]; lệnh 5 lấy file này để tự đăng.
  function tepBox(c, today, g){
    var box=c.querySelector('.hntep'); if(!box) return;
    var k=today+'|'+g;
    function ds(){ var d=CTX.pages['hom-nay']&&CTX.pages['hom-nay'].data; return ((d&&d.tep)||{})[k]||[]; }
    function ve(){ var L=ds();
      box.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:13px;color:#15803D;text-transform:uppercase;letter-spacing:.04em">📎 Ảnh/video đăng kèm'+(L.length?' ('+L.length+')':'')+'</b><label class="kvx" style="cursor:pointer">+ Tải ảnh/video lên<input type="file" multiple accept="image/*,video/*" style="display:none"></label><span class="tepmsg kvmo" style="margin:0"></span></div>'+
        (L.length?'<div class="teplist" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'+L.map(function(f,i){ return '<div style="border:1px solid #BBF7D0;border-radius:10px;padding:6px;width:120px;font-size:12px;background:#fff"><div class="tepv" data-i="'+i+'" style="height:80px;display:flex;align-items:center;justify-content:center;background:#F0FDF4;border-radius:6px;overflow:hidden">'+(/^video/.test(f.loai)?'🎬':'🖼️')+'</div><div style="word-break:break-all;margin-top:4px">'+esc(f.ten)+'</div><button type="button" class="kvx tepx" data-i="'+i+'" style="font-size:12px;padding:2px 8px;margin-top:4px">Xoá</button></div>'; }).join('')+'</div>':'<div class="kvmo" style="margin:4px 0 0">Chưa có file (bài chữ nền màu thì không cần).</div>');
      var msg=box.querySelector('.tepmsg');
      box.querySelector('input').onchange=function(e){ var fs=[].slice.call(e.target.files||[]); if(!fs.length) return; var moi=[];
        (function next(i){ if(i>=fs.length){ saveHN(function(hn){ hn.tep=hn.tep||{}; hn.tep[k]=(hn.tep[k]||[]).concat(moi); },function(err){ msg.textContent=err||'Đã lưu ✓'; ve(); }); return; }
          var f=fs[i]; if(f.size>50*1048576){ msg.textContent=f.name+' quá 50MB: nén nhỏ lại (CapCut xuất 720p) rồi tải lại.'; next(i+1); return; }
          media({action:'sign',ngay:today,ten:f.name,size:f.size}).then(function(j){ return putFile(j.uploadUrl,f,function(p){ msg.textContent='Đang tải '+f.name+': '+Math.round(p*100)+'%'; }).then(function(){ moi.push({ten:f.name,path:j.path,loai:f.type||'',kb:Math.round(f.size/1024)}); }); })
            .then(function(){ next(i+1); },function(er){ msg.textContent=er.message; next(i+1); }); })(0); };
      Array.prototype.forEach.call(box.querySelectorAll('.tepx'),function(b){ b.onclick=function(){ var f=L[+b.getAttribute('data-i')]; b.disabled=true; media({action:'xoa',paths:[f.path]}).catch(function(){}).then(function(){ saveHN(function(hn){ hn.tep=hn.tep||{}; hn.tep[k]=(hn.tep[k]||[]).filter(function(x){ return x.path!==f.path; }); },function(err){ msg.textContent=err||''; ve(); }); }); }; });
      if(L.length) media({action:'get',paths:L.map(function(f){ return f.path; })}).then(function(j){ (j.files||[]).forEach(function(x,i){ var v=box.querySelector('.tepv[data-i="'+i+'"]'); if(!v||!x.url) return; v.innerHTML=/^video/.test(L[i].loai)?'<video src="'+esc(x.url)+'" muted style="max-width:100%;max-height:80px"></video>':'<img src="'+esc(x.url)+'" style="max-width:100%;max-height:80px">'; }); }).catch(function(){});
    }
    ve(); }
  function copyBtn(btn, t, node){ var ok=function(){ btn.textContent='Đã sao chép ✓'; }, no=function(){ var rg=document.createRange(); rg.selectNodeContents(node); var sl=window.getSelection(); sl.removeAllRanges(); sl.addRange(rg); btn.textContent='Đã chọn, bấm Ctrl+C'; }; if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok,no); else no(); }
  // Bài dài thu gọn, bấm "Đọc thêm" mới mở (luật chung của các app)
  function thuGon(node){ setTimeout(function(){ if(node.scrollHeight<=260) return; node.style.maxHeight='220px'; node.style.overflow='hidden'; var b=el('button','kvx','Đọc thêm ▾'); b.type='button'; b.style.marginTop='6px'; b.onclick=function(){ var mo=node.style.maxHeight==='none'; node.style.maxHeight=mo?'220px':'none'; b.textContent=mo?'Đọc thêm ▾':'Thu gọn ▴'; }; node.parentNode.insertBefore(b,node.nextSibling); },0); }
  // Phần cách làm để ở bình luận (Quỳnh 16/12: "dễ nhìn, không loạn, không dài dằng dặc"): mặc định đóng 1 dòng; mở ra thì chia
  // thành từng bình luận theo tiêu đề, mỗi bình luận đóng riêng và có nút Chép riêng.
  function laChuoiCmt(t){ return /\[Bình luận \d+\]/i.test(String(t||'')); }
  function tachCmt(t){ if(laChuoiCmt(t)) return String(t).split(/\[Bình luận \d+\]/i).map(function(x){ return x.trim(); }).filter(Boolean);
    var ds=[]; String(t||'').split(/\n\s*\n/).forEach(function(kh){ var k=kh.trim(); if(!k) return; var moi=/^💬/.test(k); k=k.replace(/^💬\s*/,'');
      var d=k.split('\n')[0], tieuDe=d.length<=90&&d===d.toUpperCase()&&d!==d.toLowerCase();
      if(!ds.length||moi||tieuDe) ds.push(k); else ds[ds.length-1]+='\n\n'+k; }); return ds; }
  function cmtBox(ct){ var ds=tachCmt(ct); if(!ds.length) return null;
    var box=el('details'); box.style.cssText='margin-top:8px;background:#FFFBEB;border:1px solid #FDE68A;border-radius:10px;padding:8px 12px';
    box.innerHTML='<summary style="font-size:15px;font-weight:800;cursor:pointer">💬 Phần đăng ở bình luận ('+ds.length+')</summary><div class="kvmo" style="margin:6px 0 2px">Đăng bài xong thì chép từng phần bên dưới, dán thành bình luận theo thứ tự.</div>';
    ds.forEach(function(k,i){ var dong=k.split('\n'), ten=dong[0], than=dong.slice(1).join('\n').trim();
      if(ten.length>80||!than){ than=k; if(ten.length>60) ten=ten.slice(0,60).replace(/\s+\S*$/,'')+'…'; }
      var d=el('details'); d.style.cssText='margin-top:6px;background:#fff;border:1px solid #FDE68A;border-radius:8px;padding:8px 10px';
      d.innerHTML='<summary style="font-size:14.5px;font-weight:700;cursor:pointer"></summary><div style="white-space:pre-line;font-size:15px;line-height:1.55;margin-top:6px"></div><button class="kvx" type="button" style="margin-top:8px">Chép bình luận '+(i+1)+'</button>';
      d.querySelector('summary').textContent=(i+1)+'. '+ten; var tx=d.querySelector('div'); tx.textContent=than;
      d.querySelector('button').onclick=function(){ copyBtn(this, k, tx); }; box.appendChild(d); });
    return box; }
  // Bài đã chọn từ trước chưa mang theo phần bình luận thì lấy lại từ ô lịch có cùng nội dung
  function cmtCua(noiDung){ var l=CTX.pages&&CTX.pages.lich&&CTX.pages.lich.data, ra='';
    (((l&&l.tuan_nay)||{}).o||[]).forEach(function(row){ (row||[]).forEach(function(c){ if(c) (c.ban||[]).concat(c.khac||[]).forEach(function(b){ if(!ra&&(b.cmt_tiep||c.cmt_tiep)&&b.noi_dung===noiDung) ra=b.cmt_tiep||c.cmt_tiep; }); }); });
    return ra; }
  // Mỗi bài ở Hôm nay có sẵn 2-3 bình luận link sản phẩm kèm câu mời, học viên bấm Chép rồi tự dán dưới bài (Quỳnh 03/12).
  // Link lấy từ bo-link.md qua lệnh 4, trang không tự nghĩ link.
  function linksHtml(ls){ ls=(ls||[]).filter(function(l){ return l&&l.moi; });
    var h='<div style="margin-top:10px;background:#FFF7ED;border:1px solid #FED7AA;border-radius:12px;padding:10px 12px"><div style="font-size:13px;font-weight:800;color:#C2410C;text-transform:uppercase;letter-spacing:.04em">🔗 Bình luận link gắn kèm'+(ls.length?' ('+ls.length+')':'')+'</div>';
    if(!ls.length) return h+'<div class="kvmo" style="margin:6px 0 0">Chưa có link: chạy <code>/hieukenh-3-bo-link</code>, rồi <code>/hieukenh-4-hom-nay</code>.</div></div>';
    h+='<div class="kvmo" style="margin:4px 0 6px">Đăng xong, dán mỗi cái thành 1 bình luận riêng dưới bài.</div>';
    ls.forEach(function(l,k){ h+='<div style="background:#fff;border:1px solid #FED7AA;border-radius:10px;padding:8px 10px;margin:6px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><b style="font-size:14.5px">'+(k+1)+'. '+esc(l.ten||'Sản phẩm')+(l.loai==='shopee'?' <span style="font-size:12px;font-weight:700;color:#C2410C">· Shopee</span>':(l.loai==='cua-ban'?' <span style="font-size:12px;font-weight:700;color:#15803D">· sản phẩm của bạn</span>':''))+'</b><button type="button" class="kvx hnlk" data-k="'+k+'">Chép bình luận</button></div><div class="hnlktx" style="white-space:pre-line;font-size:14.5px;margin-top:4px"></div></div>'; });
    return h+'</div>'; }
  // Hashtag cuối bài (Quỳnh 03/12 "thêm hashtag nữa chứ"). Lệnh 4 ghi trường hashtag; bài cũ chưa có thì tạm suy từ tên ngách
  // (viết liền không dấu, kiểu hashtag Facebook Việt hay dùng) để học viên vẫn có cái mà dán.
  function boDau(t){ return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D'); }
  function hashtagCua(x, ngDu){ var h=x&&x.hashtag; if(Array.isArray(h)) h=h.join(' '); h=String(h||'').trim();
    if(h) return h.split(/[\s,]+/).filter(Boolean).map(function(t){ return t.charAt(0)==='#'?t:'#'+t; }).join(' ');
    var ng=String((x&&x.nganh)||ngDu||'').split(/[,;\/&·+]|\s+và\s+/i).map(function(t){ return boDau(t).toLowerCase().replace(/[^a-z0-9]/g,''); }).filter(function(t){ return t.length>2; });
    return ng.length?ng.map(function(t){ return '#'+t; }).join(' '):''; }
  var hnChon=null;
  function renderHomNay(root, D){
    var now=new Date(), today=isoL(now), DC=(D.da_chon||[]).slice();
    // Ngày lệnh 4 ghi có thể là "2026-12-03" hoặc "03/12/2026": đổi về một dạng trước khi so
    var dn=String(D.ngay||''), mm=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dn); if(mm) dn=mm[3]+'-'+('0'+mm[2]).slice(-2)+'-'+('0'+mm[1]).slice(-2);
    // Lệnh 4 chạy buổi tối thì soạn sẵn cho NGÀY MAI (D.ngay > hôm nay). Hôm nay không có gì thì hiện luôn bài ngày đó,
    // đừng báo "chưa có bài" (03/12: trang chị Hạnh trống dù Claude đã soạn đủ 3 bài cho 04/12)
    var sapToi='';
    // Vẽ bài của một ngày. Gọi cho hôm nay, rồi gọi thêm cho ngày mai (Quỳnh 03/12: "cho người ta xem luôn bài ngày mai
    // để chuẩn bị") — ảnh/video cần quay trước, tải lên trước ở ô từng bài.
    function boChon(x, btn){ btn.disabled=true; btn.textContent='Đang bỏ...'; savePicks(DC.filter(function(y){ return !(y.ngay===x.ngay&&y.gio===x.gio); }),function(err){ if(err){ btn.disabled=false; btn.textContent='🗑 Bỏ chọn'; alertBox(btn,err); return; } if(CTX.go) CTX.go('hom-nay'); }); }
    function alertBox(btn,t){ var m=el('div','kvmo',esc(t)); m.style.color='#B91C1C'; btn.parentNode.appendChild(m); }
    function veNgay(today, now, nhan, chinh, root){
    var baiHom=(dn===today)?(D.bai||[]):[];
    // Giờ chưa chọn bài thì lấy theo ô lịch HIỆN TẠI (học viên có thể vừa bấm Đổi bài ở Lịch), không lấy bài cũ của lệnh 4 nếu ô đã đổi
    noiBan(CTX.pages['lich']&&CTX.pages['lich'].data&&CTX.pages['lich'].data.tuan_nay);
    var LT=CTX.pages['lich']&&CTX.pages['lich'].data&&CTX.pages['lich'].data.tuan_nay, oLich={};
    var KHh=LT?khungHien(LT,+(CTX.pages['lich'].data.so_bai_ngay||0)||(LT.slots||[]).length):null;
    if(LT&&LT.o&&LT.thu_hai){ var ci=Math.round((new Date(today+'T00:00:00')-new Date(LT.thu_hai+'T00:00:00'))/864e5); if(ci>=0&&ci<7) (LT.slots||[]).forEach(function(g,r){ var c=LT.o[r]&&LT.o[r][ci]; if(c) oLich[g]=c; }); }
    // So giờ theo số phút, không theo chữ ("7h30" và "07:30" là một). Bài lệnh 4 chỉ bị thay khi ô lịch cùng giờ ĐÃ có bài viết
    // sẵn khác chủ đề; không có thì vẫn hiện bài lệnh 4 (03/12: trang chị Hạnh trống trơn vì giờ ghi lệch kiểu nhau)
    var oPhut={}; Object.keys(oLich).forEach(function(g){ oPhut[gioSo(g)]=g; });
    var khPhut=null; if(KHh){ khPhut={}; Object.keys(KHh).forEach(function(g){ khPhut[gioSo(g)]=1; }); }
    baiHom=baiHom.filter(function(b){ var gl=oPhut[gioSo(b.gio)], c=gl&&oLich[gl];
      if(gl&&gl!==b.gio) b.gio=gl;
      if(c&&c.chude!==b.chude&&(c.ban||[]).length) return false;
      if(khPhut&&!khPhut[gioSo(b.gio)]&&Object.keys(khPhut).length&&gl) return false;
      return true; });
    Object.keys(oLich).forEach(function(g){ if(KHh&&!KHh[g]) delete oLich[g]; });
    Object.keys(oLich).forEach(function(g){ var c=oLich[g]; if(!baiHom.some(function(b){return b.gio===g;})&&(c.ban||[]).length) baiHom.push({gio:g,dang:c.dang,nganh:c.nganh,loai:c.loai,chude:c.chude,noi_dung:c.ban[0].noi_dung,cmt_tiep:c.ban[0].cmt_tiep||c.cmt_tiep,ghim:c.ban[0].ghim,links:c.links||[],lam:c.lam}); });
    var gios={}; baiHom.forEach(function(b){ gios[b.gio]=1; }); DC.forEach(function(x){ if(x.ngay===today) gios[x.gio]=1; });
    var list=Object.keys(gios).sort(function(a,b){ return gioSo(a)-gioSo(b); });
    var THU=['Chủ nhật','Thứ 2','Thứ 3','Thứ 4','Thứ 5','Thứ 6','Thứ 7'];
    var h2Hom=el('h2','',nhan+' '+THU[now.getDay()]+' '+('0'+now.getDate()).slice(-2)+'/'+('0'+(now.getMonth()+1)).slice(-2)+(list.length?': '+list.length+' bài':'')); root.appendChild(h2Hom);
    if(!list.length) root.appendChild(el('div','kvcard kvempty',nhan==='Hôm qua'?'<b>Không có bài của hôm qua trong lịch tuần này.</b>':'<b>'+nhan+' chưa có bài.</b><br>Vào tab <b>Lịch đăng tuần</b>, bấm ô của ngày đó rồi bấm "Chọn bài này", hoặc chạy <code>/hieukenh-4-hom-nay</code>.'));
    else root.appendChild(el('p','kvmo',nhan==='Hôm qua'?'Bài nào chưa đăng thì đăng bù, đăng rồi thì tick Đã đăng.':nhan==='Ngày mai'?'Xem trước để quay video, chụp ảnh và tải lên sẵn.':'Bấm vào bài để mở. Đăng xong tick Đã đăng.'));
    var key='kv_homnay_'+today, done={}; try{ done=JSON.parse(localStorage.getItem(key)||'{}'); }catch(e){}
    // Thẻ tóm tắt đầu trang Hôm nay (Quỳnh 04/12): bài kế tiếp, đã đăng mấy bài, bình luận chờ, chuỗi ngày đăng liên tục.
    // Chuỗi tính từ các ô "Đã đăng" lưu trên máy (kv_homnay_<ngày>), một ngày có ít nhất 1 ô tick là tính; chưa tick hôm nay thì vẫn giữ chuỗi của hôm qua.
    var sum=null, sumKey=null;
    if(chinh&&list.length&&!sapToi){
      sum=el('div','kvhome'); root.insertBefore(sum,h2Hom);
      var tinhChuoi=function(){ var n=0, d=new Date(); var co=function(dt){ var v=null; try{ v=JSON.parse(localStorage.getItem('kv_homnay_'+isoL(dt))||'null'); }catch(e){} return !!v&&Object.keys(v).some(function(k){ return v[k]; }); };
        if(!co(d)) d.setDate(d.getDate()-1); while(co(d)&&n<400){ n++; d.setDate(d.getDate()-1); } return n; };
      var binhLuan=function(){ var P=CTX.pages['duyet-dang']&&CTX.pages['duyet-dang'].data, n=0; ((P&&P.muc)||[]).forEach(function(m){ (m.the||[]).forEach(function(t){ if(/Bình luận.*chờ duyệt/i.test(t.nhan||'')) n+=parseInt(String(t.so).replace(/\D/g,''),10)||0; }); }); return n; };
      sumKey=function(){ var xong=list.filter(function(g){ return done[g]; }).length, nowM=now.getHours()*60+now.getMinutes(), kt=null;
        if(dn===isoL(new Date())||true){ var cho=list.filter(function(g){ return !done[g]; }); kt=cho.filter(function(g){ return gioSo(g)>=nowM; })[0]||cho[0]||null; }
        var ch=tinhChuoi(), bl=binhLuan();
        sum.innerHTML='<div class="kvh1"><span>Bài kế tiếp</span><b>'+(kt?esc(kt):'Xong hôm nay')+'</b><small>'+(kt?'bấm xuống đăng bài này':'đã tick hết bài hôm nay 🎉')+'</small></div>'+
          '<div class="kvh1"><span>Đã đăng</span><b>'+xong+'/'+list.length+'</b><div class="kvbar2"><i style="width:'+Math.round(100*xong/list.length)+'%"></i></div></div>'+
          '<div class="kvh1"><span>Bình luận chờ</span><b>'+bl+'</b><small>'+(bl?'vào mục Bình luận duyệt':'không có')+'</small></div>'+
          '<div class="kvh1 kvfire"><span>Chuỗi ngày đăng</span><b>🔥 '+ch+'</b><small>'+(ch?'ngày liền':'tick bài đầu tiên để bắt đầu')+'</small></div>'; };
      sumKey();
      // Nút bật nhắc giờ đăng (Quỳnh 04/12): Web Push dùng lại hạ tầng có sẵn (api/push-subscribe, app 'hieukenh'). Trên iPhone chỉ chạy khi đã "Thêm vào Màn hình chính".
      if(!CTX.demo){ var nb=el('div','kvnoti'); root.insertBefore(nb,h2Hom);
        var VK='BNTlCve7JFY6nki3SBjlPAQVsmOD68oTIvSDMP1VkNe-jWtCPQuPUY4xz2SisvwpU3IWo_ciiGTMxoLJq42QzkE', base=(window.LT_BASE||'/lotrinh90ngay/');
        var u8=function(b){ var p='='.repeat((4-b.length%4)%4), r=(b+p).replace(/-/g,'+').replace(/_/g,'/'), raw=atob(r), a=new Uint8Array(raw.length); for(var i=0;i<raw.length;i++) a[i]=raw.charCodeAt(i); return a; };
        var post=function(path,body){ return fetch(base+'api/'+path,{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+sbToken()},body:JSON.stringify(body)}).then(function(r){ if(!r.ok) throw new Error('Chưa lưu được, thử lại.'); }); };
        var ve=function(on,msg){ var ok=!!(window.PushManager&&navigator.serviceWorker&&window.Notification);
          if(!ok){ nb.innerHTML='<span>🔔 Muốn được nhắc giờ đăng? Cài app lên màn hình chính trước (hướng dẫn ở đầu trang), rồi mở app và bật nhắc.</span>'; return; }
          nb.innerHTML='<span>🔔 '+(msg||(on?'Đã bật nhắc giờ đăng trên máy này.':'Nhắc mình khi sắp đến giờ đăng bài.'))+'</span><button type="button" class="kvx">'+(on?'Tắt':'Bật nhắc')+'</button>';
          nb.querySelector('button').onclick=function(){ var bt=this; bt.disabled=true;
            (on?navigator.serviceWorker.ready.then(function(reg){ return reg.pushManager.getSubscription().then(function(sub){ if(!sub) return; return post('push-unsubscribe',{endpoint:sub.endpoint}).then(function(){ return sub.unsubscribe(); }); }); }).then(function(){ ve(false); })
              :Notification.requestPermission().then(function(pm){ if(pm!=='granted') throw new Error('Bạn chưa cho phép thông báo. Vào cài đặt điện thoại để bật lại.'); return navigator.serviceWorker.ready; })
                .then(function(reg){ return reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VK)}); })
                .then(function(sub){ var j=sub.toJSON(); j.app='hieukenh'; return post('push-subscribe',j); }).then(function(){ ve(true); }))
            .catch(function(e){ ve(on,(e&&e.message)||'Chưa bật được, thử lại.'); }); }; };
        if(window.PushManager&&navigator.serviceWorker&&window.Notification){ navigator.serviceWorker.ready.then(function(reg){ return reg.pushManager.getSubscription(); }).then(function(sub){ ve(!!sub); },function(){ ve(false); }); } else ve(false); }
    }
    list.forEach(function(g){
      var pk=DC.filter(function(x){ return x.ngay===today&&x.gio===g; })[0], b=baiHom.filter(function(x){ return x.gio===g; })[0], x=pk||b, m=(b&&typeof b.mau==='object'&&b.mau)||{}, ds=(b&&b.diem)||{};
      var lo=/^(kt|ch|bc|ban)$/.test(x.loai)?x.loai:'kt';
      var c=el('div','kvcard'+(done[g]?' hndone':'')); c.style.padding='14px'; c.style.margin='0 0 12px'; c.style.borderLeft='5px solid '+(pk?'#16A34A':'#F59E0B');
      var h='<div class="hndau"><span class="hngio">'+esc(g)+'</span><span class="hndg">'+esc(x.dang||'')+'</span><label class="hnxong"><input type="checkbox" '+(done[g]?'checked':'')+'> Đã đăng</label></div>';
      h+='<div class="hncd" style="margin:6px 0 4px">'+esc(pk?cauMo(pk.noi_dung):(x.chude||''))+'</div><div class="hnphu"><span class="hntag '+lo+'" style="margin:0">'+NAME[lo]+'</span>'+(pk?'<span class="hnnhan ok">✓ Bạn đã chọn</span>':'<span class="hnnhan">Bài gợi ý</span>')+(x.nganh?'<span class="kvmo" style="margin:0">'+esc(x.nganh)+'</span>':'')+'</div>';
      // bài không ghi ngách thì mượn ngách của bài khác cùng ngày (03/12: 2 bài Chữ thuần của chị Hạnh không có ngách)
      var ngDu=(baiHom.concat(DC).filter(function(y){ return y&&y.nganh; })[0]||{}).nganh;
      var HT=hashtagCua(x.hashtag?x:(b&&b.hashtag?b:x), ngDu), coHT=HT&&String(x.noi_dung||'').indexOf('#')<0&&!/nền màu/i.test(x.dang||''), CT=x.cmt_tiep||(b&&b.cmt_tiep)||cmtCua(x.noi_dung)||(laChuoiCmt(x.ghim||(b&&b.ghim))?(x.ghim||b.ghim):'');
      // Bài chữ nền màu và bài chữ có cách làm ở bình luận thì không gắn hashtag (Quỳnh chốt 16/12/2026).
      if(/nền màu|ngắn gắt|cách làm ở bình luận/i.test(x.dang||'')||(CT&&/chữ|text/i.test(x.dang||'')&&!/reel|video|ảnh/i.test(x.dang||''))){ HT=''; coHT=false; }
      var LKS=(x.links&&x.links.length?x.links:(b&&b.links)||[]).filter(function(l){ return l&&l.moi; });
      var soBL=tachCmt(CT).length+(x.ghim&&x.ghim!==CT?1:0)+LKS.length;
      h+='<div class="hntxt" style="background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px"></div>'+(HT?'<div class="hnht" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:6px"><span class="hnhtx" style="color:#1D4ED8;font-weight:700;font-size:14.5px"></span><button class="kvx hnhtb" type="button" style="margin:0">Chép hashtag</button></div>':'');
      h+='<div class="hnhanh"><button class="hnbtn hncp" type="button">📋 Sao chép bài</button><button class="hnbtn hntd" type="button" style="background:#15803D"></button></div><div class="kvmo hntdm" style="margin:4px 0 0"></div>';
      h+='<details class="hnmuc hnphuviec"><summary>⋯ Tuỳ chọn</summary><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">'+(pk?'<button class="kvx hnbo" type="button" style="margin:0">🗑 Bỏ chọn</button>':'<button class="kvx hnlich" type="button" style="margin:0">🔄 Chọn bài khác ở Lịch</button>')+'<button class="kvx hnbl" type="button" style="margin:0"></button></div></details>';
      h+='<details class="hnmuc"><summary>💬 Đăng xong dán bình luận'+(soBL?' ('+soBL+')':'')+'</summary><div class="hncmt"></div>'+(x.ghim&&x.ghim!==CT?ghimHtml(x.ghim):'')+linksHtml(LKS)+'</details>';
      h+='<details class="hnmuc"><summary>📎 Ảnh/video đăng kèm</summary><div class="hntep" style="margin-top:8px"></div></details>';
      h+=lamHtml(x.lam||(b&&b.lam));
      if(m.kenh||(b&&(b.hoc_duoc||[]).length)) h+='<details style="margin-top:8px"><summary>Học công thức từ bài mẫu</summary><div class="hnbox" style="margin-top:6px">'+(m.kenh?'<div><a href="'+esc(safeUrl(m.link))+'" target="_blank" rel="noopener noreferrer">'+esc(m.kenh)+' ↗</a> <span class="hnnums"><b>'+esc(m.thich)+'</b> thích · <b>'+esc(m.binh)+'</b> bình luận · <b>'+esc(m.chia)+'</b> chia sẻ</span></div>':'')+(b&&b.cong_thuc?'<div class="hnct" style="margin-top:4px">'+esc(b.cong_thuc)+'</div>':'')+'<ul style="margin-top:6px">'+((b&&b.hoc_duoc)||[]).map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul>'+(ds.tong?'<div class="hnscore"><span>Điểm '+esc(ds.tong)+'/16</span><span>Mùi AI: '+esc(ds.mui_ai)+'</span><span>Kiểm chứng: '+esc(ds.kiem_chung)+'</span></div>':'')+'</div></details>';
      c.innerHTML=h; var tx=c.querySelector('.hntxt'); tx.textContent=x.noi_dung||''; thuGon(tx);
      // Thu gọn từng bài (Quỳnh 04/12 "thử xem"): dòng đầu chỉ có giờ, dạng, tên bài, ô Đã đăng; bấm "Xem bài và cách làm" mới mở nội dung.
      // Bài kế tiếp (chưa tick, giờ gần nhất) tự mở sẵn.
      (function(){ var dt=el('div','kvthan'); var nx=tx; while(nx){ var nn=nx.nextSibling; dt.appendChild(nx); nx=nn; } c.appendChild(dt);
        var mo=(sumKey&&!done[g]&&!c.parentNode&&list.filter(function(q){ return !done[q]&&gioSo(q)>=(now.getHours()*60+now.getMinutes()); })[0]===g)||false;
        var tg=el('button','kvtg'); tg.type='button'; var set=function(on){ dt.style.display=on?'block':'none'; tg.textContent=on?'▴ Thu gọn':'▾ Xem bài và cách làm'; }; set(mo||(sumKey&&list.filter(function(q){ return !done[q]; })[0]===g));
        tg.onclick=function(){ set(dt.style.display==='none'); }; c.insertBefore(tg,dt); })();
      // Sao chép bài kèm luôn hashtag ở cuối, học viên dán một lần là đủ
      c.querySelector('.hncp').onclick=function(){ copyBtn(this, (x.noi_dung||'')+(coHT?'\n\n'+HT:''), tx); };
      // Chữ thuần chỉ 5-7 dòng, phần sau đăng ở bình luận đầu (Quỳnh 03/12)
      var bx=cmtBox(CT); if(bx) c.querySelector('.hncmt').appendChild(bx);
      var hx=c.querySelector('.hnhtx'); if(hx){ hx.textContent=HT; c.querySelector('.hnhtb').onclick=function(){ copyBtn(this, HT, hx); }; }
      var lktx=c.querySelectorAll('.hnlktx'); LKS.forEach(function(l,k){ if(lktx[k]) lktx[k].textContent=l.moi; });
      Array.prototype.forEach.call(c.querySelectorAll('.hnlk'),function(bt){ var k=+bt.getAttribute('data-k'); bt.onclick=function(){ copyBtn(bt, LKS[k].moi, lktx[k]); }; });
      tepBox(c, today, g);
      if(/nền màu/i.test(x.dang||'')){ var mn=el('div','kvmo','🎨 Mở bài chữ nền màu gần nhất trên trang của bạn, xem đang dùng màu gì thì chọn đúng màu đó.'); mn.style.margin='6px 0 0'; var bm=c.querySelector('.hntdm'); if(bm) bm.parentNode.insertBefore(mn,bm.nextSibling); }
    nutTuDong(c, {id:today+'|'+g, ngay:today, gio:g, dang:x.dang||'', chude:x.chude||'', noi_dung:x.noi_dung||'', ghim:x.ghim||'', cmt_tiep:CT, binh_luan_sau:x.binh_luan_sau||(b&&b.binh_luan_sau)||[], hashtag:coHT?HT:'', links:LKS.map(function(l){ return l.moi; })});
      var bo=c.querySelector('.hnbo'); if(bo) bo.onclick=function(){ boChon(pk,bo); };
      var li=c.querySelector('.hnlich'); if(li) li.onclick=function(){ if(CTX.go){ CTX.go('lich'); try{ window.scrollTo(0,0); }catch(e){} } };
      c.querySelector('input').onchange=function(e){ done[g]=e.target.checked; try{ localStorage.setItem(key,JSON.stringify(done)); }catch(z){} c.classList.toggle('hndone',done[g]); if(sumKey) sumKey(); };
      root.appendChild(c);
    });
    return list.length; }
    // Ba nút Hôm qua / Hôm nay / Ngày mai (Quỳnh 16/12: "thiết kế lại cho dễ nhìn, có bài ngày mai và hôm qua nữa").
    var bar=el('div','kvseg hnngay'), hop={}, nut={}, soBai={}, THUN=['CN','T2','T3','T4','T5','T6','T7']; root.appendChild(bar);
    function doi(k){ hnChon=k; Object.keys(hop).forEach(function(q){ hop[q].style.display=q===k?'block':'none'; nut[q].className=q===k?'on':''; }); }
    [['qua','Hôm qua',-1],['nay','Hôm nay',0],['mai','Ngày mai',1]].forEach(function(o){
      var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+o[2]), box=el('div'); hop[o[0]]=box; root.appendChild(box);
      soBai[o[0]]=veNgay(isoL(d), d, o[1], o[0]==='nay', box);
      var bt=el('button','',o[1]+'<small>'+THUN[d.getDay()]+' '+d.getDate()+'/'+(d.getMonth()+1)+' · '+soBai[o[0]]+' bài</small>'); bt.type='button'; bt.onclick=function(){ doi(o[0]); }; nut[o[0]]=bt; bar.appendChild(bt); });
    doi(hnChon||(!soBai.nay&&soBai.mai?'mai':'nay'));
    var daVe=isoL(new Date(now.getFullYear(),now.getMonth(),now.getDate()+(soBai.mai?1:0)));
    var sau=DC.filter(function(x){ return x.ngay>daVe; }).sort(function(a,b){ return a.ngay===b.ngay?gioSo(a.gio)-gioSo(b.gio):(a.ngay<b.ngay?-1:1); });
    if(sau.length){ var dt=el('details','kvcard'); dt.style.padding='10px 14px'; dt.innerHTML='<summary style="font-weight:800">Bài đã chọn cho những ngày tới ('+sau.length+')</summary>';
      sau.forEach(function(x){ var r=el('div'); r.style.cssText='display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--line);padding:8px 0';
        var nd=x.ngay.split('-'); r.innerHTML='<b style="min-width:120px">'+esc(x.thu||'')+' '+esc(nd[2]+'/'+nd[1])+' · '+esc(x.gio)+'</b><span style="flex:1;min-width:180px">'+esc(String(x.noi_dung||x.chude||'').split('\n')[0])+'</span><button class="kvx" type="button">🗑 Bỏ chọn</button>';
        var bt=r.querySelector('button'); bt.onclick=function(){ boChon(x,bt); }; dt.appendChild(r); });
      root.appendChild(dt); }
    if(D.du_phong && D.du_phong.length && dn>=isoL(new Date())) root.appendChild(el('p','kvmo','Bài viral dự phòng cho ngày mai: '+D.du_phong.map(function(x){return '<a href="'+esc(safeUrl(x.link))+'" target="_blank" rel="noopener noreferrer">'+esc(x.kenh)+'</a> ('+esc(x.thich)+' thích, '+esc(x.cong_thuc)+')';}).join(' · ')));
  }

  // Duyệt ngay trên trang (Quỳnh 03/12 hỏi "mục duyệt nằm ở đâu"): bấm Duyệt/Bỏ/Sửa ở từng dòng, lưu thẳng bảng duyet-dang.
  // Lệnh 5 và lệnh 7 chỉ đăng dòng có trạng thái "Đã duyệt".
  // Lấy bản mới nhất trên máy chủ rồi mới áp thay đổi (Quỳnh 03/12: lưu xong quay lại thấy như chưa lưu). Trang mở lâu,
  // mở 2 tab, hay lịch tự chạy của lệnh 7 vừa ghi thêm dòng mới thì lần bấm sau không đè mất dữ liệu của nhau.
  function capNhatDuyet(apply, done){ var tok=sbToken(); if(!tok){ done((CTX&&CTX.demo?DEMO_MSG:'Phiên đăng nhập hết hạn, tải lại trang rồi bấm lại.')); return; }
    var base=window.LT_BASE||'/lotrinh90ngay/';
    fetch(base+'api/lo-trinh-content?slug='+encodeURIComponent(window.LT_SLUG||''),{headers:{Authorization:'Bearer '+tok},cache:'no-store'})
      .then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; })
      .then(function(j){ var moi=j&&j.pages&&j.pages['duyet-dang']&&j.pages['duyet-dang'].data; var data=moi||(CTX.pages['duyet-dang']&&CTX.pages['duyet-dang'].data)||(j&&j.pages?{muc:[]}:null); if(!data){ done('Chưa lấy được dữ liệu, thử lại.'); return; }
        apply(data);
        fetch(base+'api/hieukenh-publish',{method:'POST',headers:{'content-type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({ten:CTX.name,slug:window.LT_SLUG||undefined,pages:{'duyet-dang':data}})})
          .then(function(r){ return r.json().then(function(x){ return {ok:r.ok,j:x}; }); })
          .then(function(x){ if(!x.ok){ done((x.j&&x.j.error)||'Chưa lưu được, thử lại.'); return; } CTX.pages['duyet-dang']={data:data,updated_at:new Date().toISOString()}; done(null); }, function(){ done('Mất mạng, thử lại.'); }); }); }
  // Quỳnh 10/12: tab Đăng tự động bị loạn. Học viên tự chọn bài ở "Bài hôm nay" (đăng tự động / trả lời bình luận),
  // lưu ở duyet-dang.hang_doi và duyet-dang.cai_dat_bl.{pham_vi,bai_chon}; lệnh 5 và lệnh 7 đọc đúng hai chỗ này.
  function ddData(){ return (CTX.pages['duyet-dang']&&CTX.pages['duyet-dang'].data)||{}; }
  function dongDau(s){ var d=String(s||'').split('\n').filter(function(x){ return x.trim(); })[0]||''; return d.length>90?d.slice(0,90)+'…':d; }
  function ngayNgan(iso){ var a=String(iso||'').split('-'); return iso===isoL(new Date())?'Hôm nay':(a.length===3?a[2]+'/'+a[1]:''); }
  function toiTab(k){ if(CTX.go){ CTX.go(k); try{ window.scrollTo(0,0); }catch(e){} } }
  // Ai xây Fanpage thì bài đăng tự động tự vào Fanpage (Quỳnh chốt 16/12/2026). Lấy theo lựa chọn loai_trang; chưa chọn thì suy từ ô cài đặt đã bật.
  function loaiTrang(D){ D=D||ddData(); if(D.loai_trang) return D.loai_trang; var a=D.cai_dat_dang||{}; if(a.fanpage&&a.fanpage.bat) return a.fb&&a.fb.bat?'ca-hai':'fanpage'; return 'ca-nhan'; }
  function chonLoaiTrang(root, D){
    var cur=loaiTrang(D), c=el('div','kvcard'); c.style.cssText='padding:10px 14px;margin:0 0 10px';
    c.innerHTML='<div style="font-weight:800;margin-bottom:6px">Bạn đang xây trang nào?</div><div style="display:flex;gap:6px;flex-wrap:wrap">'+[['ca-nhan','Trang cá nhân'],['fanpage','Fanpage'],['ca-hai','Cả hai']].map(function(o){ var on=cur===o[0]; return '<button type="button" class="kvx" data-k="'+o[0]+'" aria-pressed="'+on+'" style="margin:0'+(on?';background:#16A34A;color:#fff;border-color:#16A34A':'')+'">'+(on?'✓ ':'')+o[1]+'</button>'; }).join('')+'</div><div class="kvmo ltm" style="margin:4px 0 0"></div>';
    Array.prototype.forEach.call(c.querySelectorAll('button'),function(b){ b.onclick=function(){ var k=b.getAttribute('data-k'), m=c.querySelector('.ltm'); m.textContent='Đang lưu...';
      capNhatDuyet(function(data){ data.loai_trang=k; (data.hang_doi||[]).forEach(function(x){ if(/Đã đăng/i.test(txt(x.tt)||'')) return; var ds=(x.nen||['fb']).filter(function(q){ return q!=='fb'&&q!=='fanpage'; }); x.nen=(k==='ca-nhan'?['fb']:k==='fanpage'?['fanpage']:['fb','fanpage']).concat(ds); }); },
        function(err){ if(err){ m.textContent=err; m.style.color='#B91C1C'; return; } nenCur=k==='fanpage'?'fanpage':'fb'; toiTabGiu('duyet-dang'); }); }; });
    root.appendChild(c); }
  function quaGio(x){ var m=/(\d{1,2})\s*h\s*(\d{0,2})/.exec(String(x.gio||'')), now=new Date(), nay=isoL(now); if(x.ngay<nay) return true; return x.ngay===nay&&!!m&&(now.getHours()*60+now.getMinutes())>(+m[1]*60+(+m[2]||0)); }
  function nutTuDong(c, bai){
    var box=c.querySelector('.hntd'), bl=c.querySelector('.hnbl'), note=c.querySelector('.hntdm');
    function co(){ return (ddData().hang_doi||[]).filter(function(x){ return x.id===bai.id; })[0]; }
    function coBL(){ return (((ddData().cai_dat_bl||{}).bai_chon)||[]).some(function(x){ return x.id===bai.id; }); }
    function loi(t){ note.textContent=t; note.style.color='#B91C1C'; }
    // Bài đã vào đăng tự động phải khác hẳn nút chưa bấm, để không bấm 2 lần (Quỳnh chốt 16/12/2026).
    function ve(){ var x=co(), xong=x&&/Đã đăng/i.test(txt(x.tt)||''), tre=x&&!xong&&quaGio(x);
      box.textContent=!x?'🤖 Đăng tự động bài này':xong?'✅ Đã đăng rồi · Xem ›':tre?'⏰ Đã duyệt, quá giờ nên đăng bù · Xem ›':'✅ Đã duyệt, chờ Claude đăng · Xem ›';
      box.style.background=!x?'#15803D':tre?'#FEF3C7':'#E5E7EB'; box.style.color=!x?'#fff':tre?'#92400E':'#374151'; bl.textContent=coBL()?'✓ Claude trả lời bình luận bài này':'💬 Trả lời bình luận tự động'; }
    ve();
    box.onclick=function(){
      var cu=co(); if(cu){ nenCur=(cu.nen||['fb'])[0]; toiTab('duyet-dang'); return; }
      var all=ddData().cai_dat_dang||{}, video=/reel|video/i.test(bai.dang||''), nen=(video?['fb','fanpage','tiktok','youtube']:['fb','fanpage']).filter(function(k){ return all[k]&&all[k].bat; });
      var lt=loaiTrang(); if(lt!=='ca-nhan') nen=(lt==='fanpage'?['fanpage']:['fb','fanpage']).concat(nen.filter(function(k){ return k!=='fb'&&k!=='fanpage'; }));
      if(!nen.length) nen=['fb'];
      var m={}; Object.keys(bai).forEach(function(k){ m[k]=bai[k]; }); m.nen=nen; m.tt={t:'Đã duyệt',c:'ok'};
      box.disabled=true; box.textContent='Đang đưa sang...';
      capNhatDuyet(function(data){ data.hang_doi=(data.hang_doi||[]).filter(function(x){ return x.id!==m.id; }); data.hang_doi.push(m); },
        function(err){ box.disabled=false; if(err){ ve(); loi(err); return; } nenCur=nen[0]; toiTab('duyet-dang'); }); };
    bl.onclick=function(){
      var bo=coBL(); bl.disabled=true; bl.textContent='Đang lưu...';
      capNhatDuyet(function(data){ var cd=data.cai_dat_bl||{}; cd.bai_chon=(cd.bai_chon||[]).filter(function(x){ return x.id!==bai.id; }); if(!bo){ cd.bai_chon.push({id:bai.id,ngay:bai.ngay,gio:bai.gio,ten:dongDau(bai.noi_dung||bai.chude)}); cd.pham_vi='chon'; } data.cai_dat_bl=cd; },
        function(err){ bl.disabled=false; ve(); if(err){ loi(err); return; } note.style.color='#15803D'; note.innerHTML=bo?'Đã bỏ khỏi danh sách trả lời bình luận.':'Claude chỉ trả lời bình luận những bài bạn chọn. Xem danh sách ở mục <b>Bình luận</b>.'; }); };
  }
  function theHangDoi(x, n){
    var daDang=/Đã đăng/i.test(txt(x.tt)||''), qua=!daDang&&quaGio(x);
    var c=el('div','kvcard'); c.style.cssText='padding:12px 14px;margin:0 0 10px;border-left:5px solid '+(daDang?'#94A3B8':qua?'#F59E0B':'#16A34A');
    c.innerHTML='<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b style="font-size:17px">'+esc(ngayNgan(x.ngay))+' · '+esc(x.gio)+'</b><span class="kvmo" style="margin:0">'+esc(x.dang||'')+'</span><span class="kvb '+(daDang?'ok':qua?'warn':'ok')+'" style="margin-left:auto">'+(daDang?'✓ Đã đăng':qua?(x.ngay<isoL(new Date())?'Quá ngày, chưa đăng':'Quá giờ, sẽ đăng bù'):'Chờ Claude đăng')+'</span></div>'+
      '<div style="font-size:16px;font-weight:700;margin:6px 0">'+esc(dongDau(x.noi_dung||x.chude))+'</div>'+
      ''+(function(){ var so=[]; if(x.cmt_tiep) so.push('phần đọc tiếp'); if((x.binh_luan_sau||[]).length) so.push(x.binh_luan_sau.length+' bình luận sau bài'); if(x.ghim&&x.ghim!==x.cmt_tiep) so.push('bình luận ghim'); if((x.links||[]).length) so.push(x.links.length+' bình luận link'); return so.length?'<div class="kvmo" style="margin:0 0 6px">💬 Claude đăng kèm: '+esc(so.join(', '))+'</div>':''; })()+'<details><summary style="font-size:15px">Xem cả bài</summary><div style="white-space:pre-line;font-size:15.5px;margin-top:6px">'+esc(x.noi_dung||'')+'</div></details>'+
      (daDang?'':'<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px"><span style="font-size:14px;font-weight:700">Đăng lên:</span>'+NEN.filter(function(q){ return (q.k!=='tiktok'&&q.k!=='youtube')||/reel|video/i.test(x.dang||''); }).map(function(q){ var on=(x.nen||[]).indexOf(q.k)>=0; return '<button type="button" class="kvx hdn" data-k="'+q.k+'" aria-pressed="'+on+'" style="margin:0'+(on?';background:#16A34A;color:#fff;border-color:#16A34A':'')+'">'+(on?'✓ ':'')+esc(q.ten.replace(/^\S+\s/,''))+'</button>'; }).join('')+'<button type="button" class="kvx hdbo" style="margin:0 0 0 auto">🗑 Bỏ</button></div>')+'<div class="kvmo hdm" style="margin:4px 0 0"></div>';
    function luu(bt, f){ var m=c.querySelector('.hdm'); bt.disabled=true; m.textContent='Đang lưu...';
      capNhatDuyet(function(data){ data.hang_doi=data.hang_doi||[]; f(data); }, function(err){ bt.disabled=false; if(err){ m.textContent=err; m.style.color='#B91C1C'; return; } toiTabGiu('duyet-dang'); }); }
    Array.prototype.forEach.call(c.querySelectorAll('.hdn'),function(b){ b.onclick=function(){ var k=b.getAttribute('data-k'), ds=(x.nen||[]).slice(), i=ds.indexOf(k); if(i>=0){ if(ds.length===1){ c.querySelector('.hdm').textContent='Bài cần ít nhất 1 nơi đăng. Không muốn đăng nữa thì bấm Bỏ.'; return; } ds.splice(i,1); } else ds.push(k);
      luu(b,function(data){ data.hang_doi.forEach(function(y){ if(y.id===x.id) y.nen=ds; }); if(ds.indexOf(nenCur)<0) nenCur=ds[0]; }); }; });
    var bo=c.querySelector('.hdbo'); if(bo) bo.onclick=function(){ luu(bo,function(data){ data.hang_doi=data.hang_doi.filter(function(y){ return y.id!==x.id; }); }); };
    return c; }
  // Vẽ lại tab đang đứng mà không nhảy lên đầu trang
  function toiTabGiu(k){ var y=window.pageYOffset; if(CTX.go) CTX.go(k); try{ window.scrollTo(0,y); }catch(e){} }
  function caiBaiBL(root, D){
    var cd=D.cai_dat_bl||{}, chon=cd.bai_chon||[], pv=cd.pham_vi==='chon'?'chon':'tat_ca';
    var c=el('div','kvcard'); c.style.cssText='padding:12px 14px;margin:0 0 10px';
    var tu=isoL(new Date(Date.now()-7*864e5)), thay={}, ds=[];
    function them(x){ if(!x||!x.id||thay[x.id]) return; thay[x.id]=1; ds.push(x); }
    chon.forEach(them);
    var hn=(CTX.pages['hom-nay']&&CTX.pages['hom-nay'].data)||{};
    (D.hang_doi||[]).concat(hn.da_chon||[]).forEach(function(x){ if(x.ngay>=tu) them({id:x.ngay+'|'+x.gio,ngay:x.ngay,gio:x.gio,ten:dongDau(x.noi_dung||x.chude)}); });
    ds.sort(function(a,b){ return String(b.ngay||'9').localeCompare(String(a.ngay||'9'))||gioSo(b.gio||'0h')-gioSo(a.gio||'0h'); });
    function dangChon(id){ return chon.some(function(y){ return y.id===id; }); }
    function dong(x){ return '<label style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line);font-size:15.5px"><input type="checkbox" class="blb" data-id="'+esc(x.id)+'"'+(dangChon(x.id)?' checked':'')+' style="width:20px;height:20px;flex:none;margin-top:2px"><span style="min-width:0;overflow-wrap:anywhere">'+(x.ngay?'<b>'+esc(ngayNgan(x.ngay))+' · '+esc(x.gio)+'</b> ':'')+esc(x.ten||x.link||'')+'</span></label>'; }
    c.innerHTML='<div style="font-weight:800;color:var(--brand);margin-bottom:6px">📌 Claude trả lời bình luận bài nào?</div>'+
      '<label style="display:block;margin:4px 0"><input type="radio" name="blpv" value="tat_ca"'+(pv==='tat_ca'?' checked':'')+'> Tất cả bài của mình</label>'+
      '<label style="display:block;margin:4px 0"><input type="radio" name="blpv" value="chon"'+(pv==='chon'?' checked':'')+'> Chỉ bài mình chọn'+(pv==='chon'?' ('+chon.length+' bài)':'')+'</label>'+
      (pv==='chon'?(chon.length?'':'<div class="kvmo" style="color:#B45309;margin:4px 0">Chưa chọn bài nào, Claude sẽ không trả lời bài nào.</div>')+
        '<div style="margin-top:6px">'+ds.slice(0,5).map(dong).join('')+(ds.length>5?'<details><summary style="font-size:15px">Xem thêm '+(ds.length-5)+' bài</summary>'+ds.slice(5).map(dong).join('')+'</details>':'')+'</div>'+
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><input class="bllink" placeholder="Bài khác: dán link bài vào đây" style="font:inherit;font-size:16px;border:1px solid var(--line);border-radius:8px;padding:6px 10px;flex:1;min-width:200px"><button type="button" class="hnbtn blthem">Thêm</button></div>':'')+
      '<div class="kvmo blm" style="margin:6px 0 0"></div>';
    function luu(f){ var m=c.querySelector('.blm'); m.textContent='Đang lưu...'; m.style.color='';
      capNhatDuyet(function(data){ var a=data.cai_dat_bl||{}; a.bai_chon=a.bai_chon||[]; f(a); data.cai_dat_bl=a; }, function(err){ if(err){ m.textContent=err; m.style.color='#B91C1C'; return; } toiTabGiu('binh-luan'); }); }
    Array.prototype.forEach.call(c.querySelectorAll('input[name=blpv]'),function(r){ r.onchange=function(){ luu(function(a){ a.pham_vi=r.value; }); }; });
    Array.prototype.forEach.call(c.querySelectorAll('.blb'),function(b){ b.onchange=function(){ var id=b.getAttribute('data-id'), x=ds.filter(function(y){ return y.id===id; })[0]; luu(function(a){ a.bai_chon=a.bai_chon.filter(function(y){ return y.id!==id; }); if(b.checked) a.bai_chon.push(x); }); }; });
    var th=c.querySelector('.blthem'); if(th) th.onclick=function(){ var v=c.querySelector('.bllink').value.trim(); if(!/^https:\/\/\S+$/.test(v)){ var m=c.querySelector('.blm'); m.textContent='Link cần bắt đầu bằng https://'; m.style.color='#B91C1C'; return; } luu(function(a){ a.bai_chon=a.bai_chon.filter(function(y){ return y.id!==v; }); a.bai_chon.push({id:v,link:v,ten:v}); }); };
    root.appendChild(c); }
  function khoaDong(r){ var o={}; Object.keys(r).forEach(function(k){ if(k!=='tt'&&k!=='tl') o[k]=r[k]; }); return JSON.stringify(o); }
  function laBL(m){ return /^Bình luận/i.test(m.tieu||''); }
  // 4 mục con của tab Đăng tự động. Mục cũ chưa có `nen` là bài Facebook cá nhân (bảng của học viên đẩy trước 04/12).
  var NEN=[
    {k:'fb',ten:'📘 FB cá nhân',noi:'Facebook',mo:'Claude chỉ đăng bài bạn đã chọn, kèm ảnh/video bạn tải lên ở tab Bài hôm nay. Trang cá nhân không hẹn giờ được nên Claude đăng theo đợt, tối đa 3 bài một đợt.'},
    {k:'fanpage',ten:'🏳️ Fanpage',noi:'Fanpage',mo:'Claude hẹn giờ bài trên Fanpage bằng Meta Business Suite (Lên lịch), cả lô một lần. Bài lấy từ bài hôm nay hoặc đăng lại bài trang cá nhân đã chạy tốt, theo cài đặt dưới đây.'},
    {k:'tiktok',ten:'🎵 TikTok',noi:'TikTok',mo:'Claude đăng lại Reel đã lên Facebook sang TikTok: kiểm tra video đã có trên TikTok chưa, tải video, viết mô tả và hashtag riêng cho TikTok, rồi hẹn giờ trong TikTok Studio.'},
    {k:'youtube',ten:'▶️ YouTube',noi:'YouTube',mo:'Claude đăng lại Reel đã lên Facebook sang YouTube Shorts: kiểm tra trùng, tải video, viết tiêu đề hấp dẫn, mô tả chuẩn tìm kiếm, hashtag, chọn ảnh bìa, rồi hẹn giờ trong YouTube Studio. Video dài trên 3 phút không đăng Shorts, để riêng chờ dựng thành video ngang.'}
  ];
  var nenCur='fb';
  function nenCua(m){ var n=String(m.nen||'fb'); return NEN.some(function(x){ return x.k===n; })?n:'fb'; }
  // Cài đặt từng nền tảng (Quỳnh 04/12): lưu ở duyet-dang.cai_dat_dang[nen]. Lệnh 5 đọc ở đây, không hỏi lại học viên.
  function caiDatDang(root, D, n){
    var all=D.cai_dat_dang||{}, cd=all[n.k]||{}, c=el('div','kvcard'); c.style.cssText='padding:12px 14px;margin:0 0 10px';
    var lai=n.k==='tiktok'||n.k==='youtube', GIO={fb:'theo giờ vàng trong lịch',fanpage:'theo giờ vàng trong lịch',tiktok:'12h, 20h',youtube:'7h30, 20h'};
    var NGUON={hom_nay:'Bài hôm nay (giống trang cá nhân)',lai_tot:'Đăng lại bài trang cá nhân đã chạy tốt',ca_hai:'Cả hai'};
    var ip='font:inherit;font-size:14px;border:1px solid var(--line);border-radius:8px;padding:3px 8px';
    function tomTat(moiLuu){
      var li=[];
      li.push('<li><b>Trạng thái:</b> '+(cd.bat?'Đang bật':'Đang tắt, Claude không đăng gì lên '+esc(n.noi))+'</li>');
      if(cd.bat){
        if(n.k!=='fb') li.push('<li><b>Kênh:</b> '+(cd.link?'<a href="'+esc(safeUrl(cd.link))+'" target="_blank" rel="noopener noreferrer">'+esc(cd.link)+' ↗</a>':'chưa ghi link')+'</li>');
        li.push('<li><b>Duyệt:</b> '+(cd.tu_dong?'Tự đăng luôn, không cần duyệt từng bài':'Soạn sẵn, mình bấm Duyệt rồi Claude mới đăng')+'</li>');
        if(lai||n.k==='fanpage') li.push('<li><b>Số bài mỗi ngày:</b> '+esc(cd.so||'2')+' · <b>Giờ:</b> '+esc(cd.gio||GIO[n.k])+'</li>');
        if(n.k==='fanpage') li.push('<li><b>Lấy bài từ:</b> '+esc(NGUON[cd.nguon||'hom_nay']||'')+'</li>');
        if(lai) li.push('<li><b>Chọn video:</b> '+(cd.ngoi_noi?'Chỉ Reel có mình ngồi nói':'Mọi Reel đã đăng Facebook')+'</li>');
        if(lai) li.push('<li><b>Dọn máy:</b> '+(cd.xoa===false?'Giữ file video':'Video đã lên cả TikTok và YouTube thì bỏ file vào Thùng rác')+'</li>');
        if(cd.lan_cuoi) li.push('<li><b>Lần chạy gần nhất:</b> '+esc(cd.lan_cuoi)+(cd.lan_toi?' · lần tới khoảng '+esc(cd.lan_toi):'')+'</li>');
      }
      c.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><div style="font-weight:800;color:var(--brand)">⚙️ Cài đặt đăng '+esc(n.noi)+'</div>'+(all[n.k]?'<span class="kvb '+(cd.bat?'ok':'warn')+'">'+(moiLuu?'✓ Đã lưu lúc '+moiLuu:(cd.bat?'Đang bật':'Đang tắt'))+'</span>':'')+'</div><ul style="margin:8px 0 0;padding-left:20px;font-size:15px;line-height:1.6">'+li.join('')+'</ul><button type="button" class="kvx" style="margin-top:8px">✏️ Sửa cài đặt</button>';
      c.querySelector('button').onclick=form; }
    function form(){
      var h='<div style="font-weight:800;color:var(--brand);margin-bottom:6px">⚙️ Cài đặt đăng '+esc(n.noi)+'</div>'+
        '<label style="display:block;margin:4px 0;font-weight:700"><input type="checkbox" class="cdbat"'+(cd.bat?' checked':'')+'> Cho Claude đăng lên '+esc(n.noi)+' của mình</label>';
      if(n.k!=='fb') h+='<div style="margin:6px 0">Link '+esc(n.noi)+' của bạn: <input class="cdlink" value="'+esc(cd.link||'')+'" placeholder="https://..." style="'+ip+';width:min(100%,360px)"></div>';
      h+='<label style="display:block;margin:4px 0"><input type="radio" name="cdtd'+n.k+'" value="duyet"'+(cd.tu_dong?'':' checked')+'> Soạn sẵn, mình duyệt rồi mới đăng</label>'+
        '<label style="display:block;margin:4px 0"><input type="radio" name="cdtd'+n.k+'" value="tu"'+(cd.tu_dong?' checked':'')+'> Tự đăng luôn, không cần duyệt từng bài</label>';
      if(lai||n.k==='fanpage') h+='<div style="margin:8px 0 4px">Số bài mỗi ngày: <select class="cdso" style="'+ip+'">'+['1','2','3'].map(function(v){ return '<option'+(String(cd.so||'2')===v?' selected':'')+'>'+v+'</option>'; }).join('')+'</select> · Giờ đăng: <input class="cdgio" value="'+esc(cd.gio||GIO[n.k])+'" style="'+ip+';width:170px"></div>';
      if(n.k==='fanpage') h+='<div style="margin:8px 0 4px;font-weight:700">Lấy bài từ:</div>'+Object.keys(NGUON).map(function(v){ return '<label style="display:block;margin:3px 0"><input type="radio" name="cdng" value="'+v+'"'+((cd.nguon||'hom_nay')===v?' checked':'')+'> '+NGUON[v]+'</label>'; }).join('');
      if(lai) h+='<label style="display:block;margin:6px 0 2px"><input type="checkbox" class="cdnn"'+(cd.ngoi_noi?' checked':'')+'> Chỉ chọn Reel có mình ngồi nói</label>'+
        '<label style="display:block;margin:2px 0"><input type="checkbox" class="cdxoa"'+(cd.xoa===false?'':' checked')+'> Video đã lên cả TikTok và YouTube thì bỏ file trong máy vào Thùng rác cho nhẹ máy</label>';
      h+='<div class="kvmo" style="margin:8px 0 0">'+(lai?'Mở '+esc(n.noi)+' trong Chrome có Claude và đăng nhập sẵn. ':'')+'Lịch tự đăng chạy khi máy tính bật và đang mở app Claude. Đổi cài đặt xong, gõ <code>/hieukenh-5-dang-va-tuong-tac đặt lịch</code> một lần để Claude cài lại lịch. Gặp đăng xuất, xác minh hay cảnh báo, Claude dừng và báo bạn.</div><button type="button" class="hnbtn" style="margin-top:8px">Lưu cài đặt</button> <span class="kvmo cds" style="display:inline"></span>';
      c.innerHTML=h;
      c.querySelector('.hnbtn').onclick=function(){ var bt=this, q=function(s){ return c.querySelector(s); };
        var moi={bat:q('.cdbat').checked,tu_dong:q('input[name=cdtd'+n.k+']:checked').value==='tu',ngay:isoL(new Date())};
        if(q('.cdlink')) moi.link=q('.cdlink').value.trim();
        if(q('.cdso')){ moi.so=q('.cdso').value; moi.gio=q('.cdgio').value.trim(); }
        if(q('input[name=cdng]:checked')) moi.nguon=q('input[name=cdng]:checked').value;
        if(q('.cdnn')){ moi.ngoi_noi=q('.cdnn').checked; moi.xoa=q('.cdxoa').checked; }
        var m=q('.cds'); m.textContent='Đang lưu...'; bt.disabled=true;
        capNhatDuyet(function(data){ var a=data.cai_dat_dang||{}, cu=a[n.k]||{}; moi.lan_cuoi=cu.lan_cuoi||''; moi.lan_toi=cu.lan_toi||''; a[n.k]=moi; data.cai_dat_dang=a; },
          function(err){ bt.disabled=false; if(err){ m.textContent=err; m.style.color='#B91C1C'; return; } cd=moi; all[n.k]=moi; D.cai_dat_dang=all; var t=new Date(); tomTat(('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)); }); };
    }
    if(all[n.k]) tomTat(); else form();
    root.appendChild(c); }
  function renderDuyet(bl){ return function(root, D){
    if(!bl){
      var tat=(D.muc||[]).filter(function(m){ return !laBL(m); }), bar=el('div','kvseg');
      var hd=D.hang_doi||[];
      if(loaiTrang(D)==='fanpage'&&nenCur==='fb') nenCur='fanpage';
      chonLoaiTrang(root, D);
      var cuaNen=function(k){ return hd.filter(function(x){ return (x.nen||['fb']).indexOf(k)>=0; }).sort(function(a,b){ return a.ngay===b.ngay?gioSo(a.gio)-gioSo(b.gio):(a.ngay<b.ngay?-1:1); }); };
      var daDang=function(x){ return /Đã đăng/i.test(txt(x.tt)||''); };
      var choDuyet=function(ms){ return ms.filter(function(m){ return m.loai==='bang'; }).reduce(function(s,m){ return s+(m.hang||[]).filter(function(r){ return /Chờ duyệt/i.test(txt(r.tt)||''); }).length; },0); };
      NEN.forEach(function(n){ var dem=cuaNen(n.k).filter(function(x){ return !daDang(x); }).length;
        var b=el('button',n.k===nenCur?'on':'',esc(n.ten)+(dem?' <span class="kvb warn">'+dem+'</span>':'')); b.type='button'; b.onclick=function(){ nenCur=n.k; if(CTX.go) CTX.go('duyet-dang'); }; bar.appendChild(b); });
      root.appendChild(bar);
      var n=NEN.filter(function(x){ return x.k===nenCur; })[0]||NEN[0], mn=tat.filter(function(m){ return nenCua(m)===n.k; });
      var cd=(D.cai_dat_dang||{})[n.k]||{}, ds=cuaNen(n.k), cho=ds.filter(function(x){ return !daDang(x); }), xong=ds.filter(daDang);
      root.appendChild(el('h2','','Bài mình chọn đăng '+esc(n.noi)+(cho.length?' ('+cho.length+')':'')));
      if(cho.length&&!cd.bat) root.appendChild(el('div','kvcard','<b style="color:#B45309">⚠️ Tự đăng '+esc(n.noi)+' đang tắt.</b> Mở ô Cài đặt bên dưới và bật, Claude mới đăng.'));
      cho.forEach(function(x){ root.appendChild(theHangDoi(x,n)); });
      if(cho.length) root.appendChild(el('p','kvmo','Trong Claude chạy <code>/hieukenh-5-dang-va-tuong-tac</code> để đăng các bài này.'));
      else { var em=el('div','kvcard kvempty','<b>Chưa chọn bài nào.</b><br>Vào <b>Bài hôm nay</b>, bấm <b>🤖 Đăng tự động bài này</b> ở bài muốn đăng.<br><button type="button" class="hnbtn" style="margin-top:8px">Đến Bài hôm nay ›</button>'); em.querySelector('button').onclick=function(){ toiTab('hom-nay'); }; root.appendChild(em); }
      if(xong.length){ var dx=el('details','kvhelp','<summary>Đã đăng ('+xong.length+') ▾</summary>'); xong.slice(-20).reverse().forEach(function(x){ dx.appendChild(theHangDoi(x,n)); }); root.appendChild(dx); }
      var caiD=el('details','kvhelp','<summary>⚙️ Cài đặt đăng '+esc(n.noi)+': '+(cd.bat?'đang bật':'đang tắt')+' ▾</summary><p class="kvmo">'+esc(n.mo)+'</p>'); if(!cd.bat) caiD.open=true; root.appendChild(caiD);
      caiDatDang(caiD, D, n);
      if(mn.length){ var so=choDuyet(mn), cu=el('details','kvhelp','<summary>Bảng Claude soạn và số liệu'+(so?' ('+so+' dòng chờ duyệt)':'')+' ▾</summary>'); root.appendChild(cu);
        renderBang(cu, {phu:n.k==='fb'?D.phu:'', chips:n.k==='fb'?D.chips:[], muc:mn}, {duyet:true, tab:'duyet-dang', noiDang:n.noi}); }
      return;
    }
    var muc=(D.muc||[]).filter(function(m){ return bl?laBL(m):!laBL(m); });
    if(bl){ muc=muc.map(function(m){ var t=String(m.tieu||'').replace(/^Bình luận\s*:?\s*/i,''); return Object.assign({},m,{tieu:t.charAt(0).toUpperCase()+t.slice(1),goc:m.tieu}); }); }
    if(bl){ caiBaiBL(root, D); caiDatBL(root, D); }
    if(!muc.length){ root.appendChild(el('div','kvcard kvempty',bl?'<b>Chưa có bình luận nào cần trả lời.</b><br>Trong Claude, chạy lệnh <code>/hieukenh-7-binh-luan</code>.':'<b>Chưa có bài nào chờ duyệt.</b><br>Trong Claude, chạy lệnh <code>/hieukenh-5-dang-va-tuong-tac</code>.')); return; }
    root.appendChild(el('p','kvmo',bl?'Claude soạn sẵn mỗi người một câu. Bấm ✓ Duyệt, ✗ Bỏ hoặc ✏️ Sửa ở từng dòng; Claude chỉ đăng dòng Đã duyệt.':'Bấm ✓ Duyệt hoặc ✗ Bỏ ở từng bài. Claude chỉ đăng bài Đã duyệt, kèm ảnh/video bạn tải lên ở tab Bài hôm nay.'));
    renderBang(root, {phu:bl?'':D.phu, chips:bl?[]:D.chips, muc:muc}, {duyet:true, tab:bl?'binh-luan':'duyet-dang'}); }; }
  // Cài đặt trả lời bình luận (Quỳnh 03/12): tự trả lời không cần duyệt trong khung giờ, và có gửi thông tin sản phẩm khi trả lời không.
  // Lệnh 7 đọc duyet-dang.cai_dat_bl. Nhóm nhạy cảm (buồn, y tế, khiếu nại, tiền) vẫn luôn để học viên tự trả lời.
  function caiDatBL(root, D){
    var cd=D.cai_dat_bl||{}, c=el('div','kvcard'); c.style.cssText='padding:12px 14px;margin:0 0 6px';
    var CK={'0':'Chỉ khi mình gõ lệnh','1':'Mỗi 1 giờ','2':'Mỗi 2 giờ','3':'Mỗi 3 giờ','sau':'1 giờ sau mỗi bài đăng + 21h tối'}, SP={hoi:'Chỉ người hỏi mua, xin link',tu_khoa:'Bài có từ khoá mồi: gửi cho mọi người gõ đúng từ khoá',tat:'Không gửi'};
    function tomTat(moiLuu){ c.innerHTML='<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center"><div style="font-weight:800;color:var(--brand)">⚙️ Cách Claude trả lời bình luận</div><span class="kvb ok">'+(moiLuu?'✓ Đã lưu lúc '+moiLuu:'✓ Đã lưu')+'</span></div>'+
        '<ul style="margin:8px 0 0;padding-left:20px;font-size:15px;line-height:1.6"><li><b>Đăng trả lời:</b> '+(cd.tu_dong?'Tự trả lời luôn, không cần duyệt, trong khung giờ '+esc(cd.khung||''):'Soạn sẵn, mình duyệt rồi mới đăng')+'</li><li><b>Claude tự cập nhật:</b> '+esc(CK[String(cd.chu_ky||'2')]||'')+'</li><li><b>Gửi thông tin sản phẩm:</b> '+esc(SP[cd.gui_sp||'hoi']||'')+'</li>'+(cd.lan_cuoi?'<li><b>Lần cập nhật gần nhất:</b> '+esc(cd.lan_cuoi)+(cd.lan_toi?' · lần tới khoảng '+esc(cd.lan_toi):'')+'</li>':'')+'</ul>'+
        '<button type="button" class="kvx" style="margin-top:8px">✏️ Sửa cài đặt</button>';
      c.querySelector('button').onclick=form; }
    function form(){ c.innerHTML='<div style="font-weight:800;color:var(--brand);margin-bottom:6px">⚙️ Cách Claude trả lời bình luận</div>'+
      '<label style="display:block;margin:4px 0"><input type="radio" name="bltd" value="duyet"'+(cd.tu_dong?'':' checked')+'> Soạn sẵn, mình duyệt rồi mới đăng</label>'+
      '<label style="display:block;margin:4px 0"><input type="radio" name="bltd" value="tu"'+(cd.tu_dong?' checked':'')+'> Tự trả lời luôn, không cần duyệt, trong khung giờ: <input class="blk" value="'+esc(cd.khung||'7h-9h, 11h-13h, 19h-22h')+'" style="font:inherit;font-size:14px;border:1px solid var(--line);border-radius:8px;padding:2px 8px;width:220px"></label>'+
      '<div style="margin:8px 0 4px;font-weight:700">Claude tự đọc bình luận mới và soạn sẵn ở đây: <select class="blck" style="font:inherit;font-size:14px;border:1px solid var(--line);border-radius:8px;padding:2px 6px">'+[['0','Chỉ khi mình gõ lệnh'],['1','Mỗi 1 giờ'],['2','Mỗi 2 giờ'],['3','Mỗi 3 giờ'],['sau','1 giờ sau mỗi bài đăng + 21h tối']].map(function(o){ return '<option value="'+o[0]+'"'+(String(cd.chu_ky||'2')===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></div>'+
      (cd.lan_cuoi?'<div class="kvmo" style="margin:0 0 4px">Lần cập nhật gần nhất: '+esc(cd.lan_cuoi)+(cd.lan_toi?' · lần tới khoảng '+esc(cd.lan_toi):'')+'</div>':'')+
      '<div style="margin:8px 0 4px;font-weight:700">Gửi thông tin sản phẩm khi trả lời:</div>'+
      [['hoi','Chỉ người hỏi mua, xin link'],['tu_khoa','Bài có từ khoá mồi (vd bài xây kênh "comment KÊNH"): gửi cho mọi người gõ đúng từ khoá, người khác chỉ người hỏi'],['tat','Không gửi, chỉ trả lời cảm ơn']].map(function(o){ return '<label style="display:block;margin:3px 0"><input type="radio" name="blsp" value="'+o[0]+'"'+((cd.gui_sp||'hoi')===o[0]?' checked':'')+'> '+o[1]+'</label>'; }).join('')+
      '<div class="kvmo" style="margin:8px 0 0">Bình luận buồn, hỏi sức khoẻ, khiếu nại, hỏi chuyển khoản: Claude luôn để bạn tự trả lời. Lịch tự cập nhật chạy khi máy tính bật và đang mở app Claude; đổi chu kỳ xong, gõ <code>/hieukenh-7-binh-luan đặt lịch</code> một lần để Claude cài lại lịch.</div><button type="button" class="hnbtn" style="margin-top:8px">Lưu cài đặt</button> <span class="kvmo bls" style="display:inline"></span>';
    c.querySelector('.hnbtn').onclick=function(){ var bt=this, td=c.querySelector('input[name=bltd]:checked').value==='tu', moi={tu_dong:td,khung:c.querySelector('.blk').value.trim(),gui_sp:c.querySelector('input[name=blsp]:checked').value,chu_ky:c.querySelector('.blck').value,ngay:isoL(new Date())}; var m=c.querySelector('.bls'); m.textContent='Đang lưu...'; bt.disabled=true;
      capNhatDuyet(function(data){ var cu=data.cai_dat_bl||{}; moi.lan_cuoi=cu.lan_cuoi||''; moi.lan_toi=cu.lan_toi||''; if(cu.pham_vi) moi.pham_vi=cu.pham_vi; if(cu.bai_chon) moi.bai_chon=cu.bai_chon; data.cai_dat_bl=moi; }, function(err){ bt.disabled=false; if(err){ m.textContent=err; m.style.color='#B91C1C'; return; } cd=moi; D.cai_dat_bl=moi; var t=new Date(); tomTat(('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)); }); };
    }
    if(D.cai_dat_bl) tomTat(); else form();
    root.appendChild(c); }
  // Link & câu mời (Quỳnh 03/12 chê dài dòng): một danh sách sản phẩm gọn, mỗi món có nút chép câu mời và chép link,
  // chọn nhóm chủ đề bài thì chỉ hiện món nên gắn theo đúng thứ tự. Dữ liệu cũ dạng muc vẫn vẽ bằng renderBang.
  function renderLink(root, D){
    if(!D.sp){ renderBang(root,D); return; }
    var sp=D.sp||[], nhom=D.nhom||[], curN='', curL='';
    root.appendChild(phuGon(D.phu));
    var bar=el('div','kvfil'); bar.style.alignItems='center';
    bar.innerHTML='<select class="kvx" style="font-weight:700;padding:6px 12px;max-width:100%"><option value="">Bài của mình thuộc chủ đề nào? (tất cả sản phẩm)</option>'+nhom.map(function(n,i){ return '<option value="'+i+'">'+esc(n.ten)+'</option>'; }).join('')+'</select>'+['Tất cả','Của mình','Shopee'].map(function(t,i){ return '<button type="button" data-l="'+['','cua-minh','shopee'][i]+'"'+(i?'':' class="on"')+'>'+t+'</button>'; }).join('');
    root.appendChild(bar);
    var note=el('p','kvmo'); root.appendChild(note);
    var list=el('div'); root.appendChild(list);
    function rutGon(u){ return String(u||'').replace(/^https?:\/\/(www\.)?/,'').replace(/\/(lp\/?)?$/,'').replace(/\?.*$/,''); }
    function dong(x,k,n){ var r=el('div','lkr'), la=/^https?:\/\//.test(x.link||''), du=(x.links||[]).length>1;
      r.innerHTML='<div class="lkt">'+(n?(k+1)+'. ':'')+esc(x.ten)+(x.tu_them?'<span class="kvb warn">Claude tự thêm</span>':'')+(x.cua_minh===false||(!x.cua_minh&&x.loai==='cua-minh')?'<span class="kvb">câu mời Claude viết</span>':'')+
        (x.gia||x.hh?'<div class="kvmo" style="margin:2px 0 0;font-weight:600">'+esc([x.gia,x.hh?'hoa hồng '+x.hh:''].filter(Boolean).join(' · '))+'</div>':'')+'</div>'+
        '<div class="lku">'+(la?'<a href="'+esc(safeUrl(x.link))+'" target="_blank" rel="noopener noreferrer" title="'+esc(x.link)+'">'+esc(rutGon(x.link))+'</a>'+(du?' · +'+(x.links.length-1)+' link dự phòng':''):(x.an_link?'🔒 Link affiliate riêng, ẩn ở bản xem thử':'Không có link, mời nhắn tin'))+'</div>'+
        '<div class="lkb"><button type="button" class="hnbtn lkm">📋 Chép câu mời</button>'+(la?'<button type="button" class="kvx lkl">🔗 Link</button>':'')+'<button type="button" class="kvx lkv" title="Xem câu mời">▾</button></div>'+
        '<div class="lkx"></div><div class="lke"><button type="button" class="kvx lksua">✏️ Tự sửa câu mời</button><button type="button" class="kvx lkai">🤖 Nhờ AI viết lại</button><button type="button" class="kvx lkre" style="display:none">↩︎ Về câu gốc</button></div>';
      var KM='kv-moi-'+(x.ten||''), tx=r.querySelector('.lkx');
      function moiNay(){ var v=''; try{ v=localStorage.getItem(KM)||''; }catch(e){} return v||x.moi||''; }
      function ve(){ tx.textContent=moiNay()+(x.ghi?'\n\nGhi chú: '+x.ghi:''); var co=moiNay()!==(x.moi||''); r.querySelector('.lkre').style.display=co?'':'none'; }
      ve();
      r.querySelector('.lkm').onclick=function(){ copyBtn(this, moiNay(), tx); };
      r.querySelector('.lksua').onclick=function(){ var ta=el('textarea','kvx'); ta.value=moiNay(); ta.style.cssText='width:100%;min-height:120px;font-size:16px;padding:10px;box-sizing:border-box'; var sv=el('button','hnbtn','Lưu câu mời'); sv.type='button'; sv.style.marginTop='6px'; tx.textContent=''; tx.appendChild(ta); tx.appendChild(sv); sv.onclick=function(){ try{ var t=ta.value.trim(); if(t&&t!==(x.moi||'')) localStorage.setItem(KM,t); else localStorage.removeItem(KM); }catch(e){} ve(); }; };
      r.querySelector('.lkre').onclick=function(){ try{ localStorage.removeItem(KM); }catch(e){} ve(); };
      r.querySelector('.lkai').onclick=function(){ copyBtn(this, 'Viết lại giúp mình câu mời gắn link sản phẩm "'+(x.ten||'')+'" theo giọng của mình, ngắn gọn, tự nhiên, không hứa hẹn quá đà. Câu hiện tại:\n\n'+moiNay(), tx); this.textContent='Đã chép, dán vào Claude ✓'; };
      if(la){ var lk=el('span'); lk.textContent=x.link; r.querySelector('.lkl').onclick=function(){ copyBtn(this, x.link, lk); }; }
      r.querySelector('.lkv').onclick=function(){ var mo=r.classList.toggle('mo'); this.textContent=mo?'▴':'▾'; };
      return r; }
    function nhomDs(ten, ds, n){ if(!ds.length) return; if(ten) list.appendChild(el('div','lkg',esc(ten)+' <span>('+ds.length+')</span>')); var ls=el('div','lkls'); ds.forEach(function(x,k){ ls.appendChild(dong(x,k,n)); }); list.appendChild(ls); }
    function draw(){
      var ds=sp.slice(), n=curN!==''?nhom[+curN]:null;
      if(n){ ds=(n.thu_tu||[]).map(function(t){ return sp.filter(function(x){ return x.ten===t; })[0]; }).filter(Boolean); }
      if(curL) ds=ds.filter(function(x){ return x.loai===curL; });
      note.innerHTML=n?'Gắn theo thứ tự từ trên xuống: món 1 trước, thêm món 2, 3 nếu bài dài.':(D.mac_dinh?esc(D.mac_dinh):'');
      list.innerHTML='';
      if(n||curL) nhomDs('', ds, n);
      else { nhomDs('Sản phẩm của mình', ds.filter(function(x){ return x.loai!=='shopee'; })); nhomDs('Món Shopee', ds.filter(function(x){ return x.loai==='shopee'; })); }
      if(!ds.length) list.appendChild(el('div','kvcard kvempty','Chưa có sản phẩm cho lựa chọn này.'));
    }
    bar.querySelector('select').onchange=function(){ curN=this.value; draw(); };
    Array.prototype.forEach.call(bar.querySelectorAll('button'),function(b){ b.onclick=function(){ curL=b.getAttribute('data-l'); Array.prototype.forEach.call(bar.querySelectorAll('button'),function(o){ o.classList.toggle('on',o===b); }); draw(); }; });
    draw();
    if((D.thieu||[]).length){ var dt=el('details'); dt.innerHTML='<summary>Còn thiếu ('+D.thieu.length+')</summary><ul style="margin:6px 0 0;padding-left:20px;font-size:14.5px">'+D.thieu.map(function(t){ return '<li>'+esc(t)+'</li>'; }).join('')+'</ul>'; root.appendChild(dt); }
  }

  // Thẻ vuốt trên điện thoại (Quỳnh 07/12: học viên khó dùng kiểu cuộn dài từ trên xuống): mỗi mục h2 thành 1 thẻ, chỉ hiện 1 thẻ, chọn bằng hàng nhãn, nút Trước/Sau hoặc vuốt ngang
  function deckify(root, key){
    try{ if(!(window.matchMedia&&window.matchMedia('(max-width:820px)').matches)) return; }catch(e){ return; }
    var kids=[].slice.call(root.children), groups=[], cur=null;
    kids.forEach(function(k){ var h=k.tagName==='H2'?k:((k.firstElementChild&&k.firstElementChild.tagName==='H2')?k.firstElementChild:null);
      if(h){ cur={t:h.textContent,els:[k]}; groups.push(cur); } else if(cur){ cur.els.push(k); } });
    if(groups.length<3) return;
    var cards=groups.map(function(g){ var w=el('div','kvcd'); g.els[0].parentNode.insertBefore(w,g.els[0]); g.els.forEach(function(e){ w.appendChild(e); }); return w; });
    var nav=el('div','kvdn'), chips=el('div','kvdnc'), cnt=el('div','kvdncnt'); nav.appendChild(chips); nav.appendChild(cnt);
    cards[0].parentNode.insertBefore(nav,cards[0]);
    CTX.deckI=CTX.deckI||{}; var idx=Math.min(CTX.deckI[key]||0,cards.length-1);
    var short=function(t){ t=String(t).replace(/\(.*?\)/g,'').replace(/[:：].*$/,'').replace(/\s+/g,' ').trim(); return t.length>24?t.slice(0,23)+'…':t; };
    var bt=groups.map(function(g,i){ var b=el('button','kvdnb',esc(short(g.t))); b.type='button'; b.onclick=function(){ go(i,true); }; chips.appendChild(b); return b; });
    cards.forEach(function(w,i){ var ac=el('div','kvdac');
      var pv=el('button','kvdpv','‹ Trước'); pv.type='button'; pv.disabled=i===0; pv.onclick=function(){ go(i-1,true); };
      var nx=el('button','kvdnx',i===cards.length-1?'Xong ✓':'Tiếp ›'); nx.type='button'; nx.disabled=i===cards.length-1; nx.onclick=function(){ go(i+1,true); };
      ac.appendChild(pv); ac.appendChild(nx); w.appendChild(ac); });
    function go(i,cuon){ i=Math.max(0,Math.min(cards.length-1,i)); idx=i; CTX.deckI[key]=i;
      cards.forEach(function(w,j){ w.style.display=j===i?'block':'none'; }); bt.forEach(function(b,j){ b.classList.toggle('on',j===i); });
      cnt.textContent=(i+1)+' / '+cards.length; var on=bt[i]; if(on&&chips.scrollTo) chips.scrollTo({left:Math.max(0,on.offsetLeft-20),behavior:'smooth'});
      if(cuon){ try{ nav.scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} } }
    var x0=null,y0=null; root.addEventListener('touchstart',function(ev){ var t=ev.touches[0]; x0=t.clientX; y0=t.clientY; if(ev.target.closest&&ev.target.closest('.kvscroll,table,.kvdnc,input,textarea,select')) x0=null; },{passive:true});
    root.addEventListener('touchend',function(ev){ if(x0==null) return; var t=ev.changedTouches[0], dx=t.clientX-x0, dy=t.clientY-y0; x0=null; if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6) go(idx+(dx<0?1:-1),true); },{passive:true});
    go(idx,false); }
  // Chủ đề và dạng bài đang thắng nằm ở Hồ sơ kênh (Quỳnh 04/12: không để ở Lịch đăng tuần), lấy số từ trang lich
  function winCards(root){ var L=CTX.pages&&CTX.pages.lich&&CTX.pages.lich.data; if(!L) return; var D=L;
    var COL=['#EA580C','#0EA5E9','#16A34A','#A855F7','#EAB308'];
    function chart(BD,title,extra){
      var tot=BD.nhom.reduce(function(t,x){return t+(+x.top||0);},0)||1, ang=0, R=54, C=2*Math.PI*R, arcs='';
      BD.nhom.forEach(function(x,k){ var f=(+x.top||0)/tot; arcs+='<circle r="'+R+'" cx="70" cy="70" fill="none" stroke="'+COL[k%5]+'" stroke-width="26" stroke-dasharray="'+(f*C).toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="'+(-ang*C).toFixed(1)+'" transform="rotate(-90 70 70)"></circle>'; ang+=f; });
      var mx=Math.max.apply(null,BD.nhom.map(function(x){return +x.xem||0;}))||1;
      var card=el('div','kvcard'); card.style.padding='14px'; card.style.marginTop='16px';
      card.innerHTML='<h2 style="margin:0 0 2px">'+esc(title)+'</h2><p class="kvmo">'+esc(BD.nguon||'')+'</p><div style="display:flex;flex-wrap:wrap;gap:22px;align-items:center">'+
        '<div style="display:flex;gap:14px;align-items:center"><svg width="140" height="140" viewBox="0 0 140 140">'+arcs+'<text x="70" y="66" text-anchor="middle" style="font:800 22px Be Vietnam Pro,sans-serif;fill:#1F2937">'+esc(BD.top_n||tot)+'</text><text x="70" y="84" text-anchor="middle" style="font:600 11px Be Vietnam Pro,sans-serif;fill:#6B7280">bài cao nhất</text></svg>'+
        '<div>'+BD.nhom.map(function(x,k){ return '<div style="margin:4px 0;font-size:15px"><i style="display:inline-block;width:12px;height:12px;border-radius:4px;background:'+COL[k%5]+';margin-right:6px"></i><b>'+esc(x.ten)+'</b> '+Math.round((+x.top||0)*100/tot)+'% <span class="kvmo">('+esc(x.top)+' bài)</span></div>'; }).join('')+'</div></div>'+
        '<div style="flex:1;min-width:240px"><div style="font-weight:800;font-size:13px;color:var(--brand);text-transform:uppercase;letter-spacing:.04em;margin-bottom:6px">Lượt xem bài bình thường</div>'+BD.nhom.map(function(x,k){ return '<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><b>'+esc(x.ten)+'</b><span>'+Number(x.xem||0).toLocaleString('vi-VN')+' xem · '+esc(x.bl)+' bình luận</span></div><div style="height:12px;border-radius:999px;background:#F3EDE4;overflow:hidden"><div style="height:100%;width:'+Math.max(3,(+x.xem||0)*100/mx)+'%;background:'+COL[k%5]+'"></div></div></div>'; }).join('')+'</div></div>'+
        (BD.ket_luan?'<p style="margin:12px 0 0;font-size:15px;font-weight:600">'+esc(BD.ket_luan)+'</p>':'')+(extra?'<p class="kvmo" style="margin:8px 0 0">'+esc(extra)+'</p>':'');
      root.appendChild(card);
    }
    if(D.chu_de_bieu_do&&(D.chu_de_bieu_do.nhom||[]).length) chart(D.chu_de_bieu_do,'Chủ đề đang thắng');
    var BD=D.dang_bieu_do;
    if(BD&&(BD.nhom||[]).length){
      chart(BD,'Dạng bài đang thắng',D.ty_le_ban);
    } else {
      var d1=el('details'); d1.innerHTML='<summary>Dạng bài đang thắng</summary><table><tr><th>Dạng bài</th><th>Số liệu</th></tr>'+(D.dang_manh||[]).map(function(x){return '<tr><td>'+esc(x.dang)+'</td><td>'+esc(x.ty)+'</td></tr>';}).join('')+'</table><p class="kvmo">'+esc(D.ty_le_ban||'')+'</p>'; root.appendChild(d1);
    }
  }

  // Câu huấn luyện Claude khi bài chưa ưng: chuyển từ tab Bắt đầu sang tab Bài hôm nay (Quỳnh 22/12), vì học viên cần nó đúng lúc đọc bài
  function hopHuanLuyen(){
    // Cách huấn luyện Claude khi bài chưa ưng (Quỳnh 07/12): không chỉ giọng, mà dạy học viên nói đúng câu để Claude sửa và GHI NHỚ
    var HL=[['Nghe như AI, văn mẫu','Bài này nghe như văn mẫu. Viết lại, mở bằng một chuyện thật trong kho-chuyen-that.md, có ít nhất 3 chi tiết cụ thể (số lẻ, tên, câu nói nguyên văn), bỏ hết câu chung chung.'],
      ['Không giống giọng mình','Đọc lại giong-cua-toi.md và 3 đoạn mẫu của mình. Viết lại cho đúng giọng mình, bỏ những từ mình không bao giờ nói. Xong ghi vào mục "Học viên từng chê" chỗ bạn vừa sửa.'],
      ['Chung chung, ai viết cũng được','Thử đổi tên người viết sang người khác mà bài vẫn đúng thì là chung chung. Viết lại bằng chuyện riêng của mình, thiếu chi tiết thì hỏi mình tối đa 3 câu, đừng bịa.'],
      ['Mở bài chán','Viết 5 câu mở khác nhau, mỗi câu một kiểu: giữa cảnh, câu nói nguyên văn, con số lẻ, ý kiến ngược, lời thú nhận. Để mình chọn.'],
      ['Kết bài sáo','Bỏ câu kết kiểu bài học. Kết bằng một hình ảnh hoặc một câu hỏi rất cụ thể về chuyện trong bài.'],
      ['Dài, lan man','Cắt còn một nửa. Chỉ giữ một ý, một cảm xúc và chi tiết cụ thể nhất.'],
      ['5 bản giống nhau','5 bản đang giống nhau. Viết lại 5 bản, mỗi bản dùng một chuyện khác trong kho-chuyen-that.md hoặc một góc kể khác.'],
      ['Giống bài viral quá','Giữ khuôn và nhịp của bài mẫu nhưng đổi toàn bộ chữ, không chuỗi nào quá 5 chữ trùng bài mẫu, nội dung là chuyện thật của mình.'],
      ['Dạy Claude nhớ lâu','Từ giờ nhớ điều này: [ghi điều bạn muốn, ví dụ "mình không bao giờ viết câu hỏi mở đầu kiểu Bạn có biết"]. Ghi vào mục "Học viên từng chê / từng khen" trong giong-cua-toi.md và áp dụng từ bài sau.']];
    var hd=el('details','kvhl'); hd.style.cssText='margin:16px 0 0';
    hd.appendChild(el('summary','','🎓 Bài Claude viết chưa ưng? Nói câu này để huấn luyện')); 
    hd.appendChild(el('p','kvmo','Đừng nói "viết hay hơn đi". Chê đúng một thứ mỗi lần, bấm chép câu dưới đây, dán cho Claude. Dạy xong, Claude ghi vào sổ để lần sau không mắc lại.'));
    HL.forEach(function(x){ var r=el('div','kvhlr'); r.style.cssText='border-top:1px solid var(--line);padding:10px 0';
      r.innerHTML='<b style="font-size:16px">'+esc(x[0])+'</b>'; var t=el('div','lkx',esc(x[1])); t.style.cssText='display:block;margin:6px 0;font-size:14.5px'; var bt=el('button','hnbtn','📋 Chép câu này'); bt.type='button'; bt.onclick=function(){ copyBtn(bt,x[1],t); }; r.appendChild(t); r.appendChild(bt); hd.appendChild(r); });
    return hd;
  }
  // Danh sách lệnh: chuyển từ tab Bắt đầu sang tab Dùng mỗi ngày (Quỳnh 22/12), cho tab Bắt đầu chỉ còn việc cài
  function dsLenh(root){
    var L=[['Lần đầu làm theo thứ tự 1, 2, 3',[['/hieukenh-1-phan-tich-kenh','Mỗi tháng 1 lần. Claude đọc Facebook của bạn, tìm chủ đề hợp với bạn, các kênh nên học, giờ đăng riêng, học giọng viết của bạn. Các tháng sau chỉ cập nhật theo số liệu mới, không hỏi lại từ đầu.','Hồ sơ kênh'],['/hieukenh-2-lap-lich-chu-de','Mỗi tuần 1 lần. Lập lịch đăng tuần kèm giờ đăng tốt nhất. Đặt lịch rồi thì tự chạy 21h Chủ nhật.','Lịch đăng tuần'],['/hieukenh-3-bo-link','Khi nào cần thì làm: lần đầu, khi có sản phẩm mới hay đổi link. Gom link sản phẩm của bạn và món Shopee hợp kênh, viết sẵn câu mời.','Link & câu mời']]],
      ['Mỗi ngày',[['/hieukenh-4-hom-nay','Gõ mỗi sáng: bài cần đăng hôm nay, viết sẵn theo bài viral cùng chủ đề.','Bài hôm nay'],['/hieukenh-5-dang-va-tuong-tac','Claude đăng giúp bài bạn đã bấm Duyệt (từ tuần thứ 3 thêm Fanpage, TikTok, YouTube).','Đăng tự động'],['/hieukenh-7-binh-luan đặt lịch','Gõ một lần để Claude tự trả lời bình luận mỗi giờ, lọc người hỏi mua.','Bình luận']]],
      ['Mỗi tuần (tự chạy tối Chủ nhật)',[['/hieukenh-6-tuan','Đọc số liệu cả tuần, chỉnh giờ đăng theo bài đang chạy tốt, rồi làm lịch tuần sau.','Báo cáo tuần']]]];
    
    root.appendChild(el('p','kvmo','Gõ <b>/hieukenh</b> trong Claude để thấy menu. Mỗi lệnh xong, kết quả tự hiện ở tab tương ứng trên trang này.'));
    L.forEach(function(g){ root.appendChild(el('div','lkg',esc(g[0]))); var l2=el('div','lkls'); g[1].forEach(function(x){ var r=el('div','lkr lkc');
      r.style.display='block'; r.innerHTML='<div class="lkt" style="font-family:ui-monospace,Menlo,monospace;font-size:14px;word-break:break-all">'+esc(x[0])+'</div><div style="font-size:15px;margin-top:4px">'+esc(x[1])+'</div><div class="kvmo" style="margin-top:2px">'+'→ kết quả ở tab '+esc(x[2])+'</div>'; l2.appendChild(r); }); root.appendChild(l2); });
  }
  function renderBatDau(root){
    // Đặt kỳ vọng ngay từ đầu (Quỳnh 10/12): kênh lên hay không phụ thuộc học viên chủ động học kỹ năng và đăng đủ bài,
    // không phụ thuộc người dạy. Bấm cam kết rồi thì thu gọn, mở lại đọc được.
    (function(){ var K='kv-camket', da=''; try{ da=localStorage.getItem(K)||''; }catch(e){}
      var ND='<p style="margin:0 0 10px;font-size:16px">Mình đưa đường đi, bài mẫu và công cụ. Kênh có viral hay không là do bạn <b>nghiêm túc, chủ động</b> và <b>đăng đủ bài</b>.</p>'+
        '<ol style="margin:0;padding-left:20px;font-size:16px;line-height:1.7"><li><b>Chủ động học kỹ năng</b> được giao: quay video, làm ảnh, dựng video, nói trước máy, kể chuyện.</li><li><b>Đăng đủ bài theo lịch</b>, kể cả bài chưa ưng, kể cả lúc ít người xem.</li><li><b>Xem báo cáo mỗi tuần</b> rồi sửa theo số liệu thật của mình.</li></ol>';
      var c=el('div'); function ve(){
        if(da){ c.innerHTML='<details class="kvhelp"><summary>🤝 Bạn đã cam kết ngày '+esc(da)+' · xem lại ▾</summary><div style="margin-top:8px">'+ND+'</div></details>'; return; }
        c.innerHTML='<div class="kvcard" style="padding:16px;margin:0 0 12px;border:2px solid #EA580C"><h3 style="margin:0 0 8px">🤝 Kênh lên hay không là ở bạn</h3>'+ND+'<button type="button" class="hnbtn" style="margin-top:12px">Mình hiểu và cam kết</button></div>';
        c.querySelector('button').onclick=function(){ var d=new Date(); da=('0'+d.getDate()).slice(-2)+'/'+('0'+(d.getMonth()+1)).slice(-2)+'/'+d.getFullYear(); try{ localStorage.setItem(K,da); }catch(e){} ve(); }; }
      ve(); root.appendChild(c); })();
    // Hành trình của bạn (Quỳnh 04/12 "làm hết"): 4 bước tự tick theo dữ liệu thật, bấm là nhảy tới mục tương ứng.
    (function(){ var P=CTX.pages||{}, daApp=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone;
      var steps=[['Cài app lên điện thoại',!!daApp||localStorage.getItem('kv-pwa-hint')==='1',null],['Chạy lệnh 1: phân tích kênh',!!P['ho-so'],'ho-so'],['Chạy lệnh 2: lập lịch đăng',!!P['lich'],'lich'],['Chạy lệnh 4: bài hôm nay',!!P['hom-nay'],'hom-nay']];
      var xong=steps.filter(function(x){return x[1];}).length, card=el('div','kvcard kvjour','<h3>Hành trình của bạn <span>'+xong+'/'+steps.length+'</span></h3><div class="kvbar2"><i style="width:'+Math.round(100*xong/steps.length)+'%"></i></div>');
      steps.forEach(function(x){ var r=el('div','kvjs'+(x[1]?' ok':''),'<i>'+(x[1]?'✓':'○')+'</i><span>'+esc(x[0])+'</span>'+(x[2]&&!x[1]?'<em>Chưa có ›</em>':'')); if(x[2]&&CTX.go) r.onclick=function(){ CTX.go(x[2]); }; card.appendChild(r); });
      root.appendChild(card); })();
    var LS='kv-batdau', tick={}; try{ tick=JSON.parse(localStorage.getItem(LS)||'{}')||{}; }catch(e){}
    var kit=CTX.kitUrl, zalo=CTX.zalo||'https://zalo.me/0866849193';
    var CAU='Mình vừa mở Hiểu Kênh. Bạn đọc CAI_DAT.md và CLAUDE.md, kiểm tra giúp mình Claude trong Chrome đã kết nối chưa, cài các công cụ máy mình còn thiếu (để chép lời video), rồi bắt đầu lệnh /hieukenh-1-phan-tich-kenh cho mình.';
    var B=[
      ['may','🖥️','Cài Claude trên MÁY TÍNH và dùng gói Pro','Vào <a href="https://claude.com/download" target="_blank" rel="noopener">claude.com/download</a>, tải bản cho máy tính (Mac hoặc Windows, không phải điện thoại), đăng nhập rồi nâng gói Pro (khoảng 20 USD/tháng).'],
      ['chrome','🌐','Cài Claude vào Chrome, đăng nhập Facebook','Mở <a href="https://chromewebstore.google.com/search/Claude" target="_blank" rel="noopener">Chrome Web Store</a>, tìm "Claude" của Anthropic, bấm <b>Add to Chrome</b>. Trong Chrome đó, đăng nhập Facebook của bạn và đăng nhập trang này. Claude chỉ đọc Facebook, không tự đăng gì khi bạn chưa duyệt.'],
      ['kit','📦','Tải hệ thống và giải nén',(kit?'<a class="hnbtn" style="display:inline-block;margin:4px 0 6px;text-decoration:none" href="'+esc(safeUrl(kit))+'" target="_blank" rel="noopener">📦 Tải hệ thống</a><br>':'Nhắn <a href="'+esc(zalo)+'" target="_blank" rel="noopener">Zalo 0866 849 193</a> để nhận file hệ thống.<br>')+'Bấm đúp vào file zip vừa tải để <b>giải nén</b> (mở gói) ra một thư mục, ví dụ trong Documents, giữ tên <b>Hieu_de_Xay_Kenh</b>.'],
      ['mo','📂','Mở hệ thống trong Claude','Mở app Claude, bấm <b>Code</b> ở thanh trên cùng (hoặc Cowork), bấm chọn thư mục, chọn đúng thư mục <b>Hieu_de_Xay_Kenh</b> vừa giải nén.'],
      ['dan','💬','Dán 1 câu để Claude tự cài và bắt đầu','Bấm chép câu dưới đây, dán vào ô chat của Claude rồi gửi. Claude tự kiểm tra và cài phần còn lại.<div class="kvbdcau"></div><div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:#FFF7ED;font-size:14.5px"><b>Claude hỏi "Cho phép" (Allow) nhiều lần là bình thường.</b> Bấm Allow, hoặc chọn "Always allow" để khỏi bị hỏi lại. <b>Hết lượt giữa chừng</b> cũng bình thường: gói Pro giới hạn lượt mỗi vài giờ, đợi lượt mở lại rồi gõ "làm tiếp", phần đã làm được lưu sẵn.</div>']
    ];
    // Chuẩn bị trước (Quỳnh 22/12, góc nhìn người mới): thiếu thứ nào thì lệnh 1 chạy chậm hoặc kết quả kém mà người mới không biết vì sao
    root.appendChild(el('details','kvhelp','<summary>✅ Trước khi cài, kiểm 5 điều</summary><ol style="margin:8px 0 0;padding-left:22px;font-size:15.5px;line-height:1.65">'+
      '<li>Có <b>máy tính</b> Mac hoặc Windows. Điện thoại chỉ để xem trang này.</li>'+
      '<li>Có <b>gói Claude Pro</b> (khoảng 20 USD/tháng).</li>'+
      '<li>Đã <b>bật Chế độ chuyên nghiệp</b> trên Facebook cá nhân (hướng dẫn có ảnh ở tab 🧰 Bộ công cụ). Có nó Claude đọc được số liệu bài của bạn.</li>'+
      '<li>Biết mật khẩu Facebook để <b>đăng nhập trong Chrome</b>.</li>'+
      '<li>Máy tính <b>không tự ngủ</b> khi cắm sạc, để các việc tự chạy không bị lỡ.</li></ol>'));
    var done=B.filter(function(b){ return tick[b[0]]; }).length;
    root.appendChild(el('div','kvcard','<h3 style="margin:0 0 4px;font-size:20px">Cài hệ thống (làm 1 lần, khoảng 15 phút)</h3><p class="kvmo" style="margin:0">Cần máy tính Mac hoặc Windows. Xong bước nào bấm ô tròn để đánh dấu. Đã làm <b class="kvbdn">'+done+'/'+B.length+'</b> bước.</p>'));
    var ls=el('div','lkls'); ls.style.marginTop='12px';
    B.forEach(function(b,i){ var r=el('div','kvbd'+(tick[b[0]]?' xong':''));
      r.innerHTML='<button type="button" class="kvbdt" title="Đánh dấu đã làm">'+(tick[b[0]]?'✓':(i+1))+'</button><div><div class="lkt">'+b[1]+' '+esc(b[2])+'</div><div style="font-size:15px;margin-top:4px;line-height:1.55">'+b[3]+'</div></div>';
      r.querySelector('.kvbdt').onclick=function(){ tick[b[0]]=!tick[b[0]]; try{ localStorage.setItem(LS,JSON.stringify(tick)); }catch(e){} root.innerHTML=''; renderBatDau(root); };
      var c=r.querySelector('.kvbdcau'); if(c){ var t=el('div','lkx'); t.style.display='block'; t.style.margin='8px 0 6px'; t.textContent=CAU; var bt=el('button','hnbtn','📋 Chép câu cài đặt'); bt.type='button'; bt.onclick=function(){ copyBtn(bt,CAU,t); }; c.appendChild(t); c.appendChild(bt); }
      ls.appendChild(r); });
    root.appendChild(ls);
    var tiep=el('div','kvcard'); tiep.style.cssText='padding:14px 16px;margin:16px 0 0;border:2px solid #EA580C';
    tiep.innerHTML='<h3 style="margin:0 0 4px">Cài xong rồi? Sang tab 🗓️ Dùng mỗi ngày</h3><p style="margin:0 0 10px;font-size:15.5px">Ở đó ghi rõ lệnh nào gõ trước, mỗi sáng làm gì, cài trả lời bình luận tự động ra sao.</p><button type="button" class="hnbtn">Mở Dùng mỗi ngày ›</button>';
    tiep.querySelector('button').onclick=function(){ if(CTX.go) CTX.go('cach-dung'); }; root.appendChild(tiep);
    // Cập nhật bộ kit một chạm (Quỳnh 10/12: "có cách nào đỡ lằng nhằng hơn ko"): một nút vừa tải bản mới vừa chép câu lệnh,
    // học viên chỉ dán vào Claude. Câu lệnh chạy được cả với bộ kit cũ chưa có /hieukenh-cap-nhat. Chỉ hiện cho người đã cài.
    (function(){ var url=CTX.kitUrl; if(!url||!(CTX.pages&&CTX.pages['ho-so'])) return;
      var CAU_CN='Cập nhật bộ kit giúp mình: lấy file Hieu_de_Xay_Kenh.zip mới nhất trong thư mục Tải xuống, giải nén ra một thư mục tạm, rồi chạy cong-cu/cap_nhat.py trong bộ mới đó để cập nhật thư mục đang mở. Giữ nguyên hồ sơ, sổ, lịch và link của mình.';
      var c=el('details','kvhelp'); c.style.cssText='margin:0 0 12px';
      c.innerHTML='<summary>🔄 Cài bộ kit trước ngày 10/12? Bấm để cập nhật một lần</summary><p style="margin:0 0 10px;font-size:16px">Bấm nút, rồi mở Claude (đúng thư mục bộ kit đang dùng), <b>dán và Enter</b>. Làm một lần này thôi, từ sau bộ kit tự cập nhật. Hồ sơ của bạn giữ nguyên.</p><button type="button" class="hnbtn">⬇️ Tải bản mới và chép câu lệnh</button><div class="kvmo cnm" style="margin:8px 0 0"></div>';
      var an=el('span'); an.textContent=CAU_CN;
      c.querySelector('button').onclick=function(){ var m=c.querySelector('.cnm'); copyBtn(this, CAU_CN, an);
        var a=document.createElement('a'); a.href=safeUrl(url); a.target='_blank'; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove();
        m.innerHTML='Đang tải bản mới. Giờ dán câu này vào Claude:<br><i></i>'; m.querySelector('i').textContent=CAU_CN; };
      root.appendChild(c); })();
    root.appendChild(el('p','kvmo','Kẹt ở bước nào, chụp màn hình gửi <a href="'+esc(zalo)+'" target="_blank" rel="noopener">Zalo 0866 849 193</a>. Tick các bước lưu trên trình duyệt này.'));
  }

  // Cách dùng hằng ngày (Quỳnh 22/12): bộ kit đủ lệnh nhưng học viên không biết lúc nào làm gì, việc nào tự chạy, việc nào phải tự tay.
  // Giờ giấc khớp mục LỊCH TỰ CHẠY trong CLAUDE.md của bộ kit (bình luận mỗi giờ 7h-22h, báo cáo 20h CN, lịch tuần sau 21h CN,
  // bài hôm nay KHÔNG đặt lịch). Đổi lịch trong bộ kit thì sửa cả ở đây.
  function renderCachDung(root){
    function cau(txt, nhan){ var w=el('div'); var t=el('div','lkx'); t.style.cssText='display:block;margin:8px 0 6px;font-size:15px'; t.textContent=txt;
      var b=el('button','hnbtn',nhan||'📋 Chép câu này'); b.type='button'; b.onclick=function(){ copyBtn(b,txt,t); }; w.appendChild(t); w.appendChild(b); return w; }
    function di(key, chu){ var a=el('a','',chu); a.href='#'+key; a.style.cssText='color:#C2410C;font-weight:700'; a.onclick=function(e){ e.preventDefault(); if(CTX.go) CTX.go(key); }; return a; }
    root.appendChild(el('p','kvsub','Bộ kit có 2 loại việc: việc <b>Claude tự chạy</b> trên máy tính theo giờ, và việc <b>bạn tự tay làm</b> (chọn bài, quay, đăng). Trang này chỉ rõ lúc nào làm gì.'));

    // 1. Một ngày, một tuần
    var NGAY=[
      ['🟢','Tuần đầu, làm 1 lần','Bạn','Ngày 1: gõ <code>/hieukenh-1-phan-tich-kenh</code> (khoảng 40 phút, Claude hỏi vài câu bấm chọn). Ngày 2: gõ <code>/hieukenh-2-lap-lich-chu-de</code> rồi <code>/hieukenh-3-bo-link</code>. Xong thì cài lịch tự chạy ở mục bên dưới.'],
      ['☀️','Mỗi sáng, khoảng 15 phút','Bạn','Trên máy tính, gõ <code>/hieukenh-4-hom-nay</code>. Claude viết sẵn bài hôm nay. Mở tab <b>Bài hôm nay</b> trên điện thoại, chọn bản ưng, rồi quay video hay làm ảnh theo thẻ "Cách làm".'],
      ['⏰','Đến giờ vàng','Bạn (hoặc Claude)','Đăng bài đúng giờ ghi ở tab <b>Lịch đăng tuần</b>, bấm "Sao chép bài" để dán. Đăng xong dán bình luận ghim. Muốn Claude đăng giúp thì bấm <b>Duyệt</b> trong tab <b>Đăng tự động</b>.'],
      ['💬','Cả ngày, 7h đến 22h','Claude tự chạy','Mỗi giờ Claude đọc bình luận mới, trả lời theo cài đặt của bạn, gửi link cho người hỏi mua. Câu nhạy cảm (buồn, bệnh, khiếu nại, tiền) Claude để lại cho bạn ở tab <b>Bình luận</b>.'],
      ['📱','Tối, 5 phút','Bạn','Mở tab <b>Bình luận</b> trả lời những câu Claude để lại. Tick "Đã đăng" ở tab <b>Bài hôm nay</b> để báo cáo tuần đếm đúng.'],
      ['🌙','Chủ nhật 20h và 21h','Claude tự chạy','20h: báo cáo tuần (đọc số liệu, bài nào đã đăng, bài nào chưa). 21h: làm lịch tuần sau, bài tuần này chưa đăng được giữ lại dùng tiếp.'],
      ['🔁','Mỗi tháng 1 lần','Bạn','Gõ <code>/hieukenh-1-phan-tich-kenh</code> để Claude phân tích lại kênh theo số liệu mới: bài nào đang thắng, giờ đăng, kênh viral mới. Không hỏi lại từ đầu. Có sản phẩm mới hay đổi link thì gõ <code>/hieukenh-3-bo-link</code>.'],
      ['📊','Sáng thứ 2, 10 phút','Bạn','Mở tab <b>Báo cáo tuần</b> đọc 3 việc cần sửa. Mở tab <b>Lịch đăng tuần</b> xem tuần mới, bấm chọn bài cho từng ô.']];
    var c1=el('div','kvcard kvcd-ngay'); c1.style.cssText='padding:14px 16px;margin:0 0 12px';
    c1.innerHTML='<h3 style="margin:0 0 10px">🗓️ Lúc nào làm gì</h3>'+NGAY.map(function(x){
      var tu=/Claude tự/.test(x[2]);
      return '<div style="display:flex;gap:10px;border-top:1px solid var(--line);padding:10px 0"><div style="font-size:22px;line-height:1.2">'+x[0]+'</div><div style="flex:1"><div style="font-weight:800;font-size:16px">'+x[1]+' <span style="font-size:13px;font-weight:700;padding:2px 8px;border-radius:99px;background:'+(tu?'#DCFCE7;color:#166534':'#FFEDD5;color:#9A3412')+'">'+x[2]+'</span></div><div style="font-size:15.5px;line-height:1.6;margin-top:3px">'+x[3]+'</div></div></div>'; }).join('');
    root.appendChild(c1);

    // 2. Trả lời bình luận tự động
    var c2=el('div','kvcard kvcd-bl'); c2.style.cssText='padding:14px 16px;margin:0 0 12px';
    c2.innerHTML='<h3 style="margin:0 0 6px">💬 Cài trả lời bình luận tự động (làm 1 lần, 5 phút)</h3>'+
      '<ol style="margin:0;padding-left:22px;font-size:15.5px;line-height:1.65">'+
      '<li><b>Chuẩn bị máy tính:</b> app Claude đang mở, Chrome có tiện ích Claude và đã đăng nhập Facebook của bạn. Tắt chế độ tự ngủ của máy (Mac: Cài đặt hệ thống › Pin hoặc Màn hình khoá, chọn không cho máy ngủ khi cắm sạc. Windows: Settings › Power, chọn Sleep: Never). Máy ngủ hay tắt thì Claude không chạy được.</li>'+
      '<li><b>Chọn cách trả lời</b> ở tab <span class="kvcd-go"></span>: bao lâu kiểm một lần (mỗi 1, 2, 3 giờ hoặc sau mỗi giờ đăng), tự trả lời luôn hay chờ bạn duyệt, khung giờ, có gửi link sản phẩm không, trả lời ở bài nào.</li>'+
      '<li><b>Gõ lệnh đặt lịch</b> trong Claude trên máy tính, đúng thư mục bộ kit:<div class="kvcd-c1"></div></li>'+
      '<li><b>Kiểm tra:</b> ở thanh bên trái app Claude, mục <b>Scheduled</b> có việc bình luận. Sau lần chạy đầu, tab Bình luận ghi "Lần chạy gần nhất" và giờ lần tới.</li></ol>'+
      '<p class="kvmo" style="margin:10px 0 0">Đổi cài đặt ở tab Bình luận thì gõ lại lệnh trên. Muốn tắt: chọn "Chỉ khi mình gõ lệnh" ở tab Bình luận rồi gõ lại lệnh trên.</p>';
    c2.querySelector('.kvcd-go').appendChild(di('binh-luan','Bình luận ›'));
    c2.querySelector('.kvcd-c1').appendChild(cau('/hieukenh-7-binh-luan đặt lịch','📋 Chép lệnh'));
    root.appendChild(c2);

    // 3. Cài hết lịch tự chạy một lần
    var c3=el('div','kvcard'); c3.style.cssText='padding:14px 16px;margin:0 0 12px';
    c3.innerHTML='<h3 style="margin:0 0 6px">⚙️ Muốn cài hết việc tự chạy một lần?</h3><p style="margin:0;font-size:15.5px">Dán câu này vào Claude. Claude đặt cả 3 lịch: bình luận theo cài đặt của bạn, báo cáo tuần 20h Chủ nhật, lịch tuần sau 21h Chủ nhật. Bài hôm nay không đặt lịch, vì bạn cần tự chọn bài mỗi sáng.</p>';
    c3.appendChild(cau('Đặt giúp mình các lịch tự chạy theo mục LỊCH TỰ CHẠY trong CLAUDE.md: bình luận theo cài đặt ở tab Bình luận, báo cáo tuần 20h Chủ nhật, lịch tuần sau 21h Chủ nhật. Không đặt lịch bài hôm nay. Đặt xong liệt kê các lịch đang có cho mình xem.'));
    root.appendChild(c3);

    // 4. Không chạy thì kiểm gì
    var c4=el('div','kvcard kvcd-hong'); c4.style.cssText='padding:14px 16px;margin:0 0 12px';
    c4.innerHTML='<h3 style="margin:0 0 6px">🔧 Việc tự chạy không chạy? Kiểm 4 điều</h3><ol style="margin:0;padding-left:22px;font-size:15.5px;line-height:1.65">'+
      '<li><b>Máy tính đang ngủ hoặc tắt.</b> Lịch chỉ chạy khi máy bật.</li>'+
      '<li><b>App Claude đã đóng.</b> Thu nhỏ thì được, đừng thoát hẳn.</li>'+
      '<li><b>Chrome mất kết nối với Claude.</b> Bấm biểu tượng Claude trên thanh công cụ Chrome, đăng nhập lại đúng tài khoản Claude. Vẫn không được thì tắt Chrome mở lại.</li>'+
      '<li><b>Hết lượt dùng Claude.</b> Gói Pro có giới hạn mỗi vài giờ. Đợi lượt mở lại là lịch chạy tiếp, không cần làm gì.</li></ol>'+
      '<p class="kvmo" style="margin:10px 0 0">Facebook hiện cảnh báo (chặn bình luận, nghi spam) thì Claude tự dừng cả ngày để giữ an toàn cho tài khoản. Hôm sau tự chạy lại.</p>';
    root.appendChild(c4);

    // Việc nâng cao để từ tuần 3 (Quỳnh 22/12): tuần đầu người mới chỉ cần 3 việc, đừng bắt cài hết một lúc
    var c5=el('div','kvcard'); c5.style.cssText='padding:14px 16px;margin:0 0 12px';
    c5.innerHTML='<h3 style="margin:0 0 6px">🐢 Tuần đầu chỉ cần 3 việc</h3><p style="margin:0;font-size:15.5px">Tuần đầu: phân tích kênh, lập lịch, rồi mỗi sáng lấy bài hôm nay và <b>tự tay đăng</b>. Cài trả lời bình luận tự động khi kênh đã có người bình luận.</p><p style="margin:8px 0 0;font-size:15.5px"><b>Khi đã quen (từ tuần thứ 3)</b> mới cần: cho Claude tự đăng bài, đăng sang Fanpage, TikTok, YouTube, đi bình luận ở bài trong ngách.</p>';
    root.appendChild(c5);
    var c6=el('details','kvcard'); c6.style.cssText='padding:12px 16px;margin:0 0 12px';
    c6.innerHTML='<summary style="font-weight:800;font-size:17px;cursor:pointer">⌨️ Tất cả lệnh gõ trong Claude</summary>';
    var c6b=el('div'); dsLenh(c6b); c6.appendChild(c6b); root.appendChild(c6);
    // Từ khó (Quỳnh 22/12): người mới không biết các chữ này, giải thích 1 dòng
    var TK=[['Claude','Trợ lý AI chạy trên máy tính của bạn, làm thay các việc nghiên cứu, viết bài, trả lời bình luận.'],['Lệnh','Dòng chữ bắt đầu bằng dấu /, gõ vào ô chat của Claude để giao một việc. Ví dụ /hieukenh-4-hom-nay.'],['Thư mục bộ kit','Thư mục Hieu_de_Xay_Kenh bạn giải nén ra. Luôn mở đúng thư mục này trong Claude.'],['Ngách','Chủ đề hẹp mà kênh bạn tập trung, ví dụ "tiền bạc trong gia đình có con nhỏ".'],['Kênh viral','Kênh cùng chủ đề có nhiều bài được rất nhiều người xem. Claude học cách họ làm.'],['Bài mẫu','Một bài viral thật mà bài của bạn học theo khuôn.'],['Giờ vàng','Giờ đăng mà người theo dõi bạn hay lướt Facebook nhất, đăng giờ này được nhiều người xem hơn.'],['Reel','Video dọc ngắn trên Facebook.'],['Bình luận ghim','Bình luận của chính bạn, ghim lên đầu bài để mời người xem bình luận hoặc bấm link.'],['Affiliate (aff)','Link sản phẩm của người khác, ví dụ Shopee. Ai mua qua link thì bạn được hoa hồng.'],['Chế độ chuyên nghiệp','Nút bật trong Facebook cá nhân để xem số liệu từng bài và kiếm tiền.'],['Duyệt','Bạn bấm đồng ý thì Claude mới đăng. Chưa duyệt thì Claude không đăng gì.']];
    var c7=el('details','kvcard'); c7.style.cssText='padding:12px 16px;margin:0 0 12px';
    c7.innerHTML='<summary style="font-weight:800;font-size:17px;cursor:pointer">📖 Giải thích từ khó</summary>'+TK.map(function(x){ return '<div style="border-top:1px solid var(--line);padding:8px 0;font-size:15.5px"><b>'+esc(x[0])+':</b> '+esc(x[1])+'</div>'; }).join('');
    root.appendChild(c7);

    var z=CTX.zalo||'https://zalo.me/0866849193';
    root.appendChild(el('p','kvmo','Vẫn kẹt thì chụp màn hình gửi <a href="'+esc(z)+'" target="_blank" rel="noopener">Zalo 0866 849 193</a>.'));
  }

  // Tự huấn luyện Claude (Quỳnh 22/12): câu mẫu theo từng việc, chép rồi sửa chỗ [ngoặc vuông]. Tên file khớp bộ kit:
  // giong-cua-toi.md, kho-chuyen-that.md, kho-viral.md, ho-so-kenh.md, cong-cu/chep_reel.py --loi. Quy tắc học viên tự dạy ghi vào
  // giong-cua-toi.md, KHÔNG ghi quy-tac-rieng.md: file đó bộ kit chép đè bằng phần chị Quỳnh sửa hộ trên trang.
  function renderHuanLuyen(root){
    root.appendChild(el('p','kvsub','Bộ kit làm sẵn phần lớn việc. Nhưng nói đúng cách thì bạn tự dạy được Claude làm thêm: viết đúng giọng mình, tìm video mẫu, học từ một kênh bất kỳ. Chép câu mẫu, sửa chỗ trong <b>[ngoặc vuông]</b>, dán vào Claude (mở đúng thư mục bộ kit).'));
    var nt=el('div','kvcard kvhl-nt'); nt.style.cssText='padding:14px 16px;margin:0 0 12px';
    nt.innerHTML='<h3 style="margin:0 0 6px">💡 4 cách nói để Claude hiểu đúng ý</h3><ol style="margin:0;padding-left:22px;font-size:15.5px;line-height:1.65">'+
      '<li><b>Nói rõ một việc, kèm ví dụ.</b> "Viết hay hơn" thì Claude không biết hay là sao. Dán một bài bạn thích và nói "viết giống bài này".</li>'+
      '<li><b>Chê đúng một chỗ mỗi lần.</b> "Mở bài chán quá, cho mình 5 câu mở khác" dễ sửa hơn "bài dở".</li>'+
      '<li><b>Bảo Claude ghi lại.</b> Thêm câu "Ghi điều này vào [tên file] để lần sau nhớ". Không ghi thì sang cuộc trò chuyện mới Claude quên.</li>'+
      '<li><b>Cho Claude hỏi lại.</b> Thêm "Thiếu thông tin thì hỏi mình tối đa 3 câu, đừng bịa". Claude sẽ hỏi thay vì đoán.</li></ol>';
    root.appendChild(nt);
    var G=[
      ['🗣️','Dạy Claude viết đúng giọng bạn',[
        ['Học giọng từ bài cũ','Đây là 3 bài mình tự viết mà mình thích nhất: [dán 3 bài]. Đọc kỹ và tìm ra giọng của mình: cách xưng hô, độ dài câu, từ hay dùng, cách mở bài, cách kết. Ghi vào giong-cua-toi.md. Rồi viết thử 1 đoạn ngắn theo giọng đó để mình xem đúng chưa.'],
        ['Thêm chuyện thật','Mình kể bạn nghe một chuyện thật: [kể chuyện, càng nhiều chi tiết càng tốt: ở đâu, ai nói câu gì, con số cụ thể]. Ghi vào kho-chuyen-that.md, đặt tên ngắn cho chuyện này, để sau viết bài thì dùng.'],
        ['Cấm từ mình không bao giờ nói','Từ giờ không bao giờ dùng các từ và kiểu câu này khi viết cho mình: [ví dụ: "Bạn có biết", "hành trình", "chữa lành", câu hỏi tu từ đầu bài]. Ghi vào giong-cua-toi.md mục "Không bao giờ dùng".'],
        ['Kiểm bài có đúng giọng không','Đọc bài này: [dán bài]. So với giong-cua-toi.md, chỉ ra 3 chỗ chưa giống giọng mình và sửa lại 3 chỗ đó. Không viết lại cả bài.']]],
      ['🔎','Dạy Claude tìm video và bài mẫu viral',[
        ['Tìm Reel viral cùng chủ đề','Dùng Chrome, tìm trên Facebook các Reel về [chủ đề, ví dụ: tiền bạc trong gia đình có con nhỏ] có từ 100 nghìn lượt xem trở lên, đăng trong 3 tháng gần đây, của kênh cá nhân người Việt. Lấy 10 Reel, ghi link, lượt xem, câu mở đầu vào kho-viral.md. Chỉ đọc, không bấm thích hay bình luận.'],
        ['Lấy video hay nhất của một kênh','Mở tab Reels của kênh này: [dán link kênh]. Cuộn lấy 30 Reel, xếp theo lượt xem, cho mình 5 Reel nhiều lượt xem nhất kèm link và lượt xem. Ghi vào kho-viral.md.'],
        ['Chép lời một Reel','Chép lời Reel này bằng công cụ trên máy: [dán link Reel]. Chạy python3 cong-cu/chep_reel.py [link] thu-reel --loi, rồi đưa mình lời nói đầy đủ, chia theo từng đoạn.'],
        ['Tìm kênh nên học','Tìm cho mình 5 kênh Facebook cá nhân người Việt cùng chủ đề [chủ đề], mỗi kênh có nhiều Reel từ 50 nghìn lượt xem trở lên, cùng giai đoạn với kênh mình (không lấy người nổi tiếng). Mỗi kênh ghi: tên, link, số theo dõi, họ hay làm dạng bài gì. Thêm vào bảng kênh viral trong ho-so-kenh.md.']]],
      ['🧩','Học công thức từ một bài hay kênh bất kỳ',[
        ['Mổ xẻ một bài viral','Mổ xẻ bài này: [dán link hoặc nội dung]. Chỉ ra: câu mở giữ người xem thế nào, bài chia mấy đoạn, mỗi đoạn làm gì, câu kết và lời kêu gọi ra sao, vì sao nhiều người chia sẻ. Viết thành một khuôn mình dùng lại được.'],
        ['Viết bài theo khuôn bài mẫu','Viết cho mình một bài theo đúng khuôn của bài mẫu này: [dán bài mẫu]. Giữ nhịp, độ dài và cách chuyển ý, nhưng nội dung là chuyện thật của mình trong kho-chuyen-that.md, đúng giọng trong giong-cua-toi.md. Viết 3 bản khác nhau.'],
        ['Học cả một kênh','Học cách làm content của kênh này: [dán link kênh]. Xem 20 bài nhiều tương tác nhất: họ làm dạng bài gì (Reel, ảnh, chữ), mở bài kiểu gì, đăng giờ nào, bao nhiêu bài một ngày. Tóm lại thành 5 điều mình nên học theo.']]],
      ['🎬','Nhờ Claude chuẩn bị quay và làm ảnh',[
        ['Kịch bản quay Reel','Biến bài này thành kịch bản Reel 60 giây: [dán bài]. Chia từng cảnh: lời nói, chữ hiện trên màn hình, mình làm gì trước máy. 3 giây đầu phải giữ được người xem.'],
        ['Câu lệnh tạo ảnh','Viết cho mình câu lệnh để dán vào ChatGPT tạo ảnh cho bài này: [dán bài]. Ảnh dọc 4:5, có chỗ trống phía trên để ghi tiêu đề, phong cách [ví dụ: ấm áp, đời thường, ánh sáng tự nhiên].'],
        ['Chữ trên ảnh','Bài này cần làm ảnh có chữ: [dán bài]. Cho mình 5 câu tiêu đề ngắn, mỗi câu dưới 10 chữ, để ghi to trên ảnh.']]],
      ['🧠','Dạy Claude nhớ lâu, áp dụng mọi lần',[
        ['Nhớ một quy tắc riêng','Từ giờ nhớ quy tắc này của mình: [ví dụ: bài nào cũng kết bằng câu hỏi về chuyện của người đọc]. Ghi vào giong-cua-toi.md mục "Quy tắc riêng của mình" và áp dụng cho mọi bài từ nay.'],
        ['Xem Claude đang nhớ gì','Đọc giong-cua-toi.md, kho-chuyen-that.md và quy-tac-rieng.md (nếu có), tóm tắt cho mình Claude đang nhớ những gì về giọng viết và quy tắc của mình. Chỗ nào cũ hay sai thì hỏi mình để sửa.'],
        ['Bỏ một điều đã dạy sai','Điều này mình dạy sai, bỏ đi: [điều cần bỏ]. Xoá khỏi giong-cua-toi.md và nói mình biết đã xoá ở đâu.']]]];
    G.forEach(function(g,gi){
      var d=el('details','kvcard kvhl-g'); d.style.cssText='padding:12px 16px;margin:0 0 12px'; if(gi===0) d.open=true;
      d.appendChild(el('summary','','<span style="font-weight:800;font-size:17px;cursor:pointer">'+g[0]+' '+esc(g[1])+'</span> <span class="kvmo">('+g[2].length+' câu)</span>'));
      g[2].forEach(function(x){ var r=el('div'); r.style.cssText='border-top:1px solid var(--line);padding:10px 0';
        r.appendChild(el('b','',esc(x[0]))); var t=el('div','lkx',esc(x[1])); t.style.cssText='display:block;margin:6px 0;font-size:15px';
        var b=el('button','hnbtn','📋 Chép câu này'); b.type='button'; b.onclick=function(){ copyBtn(b,x[1],t); }; r.appendChild(t); r.appendChild(b); d.appendChild(r); });
      root.appendChild(d); });
    var sb=hopHuanLuyen(); sb.classList.add('kvcard'); sb.style.cssText='padding:12px 16px;margin:0 0 12px'; root.appendChild(sb);
    root.appendChild(el('p','kvmo','Câu mẫu nào dùng hay, bạn sửa lại theo ý mình và lưu vào ghi chú điện thoại để dùng nhiều lần.'));
  }

  // Bộ công cụ xây kênh (Quỳnh 04/12): đúng mục "Tài liệu và công cụ" của lộ trình 1:1 chị Hạnh, bản dùng chung cho mọi học viên
  // (API lo-trinh-content gửi kèm congcu). Mỗi mục thu gọn, bấm mới mở, cho trang khỏi dài.
  function renderCongCu(root){
    var C=CTX.congcu; if(!C){ root.appendChild(el('div','kvcard kvempty','Chưa tải được bộ công cụ, bạn tải lại trang giúp mình nhé.')); return; }
    function fx(a,cls){ return '<div class="fx '+(cls||'')+'">'+a.map(function(p){ return /^\[/.test(p)?'<span class="slot">'+esc(p.replace(/^\[|\]$/g,''))+'</span>':'<span>'+esc(p)+'</span>'; }).join(' ')+'</div>'; }
    function duong(a){ return '<div class="path">'+a.map(function(x){ return '<span>'+esc(x)+'</span>'; }).join('<i>▸</i>')+'</div>'; }
    function nhom(tieu, phu, html){ var d=el('details','kvcard'); d.style.cssText='padding:12px 16px;margin:0 0 12px'; d.innerHTML='<summary style="font-weight:800;font-size:17px;cursor:pointer">'+tieu+'<div class="kvmo" style="font-weight:500;margin:2px 0 0">'+phu+'</div></summary><div style="margin-top:10px">'+html+'</div>'; root.appendChild(d); return d; }
    root.appendChild(el('p','kvsub','Những thứ cần để dựng kênh: cài đặt Facebook từng bước có ảnh, các dạng bài và cách làm, đồ nghề quay, link học thêm. Bấm từng mục để mở.'));
    var h=(C.huong_dan||[]).map(function(g){
      var t='<details style="border-top:1px solid var(--line);padding:10px 0"><summary style="font-weight:800;cursor:pointer">'+esc(g.t)+(g.time?' <span class="kvb info">⏱ '+esc(g.time)+'</span>':'')+'</summary><p class="kvmo">'+esc(g.why||'')+'</p>';
      if(g.fx) t+='<p><b>Công thức</b></p>'+fx(g.fx);
      if(g.frame) t+='<div class="fr">'+g.frame+'</div>';
      if(g.exs) t+=g.exs.map(function(e){ return '<figure style="margin:8px 0"><img loading="lazy" src="'+esc(e.src)+'" alt="Ví dụ thật" style="max-width:100%;border-radius:10px;border:1px solid var(--line)"><figcaption class="kvmo">'+esc(e.cap||'')+'</figcaption></figure>'; }).join('');
      if(g.prompt) t+='<div style="background:#F8FAFC;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:8px 0"><b>📋 '+esc(g.prompt.label||'Câu lệnh')+'</b><div class="cctx" style="white-space:pre-wrap;font-size:14px;margin:6px 0"></div><button type="button" class="kvx ccp">Sao chép câu lệnh</button>'+(g.prompt.note?'<p class="kvmo">'+esc(g.prompt.note)+'</p>':'')+'</div>';
      t+='<p><b>Làm lần lượt:</b></p><ol class="steps">'+(g.steps||[]).map(function(st){ return '<li>'+esc(st[0])+(st[1]?duong(st[1]):'')+(st[2]?st[2].map(function(im){ return '<img loading="lazy" src="img/'+esc(im)+'" alt="Ảnh chụp màn hình bước này" style="display:block;max-width:100%;margin-top:6px;border-radius:8px;border:1px solid var(--line)">'; }).join(''):'')+'</li>'; }).join('')+'</ol>';
      if((g.xong||[]).length) t+='<p><b>Xong khi:</b></p><ul>'+g.xong.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>';
      if(g.luu) t+='<p class="kvmo">'+esc(g.luu)+'</p>';
      return t+'</details>'; }).join('');
    // Công cụ phải tải về máy (Quỳnh 06/12: "thêm các công cụ cần tải về, ví dụ công cụ chép lời video"). Lệnh khớp CAI_DAT.md của bộ kit.
    var TAI=[
      {i:'🤖',n:'Claude trên máy tính',d:'Chạy toàn bộ 7 lệnh của Hiểu Kênh. Dùng gói Pro.',u:'https://claude.com/download',ub:'Tải Claude'},
      {i:'🌐',n:'Claude trong Chrome',d:'Để Claude đọc Facebook của bạn và đăng bài giúp. Bấm Add to Chrome rồi đăng nhập Facebook trong Chrome.',u:'https://chromewebstore.google.com/search/claude',ub:'Mở Chrome Web Store'},
      {i:'🐍',n:'Python (chỉ máy Windows)',d:'Máy chưa có Python thì cài trước, nhớ tick ô "Add to PATH". Mac có sẵn.',u:'https://www.python.org/downloads/',ub:'Tải Python'},
      {i:'🎙️',n:'Công cụ chép lời video',d:'Tải Reel viral, cắt khung hình và chép lời nói ngay trên máy bạn, không tốn lượt Claude. Cài 1 lần. Dán câu "Cài công cụ chép lời video giúp mình" cho Claude để nó tự chạy và hỏi bạn bấm Cho phép.',
        cmd:[['Mac','python3 -m pip install --user yt-dlp imageio-ffmpeg faster-whisper numpy'],['Windows','py -m pip install --user yt-dlp imageio-ffmpeg faster-whisper numpy'],['Thử chép lời 1 Reel','python3 cong-cu/chep_reel.py <link Reel công khai> thu-reel --loi']]}
    ];
    nhom('💻 Công cụ cần tải về máy','Claude, Chrome, Python, công cụ chép lời video. Cài 1 lần', TAI.map(function(t){
      return '<div class="kvtai"><div class="kvtai1"><span>'+t.i+'</span><b>'+esc(t.n)+'</b>'+(t.u?'<a class="kvkf" href="'+esc(t.u)+'" target="_blank" rel="noopener noreferrer">'+esc(t.ub)+' ↗</a>':'')+'</div><div class="kvmo" style="margin:2px 0 0">'+esc(t.d)+'</div>'+
        (t.cmd||[]).map(function(c){ return '<div class="kvtcmd"><small>'+esc(c[0])+'</small><code>'+esc(c[1])+'</code><button type="button" class="kvccp" data-c="'+esc(c[1])+'">Sao chép</button></div>'; }).join('')+'</div>'; }).join(''));
    Array.prototype.forEach.call(root.querySelectorAll('.kvccp'),function(b){ b.onclick=function(){ copyBtn(b, b.getAttribute('data-c'), b.previousSibling); }; });
    var d1=nhom('⚙️ Cài đặt kênh từng bước','Trang cá nhân hay Page, chế độ chuyên nghiệp, thanh toán và thuế, ảnh đại diện, ảnh bìa, giới thiệu, bài tự giới thiệu, góc quay, lên lịch bài', h);
    Array.prototype.forEach.call(d1.querySelectorAll('details'),function(dd,i){ var g=C.huong_dan[i]; var bx=dd.querySelector('.cctx'); if(bx&&g.prompt){ bx.textContent=g.prompt.text||''; dd.querySelector('.ccp').onclick=function(){ copyBtn(this, g.prompt.text||'', bx); }; } });
    nhom('🎬 Các dạng bài và cách làm','Ảnh ví dụ, bản chất, khi nào dùng, từng bước làm, công cụ, video hướng dẫn', (C.dang_bai||[]).map(function(a){
      return '<details style="border-top:1px solid var(--line);padding:10px 0"><summary style="font-weight:800;cursor:pointer">'+esc(a.name)+(a.nen_lam?' <span class="kvb warn">ai cũng nên làm</span>':'')+'</summary><img loading="lazy" src="https://hesinhthaihieu.com/webxaynhanhieu/assets/formats/'+esc(a.id)+'.jpg" alt="Ví dụ '+esc(a.name)+'" style="display:block;max-width:300px;width:100%;margin:8px 0;border-radius:10px;border:1px solid var(--line)"><p><b>Bản chất:</b> '+esc(a.ban_chat)+'</p><p><b>Khi nào dùng:</b> '+esc(a.khi_nao_dung)+'</p><p><b>Làm theo từng bước:</b></p><ol class="steps">'+a.cach_lam.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ol>'+((DANG_HD[a.id]||{}).cc&&DANG_HD[a.id].cc.length?'<p style="margin:8px 0 0"><b>Công cụ:</b></p>'+ccHtml(DANG_HD[a.id].cc):'')+hdHtml(a.id, a.name)+((a.bai_mau||[]).length?'<p style="margin:8px 0 0"><b>Bài mẫu:</b> '+a.bai_mau.map(function(u,i){ return '<a href="'+esc(safeUrl(u))+'" target="_blank" rel="noopener noreferrer" style="font-weight:700">bài '+(i+1)+' ↗</a>'; }).join(' · ')+'</p>':'')+'<p class="kvmo" style="margin-top:10px"><b>Ngành hợp:</b> '+esc(a.nganh_phu_hop.join('; '))+'. <b>Không hợp:</b> '+esc(a.nganh_khong_hop.join('; '))+'.</p><p class="kvmo">'+esc(a.ket_luan)+'</p></details>'; }).join(''));
    nhom('🎒 Đồ nghề tối thiểu','Đèn, giá đỡ, mic, ứng dụng miễn phí. Có rồi thì bỏ qua', '<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:15px"><tr><th style="text-align:left">Món</th><th style="text-align:left">Giá</th><th style="text-align:left">Dùng để</th></tr>'+(C.do_nghe||[]).map(function(g){ return '<tr style="border-top:1px solid var(--line)"><td style="padding:6px 8px 6px 0"><b>'+esc(g.n)+'</b>'+(g.must?' <span class="kvb warn">nên có</span>':'')+'</td><td style="padding:6px 8px">'+esc(g.p)+'</td><td style="padding:6px 0">'+esc(g.note||'')+(g.u?'<br><a href="'+esc(safeUrl(g.u))+'" target="_blank" rel="noopener sponsored">Mua ở Shopee ↗</a>':'')+'</td></tr>'; }).join('')+'</table></div><p class="kvmo">Link Shopee là link giới thiệu của Quỳnh: mua qua link Quỳnh nhận hoa hồng nhỏ, giá bạn trả không đổi.</p>');
    nhom('📚 Học thêm (link)','Bộ công cụ 7 bước, checklist 3 tháng, Meta, CapCut, Canva…', (C.hoc||[]).map(function(l){ return '<div style="border-top:1px solid var(--line);padding:8px 0"><a href="'+esc(safeUrl(l.u))+'" target="_blank" rel="noopener noreferrer" style="font-weight:800">'+esc(l.n)+' ↗</a><div class="kvmo" style="margin:2px 0 0">'+esc(l.d||'')+'</div></div>'; }).join(''));
  }
  // Câu mời mỗi chương trình (Quỳnh 27/12). Không ghi giờ Zoom, hạn đăng ký hay giá để khỏi lỗi thời; chỉ dùng điều đã duyệt.
  function renderCauMoi(root){
    var L=[
      {i:'🎥',n:'Zoom miễn phí hằng tuần',u:'https://hesinhthaihieu.com/xay-kenh/',t:['Mình có buổi Zoom xây kênh miễn phí hằng tuần cho cả nhà.','','Buổi này mình làm trực tiếp:','- Dùng AI tìm ngách kênh hiệu quả và ra tiền nhất cho từng người','- Chỉ ra điểm đang làm kênh mình đứng yên','','Chưa có link vào Zoom thì lấy ở đây, 1 phút là xong:']},
      {i:'🚀',n:'KÊNH NỔ VIEW (30 ngày đồng hành)',u:'https://hesinhthaihieu.com/xay-kenh/kenh-no-view/',t:['Đang đăng đều mà kênh vẫn đứng yên thì mình mời bạn vào KÊNH NỔ VIEW.','','30 ngày đồng hành, có nhóm nhỏ nhắc nhau mỗi ngày, có giải thưởng và học bổng cho người tiến bộ nhất.','','Xem chi tiết và đăng ký ở đây:']},
      {i:'🤖',n:'Bộ kit Xây Kênh Tự Động',u:'https://hesinhthaihieu.com/xay-kenh/he-thong-tu-dong/',t:['Bạn nào muốn máy làm thay thì xem Bộ kit Xây Kênh Tự Động.','','AI tìm bài viral, xếp lịch đăng, trả lời bình luận thay mình.','','Xem trang thật đang chạy và đăng ký ở đây:']},
      {i:'🧩',n:'App Xây Nhân Hiệu',u:'https://hesinhthaihieu.com/webxaynhanhieu/lp/',t:['Bạn nào muốn tự làm trên điện thoại thì dùng App Xây Nhân Hiệu.','','AI giúp tìm định vị, viết bài, chấm điểm và lên lịch đăng.','','Dùng thử miễn phí ở đây:']},
      {i:'🎬',n:'Làm Chủ Edit Video Bằng AI',u:'https://hesinhthaihieu.com/edit-video-ai/lp/',t:['Bạn nào muốn tự dựng video ngắn mà không rành phần mềm thì xem lớp Edit Video Bằng AI.','','Xem chi tiết và đăng ký ở đây:']},
      {i:'🤝',n:'Huấn Luyện 1:1 Xây Nhân Hiệu',u:'https://hesinhthaihieu.com/xay-nhan-hieu-1-1/lp/',t:['Bạn nào muốn có người kèm thì có chương trình Huấn Luyện 1:1 Xây Nhân Hiệu.','','Mình đi cùng và sửa từng bài tới khi kênh có kết quả. Tặng 1 tháng dùng app.','','Xem chi tiết ở đây:']}
    ];
    root.appendChild(el('p','kvsub','Mỗi chương trình một câu mời kèm link. Bấm Copy rồi dán thẳng vào nhóm Zalo hoặc bình luận.'));
    L.forEach(function(g){
      var full=g.t.join('\n')+'\n'+g.u;
      var c=el('div','kvcard'); c.style.cssText='padding:14px 16px;margin:0 0 12px';
      c.innerHTML='<div style="font-weight:800;font-size:17px">'+g.i+' '+esc(g.n)+'</div><div class="cmtx" style="white-space:pre-wrap;font-size:15px;line-height:1.55;margin:8px 0;background:#F8FAFC;border:1px solid var(--line);border-radius:10px;padding:10px 12px"></div><button type="button" class="kvx cmbt">Copy câu mời</button>';
      var bx=c.querySelector('.cmtx'); bx.textContent=full;
      var bt=c.querySelector('.cmbt'); bt.onclick=function(){ copyBtn(bt, full, bx); };
      root.appendChild(c);
    });
  }
  var RENDER = { 'cau-moi':renderCauMoi, 'bat-dau':renderBatDau, 'cach-dung':renderCachDung, 'huan-luyen':renderHuanLuyen, 'cong-cu':renderCongCu, 'ho-so':function(r,D){ var ch=0; renderBang(r,D,{hoSo:1,chen:function(x){ ch=1; winCards(x); }}); if(!ch) winCards(r); deckify(r,'ho-so'); }, 'lich':renderLich, 'bo-link':renderLink, 'hom-nay':function(r,D){ renderHomNay(r,D); if(!CTX.demo) r.appendChild(hopHuanLuyen()); }, 'duyet-dang':renderDuyet(false), 'binh-luan':renderDuyet(true), 'tuan':function(r,D){ renderBang(r,D); deckify(r,'tuan'); } };

  function ago(iso){ try{ var d=new Date(iso); return d.toLocaleString('vi-VN'); }catch(e){ return ''; } }

  /* d = { name, pages:{ key:{ data, updated_at } } } ; opts = { logout:fn } */
  // Hướng dẫn "trỏ" thẳng vào từng chỗ trên màn hình (Quỳnh 07/12: để hộp chữ thì không ai đọc): làm tối nền, khoanh sáng đúng nút/khối, bong bóng nói ngắn.
  // Tự chạy lần đầu vào mỗi mục; nút "❓ Hướng dẫn" chạy lại. Bước nào không tìm thấy phần tử (đang ẩn) thì tự bỏ qua.
  function kvVis(){ for(var i=0;i<arguments.length;i++){ var a=arguments[i], list;
      if(a.charAt(0)==='~'){ var pr=a.slice(1).split('|'), re=new RegExp(pr[1],'i'); list=[].slice.call(document.querySelectorAll('#kit '+pr[0])).filter(function(e){ return re.test(e.textContent); }); } else list=document.querySelectorAll('#kit '+a); for(var j=0;j<list.length;j++){ var r=list[j].getBoundingClientRect(); if(r.width>0&&r.height>0) return list[j]; } } return null; }
  var TOURS={
    'cach-dung':[['.kvcd-ngay','Một ngày dùng bộ kit','Đọc từ trên xuống: việc nào bạn tự làm, việc nào Claude tự chạy, làm lúc mấy giờ.'],['.kvcd-bl','Trả lời bình luận tự động','Cài một lần theo 4 bước này là Claude tự trả lời khách mỗi giờ.'],['.kvcd-hong','Tự động không chạy?','Kiểm 4 điều này trước khi nhắn hỏi.']],
    'huan-luyen':[['.kvhl-nt','4 cách nói để Claude hiểu','Đọc 4 điều này trước, rồi mới chép câu mẫu bên dưới.'],['.kvhl-g','Câu mẫu theo từng việc','Bấm mở một nhóm, bấm chép câu, sửa chỗ trong ngoặc vuông rồi dán vào Claude.']],
    'bat-dau':[['.kvbd','Các bước làm lần đầu','Làm lần lượt từ trên xuống: tải bộ kit, cài, rồi chạy lệnh đầu tiên.'],['.kvbdcau .hnbtn','Bấm để chép','Bấm nút này, rồi mở Claude và dán vào. Claude sẽ tự cài giúp bạn.'],['.kvbdt','Làm xong thì tick','Xong bước nào, bấm vòng tròn số để tick. Trang nhớ giúp bạn.'],['~summary|kiểm 5 điều','Kiểm trước khi cài','Thiếu một trong 5 điều này thì Claude chạy chậm hoặc ra kết quả kém.'],['~h3|Dùng mỗi ngày','Cài xong thì sang đây','Tab Dùng mỗi ngày chỉ rõ lệnh nào gõ trước, mỗi sáng làm gì.'],['.kvbar','.kvside','Đổi sang mục khác','Dùng thanh này để vào Lịch, Hôm nay, Đăng, Bình luận. Mục nào cũng có nút "Hướng dẫn".']],
    'ho-so':[['.kvdn','.kvside','Các mục của hồ sơ','Bấm tên mục để chuyển. Trên điện thoại cũng có thể vuốt ngang.'],['~h2|một nhìn','Số của kênh bạn','Các ô to này là số hiện tại của kênh: người theo dõi, lượt xem bài bình thường, giờ đăng tốt nhất.'],['~h2|ngách','Ngách của bạn','Đây là chủ đề kênh bạn nên làm. Mọi bài sau này đi theo ngách này.'],['~h2|bio','Câu bio','Chọn 1 câu, chép rồi dán vào phần giới thiệu trang Facebook của bạn.'],['.kvkf','Học từ kênh viral','Bấm Theo dõi để mở kênh viral cùng ngách, xem họ làm gì rồi học theo.'],['~h2|việc còn lại','Việc còn lại','Những việc bạn chưa làm, làm dần từng cái.'],['.kvdnx','Sang mục kế tiếp','Xem xong một mục thì bấm Tiếp.']],
    'lich':[['.kvgvl','Giờ vàng','Đăng đúng các giờ này thì bài được nhiều người xem hơn. Mỗi tuần chỉnh lại theo số liệu thật của bạn.'],['.kvpr','Bạn đang ở tuần mấy','Thanh này cho biết bạn đang ở tuần nào trong 13 tuần và chặng nào.'],['.kvsobai','.kvmix','Số bài mỗi ngày','Chọn số bài vừa sức bạn làm đều mỗi ngày. Lịch tự thêm hoặc bớt khung giờ.'],['.kvdchips','.kvgrid','Chọn ngày','Bấm ngày để xem các bài cần đăng ngày đó, xếp theo giờ.'],['.kvday .kvcell[data-r]','.kvgrid .kvcell[data-r]','Mỗi thẻ là một bài','Bấm thẻ để xem câu mở, bố cục và 5 bản viết sẵn. Ưng bản nào bấm "Chọn bài này".'],['.kvmix','Tỷ lệ loại bài','Thanh màu này cho biết tuần này đăng bao nhiêu phần bài kiến thức, chuyện, bình luận, bán hàng.']],
    'hom-nay':[['.kvh1','Hôm nay bạn làm được mấy bài','Thanh này tự tính theo các bài bạn đã tick "Đã đăng".'],['.hngio','.kvcard','Mỗi khung là một bài','Giờ to bên trái là giờ nên đăng. Mở bài theo đúng giờ.'],['.hncp','.hnbtn','Sao chép bài','Bấm đây, rồi dán lên Facebook và đăng. Không phải gõ lại gì.'],['.hntep','Bình luận ghim','Đăng bài xong, dán bình luận này ngay dưới bài.'],['~summary|công thức','Học công thức','Mở ra nếu muốn biết vì sao bài mẫu này viral để học cách viết.']],
    'bo-link':[['.kvcard','h2','Link sản phẩm','Mỗi chủ đề có sẵn câu mời kèm link.'],['.hnbtn','.kvx','Chép câu mời','Bấm chép rồi dán vào bình luận đầu tiên dưới bài của bạn.']],
    'duyet-dang':[['.kvseg','Chọn nơi đăng','Mỗi nút là một nơi đăng. Số màu vàng là bài đang chờ đăng.'],['~h2|chọn đăng','Bài bạn đã chọn','Chỉ những bài bạn bấm "Đăng tự động bài này" ở Bài hôm nay mới nằm ở đây.'],['~summary|Cài đặt','Bật tự đăng','Mở ra để bật hoặc tắt Claude đăng.']],
    'binh-luan':[['~div|trả lời bình luận bài nào','Chọn bài để trả lời','Để "Tất cả bài", hoặc chọn "Chỉ bài mình chọn" rồi tick đúng bài muốn Claude trả lời.'],['~div|Cách Claude trả lời','Cách trả lời','Tự trả lời luôn hay chờ bạn duyệt, mấy giờ một lần: chỉnh ở đây.']],
    'tuan':[['.kvso','h2','So với tuần trước','Mũi tên xanh là tăng, đỏ là giảm. Chỉ cần biết tăng hay giảm.'],['.kvdn','.kvcard','Các mục của báo cáo','Bấm tên mục hoặc vuốt ngang để xem từng phần.'],['.kvdnx','.kvcard','Xem tiếp từng mục','Dạng bài và giờ nào thắng thì tuần sau làm nhiều hơn.']],
    'cong-cu':[['#kit details summary','h2','Bấm để mở','Bấm vào công cụ bạn cần, làm theo hướng dẫn tải và cài. Không cần cài hết.']]};
  function kvTour(key, steps, onDone){
    // Trang đang được nhúng làm khung xem trước trên ladipage (Quỳnh 18/12): không bật hướng dẫn, kẻo bảng che mất khung.
    if(window.self!==window.top){ if(onDone) onDone(); return; }
    var list=steps.map(function(st){ var e=null; for(var i=0;i<st.length-2&&!e;i++) e=kvVis(st[i]); if(e&&e.tagName==='H2'&&e.parentElement&&/\bkvcd\b/.test(e.parentElement.className)) e=e.parentElement; return e?{e:e,t:st[st.length-2],x:st[st.length-1]}:null; }).filter(Boolean);
    var old=document.getElementById('kv-tour'); if(old) old.remove();
    if(!list.length){ if(onDone) onDone(); return; }
    var ov=document.createElement('div'); ov.id='kv-tour'; ov.style.cssText='position:fixed;inset:0;z-index:99999'; document.body.appendChild(ov);
    function close(){ ov.remove(); document.removeEventListener('keydown',esc); try{ localStorage.setItem('kv-tour-'+key,'1'); }catch(e){} if(onDone) onDone(); }
    function esc(ev){ if(ev.key==='Escape') close(); } document.addEventListener('keydown',esc);
    function show(i){ var st=list[i]; try{ if(st.e.getBoundingClientRect().height>window.innerHeight*.4){ st.e.scrollIntoView({block:'start'}); window.scrollBy(0,-110); } else st.e.scrollIntoView({block:'center'}); }catch(e){}
      setTimeout(function(){ var r=st.e.getBoundingClientRect(), W=window.innerWidth, H=window.innerHeight; ov.innerHTML='';
        var rt=r.top, rh=r.height, tall=rh>H*.4; if(tall){ rt=Math.max(rt,60); rh=Math.min(rh,H*.42); }
        var sp=document.createElement('div'); sp.style.cssText='position:fixed;top:'+(rt-6)+'px;left:'+(r.left-6)+'px;width:'+(r.width+12)+'px;height:'+(rh+12)+'px;border-radius:12px;box-shadow:0 0 0 9999px rgba(17,24,39,.74);border:3px solid #FDBA74;pointer-events:none'; ov.appendChild(sp);
        var w=Math.min(330,W-24), c=document.createElement('div'); c.style.cssText='position:fixed;width:'+w+'px;background:#fff;border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.35);padding:16px;font-family:inherit';
        c.innerHTML='<div style="font-size:12.5px;font-weight:800;color:#EA580C;letter-spacing:.06em">BƯỚC '+(i+1)+'/'+list.length+'</div><div style="font-weight:800;font-size:18px;margin:4px 0">'+esc2(st.t)+'</div><div style="font-size:16px;line-height:1.55;color:#374151">'+esc2(st.x)+'</div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px"><span id="kvt-skip" style="font-size:15px;color:#9CA3AF;padding:8px 4px;cursor:pointer">Bỏ qua</span><div style="display:flex;gap:8px">'+(i>0?'<span id="kvt-back" style="font-size:15px;font-weight:700;color:#EA580C;padding:9px 12px;cursor:pointer">← Trước</span>':'')+'<span id="kvt-next" style="font-size:16px;font-weight:800;color:#fff;background:#EA580C;padding:9px 18px;border-radius:999px;cursor:pointer">'+(i===list.length-1?'Xong ✓':'Tiếp →')+'</span></div></div>';
        ov.appendChild(c); var h=c.offsetHeight, left=Math.min(Math.max(12,r.left+r.width/2-w/2),W-w-12), top=tall?H-h-84:((r.bottom+16+h<H)?r.bottom+16:Math.max(12,r.top-16-h));
        c.style.left=left+'px'; c.style.top=top+'px';
        var ar=document.createElement('div'); var ab=!tall&&r.bottom+16+h<H; ar.style.display=tall?'none':''; ar.style.cssText+=''; ar.style.cssText='position:fixed;width:16px;height:16px;background:#fff;transform:rotate(45deg);left:'+Math.min(Math.max(left+20,r.left+r.width/2-8),left+w-36)+'px;top:'+(ab?top-8:top+h-8)+'px'; ov.insertBefore(ar,c);
        c.querySelector('#kvt-skip').onclick=close; c.querySelector('#kvt-next').onclick=function(){ if(i===list.length-1) close(); else show(i+1); }; var bk=c.querySelector('#kvt-back'); if(bk) bk.onclick=function(){ show(i-1); }; },80); }
    show(0); }
  // Câu "phụ" do AI viết thường dài mà chỉ là nguồn số liệu (Quỳnh 07/12: chữ dài dòng để làm gì) -> chỉ giữ một nút nhỏ, bấm mới đọc
  function phuGon(t){ t=String(t||''); if(t.length<=70) return el('p','kvsub',esc(t)); var d=el('details','kvsub'); d.innerHTML='<summary style="cursor:pointer">Nguồn số liệu</summary><div style="margin-top:4px">'+esc(t)+'</div>'; return d; }
  function esc2(t){ return String(t==null?'':t).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function huongDan(key){ if(!TOURS[key]) return null; var b=el('button','kvhdb','❓ Hướng dẫn mục này'); b.type='button'; b.onclick=function(){ kvTour(key,TOURS[key]); };
    var seen=false; try{ seen=localStorage.getItem('kv-tour-'+key)==='1'; }catch(e){}
    if(!seen) setTimeout(function(){ if(document.querySelector('#kit .kvhdb')===b) kvTour(key,TOURS[key]); },900);
    return b; }
  // Thẻ "Việc tiếp theo" ở đầu mọi tab (Quỳnh 22/12): người mới không biết bước kế tiếp, nên trang tự nhìn dữ liệu và chỉ đúng MỘT việc.
  function viecTiep(cur){
    var P=CTX.pages||{}, now=new Date(), hn=P['hom-nay'], dd=(P['duyet-dang']||{}).data||{}, viec=null;
    function homNay(iso){ if(!iso) return false; var d=new Date(iso); return d.toDateString()===now.toDateString(); }
    // lệnh 4 ghi ngày dạng "2026-12-03" hoặc "03/12/2026"; chạy tối hôm trước thì ngày là hôm nay, vẫn tính là đã có bài
    var ng=String(((hn||{}).data||{}).ngay||''), m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(ng); if(m) ng=m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
    var hnIso=now.getFullYear()+'-'+('0'+(now.getMonth()+1)).slice(-2)+'-'+('0'+now.getDate()).slice(-2);
    if(!P['ho-so']) viec={t:'Bước đầu tiên: cho Claude phân tích kênh của bạn.',l:'/hieukenh-1-phan-tich-kenh',g:'bat-dau',gt:'Chưa cài? Xem cách cài'};
    else if(!P['lich']) viec={t:'Tiếp theo: lập lịch đăng tuần.',l:'/hieukenh-2-lap-lich-chu-de'};
    else if(!P['bo-link']) viec={t:'Tiếp theo: gom link sản phẩm, để bài nào cũng gắn sẵn link.',l:'/hieukenh-3-bo-link'};
    else if(!hn||(!homNay(hn.updated_at)&&ng<hnIso)) viec={t:'Sáng nay chưa có bài. Gõ lệnh này trên máy tính để Claude viết bài hôm nay.',l:'/hieukenh-4-hom-nay',g:'hom-nay',gt:'Xem tab Bài hôm nay'};
    else if(P['ho-so'].updated_at&&(now-new Date(P['ho-so'].updated_at))>30*864e5) viec={t:'Đã hơn 1 tháng chưa phân tích lại kênh. Gõ lệnh này để Claude cập nhật theo số liệu mới.',l:'/hieukenh-1-phan-tich-kenh'};
    else if(now.getDay()===1&&P['tuan']&&cur!=='tuan') viec={t:'Hôm nay thứ 2: đọc báo cáo tuần và xem lịch tuần mới.',g:'tuan',gt:'Mở Báo cáo tuần'};
    else if(!(dd.cai_dat_bl||{}).lan_cuoi) viec={t:'Chưa cài trả lời bình luận tự động. Cài một lần, 5 phút.',g:'cach-dung',gt:'Xem cách cài'};
    else viec={t:'Hôm nay đủ việc rồi. Đăng đúng giờ ở tab Lịch, tối nhớ xem tab Bình luận.',ok:1};
    if(viec.g===cur) viec.g=null;
    var c=el('div','kvcard'); c.style.cssText='padding:12px 14px;margin:0 0 14px;border:2px solid '+(viec.ok?'#16A34A':'#EA580C')+';background:'+(viec.ok?'#F0FDF4':'#FFF7ED');
    c.innerHTML='<div style="font-weight:800;font-size:16px">'+(viec.ok?'✅ ':'👉 Việc tiếp theo: ')+'<span style="font-weight:600">'+esc(viec.t)+'</span></div>';
    var hang=el('div'); hang.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center';
    if(viec.l){ var code=el('code','',esc(viec.l)); code.style.cssText='font-size:14px;background:#fff;padding:6px 10px;border-radius:8px;border:1px solid var(--line)'; var b=el('button','hnbtn','📋 Chép lệnh'); b.type='button'; b.onclick=function(){ copyBtn(b,viec.l,code); }; hang.appendChild(code); hang.appendChild(b); }
    if(viec.g){ var a=el('button','kvx',esc(viec.gt)+' ›'); a.type='button'; a.onclick=function(){ if(CTX.go) CTX.go(viec.g); }; hang.appendChild(a); }
    if(hang.childNodes.length) c.appendChild(hang);
    return c;
  }

  function render(host, d, opts){
    injectCss(); host.innerHTML=''; host.className=''; host.setAttribute('id','kit');
    var pages=(d&&d.pages)||{}, name=(d&&d.name)||''; CTX={demo:!!(d&&d.demo),pages:pages,name:name,kitUrl:(d&&d.kitUrl)||'',zalo:(d&&d.zalo)||'',congcu:(d&&d.congcu)||null};
    // Tên sản phẩm đổi 03/12 (Quỳnh chọn): "Hiểu Kênh", link /lotrinh90ngay/ giữ nguyên để học viên cũ không mất link
    // Nhận diện thương hiệu luôn có mặt (Quỳnh 04/12): dải đầu trang + chân trang liên hệ ở mọi trang Lộ trình, cả bản xem thử
    host.appendChild(el('div','kvbrand','<span class="kvb-dot"></span><b>HỆ SINH THÁI HIỂU</b> <span>·</span> <a href="https://www.facebook.com/tuquynh911/" target="_blank" rel="noopener">Tú Quỳnh</a><button type="button" class="kvdk" title="Chế độ tối">🌙</button>'));
    (function(){ var bt=host.querySelector('.kvdk'), ap=function(on){ host.classList.toggle('kvdark',on); document.documentElement.classList.toggle('kvdk-on',on); if(bt) bt.textContent=on?'☀️':'🌙'; };
      var on=false; try{ on=localStorage.getItem('kv-dark')==='1'; }catch(e){} ap(on);
      if(bt) bt.onclick=function(){ on=!on; try{ localStorage.setItem('kv-dark',on?'1':'0'); }catch(e){} ap(on); }; })();
    var head=el('div','kvh','<h1>Xây Kênh Tự Động <span style="font-weight:600">của</span> <em>'+esc(name)+'</em></h1>');
    // Bản xem thử (khách chưa mua): bỏ mục chỉ dành cho người đã mua (cài đặt, công cụ, link aff riêng), thêm dải báo chỉ xem
    if(CTX.demo) TABS=TABS.filter(function(t){ return ['bat-dau','cach-dung','huan-luyen','cong-cu','cau-moi'].indexOf(t.key)<0; });
    TABS=TABS.filter(function(t){ return !t.chu || (!CTX.demo && window.LT_SLUG===t.chu); });
    var out=el('button','kvx','Thoát'); if(CTX.demo) out.style.display='none'; out.type='button'; out.onclick=function(){ if(opts&&opts.logout) opts.logout(); }; head.appendChild(out); host.appendChild(head);
    // Nút nổi luôn thấy khi cuộn (Quỳnh 04/12: trang xem thử phải có đường về ladipage để khách mua), trên điện thoại nằm trên thanh tab dưới
    if(CTX.demo&&!document.getElementById('kvbuy')){ var by=el('a','kvbuy','Xem giá & đăng ký ›'); by.id='kvbuy'; by.href='https://hesinhthaihieu.com/xay-kenh/he-thong-tu-dong/'; by.target='_top'; document.body.appendChild(by); }
    if(CTX.demo) host.appendChild(el('div','kvdemo','<div class="kvd-t">👀 <b>Trang thật đang chạy.</b> Chỉ xem, không sửa được.</div><div class="kvd-b"><a href="https://hesinhthaihieu.com/xay-kenh/he-thong-tu-dong/">Xem giá &amp; đăng ký</a><a class="g" href="'+esc(CTX.zalo||'https://zalo.me/0866849193')+'" target="_blank" rel="noopener">Hỏi qua Zalo</a></div>'));
    if(!CTX.demo) host.appendChild(el('p','kvsub','Claude tự cập nhật các bảng này sau mỗi lần bạn chạy lệnh.'));
    // Gợi ý cài lên màn hình chính điện thoại (PWA, manifest.json + sw.js cùng thư mục). Ẩn nếu đã mở dạng app hoặc khách đã bấm Đã hiểu.
    try{
      var daApp=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone, daDong=localStorage.getItem('kv-pwa-hint')==='1', mayTinh=!(window.matchMedia&&window.matchMedia('(max-width:860px)').matches);
      // Đã mở dạng app thì nhớ luôn, mở lại bằng trình duyệt cũng không nhắc cài nữa; trên máy tính cũng không nhắc (Quỳnh 05/12)
      if(daApp){ try{ localStorage.setItem('kv-pwa-hint','1'); }catch(e){} }
      if(!CTX.demo&&!daApp&&!daDong&&!mayTinh){
        var pw=el('details','kvpwa','<summary>📱 <b>Cài lên điện thoại như app</b></summary><div class="kvpb"><b>iPhone:</b> Safari, nút Chia sẻ, “Thêm vào Màn hình chính”.<br><b>Android:</b> Chrome, dấu ⋮, “Cài đặt ứng dụng”.</div>');
        var bt=el('button','kvx','Mình cài rồi, ẩn đi'); bt.type='button'; bt.onclick=function(){ try{ localStorage.setItem('kv-pwa-hint','1'); }catch(e){} pw.remove(); }; pw.lastChild.appendChild(bt); host.appendChild(pw);
      }
    }catch(e){}
    // Báo có bản mới (Quỳnh 04/12): app cài trên màn hình có thể giữ bản cũ. So số bản trong index.html với bản kit-view.js đang chạy mỗi lần mở lại app.
    (function(){ var cur=(Array.prototype.map.call(document.scripts,function(x){ return (/kit-view\.js\?v=([\w]+)/.exec(x.src)||[])[1]; }).filter(Boolean)[0])||''; if(!cur||CTX.demo) return;
      var kt=function(){ fetch(location.pathname.replace(/[^\/]*$/,'')+'?_='+Date.now(),{cache:'no-store'}).then(function(r){ return r.text(); }).then(function(h){ var m=/kit-view\.js\?v=([\w]+)/.exec(h); if(m&&m[1]!==cur&&!document.getElementById('kvnew')){ var b=el('button','kvnew','🔄 Có bản mới. Bấm để cập nhật'); b.id='kvnew'; b.type='button'; b.onclick=function(){ location.reload(); }; document.body.appendChild(b); } }).catch(function(){}); };
      document.addEventListener('visibilitychange',function(){ if(!document.hidden) kt(); }); setTimeout(kt,4000); })();
    var menuBt=el('button','kvmenu'); menuBt.type='button'; host.appendChild(menuBt);
    var barEl=el('nav','kvbar'); host.appendChild(barEl);
    var lay=el('div','kvlay'), tabsEl=el('nav','kvside'), ov=el('div','kvov'), body=el('div'); body.style.minWidth='0'; lay.appendChild(tabsEl); lay.appendChild(body); host.appendChild(lay); host.appendChild(ov);
    host.appendChild(el('div','kvfoot','<div class="kvf-h"><b>Tú Quỳnh</b> · Founder | Hiểu Hạnh</div><div class="kvf-s">Hệ Sinh Thái HIỂU: Sức khỏe – Tâm thức – Tài chính – Xây kênh</div><div class="kvf-l"><a href="https://zalo.me/0866849193" target="_blank" rel="noopener">💬 Zalo 0866 849 193</a><a href="https://www.facebook.com/tuquynh911/" target="_blank" rel="noopener">Facebook</a><a href="https://www.tiktok.com/@hieudehanhphuc_tuquynh" target="_blank" rel="noopener">TikTok</a><a href="mailto:Ruby.tuquynh911@gmail.com">Email</a></div><div class="kvf-s" style="margin-top:6px">Cần hỗ trợ, nhắn Zalo, mình trả lời ngay.</div>'));
    function dong(){ tabsEl.classList.remove('mo'); ov.classList.remove('mo'); }
    function moNgan(){ tabsEl.classList.add('mo'); ov.classList.add('mo'); } ov.onclick=dong;
    var first=TABS.filter(function(t){return !t.tinh&&pages[t.src||t.key];})[0]||TABS[0]; var cur=(first||TABS[0]).key;
    try{ var h=(location.hash||'').replace('#',''); if(TABS.some(function(t){return t.key===h;})) cur=h; }catch(e){}
    function show(){
      tabsEl.innerHTML=''; var nhomTruoc='';
      TABS.forEach(function(t){ if(t.nhom!==nhomTruoc){ tabsEl.appendChild(el('div','kvgr',esc(t.nhom))); nhomTruoc=t.nhom; }
        var b=el('button','kvit'+(t.key===cur?' on':''),'<span class="n">'+t.ic+'</span><span class="kvtx">'+esc(t.ten)+(DUNG[t.key]?'<small>'+DUNG[t.key]+'</small>':'')+'</span>'); b.type='button';
        b.onclick=function(){ cur=t.key; try{ history.replaceState(null,'','#'+cur); }catch(e){} dong(); show(); try{ window.scrollTo(0,0); }catch(e){} }; tabsEl.appendChild(b); });
      var tc=TABS.filter(function(x){return x.key===cur;})[0]; menuBt.innerHTML='☰ &nbsp;'+tc.ic+' '+esc(tc.ten);
      // thanh tab dưới đáy: 4 mục hằng ngày có trong danh sách + "Thêm"
      barEl.innerHTML=''; var CHINH=['hom-nay','lich','duyet-dang','binh-luan'], SHORT={'hom-nay':'Hôm nay','lich':'Lịch','duyet-dang':'Đăng','binh-luan':'Bình luận'}, conLai=false;
      CHINH.forEach(function(k){ var tt=TABS.filter(function(x){return x.key===k;})[0]; if(!tt) return;
        var b=el('button',k===cur?'on':'','<i>'+tt.ic+'</i><span>'+SHORT[k]+'</span>'); b.type='button';
        b.onclick=function(){ cur=k; try{ history.replaceState(null,'','#'+cur); }catch(e){} dong(); show(); try{ window.scrollTo(0,0); }catch(e){} }; barEl.appendChild(b); });
      var trongBar=CHINH.indexOf(cur)>=0, mb=el('button',trongBar?'':'on','<i>☰</i><span>Thêm</span>'); mb.type='button'; mb.onclick=moNgan; barEl.appendChild(mb);
      body.innerHTML=''; var t=TABS.filter(function(x){return x.key===cur;})[0], p=pages[t.src||cur];
      var hdc=huongDan(cur); if(hdc) body.appendChild(hdc);
      if(!CTX.demo){ var vt=viecTiep(cur); if(vt) body.appendChild(vt); }
      if(!CTX.demo&&cur==='duyet-dang') body.appendChild(el('div','kvmo','🐢 Tuần đầu bạn tự tay đăng là đủ. Cho Claude tự đăng, đăng sang Fanpage, TikTok, YouTube để từ tuần thứ 3, khi đã quen.'));
      if(t.tinh){ try{ RENDER[cur](body); }catch(e){ if(window.console) console.error(e); } return; }
      if(!p||!p.data){ var em=el('div','kvcard kvempty2','<div class="kve-i">'+t.ic+'</div><h3>'+esc(t.ten)+' đang chờ dữ liệu</h3><p>'+esc(DUNG[t.key]||'')+'. Mục này sẽ tự đầy sau khi bạn chạy lệnh dưới đây trong Claude.</p><div class="kve-c"><code>'+esc(t.lenh||'')+'</code><button type="button" class="hnbtn">Chép lệnh</button></div><a class="kve-l" href="#bat-dau">Chưa biết làm sao? Xem mục Bắt đầu ›</a>');
        var cb=em.querySelector('button'); cb.onclick=function(){ var node=em.querySelector('code'); copyBtn(cb,t.lenh||'',node); };
        em.querySelector('.kve-l').onclick=function(e){ e.preventDefault(); if(CTX.go) CTX.go('bat-dau'); }; body.appendChild(em); return; }
      if(DEMO_NOTE[cur]) body.appendChild(el('div','','<div class="kvnw" style="margin:0 0 16px"><div class="kvnt" style="display:inline-block;background:#111827;color:#FDE68A;font-size:13.5px;font-weight:800;letter-spacing:.06em;padding:6px 14px;border-radius:12px 12px 0 0">⭐ ĐIỂM ĐẶC BIỆT CỦA MỤC NÀY</div><div class="kvnx" style="background:#FFF1E3;border:2px solid #111827;border-radius:0 14px 14px 14px;padding:12px 16px;font-size:16.5px;line-height:1.5;color:#111827;font-weight:600;box-shadow:none">'+DEMO_NOTE[cur]+'</div></div>'));
      if(!CTX.demo) body.appendChild(el('div','kvmo kvupd','Cập nhật lần cuối: '+esc(ago(p.updated_at))));
      try{ RENDER[cur](body, p.data); }catch(e){ body.appendChild(el('div','kvcard kvempty','Không hiển thị được dữ liệu của mục này. Chạy lại lệnh <code>'+esc(t.lenh)+'</code>.')); if(window.console) console.error(e); }
    }
    CTX.go=function(k){ cur=k; try{ history.replaceState(null,'','#'+cur); }catch(e){} show(); };
    show();
  }

  window.KitView = { render: render };
})();
