(function(){
const QUESTIONS = [
  {id:'a1', group:'A', type:'textarea', q:'Bạn muốn xây kênh về lĩnh vực/chủ đề gì? (có thể khác công việc hiện tại) Hiện tại bạn đang làm công việc gì, đã làm bao lâu, giỏi nhất ở đâu, đang kẹt ở đâu?', placeholder:'Ví dụ: Mình muốn xây kênh về tài chính gia đình. Hiện đang làm kế toán doanh nghiệp được 5 năm, giỏi phần lên kế hoạch dòng tiền, còn kẹt ở phần marketing bản thân...', helper:'Trả lời rõ lĩnh vực/chủ đề muốn làm content ngay từ đầu — các ví dụ gợi ý ở những câu sau sẽ bám theo đúng lĩnh vực này thay vì lấy ví dụ ở ngành khác.'},
  {id:'a2', group:'A', type:'textarea', q:'Bạn muốn thương hiệu cá nhân này giúp bạn đạt được điều gì cụ thể? ("Để kiếm tiền" là chưa đủ rõ — kiếm tiền bằng cách nào: bán sản phẩm/dịch vụ gì, có thêm bao nhiêu khách, được mời hợp tác, hay xây uy tín để chuyển hướng nghề nghiệp?)', placeholder:'Ví dụ: Để mỗi tháng có thêm 15-20 khách mua gói tư vấn 1:1, hoặc để được nhãn hàng mời hợp tác quảng cáo, hoặc để xây uy tín rồi ra mắt khoá học riêng...', helper:'Tên sản phẩm/dịch vụ/khoá học cụ thể (nếu có) sẽ nhập ở phần "Tài sản quảng bá" sau khi có kết quả Định Vị — ở đây chỉ cần nói rõ mục tiêu.'},
  {id:'a3', group:'A', type:'chips', multi:true, allowOther:true, q:'Vấn đề bạn đang gặp phải là gì?', options:['Chưa có kênh','Không rõ mình là ai','Đăng lung tung, không nhất quán','Không biết bắt đầu từ đâu']},
  {id:'b1', group:'B', type:'textarea', q:'Bạn từng trải qua biến cố hoặc hành trình nào để lại bài học sâu sắc? Câu chuyện đó có thể trở thành "linh hồn" cho kênh của bạn không?', helper:'Nếu là chuyện nhạy cảm (bệnh nặng, trầm cảm, mất mát...), mình sẽ giúp bạn kể lại có trách nhiệm — không câu view, không hù doạ.'},
  {id:'b2', group:'B', type:'textarea', q:'Người khác thường tìm đến bạn để hỏi về điều gì, khen bạn nhiều nhất về điều gì, hoặc chủ đề nào bạn có thể nói rất lâu mà không hết ý?'},
  {id:'b3', group:'B', type:'textarea', q:'Bạn thích làm việc gì đến mức không thấy mệt? Và không thích làm gì / việc gì khiến bạn dễ tụt năng lượng?'},
  {id:'b4', group:'B', type:'textarea', q:'Bạn từng tự ti hoặc bị chê về điều gì?'},
  {id:'b5', group:'B', type:'chips', multi:true, allowOther:true, q:'Bạn muốn giúp nhóm người nào?', options:['Mệt - kẹt - gồng','Kiếm tiền tốt hơn','Khoẻ - đẹp','Xây nhân hiệu','Kinh doanh','Chữa lành']},
  {id:'c1', group:'C', type:'radio', q:'Bạn có thoải mái xuất hiện trước camera không?', options:['Rất thoải mái','Hơi ngại nhưng có thể tập','Không muốn lộ mặt','Chỉ muốn dùng giọng nói','Kết hợp tuỳ lúc']},
  {id:'c2', group:'C', type:'chips', multi:true, q:'Năng lượng tự nhiên của bạn thiên về hướng nào?', options:['Sâu / chữa lành','Mạnh / động lực','Vui / gần gũi','Sang / chuyên gia','Từng trải','Hài hước','Bình an / tâm linh']},
  {id:'c3', group:'C', type:'chips', multi:true, q:'Bạn muốn người xem cảm nhận gì khi xem nội dung của bạn?', options:['Tin tưởng','Chữa lành','Động lực','Chuyên gia','Gần gũi','Kết quả thật','Chiều sâu']},
  {id:'c4', group:'C', type:'textarea', q:'Chất liệu hình ảnh nào bạn có thể quay dễ dàng mỗi ngày?', helper:'Ví dụ: nơi làm việc, sản phẩm, khách hàng, thiên nhiên quanh bạn...'},
  {id:'d1', group:'D', type:'textarea', q:'Bạn biết ai đang làm nội dung trong lĩnh vực tương tự? Họ đang làm tốt điều gì, và bạn khác họ ở điểm nào?'},
  {id:'d2', group:'D', type:'textarea', q:'Nếu chỉ có 10 giây để người lạ nhớ bạn là ai, bạn sẽ nói gì?'},
  {id:'d3', group:'D', type:'textarea', q:'Điều bạn tin sâu sắc nhất về lĩnh vực mình làm — điều không phải ai cũng đồng ý?'},
  {id:'e3', group:'E', type:'textarea', q:'Khi nghĩ về những người có thương hiệu hình ảnh mạnh mà bạn ngưỡng mộ, họ có điểm chung gì về hình ảnh?'},
];

// "Xem gợi ý cụ thể" không trừ lượt AI của người dùng (miễn phí, khuyến khích bấm) nhưng vẫn tốn
// chi phí Anthropic thật cho mỗi lần gọi — giới hạn số lần/câu để tránh bấm lặp vô hạn gây tốn
// chi phí ngoài kiểm soát, theo quyết định của chị Quỳnh (2026-08-20).
const SUGGEST_LIMIT_PER_QUESTION = 1;

// Một họ cam-nâu, chỉ đổi độ đậm nhạt (chị Quỳnh 22/12: không thích nhiều màu khác nhau).
const DV_COLORS=['#9A3412','#2A1D14','#D97706','#C2410C','#B45309'];
const DV_ICONS=['💼','🧬','🔥','🔭','🎨'];
const GROUPS = [
  {key:'A', title:'Công Việc & Mục Tiêu'},
  {key:'B', title:'Chất Liệu Con Người'},
  {key:'C', title:'Style & Năng Lượng'},
  {key:'D', title:'Góc Nhìn & Khác Biệt'},
  {key:'E', title:'Dấu Ấn Hình Ảnh'},
];

// Chỉ trỏ vào màn hình intro (trước khi vào wizard) — đây là màn hình duy nhất có các phần tử cố
// định để trỏ tới; wizard/results thay đổi liên tục theo câu hỏi/kết quả nên không phù hợp để tour.
const TOUR_STEPS = [
  {selector:'.source-grid', title:'5 nhóm câu hỏi', text:'Định Vị gồm 16 câu hỏi chia làm 5 nhóm: Công Việc & Mục Tiêu, Chất Liệu Con Người, Style & Năng Lượng, Góc Nhìn & Khác Biệt, Dấu Ấn Hình Ảnh. Trả lời càng thật, càng chi tiết thì kết quả AI trả về càng đúng với bạn.'},
  {selector:'[data-action="start"]', title:'Bắt đầu trả lời', text:'Bấm vào đây để bắt đầu wizard trả lời từng câu một. Nếu sau này bấm "Sửa lại câu trả lời" để làm lại từ đầu, mỗi lần làm lại sẽ tính thêm 8 lượt AI trong số lượt dùng thử — nên trả lời kỹ ngay từ lần đầu.'},
  {selector:'[data-action="go-paste"]', title:'Đã có sẵn bản Định Vị?', text:'Nếu bạn đã từng làm Định Vị ở nơi khác (hoặc có bản cũ), bấm vào đây để dán thẳng kết quả vào thay vì trả lời lại từ đầu.'},
];

// "Nếu làm định vị nhiều thế ngay từ đầu sẽ tạo ra độ ma sát lớn khiến người ta không chốt đơn đúng"
// (chị Quỳnh 2026-09-10) — 16 câu là nhiều với người mới, trước khi kịp thấy giá trị gì. API đã tự
// điền "(không trả lời)" cho câu bỏ trống (xem api/dinh-vi.js) nên KHÔNG cần dựng 1 luồng/API riêng
// cho "bản nhanh" — chỉ cần cho phép nộp sớm với 3 câu nhóm A (lĩnh vực/mục tiêu/vấn đề, đủ để AI có
// khung cơ bản), phần còn lại bỏ trống. Muốn bổ sung sau thì dùng đúng "✏️ Sửa" đã có sẵn ở từng mục
// kết quả (EDITABLE_SECTIONS, miễn phí, không tốn lượt) — không cần chạy lại cả 16 câu.
const QUICK_START_QUESTION_IDS = ['a1','a2','a3'];
function quickStartReady(answers){
  return QUICK_START_QUESTION_IDS.every(id=>isAnswered(QUESTIONS.find(q=>q.id===id), answers[id]));
}
function isAnswered(q, val){
  if(q.type==='textarea') return !!(val && val.trim().length>0);
  if(q.type==='radio') return !!val;
  if(q.type==='chips'){
    if(!val) return false;
    const chosen = Array.isArray(val.chosen) ? val.chosen : [];
    const other = (val.other||'').trim();
    return chosen.length>0 || other.length>0;
  }
  return false;
}

// flattenAnswers() (dùng khi LƯU vào Supabase) nén câu trả lời dạng chips thành 1 chuỗi text —
// nhưng UI wizard cho chips lại cần đúng shape {chosen:[...], other:''} để tô đúng ô đã chọn VÀ để
// isAnswered() nhận ra đã trả lời. Trước đây khôi phục answers đã lưu (bấm "Sửa lại câu trả lời")
// không chuyển ngược lại shape này — câu 3/câu "muốn giúp nhóm người nào" (2 câu dạng chips) không
// ô nào được tô chọn, và bấm vào 1 ô còn ném lỗi JS (cur.chosen.indexOf trên 1 chuỗi, không phải
// object) khiến nút "Tiếp tục" kẹt disabled vĩnh viễn — đúng lỗi khách báo "sửa câu 3 không tiếp
// tục được, thoát ra làm lại vẫn bị" (2026-08-20). Gọi hàm này ở MỌI chỗ answers được nạp từ nguồn
// bên ngoài (DB đã lưu, AI suy luận ngược, dán kết quả có sẵn) — an toàn gọi lại nhiều lần vì giữ
// nguyên nếu value đã đúng shape object rồi.
function normalizeAnswers(raw){
  if(!raw) return {};
  const out = {};
  QUESTIONS.forEach(q=>{
    const v = raw[q.id];
    if(v===undefined) return;
    if(q.type!=='chips'){ out[q.id] = v; return; }
    if(v && typeof v==='object'){ out[q.id] = v; return; }
    const str = (v||'').toString().trim();
    if(!str){ out[q.id] = { chosen:[], other:'' }; return; }
    const parts = str.split(',').map(s=>s.trim()).filter(Boolean);
    const chosen = parts.filter(p=>q.options.includes(p));
    const other = parts.filter(p=>!q.options.includes(p)).join(', ');
    out[q.id] = { chosen, other };
  });
  return out;
}

function render(container, ctx){
  const state = { screen:'loading', qIndex:0, answers:{}, luot1:null, luot2:null, error:null, savedId:null,
    luot2Loading:false, luot2Error:null,
    suggestLoading:false, suggestions:null, suggestError:null, suggestForQ:null, suggestCounts:{},
    pasteText:'', pasteError:null, pasteLoading:false,
    channelHandle:'', channelSaving:false, channelSaved:false,
    assets:[], newAsset:{ label:'', url:'', kind:'san_pham_so', cta_mau:'' }, newGroup:{ label:'', url:'', cta_mau:'' },
    editingAssetId:null, editAsset:{ label:'', url:'', kind:'san_pham_so', cta_mau:'' },
    brands:[], newBrandName:'', editingBrandId:null, editBrandName:'', saveError:null,
    editingTruc:false, editTrucChinh:'', editTruPhu:[], editTrucSaving:false, editTrucError:null,
    reconstructingAnswers:false, reconstructFailed:false,
    storyBoSung:[], storyUpdating:false, storyUpdateError:null,
    editingStory:false, editStoryText:'', editStorySaving:false, editStoryError:null,
    // "cái định vị này cũng thế, cho đầu mục thôi, muốn đọc hết thì bấm ra cho đỡ dài" (chị Quỳnh
    // 2026-09-04) — mỗi section dài (sectionHtml()) mặc định rút gọn, key nào có trong Set này mới
    // xổ hết ra (xem collapsibleTextHtml() ở util.js).
    expandedIds:new Set(),
    // "cho tất cả các phần ở định vị đều đc ng dùng tự sửa lại đi" (chị Quỳnh 2026-09-04) — dùng
    // CHUNG 1 bộ state cho MỌI section đơn-đoạn-văn (EDITABLE_SECTIONS), riêng 2 section ghép nhiều
    // field nhỏ (Dấu ấn hình ảnh thương hiệu/Nỗi đau & rào cản) có state riêng vì shape khác hẳn.
    editingSectionKey:null, editSectionText:'', editSectionSaving:false, editSectionError:null,
    editingDauAn:false, editDauAn:null, editDauAnSaving:false, editDauAnError:null,
    editingNoiDau:false, editNoiDau:null, editNoiDauSaving:false, editNoiDauError:null,
    kitHoSo:null };
  let stopHeavyProgress = null; // dừng vòng tròn % + nhả wake lock khi tác vụ AI nặng xong (thành công hoặc lỗi)

  // Giữ lại câu trả lời đang làm dở (16 câu, dễ mất công gõ) khi chuyển trang rồi quay lại — khác
  // với positioning_results (chỉ lưu khi đã CHỐT xong Lượt 1), draft này lưu MỌI lúc đang trả lời dở.
  const WIZARD_DRAFT_KEY = 'dinh-vi-wizard';
  function persistWizardDraft(){ saveModuleDraft(ctx, WIZARD_DRAFT_KEY, { qIndex: state.qIndex, answers: state.answers }); }
  const ASSET_KINDS = {
    san_pham_so: 'Sản phẩm số của tôi', khoa_hoc: 'Khoá học của tôi', aff_nguoi_khac: 'Aff sản phẩm người khác',
    aff_cua_toi: 'Aff của tôi', cong_dong: 'Link cộng đồng', khac: 'Khác',
  };

  function communityAssets(){ return state.assets.filter(a=>a.kind==='cong_dong'); }
  function promoAssets(){ return state.assets.filter(a=>a.kind!=='cong_dong'); }

  // Danh sách dài thì gọn lại (chị Quỳnh 22/12): hiện 3 mục đầu, còn lại gập sau "Xem thêm N" (đang sửa dở mục nào thì tự mở).
  function foldAssets(list){
    const head = list.slice(0,3), rest = list.slice(3);
    const editingInRest = rest.some(a=>a.id===state.editingAssetId);
    return head.map(assetRowHtml).join('') + (rest.length ? `<details class="id-fold"${editingInRest?' open':''}><summary>Xem thêm ${rest.length} mục</summary>${rest.map(assetRowHtml).join('')}</details>` : '');
  }
  function assetRowHtml(a){
    if(state.editingAssetId===a.id){
      return `
        <div style="padding:10px 0;border-bottom:1px solid var(--line);display:flex;flex-direction:column;gap:8px;">
          <textarea id="ea-label" style="min-height:auto;height:40px;">${esc(state.editAsset.label)}</textarea>
          <textarea id="ea-url" style="min-height:auto;height:40px;" placeholder="Link (không bắt buộc)">${esc(state.editAsset.url)}</textarea>
          ${a.kind!=='cong_dong' ? `<select id="ea-kind">
            ${Object.entries(ASSET_KINDS).filter(([k])=>k!=='cong_dong').map(([k,v])=>`<option value="${k}" ${state.editAsset.kind===k?'selected':''}>${esc(v)}</option>`).join('')}
          </select>` : ''}
          <textarea id="ea-cta-mau" style="min-height:auto;height:48px;" placeholder="Câu CTA mẫu cho tài sản này (không bắt buộc) — AI sẽ ưu tiên bám theo giọng điệu câu này khi nhắc tới tài sản này">${esc(state.editAsset.cta_mau||'')}</textarea>
          <div class="btn-row" style="justify-content:flex-start;">
            <button class="btn btn-sm" data-action="save-edit-asset">Lưu</button>
            <span class="btn-ghost btn btn-sm" data-action="cancel-edit-asset">Huỷ</span>
          </div>
        </div>
      `;
    }
    const KI={san_pham_so:'💻',khoa_hoc:'🎓',aff_nguoi_khac:'🔗',aff_cua_toi:'🛒',cong_dong:'👥',khac:'📌'};
    return `
      <div class="as-card">
        <span class="as-ic">${KI[a.kind]||'📌'}</span>
        <div class="as-b"><b>${esc(a.label)}</b>${a.kind!=='cong_dong'?`<em>${esc(ASSET_KINDS[a.kind]||a.kind||'')}</em>`:''}${a.url?`<small>${esc(a.url.replace(/^https?:\/\//,''))}</small>`:''}</div>
        <span class="as-x" data-edit-asset="${a.id}" title="Sửa">✏️</span><span class="as-x" data-del-asset="${a.id}" title="Xoá">✕</span>
      </div>
    `;
  }

  // "hiện app đã lỗi cứ quay quay" (chị Quỳnh 2026-09-05, khách Thu Oanh báo qua Zalo) — trước đây
  // 1 lỗi render bất kỳ (vd trình duyệt cache lệch giữa util.js/dinh-vi.js, hay dữ liệu lạ) làm
  // draw() ném lỗi CHƯA BẮT, khiến trang kẹt mãi ở màn hình "Đang tải…" ban đầu (state.screen bắt
  // đầu là 'loading') — không có cách nào tự thoát ra, không hiện lỗi thật gì cả để debug. Giờ bọc
  // try/catch quanh CHÍNH draw() — lỗi gì cũng hiện được lỗi thật + nút "Tải lại trang", không bao
  // giờ để màn hình tải quay vô thời hạn nữa, dù nguyên nhân gốc là gì.
  function draw(){
    try {
      container.innerHTML = screenHtml();
      bind();
    } catch(e){
      container.innerHTML = `
        <div class="page-head"><h1>Có lỗi khi hiển thị Định Vị</h1></div>
        <div class="error-box">${esc((e && e.message) || 'Lỗi không rõ nguyên nhân.')}</div>
        <div class="btn-row"><button class="btn" onclick="location.reload()">Tải lại trang</button></div>
      `;
    }
  }

  async function boot(){
    draw();
    loadKenhAnh(ctx).then(d=>{ state.kenhAnh = { anh_dai_dien:d.anh_dai_dien||null, anh_bia:d.anh_bia||null, profile_day_du:Array.isArray(d.profile_day_du)?d.profile_day_du:[], bai_ghim:d.bai_ghim||null }; state.kenhAnhRaw = d; if(state.screen==='intro') draw(); });
    try {
      state.channelHandle = (ctx.profile && ctx.profile.channel_handle) || '';
      await Promise.all([loadAssets(), loadBrands(), loadKitHoSo()]);
      const { data, error } = await ctx.supabase.from('positioning_results').select('*').eq('user_id', ctx.user.id).maybeSingle();
      if(error){ state.error = error.message; state.screen='intro'; draw(); return; }
      const isComplete = data && data.luot1 && data.luot1.ket_luan_dinh_vi;
      if(data){
        state.savedId = data.id;
        state.answers = normalizeAnswers(data.answers);
        state.luot1 = isComplete ? data.luot1 : null;
        state.luot2 = isComplete ? data.luot2 : null;
        // Vào thẳng trang kết quả (không qua màn hình trung gian "done" nữa) — trước đây mỗi lần quay
        // lại Định Vị đều phải bấm thêm 1 lần "Xem kết quả" mới tới được nơi Sửa/Xoá tài sản quảng bá,
        // khiến người dùng tưởng nhầm là phải làm lại cả Định Vị mới sửa được tài sản. Nút "Làm lại
        // định vị" vẫn có sẵn ngay trên trang kết quả (data-action="redo") cho ai thực sự muốn làm lại.
        state.screen = isComplete ? 'results' : 'intro';
      } else {
        state.screen = 'intro';
      }
      // Chưa hoàn thành Định Vị (đang ở intro, chưa có luot1) — thử khôi phục câu trả lời đang làm dở
      // từ lần trước, để không bắt trả lời lại từ câu 1 chỉ vì lỡ chuyển sang trang khác.
      if(state.screen === 'intro'){
        const draft = await loadModuleDraft(ctx, WIZARD_DRAFT_KEY);
        if(draft && draft.answers && Object.keys(draft.answers).length){
          state.answers = { ...state.answers, ...normalizeAnswers(draft.answers) };
          state.qIndex = Math.min(draft.qIndex || 0, QUESTIONS.length - 1);
          state.screen = 'wizard';
        }
      }
      draw();
    } catch(e){
      container.innerHTML = `
        <div class="page-head"><h1>Không tải được Định Vị</h1></div>
        <div class="error-box">${esc((e && e.message) || 'Lỗi mạng hoặc lỗi tải dữ liệu không rõ nguyên nhân.')}</div>
        <div class="btn-row"><button class="btn" onclick="location.reload()">Tải lại trang</button></div>
      `;
    }
  }

  function screenHtml(){
    if(state.screen==='loading') return loadingHtml('Đang tải…');
    if(state.screen==='intro') return introHtml();
    if(state.screen==='paste') return pasteHtml();
    if(state.screen==='wizard') return wizardHtml();
    if(state.screen==='saving1') return loadingHtml('Đang phân tích định vị của bạn…', true);
    if(state.screen==='parsing') return loadingHtml('Đang đọc kết quả bạn dán vào…', true);
    if(state.screen==='results') return resultsHtml();
    if(state.screen==='done') return doneHtml();
    return '';
  }

  function doneHtml(){
    return `
      <div class="page-head" style="text-align:center;">
        <div class="tag">Định Vị</div>
        <h1>Bạn đã hoàn thành Định Vị! 🎉</h1>
        <p>Kết quả đã lưu và đang được dùng cho toàn bộ các bước khác (Sửa Kênh, Viết Content, Lịch Đăng...).</p>
      </div>
      <div class="btn-row" style="justify-content:center;align-items:center;margin-top:14px;">
        <button class="btn" data-action="view-results">Xem kết quả →</button>
        <button class="btn-ghost btn" data-action="redo-from-done" ${state.reconstructingAnswers?'disabled':''}>${state.reconstructingAnswers?'Đang khôi phục câu trả lời…':'Sửa lại câu trả lời'}</button>
        ${!state.reconstructingAnswers?`<span style="font-size:12.5px;color:var(--ink-soft);">(tốn 8 lượt AI)</span>`:''}
      </div>
      ${state.error?`<div class="error-box" style="margin-top:14px;">${esc(state.error)}</div>`:''}
      ${kitHoSoBannerHtml()}
      <div style="text-align:center;margin-top:18px;">
        <span style="color:var(--ink-soft);font-size:15px;cursor:pointer;text-decoration:underline;" data-action="go-paste">Có bản kết quả Định Vị khác muốn dùng thay? Dán vào đây thay vì trả lời lại 16 câu →</span>
      </div>
    `;
  }

  // Chỉ hiện khi khách có hồ sơ từ Bộ Kit Xây Kênh Tự Động VÀ hồ sơ đó có khối dùng được (ngách/tệp
  // khách/bio) — tránh hiện banner rồi bấm vào lại ra ô trống (xem kitHoSoSummaryText()).
  function kitHoSoBannerHtml(){
    if(!state.kitHoSo) return '';
    const text = kitHoSoSummaryText(state.kitHoSo);
    if(!text) return '';
    return `
      <div class="hint-box" style="margin-top:16px;border-color:#FDBA74;background:#FFF7ED;">
        <b>🔗 Phát hiện hồ sơ kênh từ Bộ Kit Xây Kênh Tự Động</b> (đã quét Facebook thật + hỏi trắc nghiệm).
        Dùng dữ liệu đó điền sẵn thay vì tự trả lời 16 câu — bạn vẫn xem lại và sửa được trước khi chạy.
        <div class="btn-row" style="margin-top:10px;"><button class="btn" data-action="use-kit-ho-so">Dùng hồ sơ Kit →</button></div>
      </div>
    `;
  }

  function loadingHtml(msg, showWaitHint){
    return `<div class="loading">
      ${state.error ? '' : (showWaitHint ? `<div id="progress-bar-el">${progressBarHtml(0)}</div>` : `<div class="spinner"></div>`)}
      <p style="margin-top:14px;">${esc(msg)}</p>
      ${showWaitHint?`<p style="color:var(--ink-soft);font-size:14.5px;margin-top:6px;">AI cần khoảng 1-2 phút để xử lý — đừng thoát trang, cứ để chờ nhé.</p>`:''}
      ${state.error?`<div class="error-box">${esc(state.error)}</div><div class="btn-row"><button class="btn" data-action="retry">Thử lại</button></div>`:''}
    </div>`;
  }

  // Gọi ngay sau draw() vừa hiện màn hình chờ (showWaitHint=true) — bắt đầu vòng tròn % + giữ màn
  // hình không tự khoá. Luôn gọi stopHeavyProgress() (2 lần gọi cũng an toàn) khi tác vụ xong.
  function startHeavyProgress(estimatedSeconds){
    if(stopHeavyProgress) stopHeavyProgress();
    const el = container.querySelector('#progress-bar-el');
    const stopRing = animateProgressBar(el, estimatedSeconds);
    acquireWakeLock();
    stopHeavyProgress = ()=>{ stopRing(); releaseWakeLock(); stopHeavyProgress = null; };
  }

  // Ảnh chụp kênh (không bắt buộc) — dùng chung với Sửa Kênh, tải 1 lần ở đây thì bên Sửa Kênh tự có sẵn.
  const KA_SLOTS = [
    { key:'anh_dai_dien', label:'Ảnh đại diện', ic:'🙂' }, { key:'anh_bia', label:'Ảnh bìa', ic:'🖼️' },
    { key:'profile_day_du', label:'Phần giới thiệu / profile (tối đa 2 ảnh)', ic:'🪪', multi:true }, { key:'bai_ghim', label:'Bài ghim', ic:'📌' },
  ];
  function kenhAnhCardHtml(){
    const ka = state.kenhAnh || {};
    const slot = sl => {
      const v = ka[sl.key]; const arr = sl.multi ? (Array.isArray(v)?v:[]) : (v?[v]:[]);
      const full = sl.multi ? arr.length>=2 : arr.length>=1;
      return `<div class="ka-slot"><div class="ka-t"><span>${sl.ic}</span>${esc(sl.label)}</div>
        <div class="ka-th">${arr.map((u,i)=>`<span class="ka-img"><img src="${u}" alt=""><b data-ka-del="${sl.key}:${i}">✕</b></span>`).join('')}
        ${full?'':`<label class="ka-add">＋ Tải ảnh<input type="file" accept="image/*" data-ka-up="${sl.key}" hidden></label>`}</div></div>`;
    };
    const n = KA_SLOTS.reduce((a,sl)=>{ const v=ka[sl.key]; return a + (Array.isArray(v)?v.length:(v?1:0)); },0);
    return `<details class="ka-card"${n?' open':''}><summary>📸 Ảnh chụp kênh của bạn <small>(không bắt buộc${n?` · đã có ${n} ảnh`:''})</small></summary>
      <div class="ka-note">AI đọc ảnh kênh thật để định vị sát thực tế hơn. Ảnh này <b>dùng chung với Sửa Kênh</b> — tải 1 lần, bên Sửa Kênh không phải tải lại.</div>
      ${KA_SLOTS.map(slot).join('')}</details>`;
  }
  async function kenhAnhSave(){
    state.kenhAnhRaw = { ...(state.kenhAnhRaw||{}), ...state.kenhAnh };
    try{ await saveKenhAnh(ctx, state.kenhAnhRaw); }catch(e){}
  }
  function introHtml(){
    const hasSaved = !!state.luot1;
    return `
      <span class="tour-trigger" id="dv-start-tour">❓ Hướng dẫn</span>
      <div class="page-head" style="text-align:center;">
        <div style="display:flex;justify-content:center;margin-bottom:10px;">${pageIconHtml('dinh-vi')}</div>
        <div class="tag">Bước 1 · Định Vị</div>
        <h1>Tìm ra định vị thương hiệu chuẩn nhất</h1>
        <p>Trả lời thật 16 câu hỏi trong 5 nhóm — mất khoảng 9-11 phút. AI sẽ phân tích và trả về bản định vị đầy đủ, dùng được ngay.</p>
        <p style="color:var(--accent);font-size:15px;font-weight:600;margin-top:6px;">💡 Nên trả lời kỹ, thật ngay từ đầu — mỗi lần bấm "Sửa lại câu trả lời" để làm lại sẽ tính thêm 8 lượt AI trong số lượt dùng thử của bạn.</p>
      </div>
      <div class="dv-stats">
        <div><b>16</b><span>câu hỏi</span></div><div><b>5</b><span>nhóm</span></div><div><b>~10</b><span>phút</span></div>
      </div>
      <div class="dv-path">
        ${GROUPS.map((g,i)=>{ const n=QUESTIONS.filter(q=>q.group===g.key).length; return `<div class="dv-node" style="--c:${DV_COLORS[i]}"><span class="dv-dot">${DV_ICONS[i]}</span><div class="dv-txt"><b>${esc(g.title)}</b><small>${n} câu · nhóm ${i+1}</small></div></div>`; }).join('')}
        <div class="dv-node dv-end" style="--c:#D97706"><span class="dv-dot">🏁</span><div class="dv-txt"><b>AI viết bản định vị</b><small>dùng được ngay</small></div></div>
      </div>

      <div class="section" style="margin-top:20px;">
        <div style="font-family:'IBM Plex Mono',monospace;font-size:12px;font-weight:700;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.05em;margin-bottom:14px;">📘 Ví dụ minh hoạ — không phải kết quả thật của bạn</div>
        <div style="padding:14px 16px;background:var(--accent);border-radius:10px;margin-bottom:12px;">
          <div style="font-size:12px;font-weight:700;color:#FFEDD5;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px;">Trục chính</div>
          <div style="color:#fff;font-size:17px;font-weight:700;">Tài chính gia đình</div>
        </div>
        <div style="font-size:14.5px;color:var(--ink-soft);line-height:1.6;">"Nếu tóm gọn, kênh của bạn nên được định vị là <b style="color:var(--ink);">Tài chính gia đình</b>" — và AI sẽ trả về đầy đủ: chân dung khách hàng, nỗi đau 4 tầng, 3-5 việc cần sửa ngay, lộ trình dẫn về dòng tiền... tất cả dựa đúng trên câu trả lời thật của bạn, không áp công thức chung.</div>
      </div>

      ${kenhAnhCardHtml()}

      <div class="btn-row" style="align-items:center;margin-top:20px;">
        <button class="btn" data-action="start" ${state.reconstructingAnswers?'disabled':''}>${state.reconstructingAnswers?'Đang khôi phục câu trả lời…':(hasSaved?'Sửa lại câu trả lời':'Bắt đầu')}</button>
        ${!state.reconstructingAnswers?`<span style="font-size:12.5px;color:var(--ink-soft);">(tốn 8 lượt AI)</span>`:''}
        ${hasSaved?`<button class="btn-ghost btn" data-action="view-saved">Xem định vị đã lưu</button>`:''}
      </div>
      ${kitHoSoBannerHtml()}
      <div style="text-align:center;margin-top:18px;">
        <span style="color:var(--ink-soft);font-size:15px;cursor:pointer;text-decoration:underline;" data-action="go-paste">Đã có kết quả Định Vị rồi? Dán vào đây thay vì làm lại →</span>
      </div>
    `;
  }

  function pasteHtml(){
    return `
      <div class="page-head" style="text-align:center;">
        <div class="tag">Dán kết quả có sẵn</div>
        <h1>Dán kết quả Định Vị bạn đã làm trước đây</h1>
        <p>Copy toàn bộ kết quả từ trợ lý ĐỊNH VỊ AI (ChatGPT) bạn đã dùng trước đây — Lượt 1, hoặc cả Lượt 1 + Lượt 2 — dán nguyên văn vào ô bên dưới. AI sẽ tự sắp xếp lại đúng cấu trúc, không cần làm lại 16 câu hỏi.</p>
      </div>
      <div class="card">
        <textarea id="paste-input" style="min-height:260px;" placeholder="Dán nguyên văn kết quả định vị vào đây...">${esc(state.pasteText)}</textarea>
        <div class="btn-row">
          <button class="btn" data-action="submit-paste" ${state.pasteLoading?'disabled':''}>${state.pasteLoading?'Đang xử lý…':'Xử lý kết quả đã dán'}</button> <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">(tốn 6 lượt AI)</span>
          <button class="btn-ghost btn" data-action="back-to-intro">← Quay lại</button>
        </div>
        ${state.pasteError?`<div class="error-box">${esc(state.pasteError)}</div>`:''}
      </div>
    `;
  }

  function wizardHtml(){
    const q = QUESTIONS[state.qIndex];
    const groupIndex = GROUPS.findIndex(g=>g.key===q.group);
    const val = state.answers[q.id];
    const answered = isAnswered(q, val);

    let inputHtml = '';
    let suggestHtml = '';
    if(q.type==='textarea'){
      const suggestUsed = (state.suggestCounts[q.id]||0) >= SUGGEST_LIMIT_PER_QUESTION;
      inputHtml = `<textarea id="qinput" placeholder="${esc(q.placeholder||'Trả lời thật, càng cụ thể càng tốt...')}">${esc(val||'')}</textarea>
        <div class="dvq-tips"><span>⏱ Mốc thời gian</span><span>🔢 Con số</span><span>💬 Cảm xúc</span><span>📍 Tình huống</span></div>
        <button class="btn btn-sm dvq-suggest" data-action="suggest" ${(state.suggestLoading||suggestUsed)?'disabled':''}>${state.suggestLoading?'Đang nghĩ ví dụ…':suggestUsed?'Đã xem gợi ý cho câu này':'💡 Xem gợi ý cụ thể'}</button>`;
      if(state.suggestForQ===state.qIndex){
        if(state.suggestError){
          suggestHtml = `<div class="error-box">${esc(state.suggestError)}</div>`;
        } else if(state.suggestions && state.suggestions.length){
          suggestHtml = `<div style="margin-top:14px;display:flex;flex-direction:column;gap:10px;">
            ${state.suggestions.map((s,i)=>`
              <div style="border:1px solid var(--line);border-radius:10px;padding:14px 16px;background:var(--accent-soft);">
                <div style="font-size:15px;line-height:1.6;color:var(--ink);">${esc(s)}</div>
                <span style="display:inline-block;margin-top:8px;color:var(--accent);font-size:14px;font-weight:600;cursor:pointer;" data-use-suggestion="${i}">Dùng làm gợi ý →</span>
              </div>
            `).join('')}
          </div>`;
        }
      }
    } else if(q.type==='radio'){
      inputHtml = `<div class="chips">${q.options.map(opt=>`<div class="chip ${val===opt?'selected':''}" data-opt="${esc(opt)}">${esc(opt)}</div>`).join('')}</div>`;
    } else if(q.type==='chips'){
      const selectedList = Array.isArray(val && val.chosen) ? val.chosen : [];
      inputHtml = `<div class="chips">${q.options.map(opt=>`<div class="chip ${selectedList.includes(opt)?'selected':''}" data-chip="${esc(opt)}">${esc(opt)}</div>`).join('')}</div>
        ${q.allowOther ? `<textarea id="qinput-other" placeholder="Khác (ghi cụ thể)...">${esc((val&&val.other)||'')}</textarea>` : ''}`;
    }

    return `
      <div class="dv-stepper">
        ${GROUPS.map((g,i)=>{ const st=i<groupIndex?'done':i===groupIndex?'cur':''; return `<div class="dv-st ${st}" style="--c:${DV_COLORS[i]}"><span class="dv-st-dot">${i<groupIndex?'✓':DV_ICONS[i]}</span><small>${esc(g.title.split(' ')[0])}</small></div>`; }).join('<i class="dv-st-line"></i>')}
      </div>
      <div class="dv-qbar"><span>${esc(GROUPS[groupIndex].title)}</span><b>Câu ${state.qIndex+1}/${QUESTIONS.length}</b></div>
      <div class="progress-bar-track" style="margin:6px 0 18px;"><div class="progress-bar-fill" style="width:${Math.round((state.qIndex+1)/QUESTIONS.length*100)}%;"></div></div>
      <div class="card dvq">
        <div class="dvq-top"><span class="dvq-num">${String(state.qIndex+1).padStart(2,'0')}</span><span class="dvq-grp">${DV_ICONS[groupIndex]} ${esc(GROUPS[groupIndex].title)}</span></div>
        <h2 class="dvq-q">${esc(q.q)}</h2>
        ${q.helper?`<div class="dvq-help">${esc(q.helper)}</div>`:''}
        ${inputHtml}
        ${suggestHtml}
      </div>
      <div class="nav-row dvq-nav" style="display:flex;justify-content:space-between;align-items:center;margin-top:22px;">
        ${state.qIndex>0 ? `<span style="color:var(--ink-soft);font-size:15px;cursor:pointer;" data-action="back">← Câu trước</span>` : `<span></span>`}
        <button class="btn" data-action="next" ${answered?'':'disabled'}>${state.qIndex===QUESTIONS.length-1?'Xem kết quả':'Tiếp tục'}</button>${state.qIndex===QUESTIONS.length-1?' <span style="font-size:12.5px;color:var(--ink-soft);">(tốn 8 lượt AI)</span>':''}
      </div>
      ${state.qIndex < QUESTIONS.length-1 && quickStartReady(state.answers) ? `
      <div style="text-align:center;margin-top:16px;">
        <span style="color:var(--accent);font-size:14.5px;font-weight:600;cursor:pointer;" data-action="quick-finish">✋ Trả lời vậy đủ rồi, xem kết quả ngay →</span>
        <div style="font-size:13px;color:var(--ink-soft);margin-top:4px;">Bỏ qua các câu còn lại — kết quả sẽ chung chung hơn ở vài mục, nhưng sau đó tự sửa/bổ sung trực tiếp bất cứ mục nào cũng được, miễn phí, không tốn thêm lượt.</div>
      </div>
      ` : ''}
    `;
  }

  // breakSentences() luôn được áp cho mọi thân đoạn dài — không phụ thuộc việc AI có tự chèn \n\n hay không,
  // vì thực tế AI không chèn xuống dòng đều đặn dù đã yêu cầu trong schema.
  function sectionHtml(title, body){
    if(!body || !String(body).trim()) return '';
    const key = 'sec:'+title;
    const inner = collapsibleTextHtml(key, body, state.expandedIds, t=>`<div class="body">${escBold(breakSentences(t))}</div>`);
    return `<div class="section"><h3>${esc(title)}</h3>${inner}</div>`;
  }

  // "cho tất cả các phần ở định vị đều đc ng dùng tự sửa lại đi" (chị Quỳnh 2026-09-04) — mọi mục
  // văn bản đơn (1 đoạn dài) trong kết quả Định Vị đều tự sửa được trực tiếp, KHÔNG gọi AI (giống hệt
  // cơ chế "Sửa trực tiếp" đã làm cho Câu chuyện cá nhân trước đó) — get/set đóng gói sẵn field nào
  // thuộc luot1 hay luot2, dùng CHUNG 1 bộ state.editingSectionKey/editSectionText/... cho MỌI mục,
  // không cần thêm state riêng cho từng mục một (đỡ lặp lại y hệt 9 lần).
  const EDITABLE_SECTIONS = {
    ket_luan: { title:'Kết luận định vị', get:()=>state.luot1.ket_luan_dinh_vi, set:v=>{ state.luot1 = { ...state.luot1, ket_luan_dinh_vi:v }; } },
    tong_quan: { title:'Tổng quan thương hiệu', get:()=>state.luot1.tong_quan_thuong_hieu, set:v=>{ state.luot1 = { ...state.luot1, tong_quan_thuong_hieu:v }; } },
    ho_so: { title:'Hồ sơ chuyên môn', get:()=>state.luot1.ho_so_chuyen_mon, set:v=>{ state.luot1 = { ...state.luot1, ho_so_chuyen_mon:v }; } },
    loi_the: { title:'Lợi thế cạnh tranh', get:()=>state.luot1.loi_the_canh_tranh, set:v=>{ state.luot1 = { ...state.luot1, loi_the_canh_tranh:v }; } },
    hinh_anh: { title:'Hình ảnh nên xây', get:()=>state.luot1.hinh_anh_nen_xay, set:v=>{ state.luot1 = { ...state.luot1, hinh_anh_nen_xay:v }; } },
    ban_sac: { title:'Bản sắc & Triết lý thương hiệu', get:()=>state.luot1.ban_sac_triet_ly_thuong_hieu, set:v=>{ state.luot1 = { ...state.luot1, ban_sac_triet_ly_thuong_hieu:v }; } },
    giong_dieu: { title:'Giọng điệu & ngôn ngữ', get:()=>state.luot1.giong_dieu_ngon_ngu, set:v=>{ state.luot1 = { ...state.luot1, giong_dieu_ngon_ngu:v }; } },
    khong_theo_duoi: { title:'Không theo đuổi', get:()=>state.luot1.khong_theo_duoi, set:v=>{ state.luot1 = { ...state.luot1, khong_theo_duoi:v }; } },
    chan_dung: { title:'Chân dung khách hàng', get:()=>state.luot2 && state.luot2.chan_dung_khach_hang, set:v=>{ state.luot2 = { ...state.luot2, chan_dung_khach_hang:v }; } },
    khao_khat: { title:'Khao khát & mục tiêu', get:()=>state.luot2 && state.luot2.khao_khat_muc_tieu, set:v=>{ state.luot2 = { ...state.luot2, khao_khat_muc_tieu:v }; } },
    insight: { title:'Insight cốt lõi', get:()=>state.luot2 && state.luot2.insight_cot_loi, set:v=>{ state.luot2 = { ...state.luot2, insight_cot_loi:v }; } },
  };
  // Hình minh hoạ nét vẽ cho từng mục (chị Quỳnh 22/12: "cần có hình ảnh/minh hoạ cho dễ nhìn") — ô tròn gradient vàng + icon trắng.
  const SEC_ILLO = {
    ket_luan:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
    tong_quan:'<circle cx="12" cy="12" r="9"/><path d="M16 8l-2.2 5.8L8 16l2.2-5.8z"/>',
    ho_so:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2"/><path d="M5.8 16c.7-1.6 2-2.4 3.2-2.4s2.5.8 3.2 2.4M15 10h3.5M15 13.5h3.5"/>',
    loi_the:'<path d="M6.5 3h11L22 9l-10 12L2 9z"/><path d="M2 9h20M9 3L7.5 9 12 21l4.5-12L15 3"/>',
    hinh_anh:'<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M3 17l5-5 4 4 3-3 6 6"/>',
    ban_sac:'<path d="M12 3l2.2 6.3L20.5 11.5 14.2 13.7 12 20l-2.2-6.3L3.5 11.5 9.8 9.3z"/>',
    giong_dieu:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    khong_theo_duoi:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  };
  function secIllo(key){
    const p = SEC_ILLO[key] || '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>';
    return `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }
  // Xem nhanh dạng thẻ vuốt ngang (chị Quỳnh 22/12: "đọc chữ chả nhớ, chỉ nhớ hình minh hoạ"): MỖI mục của kết quả Định Vị = 1 thẻ (hình minh hoạ + câu chốt + vài ý);
  // bấm thẻ → mở trang đọc riêng (có ← Quay lại như Kho Content), không bắt kéo xuống rồi kéo lên.
  Object.assign(SEC_ILLO, {
    chan_dung:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.2 4-6.5 8-6.5s7.2 2.3 8 6.5"/>',
    khao_khat:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    insight:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>',
    cau_chuyen:'<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 002 2h13"/><path d="M9 8h6M9 12h6"/>',
    dau_an:'<path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 011 1v9a1 1 0 01-1 1H4a1 1 0 01-1-1V9a1 1 0 011-1z"/><circle cx="12" cy="13" r="3.5"/>',
    noi_dau:'<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z"/>',
    truc:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5M3 17.5l9 5 9-5" opacity=".7"/>',
    dong_tien:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v1.5M12 16.5V18"/>',
    lo_trinh:'<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H14a3 3 0 000-6h-4a3 3 0 010-6h5.5"/>',
    can_sua:'<path d="M14.7 6.3a4 4 0 00-5 5L3 18l3 3 6.7-6.7a4 4 0 005-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  });
  // Một họ màu cam-nâu của app, chỉ đổi độ đậm nhạt (chị Quỳnh 22/12: không thích mỗi thẻ một màu khác nhau).
  const DECK_PAL = {
    ket_luan:['#2A1D14','#5B3A12'],
    tong_quan:['#9A3412','#C2410C'],
    ho_so:['#C2410C','#EA580C'],
    loi_the:['#B45309','#D97706'],
    hinh_anh:['#7C2D12','#9A3412'],
    ban_sac:['#D97706','#F59E0B'],
    giong_dieu:['#2A1D14','#5B3A12'],
    khong_theo_duoi:['#9A3412','#C2410C'],
    chan_dung:['#C2410C','#EA580C'],
    khao_khat:['#B45309','#D97706'],
    insight:['#7C2D12','#9A3412'],
    cau_chuyen:['#D97706','#F59E0B'],
    dau_an:['#2A1D14','#5B3A12'],
    noi_dau:['#9A3412','#C2410C'],
    truc:['#C2410C','#EA580C'],
    dong_tien:['#B45309','#D97706'],
    lo_trinh:['#7C2D12','#9A3412'],
    can_sua:['#D97706','#F59E0B'],
  };

  // Danh sách mọi thẻ theo đúng thứ tự trang kết quả; mục nào chưa có dữ liệu thì bỏ qua.
  function deckItems(){
    const r = state.luot1 || {}, r2 = state.luot2 || {};
    const items = [];
    const edit = key => { const f = EDITABLE_SECTIONS[key]; const t = f && f.get(); if(t && String(t).trim()) items.push({ id:key, scene:key, title:f.title, text:String(t) }); };
    ['ket_luan','tong_quan','ho_so','loi_the','hinh_anh','ban_sac','giong_dieu','khong_theo_duoi'].forEach(edit);
    const cc = r.cau_chuyen_ca_nhan; if(cc && cc.cau_chuyen) items.push({ id:'cau_chuyen', scene:'cau_chuyen', title:'Câu chuyện cá nhân', text:String(cc.cau_chuyen) });
    const d = r.dau_an_hinh_anh || {};
    const dauAn = [['Hành động đặc trưng', d.hanh_dong_dac_trung], ['Đồ vật/prop', d.do_vat_prop], ['Không gian', d.khong_gian_signature], ['Phong cách', d.phong_cach_xuat_hien], ['Góc quay POV', d.goc_quay_pov]].filter(x=>x[1]&&String(x[1]).trim()).map(x=>`${x[0]}: ${x[1]}`);
    const canh = (Array.isArray(d.canh_mo_dau)?d.canh_mo_dau:[]).filter(Boolean).map((c,i)=>`Cảnh mở đầu ${i+1}: ${c}`);
    if(dauAn.length || canh.length) items.push({ id:'dau_an', scene:'dau_an', title:'Dấu ấn hình ảnh', text:[...dauAn, ...canh].join('\n\n') });
    edit('chan_dung');
    const n = r2.noi_dau_rao_can || {};
    const nd = [['Bề mặt', n.be_mat], ['Sâu bên trong', n.sau_ben_trong], ['Nỗi sợ', n.noi_so], ['Rào cản', n.rao_can_chua_hanh_dong]].filter(x=>x[1]&&String(x[1]).trim()).map(x=>`${x[0]}: ${x[1]}`);
    if(nd.length) items.push({ id:'noi_dau', scene:'noi_dau', title:'Nỗi đau & rào cản', text:nd.join('\n\n') });
    edit('khao_khat'); edit('insight');
    // Hệ trục + Dòng tiền + Lộ trình có KHỐI RIÊNG trên trang (chị Quỳnh 22/12) nên không lặp trong bộ thẻ.
    const cs = (Array.isArray(r2.can_sua_ngay)?r2.can_sua_ngay:(r2.can_sua_ngay?[r2.can_sua_ngay]:[])).filter(x=>x&&String(x).trim());
    if(cs.length) items.push({ id:'can_sua', scene:'can_sua', title:'Cần sửa ngay', text:cs.join('\n\n') });
    return items;
  }
  // 17 thẻ rời quá nhiều, người đọc không nhớ (chị Quỳnh 22/12) → gộp các mục cùng chủ đề thành ~5 thẻ; trong trang đọc mỗi mục con có tiêu đề + nút Sửa riêng.
  const DECK_GROUPS = [
    { id:'g_dinh_vi', title:'Định vị của bạn', scene:'ket_luan', keys:['ket_luan','tong_quan','ho_so'] },
    { id:'g_diem_rieng', title:'Điểm riêng của bạn', scene:'loi_the', keys:['loi_the','ban_sac','hinh_anh','giong_dieu','khong_theo_duoi'] },
    { id:'g_cau_chuyen', title:'Câu chuyện & hình ảnh', scene:'cau_chuyen', keys:['cau_chuyen','dau_an'] },
    { id:'g_khach', title:'Khách hàng của bạn', scene:'chan_dung', keys:['chan_dung','noi_dau','khao_khat','insight'] },
    { id:'g_can_sua', title:'Cần sửa ngay', scene:'can_sua', keys:['can_sua'] },
  ];
  function deckGroups(){
    const all = deckItems();
    return DECK_GROUPS.map(g=>{
      const parts = g.keys.map(k=>all.find(x=>x.id===k)).filter(Boolean);
      return parts.length ? { id:g.id, title:g.title, scene:parts[0].scene, parts, text:parts.map(x=>x.text).join('\n\n') } : null;
    }).filter(Boolean);
  }
  function deckSentences(text){
    return String(text||'').replace(/\*\*/g,'').replace(/[ \t]+/g,' ').trim().split(/\n+|(?<=[.!?…])\s+/).map(x=>x.trim()).filter(x=>x.length>3);
  }
  function deckClip(t, n){ t = String(t||''); return t.length>n ? t.slice(0,n-1).replace(/[\s,;:–-]+\S*$/,'')+'…' : t; }
  function deckScene(key){
    const [c1,c2] = DECK_PAL[key] || ['#F97316','#C2410C'];
    const p = SEC_ILLO[key] || '<circle cx="12" cy="12" r="9"/>';
    return `<svg class="dv-scene" viewBox="0 0 300 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="dg-${key}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
      <rect width="300" height="140" fill="url(#dg-${key})"/>
      <circle cx="262" cy="22" r="58" fill="#fff" opacity=".1"/><circle cx="30" cy="128" r="46" fill="#fff" opacity=".08"/>
      <circle cx="60" cy="30" r="4" fill="#fff" opacity=".5"/><circle cx="238" cy="104" r="3" fill="#fff" opacity=".5"/><circle cx="96" cy="112" r="2.5" fill="#fff" opacity=".45"/>
      <path d="M0 112 C60 92 110 130 170 108 C220 90 260 110 300 98 L300 140 L0 140Z" fill="#fff" opacity=".12"/>
      <circle cx="150" cy="68" r="42" fill="#fff" opacity=".18"/><circle cx="150" cy="68" r="32" fill="#fff" opacity=".95"/>
      <svg x="126" y="44" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="${c2}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>
    </svg>`;
  }
  // Trang đọc đầy đủ: không đổ nguyên khối chữ — tách theo ý: "Nhãn: nội dung" thành chip + dòng, đoạn dài thành danh sách ◆ từng câu (chị Quỳnh 22/12: "làm tương tự").
  // DV-VIZ-START
  // Trang đọc từng thẻ: biến đoạn văn AI viết thành HÌNH để dễ nhớ (chị Quỳnh 22/12: "vẽ để hình dung cũng được"):
  //  - chuỗi "A → B → C → D" thành dãy trạm đánh số nối bằng mũi tên;
  //  - "gồm 3 nhánh: X (…), Y (…), Z (…)" thành các thẻ nhánh có số;
  //  - câu mở đầu thành câu trích nổi bật; con số kèm đơn vị (9 năm, 30–40 triệu…) được tô vàng.
  // Nhận diện bằng quy tắc trên chữ AI viết, KHÔNG gọi AI thêm; không khớp mẫu nào thì rơi về đoạn văn/danh sách như cũ.
  function dvNum(h){
    return h.replace(/(\d[\d.,]*(?:\s?[–-]\s?\d[\d.,]*)?\s?(?:năm|tháng|tuần|ngày|giờ|phút|triệu|tỷ|tr|%|người|khách|học viên|view|lượt|bài|video)(?![\p{L}]))/giu,'<mark class="dv-num">$1</mark>');
  }
  function dvRich(t){ return dvNum(escBold(t)); }
  function dvSplitTop(str){
    const out=[]; let depth=0, cur='';
    for(const ch of String(str)){
      if(ch==='(') depth++; else if(ch===')') depth=Math.max(0,depth-1);
      if(ch===',' && depth===0){ out.push(cur); cur=''; } else cur+=ch;
    }
    if(cur.trim()) out.push(cur);
    return out.map(x=>x.trim()).filter(Boolean);
  }
  function dvFindChain(s){
    const m = /((?:[^→,;:.]{1,40}→\s*){2,}[^→,;:.]{1,44})/.exec(s);
    if(!m) return null;
    const nodes = m[1].split('→').map(x=>x.replace(/\*\*/g,'').trim()).filter(Boolean);
    if(nodes.length<3) return null;
    return { pre: s.slice(0,m.index).replace(/[:\s]+$/,''), nodes, post: s.slice(m.index+m[0].length).replace(/^[\s,.;:]+/,'') };
  }
  function dvFindBranches(s){
    const i = s.indexOf(':'); if(i<0) return null;
    const items = dvSplitTop(s.slice(i+1)); if(items.length<2) return null;
    const out = [];
    for(const it of items){
      const m = /^\**\s*([^()]{2,40}?)\s*\*{0,2}\s*\(([\s\S]+)\)\.?\s*$/.exec(it);
      if(!m) return null;
      out.push({ name:m[1].replace(/\*\*/g,'').trim(), desc:m[2].replace(/\*\*/g,'').trim() });
    }
    return { lead: s.slice(0,i).trim(), items: out };
  }
  function dvChainHtml(nodes){
    return `<div class="dv-chain">${nodes.map((n,i)=>`<span class="dv-cn${i===nodes.length-1?' last':''}"><b>${i+1}</b>${esc(n)}</span>`).join('<i class="dv-ca">→</i>')}</div>`;
  }
  function dvBranchHtml(br){
    return (br.lead?`<p class="dv-lead">${dvRich(br.lead)}</p>`:'')+`<div class="dv-br">${br.items.map((it,i)=>`<div class="dv-bc" style="--k:${i%4}"><span class="dv-bn">${i+1}</span><b>${esc(it.name)}</b><small>${esc(it.desc)}</small></div>`).join('')}</div>`;
  }
  function dvBlockHtml(b, isFirst){
    let label = '', rest = b;
    const m = /^([^:\n→]{2,30}):\s*([\s\S]+)$/.exec(b); if(m){ label = m[1]; rest = m[2]; }
    const sen = rest.split(/(?<=[.!?…])\s+/).map(x=>x.trim()).filter(Boolean);
    let out = '', para = [];
    const flush = ()=>{
      if(!para.length) return;
      out += para.length>=3 ? `<ul class="dv-sb-list">${para.map(x=>`<li>${dvRich(x)}</li>`).join('')}</ul>` : para.map(x=>`<p>${dvRich(x)}</p>`).join('');
      para = [];
    };
    if(isFirst && sen.length>=2 && sen[0].length>=40 && sen[0].length<=220 && !/→/.test(sen[0]) && !label){
      out += `<blockquote class="dv-pull">${dvRich(sen.shift())}</blockquote>`;
    }
    sen.forEach(sn=>{
      const ch = dvFindChain(sn);
      if(ch){
        flush();
        if(ch.pre) out += `<p>${dvRich(ch.pre)}</p>`;
        out += dvChainHtml(ch.nodes);
        if(ch.post){ const br = dvFindBranches(ch.post); if(br) out += dvBranchHtml(br); else para.push(ch.post); }
        return;
      }
      const br = dvFindBranches(sn);
      if(br){ flush(); out += dvBranchHtml(br); return; }
      para.push(sn);
    });
    flush();
    return `<div class="dv-sb">${label?`<span class="dv-sb-label">${esc(label)}</span>`:''}${out}</div>`;
  }
  function dvSheetBody(text){
    const blocks = String(text||'').split(/\n{2,}/).map(x=>x.trim()).filter(Boolean);
    return blocks.map((b,i)=>dvBlockHtml(b, i===0)).join('');
  }
  // DV-VIZ-END
  function deckSheetHtml(){
    const key = state.deckOpen; if(!key) return '';
    if(key.startsWith('truc:')){
      const tr = (state.luot2 && state.luot2.he_truc_noi_dung) || { truc_chinh:'', tru_phu:[] };
      const isMain = key==='truc:main';
      const t = isMain ? null : (tr.tru_phu||[])[Number(key.slice(5))];
      const name = isMain ? tr.truc_chinh : (t && t.ten);
      const detail = isMain ? (tr.cong_thuc||'') : (t && t.vai_tro);
      return `<div class="dv-sheet" role="dialog">
        <div class="dv-sheet-bar"><span class="dv-sheet-back" data-dv-close>← Quay lại</span></div>
        ${deckScene(isMain?'ban_sac':'tong_quan')}
        <div class="dv-sheet-b"><div class="dv-card-eye">${isMain?'TRỤC CHÍNH':'TRỤC PHỤ'}</div><div class="dv-card-main" style="font-size:24px;margin-top:6px;">${esc(name||'')}</div>${detail?`<div class="dv-sheet-body">${escBold(detail)}</div>`:''}</div>
      </div>`;
    }
    const items = deckGroups(); const i = items.findIndex(x=>x.id===key); if(i<0) return '';
    const it = items[i];
    const partHtml = pt => {
      const editing = EDITABLE_SECTIONS[pt.id] && state.editingSectionKey===pt.id;
      const edBtn = EDITABLE_SECTIONS[pt.id] ? `<span class="dv-sheet-edit" data-dv-edit="${pt.id}">✏️ Sửa</span>` : (LEG_EDIT[pt.id] ? `<span class="dv-sheet-edit" data-dv-leg="${pt.id}">✏️ Sửa</span>` : '');
      return `<section class="dv-part">
        <div class="dv-part-h"><h3>${esc(pt.title)}</h3>${editing?'':edBtn}</div>
        ${editing ? sectionEditorHtml(pt.title) : `<div class="dv-sheet-body">${dvSheetBody(pt.text)}</div>`}
      </section>`;
    };
    return `<div class="dv-sheet" role="dialog">
      <div class="dv-sheet-bar"><span class="dv-sheet-back" data-dv-close>← Quay lại</span><span class="dv-sheet-nav">${i>0?`<span data-dv-open="${items[i-1].id}">‹</span>`:'<span class="off">‹</span>'}<small>${i+1}/${items.length}</small>${i<items.length-1?`<span data-dv-open="${items[i+1].id}">›</span>`:'<span class="off">›</span>'}</span></div>
      ${deckScene(it.scene)}
      <div class="dv-sheet-b"><div class="dv-card-eye">${esc(it.title).toUpperCase()}</div>${it.parts.map(partHtml).join('')}</div>
    </div>`;
  }
  function openDeck(key){
    if(!state.deckOpen){ state.deckScroll = window.scrollY; state.deckHs = hscrollSave(container); try{ history.pushState({ dvDeck:true }, ''); }catch(e){} }
    state.deckOpen = key; draw();
    const sh = container.querySelector('.dv-sheet'); if(sh) sh.scrollTop = 0;
  }
  function closeDeck(fromPop){
    if(!state.deckOpen) return;
    state.deckOpen = null; draw(); hscrollRestore(container, state.deckHs); window.scrollTo(0, state.deckScroll||0);
    if(!fromPop && history.state && history.state.dvDeck){ try{ history.back(); }catch(e){} }
  }
  window.addEventListener('popstate', ()=>{ if(state.deckOpen && document.body.contains(container)) closeDeck(true); });
  const LEG_EDIT = { cau_chuyen:'edit-story', dau_an:'edit-dau-an', noi_dau:'edit-noi-dau' };
  function legBarHtml(){ return `<div class="dv-leg-bar"><span data-dv-leg-close>← Quay lại thẻ</span></div>`; }
  // Khối DÒNG TIỀN riêng (chị Quỳnh 22/12: "phải trông tiền bạc vào"): nền tối ánh vàng, mỗi dòng tiền là một "tờ tiền" có hoa văn + đồng xu ₫,
  // lộ trình dẫn về tiền là đường đi nối các trạm, trạm cuối là đồng xu vàng. Lý do/mô tả gập sau từng thẻ cho ít chữ.
  function moneyPanelHtml(r2){
    const dt = r2.dong_tien_phu_hop || {};
    const list = (Array.isArray(dt.danh_sach)?dt.danh_sach:[]).filter(d=>d && d.ten);
    const lt = (Array.isArray(r2.lo_trinh_dan_ve_dong_tien)?r2.lo_trinh_dan_ve_dong_tien:[]).filter(b=>b && b.buoc);
    if(!dt.uu_tien && !list.length && !lt.length) return '';
    const coin = '<span class="mn-coin">₫</span>';
    const notes = list.map((d,i)=>`<details class="mn-note"><summary>${coin}<span class="mn-nm"><b>${esc(d.ten)}</b>${d.thoi_han?`<em>${esc(d.thoi_han)}</em>`:''}</span><i class="mn-ar">▾</i></summary>${d.ly_do?`<div class="mn-why">${esc(d.ly_do)}</div>`:''}</details>`).join('');
    const steps = lt.map((b,i)=>`<details class="mn-step"><summary><span class="mn-n">${i+1}</span><span class="mn-t">${esc(b.buoc)}</span></summary>${b.mo_ta?`<div class="mn-why">${esc(b.mo_ta)}</div>`:''}</details>`).join('');
    return `<div class="dv-money">
      <div class="mn-head"><span class="mn-big">₫</span><div><div class="mn-eye">DÒNG TIỀN PHÙ HỢP</div><div class="mn-ttl">Tiền sẽ đến từ đâu</div></div></div>
      ${dt.uu_tien?`<div class="mn-first"><span class="mn-tag">ƯU TIÊN SỐ 1</span><p>${dvRich(dt.uu_tien)}</p></div>`:''}
      ${notes?`<div class="mn-notes">${notes}</div>`:''}
      ${steps?`<div class="mn-road"><div class="mn-eye" style="margin:18px 0 10px;">LỘ TRÌNH DẪN VỀ DÒNG TIỀN</div><div class="mn-steps">${steps}<div class="mn-goal"><span class="mn-coin big">₫</span><b>Dòng tiền đầu tiên</b></div></div></div>`:''}
    </div>`;
  }
  function deckHtml(){
    const items = deckGroups();
    if(!items.length) return '';
    const cards = items.map((it,i)=>{
      const sen = deckSentences(it.parts[0].text);
      const main = deckClip(sen[0]||it.parts[0].text, 150);
      const pills = it.parts.length>1 ? `<div class="dv-card-pills">${it.parts.map(x=>`<span>${esc(x.title)}</span>`).join('')}</div>` : (()=>{ const pts = sen.slice(1,4).map(x=>`<li>${esc(deckClip(x, 88))}</li>`).join(''); return pts?`<ul class="dv-card-pts">${pts}</ul>`:''; })();
      return `<div class="dv-card" data-dv-open="${it.id}">
        ${deckScene(it.scene)}
        <div class="dv-card-b">
          <div class="dv-card-eye">THẺ ${i+1}/${items.length} · ${esc(it.title).toUpperCase()}</div>
          <div class="dv-card-main">${esc(main)}</div>
          ${pills}
          <span class="dv-card-more">Đọc đầy đủ →</span>
        </div>
      </div>`;
    }).join('');
    return `<div class="dv-deck-wrap"><div class="dv-deck-h"><b>🃏 Xem nhanh theo thẻ</b><small>${items.length} thẻ · vuốt ngang →</small></div><div class="dv-deck">${cards}</div></div>`;
  }

  // Khung sửa văn bản dùng CHUNG cho trang đọc thẻ và phần chi tiết (chị Quỳnh 22/12: "phần sửa phải chuyên nghiệp"):
  // nhãn ĐANG SỬA + tên mục, nút B in đậm (chữ **...** hiện thô trong ô gõ nên cần chỉ cách dùng), đếm ký tự, nút Lưu vàng cam.
  function sectionEditorHtml(title){
    const n = (state.editSectionText||'').length;
    return `<div class="dv-ed">
      <div class="dv-ed-top"><span class="dv-ed-tag">✏️ ĐANG SỬA</span><span class="dv-ed-title">${esc(title)}</span></div>
      <div class="dv-ed-tools"><span class="dv-ed-b" data-ed-bold><b>B</b> In đậm</span><span class="dv-ed-tip">Bôi đen chữ rồi bấm B · chữ in đậm hiện là **như vầy** trong ô gõ</span></div>
      <textarea id="edit-section-text" class="dv-edit-ta">${esc(state.editSectionText)}</textarea>
      <div class="dv-ed-count"><span id="dv-ed-n">${n}</span> ký tự</div>
      ${state.editSectionError?`<div class="error-box" style="margin-top:10px;">${esc(state.editSectionError)}</div>`:''}
      <div class="dv-ed-act">
        <button class="btn" data-action="save-section" ${state.editSectionSaving?'disabled':''}>${state.editSectionSaving?'Đang lưu…':'Lưu thay đổi'}</button>
        <span class="dv-ed-cancel" data-action="cancel-edit-section">Huỷ</span>
      </div>
      <div class="dv-ed-note">🔒 Sửa trực tiếp · miễn phí, không tốn lượt AI</div>
    </div>`;
  }
  function editableSectionHtml(fieldKey, opts){
    const field = EDITABLE_SECTIONS[fieldKey];
    const body = field.get();
    if(!body || !String(body).trim()) return '';
    // Đang sửa ngay trong trang đọc thẻ (state.deckOpen) thì phần chi tiết bên dưới KHÔNG vẽ khung sửa nữa — tránh 2 ô sửa trùng id.
    const isEditing = state.editingSectionKey === fieldKey && !state.deckOpen;
    const highlight = opts && opts.highlight;
    // Chỉ "Kết luận định vị" có kiểu chữ quote-serif đặc biệt (giữ y hệt style gốc trước khi sửa) —
    // "Insight cốt lõi" cũng nằm trong khung highlight nhưng body vẫn kiểu chữ thường như trước đây.
    const serif = opts && opts.serif;
    return `<div class="section${highlight?' highlight':''}" id="dv-sec-${fieldKey}">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h3 style="margin-bottom:0;"><span class="sec-ic">${secIllo(fieldKey)}</span>${esc(field.title)}</h3>
        ${!isEditing ? `<span style="font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-edit-section="${fieldKey}">✏️ Sửa</span>` : ''}
      </div>
      ${isEditing ? `
        ${sectionEditorHtml(field.title)}
      ` : `<div style="margin-top:${highlight?'6':'10'}px;">${collapsibleTextHtml('sec:'+fieldKey, body, state.expandedIds, t=>`<div class="body"${serif?` style="font-family:'Playfair Display',serif;font-size:19px;font-style:italic;line-height:1.6;"`:''}>${escBold(breakSentences(t))}</div>`)}</div>`}
    </div>`;
  }
  async function saveSection(){
    if(state.editSectionSaving || !state.editingSectionKey) return;
    const field = EDITABLE_SECTIONS[state.editingSectionKey];
    if(!state.editSectionText.trim()){ state.editSectionError = 'Không được để trống.'; draw(); return; }
    state.editSectionSaving = true; state.editSectionError = null; draw();
    try{
      field.set(state.editSectionText.trim());
      await persist({ luot1: state.luot1, luot2: state.luot2 });
      state.editingSectionKey = null;
    } catch(e){ state.editSectionError = e.message; }
    state.editSectionSaving = false; draw();
  }

  // "Dấu ấn hình ảnh thương hiệu" và "Nỗi đau & rào cản" là section GHÉP TỪ NHIỀU FIELD nhỏ (khác
  // các mục trên chỉ 1 đoạn văn) — sửa trực tiếp bằng 1 form nhiều ô nhỏ, cùng khuôn với "Trục phụ"
  // ở Hệ trục nội dung (mảng input text), không dùng chung EDITABLE_SECTIONS ở trên vì shape khác hẳn.
  function dauAnSnapshot(){
    const d = (state.luot1 && state.luot1.dau_an_hinh_anh) || {};
    return {
      hanh_dong_dac_trung: d.hanh_dong_dac_trung||'', do_vat_prop: d.do_vat_prop||'',
      khong_gian_signature: d.khong_gian_signature||'', phong_cach_xuat_hien: d.phong_cach_xuat_hien||'',
      goc_quay_pov: d.goc_quay_pov||'', canh_mo_dau: (Array.isArray(d.canh_mo_dau)?d.canh_mo_dau:[]).filter(Boolean),
    };
  }
  function noiDauSnapshot(){
    const n = (state.luot2 && state.luot2.noi_dau_rao_can) || {};
    return { be_mat:n.be_mat||'', sau_ben_trong:n.sau_ben_trong||'', noi_so:n.noi_so||'', rao_can_chua_hanh_dong:n.rao_can_chua_hanh_dong||'' };
  }
  async function saveDauAn(){
    if(state.editDauAnSaving) return;
    state.editDauAnSaving = true; draw();
    try{
      const d = state.editDauAn;
      const cleanCanh = d.canh_mo_dau.map(c=>c.trim()).filter(Boolean);
      state.luot1 = { ...state.luot1, dau_an_hinh_anh: { ...d, canh_mo_dau: cleanCanh } };
      await persist({ luot1: state.luot1, luot2: state.luot2 });
      state.editingDauAn = false;
    } catch(e){ state.editDauAnError = e.message; }
    state.editDauAnSaving = false; draw();
  }
  async function saveNoiDau(){
    if(state.editNoiDauSaving) return;
    state.editNoiDauSaving = true; draw();
    try{
      state.luot2 = { ...state.luot2, noi_dau_rao_can: { ...state.editNoiDau } };
      await persist({ luot1: state.luot1, luot2: state.luot2 });
      state.editingNoiDau = false;
    } catch(e){ state.editNoiDauError = e.message; }
    state.editNoiDauSaving = false; draw();
  }

  // Danh sách (mảng chuỗi) — bỏ qua hẳn cả section nếu mảng rỗng, thay vì hiện tiêu đề với danh sách trống.
  // Tài khoản dán/parse kết quả có sẵn (api/dinh-vi-reconstruct-answers.js) đôi khi cho ra field này
  // không đúng dạng mảng — Array.isArray chịu được cả trường hợp đó thay vì ".filter is not a function".
  function listSectionHtml(title, items, highlight){
    const arr = Array.isArray(items) ? items : (items ? [items] : []);
    const list = arr.filter(x=>x && String(x).trim());
    if(list.length===0) return '';
    // Ít chữ (chị Quỳnh 22/12): chỉ hiện 3 ý đầu, phần còn lại gập sau "Xem thêm N ý".
    const li = x=>`<li>${escBold(x)}</li>`;
    const head = list.slice(0,3).map(li).join(''), rest = list.slice(3);
    return `<div class="section${highlight?' highlight':''}"><h3>${esc(title)}</h3><ul>${head}</ul>${rest.length?`<details class="dv-more"><summary>Xem thêm ${rest.length} ý</summary><ul>${rest.map(li).join('')}</ul></details>`:''}</div>`;
  }

  // Ghép các cặp nhãn/giá trị, bỏ qua cặp nào rỗng — dùng cho các section gồm nhiều dòng con.
  function pairsBodyHtml(pairs){
    return pairs.filter(([,v])=>v && String(v).trim()).map(([label,v])=>`<b>${esc(label)}:</b> ${escBold(v)}`).join('<br>');
  }

  function resultsHtml(){
    const r = state.luot1;
    const r2 = state.luot2;
    // "phải có gì cho ngta muốn làm hết chứ" (chị Quỳnh 2026-09-10, phản hồi lại tính năng "trả lời
    // xong 3 câu là xem kết quả ngay") — không thưởng lượt (chị chốt), chỉ dùng tâm lý "làm dở dang"
    // (giống thanh % hồ sơ LinkedIn): hiện rõ còn thiếu bao nhiêu câu + 1 nút nhảy thẳng tới câu đầu
    // tiên CHƯA trả lời, để quay lại hoàn thiện không cần lướt tìm.
    const answeredCount = QUESTIONS.filter(q=>isAnswered(q, state.answers[q.id])).length;
    const incompleteCount = QUESTIONS.length - answeredCount;
    return `
      <div class="page-head" style="text-align:center;">
        <div class="tag">Định Vị</div>
        <h1>Định vị thương hiệu của bạn</h1>
      </div>
      ${state.saveError?`<div class="error-box" style="margin-bottom:14px;">${esc(state.saveError)}</div>`:''}
      ${incompleteCount>0 ? `
      <div class="card dv-prog" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:10px;flex-wrap:wrap;">
          <b style="font-size:15px;">📝 Định vị mới trả lời ${answeredCount}/${QUESTIONS.length} câu</b>
          <span style="font-size:12.5px;color:var(--ink-soft);">${Math.round(answeredCount/QUESTIONS.length*100)}%</span>
        </div>
        <div class="dvp-bar">
          <div style="height:100%;width:${Math.round(answeredCount/QUESTIONS.length*100)}%;"></div>
        </div>
        <div style="font-size:14px;color:var(--ink-soft);margin-bottom:10px;">Còn ${incompleteCount} câu chưa trả lời — AI càng hiểu bạn kỹ thì content viết ra sau này càng đúng chất giọng và câu chuyện thật của bạn. Trả lời tiếp lúc nào rảnh — không cần gõ lại các câu đã trả lời, nhưng khi bấm "Xem kết quả" ở cuối sẽ chạy lại AI để ra bản đầy đủ hơn (tính thêm 8 lượt, giống "Sửa lại câu trả lời").</div>
        <button class="btn btn-sm" data-action="continue-unanswered">Trả lời tiếp câu còn thiếu →</button>
      </div>
      ` : ''}
      <div class="dv-done">
        <span class="dvd-ic">✅</span><div class="dvd-t"><b>Định vị xong rồi</b><small>Bước tiếp: lên lịch đăng bài</small></div>
        <button class="btn btn-sm" data-action="go-lich-dang">Lịch Đăng →</button>
      </div>
      <div class="id-card">
        <div class="id-glow"></div>
        <div class="id-head"><span class="id-head-ic">🪪</span><div><b>Bộ nhận diện thương hiệu</b><small>Kênh, thương hiệu phụ, cộng đồng &amp; tài sản — AI dùng lại ở mọi bài viết</small></div></div>

        <div class="id-sec">
          <div class="id-sec-h"><span class="id-sec-ic" style="--c:#C2410C">📛</span>Tên kênh Facebook/TikTok</div>
          <div class="id-sub">Viết Content tự lấy tên này để ghép hashtag, khỏi nhập lại mỗi bài.</div>
          <div class="id-handle">
            <span class="id-at">@</span>
            <textarea id="channel-handle-input" placeholder="Tú Quỳnh">${esc(state.channelHandle)}</textarea>
            <button class="btn btn-sm" data-action="save-channel-handle" ${state.channelSaving?'disabled':''}>${state.channelSaving?'…':'Lưu'}</button>
          </div>
          ${state.channelSaved?`<div class="id-saved">✓ Đã lưu</div>`:''}
        </div>

        <div class="id-sec">
          <div class="id-sec-h"><span class="id-sec-ic" style="--c:#B45309">⭐</span>Thương hiệu phụ${state.brands.length?` <small>(${state.brands.length})</small>`:''}</div>
          <div class="id-sub">Dùng tên khác tên kênh (vd: Hiểu Hạnh, Hiểu Mạnh) — mỗi bài Viết Content sẽ cho chọn đúng thương hiệu.</div>
          <div class="id-grid">
            ${state.brands.map((b,i)=>{
              if(state.editingBrandId===b.id){
                return `<div class="id-edit">
                  <textarea id="eb-name" style="min-height:auto;height:40px;">${esc(state.editBrandName)}</textarea>
                  <div class="btn-row"><button class="btn btn-sm" data-action="save-edit-brand">Lưu</button><span class="btn-ghost btn btn-sm" data-action="cancel-edit-brand">Huỷ</span></div>
                </div>`;
              }
              return `<div class="id-tag" style="--c:${DV_COLORS[i%DV_COLORS.length]}"><b>${esc(b.name)}</b><span data-edit-brand="${b.id}" title="Sửa">✏️</span><span data-del-brand="${b.id}" title="Xoá">✕</span></div>`;
            }).join('')}
            <details class="id-add"${state.newBrandName?' open':''}><summary>＋ Thêm</summary><div class="id-add-b">
              <textarea id="new-brand-input" placeholder="Ví dụ: Hiểu Hạnh">${esc(state.newBrandName)}</textarea>
              <button class="btn btn-sm" data-action="add-brand">Thêm thương hiệu</button>
            </div></details>
          </div>
        </div>

        <div class="id-sec">
          <div class="id-sec-h"><span class="id-sec-ic" style="--c:#9A3412">👥</span>Cộng đồng / Group${communityAssets().length?` <small>(${communityAssets().length})</small>`:''}</div>
          <div class="id-sub">Group riêng (Facebook, Zalo, Telegram...) kèm link đầy đủ — để Viết Content/Đẩy Bài tự gợi ý mời đúng người.</div>
          <div class="id-grid">
            ${foldAssets(communityAssets())}
            <details class="id-add"${state.newGroup.label?' open':''}><summary>＋ Thêm group</summary><div class="id-add-b">
              <textarea id="ng-label" placeholder="Tên group, ví dụ: Cộng Đồng Tâm Thức Thịnh Vượng">${esc(state.newGroup.label)}</textarea>
              <textarea id="ng-url" placeholder="Link group">${esc(state.newGroup.url)}</textarea>
              <textarea id="ng-cta-mau" placeholder="Câu CTA mẫu mời vào group này (không bắt buộc)">${esc(state.newGroup.cta_mau)}</textarea>
              <div class="btn-row"><button class="btn btn-sm" data-action="add-group">Thêm group</button></div>
            </div></details>
          </div>
        </div>

        <div class="id-sec">
          <div class="id-sec-h"><span class="id-sec-ic" style="--c:#D97706">💎</span>Tài sản quảng bá${promoAssets().length?` <small>(${promoAssets().length})</small>`:''}</div>
          <div class="id-sub">Sản phẩm số, khoá học, link aff — dùng lại ở Viết Content và Đẩy Bài &amp; CTA Comment.</div>
          <div class="id-grid">
            ${foldAssets(promoAssets())}
            <details class="id-add"${state.newAsset.label?' open':''}><summary>＋ Thêm tài sản</summary><div class="id-add-b">
              <textarea id="na-label" placeholder="Tên tài sản, ví dụ: Khoá học Sổ Dòng Tiền">${esc(state.newAsset.label)}</textarea>
              <textarea id="na-url" placeholder="Link (không bắt buộc)">${esc(state.newAsset.url)}</textarea>
              <select id="na-kind">
                ${Object.entries(ASSET_KINDS).filter(([k])=>k!=='cong_dong').map(([k,v])=>`<option value="${k}" ${state.newAsset.kind===k?'selected':''}>${esc(v)}</option>`).join('')}
              </select>
              <textarea id="na-cta-mau" placeholder="Câu CTA mẫu cho tài sản này (không bắt buộc) — AI sẽ ưu tiên bám theo giọng điệu câu này">${esc(state.newAsset.cta_mau)}</textarea>
              <div class="btn-row"><button class="btn btn-sm" data-action="add-asset">Thêm tài sản</button></div>
            </div></details>
          </div>
        </div>
      </div>
      ${deckHtml()}
      ${deckSheetHtml()}
      <div class="dv-legs">
      ${(()=>{
        const cc = r.cau_chuyen_ca_nhan;
        if(!cc || !cc.cau_chuyen) return '';
        return `<div class="section dv-leg${state.legOpen==='cau_chuyen'?' on':''}" data-leg="cau_chuyen">${legBarHtml()}
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin-bottom:0;">Câu chuyện cá nhân</h3>
            ${!state.editingStory ? `<span style="font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="edit-story">✏️ Sửa trực tiếp</span>` : ''}
          </div>
          ${state.editingStory ? `
            <div style="margin-top:14px;">
              <textarea id="edit-story-text" style="min-height:160px;">${esc(state.editStoryText)}</textarea>
              ${state.editStoryError?`<div class="error-box" style="margin-top:10px;">${esc(state.editStoryError)}</div>`:''}
              <div class="btn-row" style="margin-top:10px;justify-content:flex-start;">
                <button class="btn btn-sm" data-action="save-story-manual" ${state.editStorySaving?'disabled':''}>${state.editStorySaving?'Đang lưu…':'Lưu'}</button>
                <span class="btn-ghost btn btn-sm" data-action="cancel-edit-story">Huỷ</span>
                <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">Sửa trực tiếp — miễn phí, không tốn lượt AI.</span>
              </div>
            </div>
          ` : `<div style="margin-top:10px;">${collapsibleTextHtml('cau-chuyen-ca-nhan', cc.cau_chuyen, state.expandedIds, t=>`<div class="body">${escBold(breakSentences(t))}</div>`)}</div>`}
          ${!state.editingStory && cc.qua_so_sai && Array.isArray(cc.cau_hoi_lam_ro) && cc.cau_hoi_lam_ro.length ? `
            <div class="hint-box" style="margin-top:12px;">
              <div style="margin-bottom:10px;">Câu trả lời của bạn ở phần biến cố/hành trình còn hơi chung chung — trả lời thêm mấy câu dưới đây rồi bấm <b>"Cập nhật câu chuyện"</b> để AI viết lại mượt hơn, hoặc bấm "Sửa trực tiếp" ở trên để tự gõ, không cần làm lại cả Định Vị:</div>
              ${cc.cau_hoi_lam_ro.map((q,i)=>`
                <div style="margin-bottom:10px;">
                  <label style="display:block;font-size:14.5px;font-weight:600;margin-bottom:4px;">${esc(q)}</label>
                  <textarea data-story-bs="${i}" style="min-height:auto;height:48px;background:var(--panel);">${esc(state.storyBoSung[i]||'')}</textarea>
                </div>
              `).join('')}
              ${state.storyUpdateError?`<div class="error-box" style="margin-bottom:10px;">${esc(state.storyUpdateError)}</div>`:''}
              <div class="btn-row" style="margin-top:4px;justify-content:flex-start;">
                <button class="btn btn-sm" data-action="update-story" ${state.storyUpdating?'disabled':''}>${state.storyUpdating?'Đang cập nhật…':'Cập nhật câu chuyện'}</button>
                <span style="font-size:12.5px;color:var(--ink-soft);align-self:center;">(tốn 1 lượt AI — rẻ hơn nhiều so với làm lại cả Định Vị)</span>
              </div>
            </div>
          ` : ''}
        </div>`;
      })()}
      ${(()=>{
        const d = r.dau_an_hinh_anh || {};
        const body = pairsBodyHtml([
          ['Hành động đặc trưng', d.hanh_dong_dac_trung], ['Đồ vật/prop', d.do_vat_prop],
          ['Không gian', d.khong_gian_signature], ['Phong cách', d.phong_cach_xuat_hien], ['Góc quay POV', d.goc_quay_pov],
        ]);
        const canh = (Array.isArray(d.canh_mo_dau)?d.canh_mo_dau:[]).filter(Boolean);
        if(!body && canh.length===0 && !state.editingDauAn) return '';
        return `<div class="section dv-leg${state.legOpen==='dau_an'?' on':''}" data-leg="dau_an">${legBarHtml()}
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin-bottom:0;">Dấu ấn hình ảnh thương hiệu</h3>
            ${!state.editingDauAn ? `<span style="font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="edit-dau-an">✏️ Sửa</span>` : ''}
          </div>
          ${state.editingDauAn ? `
            <div style="margin-top:14px;display:flex;flex-direction:column;gap:10px;">
              <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Hành động đặc trưng</label><textarea data-dauan-field="hanh_dong_dac_trung" style="min-height:auto;height:40px;">${esc(state.editDauAn.hanh_dong_dac_trung)}</textarea></div>
              <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Đồ vật/prop</label><textarea data-dauan-field="do_vat_prop" style="min-height:auto;height:40px;">${esc(state.editDauAn.do_vat_prop)}</textarea></div>
              <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Không gian</label><textarea data-dauan-field="khong_gian_signature" style="min-height:auto;height:40px;">${esc(state.editDauAn.khong_gian_signature)}</textarea></div>
              <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Phong cách</label><textarea data-dauan-field="phong_cach_xuat_hien" style="min-height:auto;height:40px;">${esc(state.editDauAn.phong_cach_xuat_hien)}</textarea></div>
              <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Góc quay POV</label><textarea data-dauan-field="goc_quay_pov" style="min-height:auto;height:40px;">${esc(state.editDauAn.goc_quay_pov)}</textarea></div>
              <div>
                <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Cảnh mở đầu (mỗi dòng 1 ý)</label>
                ${state.editDauAn.canh_mo_dau.map((c,i)=>`
                  <div style="display:flex;gap:8px;margin-bottom:6px;align-items:center;">
                    <input data-dauan-canh="${i}" value="${esc(c)}" style="flex:1;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:15px;background:#FDFCF8;">
                    <span data-dauan-canh-remove="${i}" style="color:var(--danger);cursor:pointer;font-size:13.5px;">Xoá</span>
                  </div>
                `).join('')}
                <span style="font-size:14px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="add-dauan-canh">+ Thêm cảnh</span>
              </div>
              ${state.editDauAnError?`<div class="error-box">${esc(state.editDauAnError)}</div>`:''}
              <div class="btn-row" style="margin-top:0;justify-content:flex-start;">
                <button class="btn btn-sm" data-action="save-dau-an" ${state.editDauAnSaving?'disabled':''}>${state.editDauAnSaving?'Đang lưu…':'Lưu'}</button>
                <span class="btn-ghost btn btn-sm" data-action="cancel-edit-dau-an">Huỷ</span>
              </div>
            </div>
          ` : `
            ${body?`<div class="body" style="margin-top:10px;">${body}</div>`:''}
            ${canh.length?`<ul>${canh.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`:''}
          `}
        </div>`;
      })()}
      </div>
      ${r2 ? `
        <div style="text-align:center;margin:34px 0 18px;">
          <div class="tag">Chiến Lược &amp; Dòng Tiền</div>
        </div>
        ${(()=>{
          const n = r2.noi_dau_rao_can || {};
          const body = pairsBodyHtml([
            ['Bề mặt', n.be_mat], ['Sâu bên trong', n.sau_ben_trong], ['Nỗi sợ', n.noi_so], ['Rào cản', n.rao_can_chua_hanh_dong],
          ]);
          if(!body && !state.editingNoiDau) return '';
          return `<div class="section dv-leg${state.legOpen==='noi_dau'?' on':''}" data-leg="noi_dau">${legBarHtml()}
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <h3 style="margin-bottom:0;">Nỗi đau &amp; rào cản (4 tầng)</h3>
              ${!state.editingNoiDau ? `<span style="font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="edit-noi-dau">✏️ Sửa</span>` : ''}
            </div>
            ${state.editingNoiDau ? `
              <div style="margin-top:14px;display:flex;flex-direction:column;gap:10px;">
                <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Bề mặt</label><textarea data-noidau-field="be_mat" style="min-height:auto;height:48px;">${esc(state.editNoiDau.be_mat)}</textarea></div>
                <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Sâu bên trong</label><textarea data-noidau-field="sau_ben_trong" style="min-height:auto;height:48px;">${esc(state.editNoiDau.sau_ben_trong)}</textarea></div>
                <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Nỗi sợ</label><textarea data-noidau-field="noi_so" style="min-height:auto;height:48px;">${esc(state.editNoiDau.noi_so)}</textarea></div>
                <div><label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Rào cản</label><textarea data-noidau-field="rao_can_chua_hanh_dong" style="min-height:auto;height:48px;">${esc(state.editNoiDau.rao_can_chua_hanh_dong)}</textarea></div>
                ${state.editNoiDauError?`<div class="error-box">${esc(state.editNoiDauError)}</div>`:''}
                <div class="btn-row" style="margin-top:0;justify-content:flex-start;">
                  <button class="btn btn-sm" data-action="save-noi-dau" ${state.editNoiDauSaving?'disabled':''}>${state.editNoiDauSaving?'Đang lưu…':'Lưu'}</button>
                  <span class="btn-ghost btn btn-sm" data-action="cancel-edit-noi-dau">Huỷ</span>
                </div>
              </div>
            ` : `<div class="body" style="margin-top:10px;">${body}</div>`}
          </div>`;
        })()}
        <div class="section">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin-bottom:0;">Hệ trục nội dung</h3>
            ${!state.editingTruc ? `<span style="font-size:13.5px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="edit-truc">✏️ Không hài lòng? Tự sửa</span>` : ''}
          </div>
          ${state.editingTruc ? `
            <div style="margin-top:14px;">
              <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin-bottom:4px;">Trục chính</label>
              <textarea id="edit-truc-chinh" style="min-height:auto;height:44px;">${esc(state.editTrucChinh)}</textarea>
              <label style="display:block;font-size:14px;font-weight:600;color:var(--ink-soft);margin:14px 0 8px;">Trục phụ (bổ trợ)</label>
              ${state.editTruPhu.map((t,i)=>`
                <div style="display:flex;gap:8px;margin-bottom:8px;align-items:flex-start;flex-wrap:wrap;">
                  <input data-edit-truphu-ten="${i}" value="${esc(t.ten)}" placeholder="Tên trục phụ" style="flex:1;min-width:120px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:15px;background:#FDFCF8;">
                  <input data-edit-truphu-vaitro="${i}" value="${esc(t.vai_tro)}" placeholder="Vai trò" style="flex:1;min-width:120px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;font-size:15px;background:#FDFCF8;">
                  <span data-edit-truphu-remove="${i}" style="align-self:center;color:var(--danger);cursor:pointer;font-size:13.5px;">Xoá</span>
                </div>
              `).join('')}
              <span style="font-size:14px;color:var(--accent);cursor:pointer;font-weight:600;" data-action="add-truphu">+ Thêm trục phụ</span>
              ${state.editTrucError?`<div class="error-box" style="margin-top:10px;">${esc(state.editTrucError)}</div>`:''}
              <div class="btn-row" style="margin-top:14px;justify-content:flex-start;">
                <button class="btn btn-sm" data-action="save-truc" ${state.editTrucSaving?'disabled':''}>${state.editTrucSaving?'Đang lưu…':'Lưu'}</button>
                <span class="btn-ghost btn btn-sm" data-action="cancel-edit-truc">Huỷ</span>
              </div>
            </div>
          ` : (()=>{
            // Tài khoản dán/parse kết quả có sẵn TỪ TRƯỚC KHI trường he_truc_noi_dung tồn tại (hoặc AI
            // không trả về đủ) sẽ có r2.he_truc_noi_dung undefined — cùng fallback với saveTruc() ở
            // dưới (state.editingTruc), tránh "undefined is not an object" làm sập cả trang Định Vị.
            const truc = r2.he_truc_noi_dung || { truc_chinh:'', tru_phu:[] };
            const phu = Array.isArray(truc.tru_phu) ? truc.tru_phu : [];
            return `
            <div class="dv-truc-main" data-dv-open="truc:main"><span class="dv-truc-ic">${secIllo('ban_sac')}</span><div><div class="dv-card-eye" style="color:#F6D77C;">TRỤC CHÍNH</div><div class="dv-truc-name">${esc(truc.truc_chinh)}</div></div><span class="dv-truc-go">→</span></div>
            ${phu.length?`<div class="dv-truc-sub">TRỤC PHỤ BỔ TRỢ · ${phu.length}</div><div class="dv-truc-grid">${phu.map((t,i)=>`<div class="dv-truc-tile" data-dv-open="truc:${i}" style="--c:${['#9A3412','#C2410C','#EA580C','#B45309','#D97706','#7C2D12'][i%6]}"><span class="dv-truc-n">${i+1}</span><b>${esc(t.ten)}</b><small>${esc(t.vai_tro)}</small></div>`).join('')}</div>`:''}
          `;})()}
        </div>
        ${moneyPanelHtml(r2)}
      ` : state.luot2Loading ? `
        <div class="section" style="text-align:center;color:var(--ink-soft);margin-top:24px;">
          Đang xây tiếp Chiến lược &amp; Dòng tiền…
          <div id="progress-bar-el-luot2" style="margin-top:12px;">${progressBarHtml(0)}</div>
        </div>
      ` : `
        <div class="section" style="text-align:center;margin-top:24px;">
          ${state.luot2Error?`<div class="error-box" style="margin-bottom:12px;">${esc(state.luot2Error)}</div>`:''}
          <button class="btn" data-action="get-luot2">Tạo Chiến lược &amp; Dòng tiền →</button>
        </div>
      `}
      <div class="btn-row no-print" style="margin-top:20px;">
        <button class="btn-ghost btn" data-action="redo">Làm lại định vị</button>
        ${r2?`<button class="btn-ghost btn" data-action="print">Tải PDF / In</button>`:''}
      </div>
    `;
  }

  function bind(){
    const q = QUESTIONS[state.qIndex];

    const tourBtn = container.querySelector('#dv-start-tour');
    if(tourBtn) tourBtn.onclick = ()=>window.startPageTour(TOUR_STEPS);

    // "Đọc thêm/Thu gọn" cho mọi section dài (collapsibleTextHtml ở util.js) — quy tắc chung
    // (chị Quỳnh 2026-09-04), dùng chung 1 Set duy nhất cho toàn trang.
    container.querySelectorAll('[data-toggle-full]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-toggle-full');
        if(state.expandedIds.has(key)) state.expandedIds.delete(key); else state.expandedIds.add(key);
        draw();
      };
    });

    container.querySelectorAll('[data-ka-up]').forEach(inp=>{
      inp.onchange = async ()=>{
        const file = inp.files[0]; if(!file) return;
        const key = inp.getAttribute('data-ka-up');
        try{
          const url = await kenhAnhCompress(file);
          state.kenhAnh = state.kenhAnh || {};
          if(key==='profile_day_du') state.kenhAnh[key] = [...(state.kenhAnh[key]||[]), url].slice(0,2); else state.kenhAnh[key] = url;
          await kenhAnhSave(); draw();
        }catch(e){ state.error = 'Không đọc được ảnh này, thử ảnh khác giúp mình.'; draw(); }
      };
    });
    container.querySelectorAll('[data-ka-del]').forEach(el=>{
      el.onclick = async (e)=>{ e.preventDefault(); const [key,i] = el.getAttribute('data-ka-del').split(':');
        if(key==='profile_day_du') state.kenhAnh[key] = (state.kenhAnh[key]||[]).filter((_,j)=>j!==Number(i)); else state.kenhAnh[key] = null;
        await kenhAnhSave(); draw(); };
    });
    const startBtn = container.querySelector('[data-action="start"]');
    // Giữ nguyên state.answers khi bấm lại — người dùng đang SỬA câu trả lời cũ, không phải xoá
    // trắng làm lại từ đầu; mỗi câu hỏi tự hiện lại đúng câu trả lời trước đó để điền thêm/sửa.
    if(startBtn) startBtn.onclick = async ()=>{
      await maybeReconstructAnswers();
      state.screen='wizard'; state.qIndex=0; state.luot1=null; state.luot2=null; draw();
    };

    const viewResultsBtn = container.querySelector('[data-action="view-results"]');
    if(viewResultsBtn) viewResultsBtn.onclick = ()=>{ state.screen = 'results'; draw(); };

    // "đừng gợi ý họ dùng ai đẻ xếp lịch full tuần luôn, chỉ gợi ý họ sang mục lịch đăng bài và đọc
    // hướng dẫn thui" (chị Quỳnh 2026-09-07) — trước đây bấm nút này TỰ ĐỘNG mở + nháy sáng khối "AI
    // viết luôn" (window.PendingAutoFillWeek, xem revealAutoFillCard() ở lich-dang.js), đẩy người mới
    // đi thẳng vào hành động tốn lượt thật ngay khi chưa kịp hiểu app. Giờ chỉ điều hướng SANG trang,
    // để họ tự bấm "❓ Hướng dẫn" nếu cần — không tự mở/nháy sáng gì cả.
    const goLichDangBtn = container.querySelector('[data-action="go-lich-dang"]');
    if(goLichDangBtn) goLichDangBtn.onclick = ()=>{ location.hash = '#lich-dang'; };
    const continueUnansweredBtn = container.querySelector('[data-action="continue-unanswered"]');
    if(continueUnansweredBtn) continueUnansweredBtn.onclick = ()=>{
      const idx = QUESTIONS.findIndex(q=>!isAnswered(q, state.answers[q.id]));
      state.qIndex = idx>=0 ? idx : 0;
      state.screen = 'wizard';
      resetSuggestions(); draw();
    };
    const redoFromDoneBtn = container.querySelector('[data-action="redo-from-done"]');
    if(redoFromDoneBtn) redoFromDoneBtn.onclick = async ()=>{
      await maybeReconstructAnswers();
      state.screen='wizard'; state.qIndex=0; draw();
    };

    const goPaste = container.querySelector('[data-action="go-paste"]');
    if(goPaste) goPaste.onclick = ()=>{ state.screen='paste'; state.pasteError=null; draw(); };

    const useKitHoSo = container.querySelector('[data-action="use-kit-ho-so"]');
    if(useKitHoSo) useKitHoSo.onclick = ()=>{
      state.pasteText = kitHoSoSummaryText(state.kitHoSo);
      state.screen = 'paste'; state.pasteError = null; draw();
    };

    const backToIntro = container.querySelector('[data-action="back-to-intro"]');
    if(backToIntro) backToIntro.onclick = ()=>{ state.screen = state.luot1 ? 'done' : 'intro'; draw(); };

    container.querySelectorAll('[data-story-bs]').forEach(el=>{
      el.oninput = ()=>{ state.storyBoSung[Number(el.getAttribute('data-story-bs'))] = el.value; };
    });
    const updateStoryBtn = container.querySelector('[data-action="update-story"]');
    if(updateStoryBtn) updateStoryBtn.onclick = updateStory;

    // Sửa trực tiếp câu chuyện cá nhân — miễn phí, không gọi AI (2026-09-01, theo yêu cầu chị Quỳnh:
    // "cho người dùng cập nhật thêm câu chuyện cá nhân mà ko cần phải làm lại định vị tốn lượt AI").
    // Khác "Cập nhật câu chuyện" ở trên (AI viết lại, tốn 1 lượt, chỉ hiện khi AI tự thấy câu trả lời
    // còn chung chung) — đây LUÔN có sẵn, cho tự gõ thêm/sửa thẳng bất cứ lúc nào.
    const editStoryBtn = container.querySelector('[data-action="edit-story"]');
    if(editStoryBtn) editStoryBtn.onclick = ()=>{
      const cc = state.luot1 && state.luot1.cau_chuyen_ca_nhan;
      state.editStoryText = (cc && cc.cau_chuyen) || '';
      state.editStoryError = null;
      state.editingStory = true;
      draw();
    };
    const cancelEditStoryBtn = container.querySelector('[data-action="cancel-edit-story"]');
    if(cancelEditStoryBtn) cancelEditStoryBtn.onclick = ()=>{ state.editingStory = false; draw(); };
    const editStoryTextInput = container.querySelector('#edit-story-text');
    if(editStoryTextInput) editStoryTextInput.oninput = ()=>{ state.editStoryText = editStoryTextInput.value; };
    const saveStoryManualBtn = container.querySelector('[data-action="save-story-manual"]');
    if(saveStoryManualBtn) saveStoryManualBtn.onclick = saveStoryManual;

    const editTrucBtn = container.querySelector('[data-action="edit-truc"]');
    if(editTrucBtn) editTrucBtn.onclick = ()=>{
      const truc = (state.luot2 && state.luot2.he_truc_noi_dung) || { truc_chinh:'', tru_phu:[] };
      state.editTrucChinh = truc.truc_chinh || '';
      state.editTruPhu = (Array.isArray(truc.tru_phu)?truc.tru_phu:[]).map(t=>({ ten:(t&&t.ten)||'', vai_tro:(t&&t.vai_tro)||'' }));
      state.editTrucError = null;
      state.editingTruc = true;
      draw();
    };
    const cancelEditTrucBtn = container.querySelector('[data-action="cancel-edit-truc"]');
    if(cancelEditTrucBtn) cancelEditTrucBtn.onclick = ()=>{ state.editingTruc = false; draw(); };
    const addTruPhuBtn = container.querySelector('[data-action="add-truphu"]');
    if(addTruPhuBtn) addTruPhuBtn.onclick = ()=>{ state.editTruPhu.push({ ten:'', vai_tro:'' }); draw(); };
    container.querySelectorAll('[data-edit-truphu-remove]').forEach(el=>{
      el.onclick = ()=>{ state.editTruPhu.splice(Number(el.getAttribute('data-edit-truphu-remove')), 1); draw(); };
    });
    const editTrucChinhInput = container.querySelector('#edit-truc-chinh');
    if(editTrucChinhInput) editTrucChinhInput.oninput = ()=>{ state.editTrucChinh = editTrucChinhInput.value; };
    container.querySelectorAll('[data-edit-truphu-ten]').forEach(el=>{
      el.oninput = ()=>{ state.editTruPhu[Number(el.getAttribute('data-edit-truphu-ten'))].ten = el.value; };
    });
    container.querySelectorAll('[data-edit-truphu-vaitro]').forEach(el=>{
      el.oninput = ()=>{ state.editTruPhu[Number(el.getAttribute('data-edit-truphu-vaitro'))].vai_tro = el.value; };
    });
    const saveTrucBtn = container.querySelector('[data-action="save-truc"]');
    if(saveTrucBtn) saveTrucBtn.onclick = saveTruc;

    // Sửa trực tiếp mọi section đơn-đoạn-văn ở Định Vị (EDITABLE_SECTIONS) — miễn phí, không gọi AI.
    container.querySelectorAll('[data-dv-open]').forEach(el=>{ el.onclick = ()=>openDeck(el.getAttribute('data-dv-open')); });
    container.querySelectorAll('[data-dv-close]').forEach(el=>{ el.onclick = ()=>closeDeck(false); });
    // Mục nhiều ô (câu chuyện, dấu ấn hình ảnh, nỗi đau): mở form sửa sẵn có thành màn hình riêng phủ lên trang đọc thẻ.
    container.querySelectorAll('[data-dv-leg]').forEach(el=>{ el.onclick = ()=>{
      const id = el.getAttribute('data-dv-leg');
      state.legOpen = id; draw();
      const b = container.querySelector('[data-action="'+LEG_EDIT[id]+'"]'); if(b) b.click();
    }; });
    container.querySelectorAll('[data-dv-leg-close]').forEach(el=>{ el.onclick = ()=>{
      state.legOpen = null; state.editingStory = false; state.editingDauAn = false; state.editingNoiDau = false; draw();
    }; });
    // "Sửa mục này": hiện khung sửa NGAY trong trang đọc thẻ (không nhảy sang bản dài bên dưới) — sửa trực tiếp, không tốn lượt AI.
    container.querySelectorAll('[data-dv-edit]').forEach(el=>{ el.onclick = ()=>{
      const key = el.getAttribute('data-dv-edit');
      state.editingSectionKey = key;
      state.editSectionText = EDITABLE_SECTIONS[key].get() || ''; state.editSectionError = null;
      draw();
      const ta = container.querySelector('#edit-section-text'); if(ta){ ta.focus(); }
    }; });
    container.querySelectorAll('[data-edit-section]').forEach(el=>{
      el.onclick = ()=>{
        const key = el.getAttribute('data-edit-section');
        state.editingSectionKey = key;
        state.editSectionText = EDITABLE_SECTIONS[key].get() || '';
        state.editSectionError = null;
        draw();
      };
    });
    const cancelEditSectionBtn = container.querySelector('[data-action="cancel-edit-section"]');
    if(cancelEditSectionBtn) cancelEditSectionBtn.onclick = ()=>{ state.editingSectionKey = null; draw(); };
    const editSectionTextInput = container.querySelector('#edit-section-text');
    if(editSectionTextInput) editSectionTextInput.oninput = ()=>{
      state.editSectionText = editSectionTextInput.value;
      const cn = container.querySelector('#dv-ed-n'); if(cn) cn.textContent = editSectionTextInput.value.length;
    };
    const edBold = container.querySelector('[data-ed-bold]');
    if(edBold && editSectionTextInput) edBold.onclick = ()=>{
      const ta = editSectionTextInput, a = ta.selectionStart, b = ta.selectionEnd;
      if(a === b){ ta.focus(); return; }
      const v = ta.value, sel = v.slice(a,b), already = sel.startsWith('**') && sel.endsWith('**') && sel.length>4;
      const rep2 = already ? sel.slice(2,-2) : '**'+sel+'**';
      ta.value = v.slice(0,a) + rep2 + v.slice(b);
      state.editSectionText = ta.value; ta.focus(); ta.setSelectionRange(a, a + rep2.length);
      const cn = container.querySelector('#dv-ed-n'); if(cn) cn.textContent = ta.value.length;
    };
    const saveSectionBtn = container.querySelector('[data-action="save-section"]');
    if(saveSectionBtn) saveSectionBtn.onclick = saveSection;

    // Sửa trực tiếp "Dấu ấn hình ảnh thương hiệu" (nhiều field nhỏ + mảng cảnh mở đầu).
    const editDauAnBtn = container.querySelector('[data-action="edit-dau-an"]');
    if(editDauAnBtn) editDauAnBtn.onclick = ()=>{
      state.editDauAn = dauAnSnapshot();
      state.editDauAnError = null;
      state.editingDauAn = true;
      draw();
    };
    const cancelEditDauAnBtn = container.querySelector('[data-action="cancel-edit-dau-an"]');
    if(cancelEditDauAnBtn) cancelEditDauAnBtn.onclick = ()=>{ state.editingDauAn = false; draw(); };
    container.querySelectorAll('[data-dauan-field]').forEach(el=>{
      el.oninput = ()=>{ state.editDauAn[el.getAttribute('data-dauan-field')] = el.value; };
    });
    container.querySelectorAll('[data-dauan-canh]').forEach(el=>{
      el.oninput = ()=>{ state.editDauAn.canh_mo_dau[Number(el.getAttribute('data-dauan-canh'))] = el.value; };
    });
    container.querySelectorAll('[data-dauan-canh-remove]').forEach(el=>{
      el.onclick = ()=>{ state.editDauAn.canh_mo_dau.splice(Number(el.getAttribute('data-dauan-canh-remove')), 1); draw(); };
    });
    const addDauAnCanhBtn = container.querySelector('[data-action="add-dauan-canh"]');
    if(addDauAnCanhBtn) addDauAnCanhBtn.onclick = ()=>{ state.editDauAn.canh_mo_dau.push(''); draw(); };
    const saveDauAnBtn = container.querySelector('[data-action="save-dau-an"]');
    if(saveDauAnBtn) saveDauAnBtn.onclick = saveDauAn;

    // Sửa trực tiếp "Nỗi đau & rào cản (4 tầng)".
    const editNoiDauBtn = container.querySelector('[data-action="edit-noi-dau"]');
    if(editNoiDauBtn) editNoiDauBtn.onclick = ()=>{
      state.editNoiDau = noiDauSnapshot();
      state.editNoiDauError = null;
      state.editingNoiDau = true;
      draw();
    };
    const cancelEditNoiDauBtn = container.querySelector('[data-action="cancel-edit-noi-dau"]');
    if(cancelEditNoiDauBtn) cancelEditNoiDauBtn.onclick = ()=>{ state.editingNoiDau = false; draw(); };
    container.querySelectorAll('[data-noidau-field]').forEach(el=>{
      el.oninput = ()=>{ state.editNoiDau[el.getAttribute('data-noidau-field')] = el.value; };
    });
    const saveNoiDauBtn = container.querySelector('[data-action="save-noi-dau"]');
    if(saveNoiDauBtn) saveNoiDauBtn.onclick = saveNoiDau;

    const pasteInput = container.querySelector('#paste-input');
    if(pasteInput) pasteInput.oninput = ()=>{ state.pasteText = pasteInput.value; };

    const chInput = container.querySelector('#channel-handle-input');
    if(chInput) chInput.oninput = ()=>{ state.channelHandle = chInput.value; state.channelSaved = false; };
    const saveChBtn = container.querySelector('[data-action="save-channel-handle"]');
    if(saveChBtn) saveChBtn.onclick = saveChannelHandle;

    const newBrandInput = container.querySelector('#new-brand-input');
    if(newBrandInput) newBrandInput.oninput = ()=>state.newBrandName = newBrandInput.value;
    const addBrandBtn = container.querySelector('[data-action="add-brand"]');
    if(addBrandBtn) addBrandBtn.onclick = addBrand;
    container.querySelectorAll('[data-edit-brand]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-edit-brand');
        const b = state.brands.find(x=>x.id===id);
        if(!b) return;
        state.editingBrandId = id; state.editBrandName = b.name || '';
        draw();
      };
    });
    container.querySelectorAll('[data-del-brand]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-del-brand');
        if(!(await confirmModal('Xoá vĩnh viễn thương hiệu này? Không khôi phục được.'))) return;
        await ctx.supabase.from('brands').delete().eq('id', id);
        await loadBrands(); draw();
      };
    });
    const ebNameEl = container.querySelector('#eb-name');
    if(ebNameEl) ebNameEl.oninput = ()=>state.editBrandName = ebNameEl.value;
    const saveEditBrandBtn = container.querySelector('[data-action="save-edit-brand"]');
    if(saveEditBrandBtn) saveEditBrandBtn.onclick = saveEditBrand;
    const cancelEditBrandBtn = container.querySelector('[data-action="cancel-edit-brand"]');
    if(cancelEditBrandBtn) cancelEditBrandBtn.onclick = ()=>{ state.editingBrandId = null; draw(); };

    const nl = container.querySelector('#na-label'); if(nl) nl.oninput = ()=>state.newAsset.label = nl.value;
    const nu = container.querySelector('#na-url'); if(nu) nu.oninput = ()=>state.newAsset.url = nu.value;
    const nk = container.querySelector('#na-kind'); if(nk) nk.onchange = ()=>state.newAsset.kind = nk.value;
    const nctam = container.querySelector('#na-cta-mau'); if(nctam) nctam.oninput = ()=>state.newAsset.cta_mau = nctam.value;
    const addAssetBtn = container.querySelector('[data-action="add-asset"]');
    if(addAssetBtn) addAssetBtn.onclick = addAsset;

    const ngl = container.querySelector('#ng-label'); if(ngl) ngl.oninput = ()=>state.newGroup.label = ngl.value;
    const ngu = container.querySelector('#ng-url'); if(ngu) ngu.oninput = ()=>state.newGroup.url = ngu.value;
    const ngctam = container.querySelector('#ng-cta-mau'); if(ngctam) ngctam.oninput = ()=>state.newGroup.cta_mau = ngctam.value;
    const addGroupBtn = container.querySelector('[data-action="add-group"]');
    if(addGroupBtn) addGroupBtn.onclick = addGroup;
    container.querySelectorAll('[data-del-asset]').forEach(el=>{
      el.onclick = async ()=>{
        const id = el.getAttribute('data-del-asset');
        if(!(await confirmModal('Xoá vĩnh viễn mục này? Không khôi phục được.'))) return;
        await ctx.supabase.from('promo_assets').delete().eq('id', id);
        await loadAssets(); draw();
      };
    });
    container.querySelectorAll('[data-edit-asset]').forEach(el=>{
      el.onclick = ()=>{
        const id = el.getAttribute('data-edit-asset');
        const a = state.assets.find(x=>x.id===id);
        if(!a) return;
        state.editingAssetId = id;
        state.editAsset = { label:a.label||'', url:a.url||'', kind:a.kind||'san_pham_so', cta_mau:a.cta_mau||'' };
        draw();
      };
    });
    const ealEl = container.querySelector('#ea-label'); if(ealEl) ealEl.oninput = ()=>state.editAsset.label = ealEl.value;
    const eauEl = container.querySelector('#ea-url'); if(eauEl) eauEl.oninput = ()=>state.editAsset.url = eauEl.value;
    const eakEl = container.querySelector('#ea-kind'); if(eakEl) eakEl.onchange = ()=>state.editAsset.kind = eakEl.value;
    const eactam = container.querySelector('#ea-cta-mau'); if(eactam) eactam.oninput = ()=>state.editAsset.cta_mau = eactam.value;
    const saveEditBtn = container.querySelector('[data-action="save-edit-asset"]');
    if(saveEditBtn) saveEditBtn.onclick = saveEditAsset;
    const cancelEditBtn = container.querySelector('[data-action="cancel-edit-asset"]');
    if(cancelEditBtn) cancelEditBtn.onclick = ()=>{ state.editingAssetId = null; draw(); };

    const submitPasteBtn = container.querySelector('[data-action="submit-paste"]');
    if(submitPasteBtn) submitPasteBtn.onclick = submitPaste;

    const viewSaved = container.querySelector('[data-action="view-saved"]');
    if(viewSaved) viewSaved.onclick = ()=>{ state.screen = 'results'; draw(); };

    const backLink = container.querySelector('[data-action="back"]');
    if(backLink) backLink.onclick = ()=>{ state.qIndex = Math.max(0, state.qIndex-1); resetSuggestions(); draw(); persistWizardDraft(); };

    const suggestBtn = container.querySelector('[data-action="suggest"]');
    if(suggestBtn) suggestBtn.onclick = fetchSuggestions;

    container.querySelectorAll('[data-use-suggestion]').forEach(el=>{
      el.onclick = ()=>{
        const i = Number(el.getAttribute('data-use-suggestion'));
        state.answers[q.id] = state.suggestions[i];
        draw();
      };
    });

    const nextBtn = container.querySelector('[data-action="next"]');
    if(nextBtn) nextBtn.onclick = onNext;
    const quickFinishBtn = container.querySelector('[data-action="quick-finish"]');
    if(quickFinishBtn) quickFinishBtn.onclick = finishWizard;

    const retryBtn = container.querySelector('[data-action="retry"]');
    if(retryBtn) retryBtn.onclick = ()=>{
      state.error=null;
      if(state.screen==='parsing') submitPaste();
      else runLuot1();
    };

    const luot2Btn = container.querySelector('[data-action="get-luot2"]');
    if(luot2Btn) luot2Btn.onclick = runLuot2;

    const redoBtn = container.querySelector('[data-action="redo"]');
    if(redoBtn) redoBtn.onclick = ()=>{ state.screen='intro'; draw(); };

    container.querySelectorAll('[data-action="print"]').forEach(b=> b.onclick = ()=> window.print());

    const qinput = container.querySelector('#qinput');
    if(qinput) qinput.oninput = ()=>{ state.answers[q.id] = qinput.value; updateNextEnabled(); };

    const qinputOther = container.querySelector('#qinput-other');
    if(qinputOther) qinputOther.oninput = ()=>{
      const cur = state.answers[q.id] || {chosen:[], other:''};
      cur.other = qinputOther.value; state.answers[q.id] = cur; updateNextEnabled();
    };

    if(q && q.type==='radio'){
      container.querySelectorAll('[data-opt]').forEach(el=>{
        el.onclick = ()=>{ state.answers[q.id] = el.getAttribute('data-opt'); draw(); };
      });
    }
    if(q && q.type==='chips'){
      container.querySelectorAll('[data-chip]').forEach(el=>{
        el.onclick = ()=>{
          const opt = el.getAttribute('data-chip');
          // Phòng hờ chỗ giữ 1 shape lạ khác (string thay vì object) lọt qua đâu đó — normalizeAnswers()
          // đã xử lý ở mọi điểm nạp answers từ ngoài vào, nhưng thà tự vá còn hơn ném lỗi JS làm kẹt
          // nút "Tiếp tục" như bug đã gặp (2026-08-20).
          const curRaw = state.answers[q.id];
          const cur = (curRaw && typeof curRaw==='object' && Array.isArray(curRaw.chosen)) ? curRaw : {chosen:[], other:''};
          const idx = cur.chosen.indexOf(opt);
          if(q.multi){ if(idx>=0) cur.chosen.splice(idx,1); else cur.chosen.push(opt); }
          else { cur.chosen = idx>=0 ? [] : [opt]; }
          state.answers[q.id] = cur; draw();
        };
      });
    }
  }

  function updateNextEnabled(){
    const nextBtn = container.querySelector('[data-action="next"]');
    if(!nextBtn) return;
    nextBtn.disabled = !isAnswered(QUESTIONS[state.qIndex], state.answers[QUESTIONS[state.qIndex].id]);
  }

  function onNext(){
    if(state.qIndex < QUESTIONS.length-1){ state.qIndex++; resetSuggestions(); draw(); persistWizardDraft(); }
    else finishWizard();
  }
  function finishWizard(){ state.screen='saving1'; draw(); startHeavyProgress(90); runLuot1(); }

  function resetSuggestions(){
    state.suggestions = null; state.suggestError = null; state.suggestForQ = null; state.suggestLoading = false;
  }

  async function fetchSuggestions(){
    const q = QUESTIONS[state.qIndex];
    // Miễn phí lượt cho người dùng nhưng vẫn tốn chi phí Anthropic thật mỗi lần gọi — giới hạn
    // SUGGEST_LIMIT_PER_QUESTION lần/câu để tránh bấm lặp vô hạn gây tốn chi phí ngoài kiểm soát
    // (nút cũng đã tự disable ở render(), chặn thêm ở đây phòng trường hợp gọi hàm trực tiếp).
    if((state.suggestCounts[q.id]||0) >= SUGGEST_LIMIT_PER_QUESTION) return;
    state.suggestCounts[q.id] = (state.suggestCounts[q.id]||0) + 1;
    state.suggestLoading = true; draw();
    try{
      const data = await callApi('/api/dinh-vi-goi-y', { question: q.q, previousAnswers: flattenAnswers() });
      const viDu = data && data.result && data.result.vi_du;
      // AI ép dùng tool nên bình thường luôn có 3 ví dụ — nhưng nếu vì lý do gì đó (vd model trả
      // rỗng) mà không có, phải báo lỗi rõ chứ không được im lặng không hiện gì, kẻo người dùng
      // tưởng nút bị đứng/không hoạt động rồi bỏ cuộc không xem gợi ý nữa.
      if(!viDu || !viDu.length) throw new Error('AI không trả về gợi ý — thử bấm lại giúp mình.');
      state.suggestions = viDu;
      state.suggestForQ = state.qIndex;
      state.suggestError = null;
    } catch(e){
      state.suggestError = e.message;
      state.suggestForQ = state.qIndex;
    }
    state.suggestLoading = false;
    draw();
  }

  function flattenAnswers(){
    const out = {};
    QUESTIONS.forEach(q=>{
      const val = state.answers[q.id];
      if(q.type==='chips'){
        const chosen = (val && val.chosen) || [];
        const other = (val && val.other) || '';
        out[q.id] = [...chosen, other].filter(Boolean).join(', ');
      } else out[q.id] = val || '';
    });
    return out;
  }

  // Tài khoản từng dán kết quả có sẵn TRƯỚC KHI tính năng suy luận-lúc-dán ra đời (hoặc vì lý do
  // nào đó answers bị rỗng) sẽ không có gì để điền vào wizard khi bấm sửa — dùng lại chính luot1/
  // luot2 đã lưu để AI suy luận ngược ngay lúc này, không bắt phải dán lại văn bản gốc (thường
  // không còn giữ). Chỉ chạy khi answers thực sự rỗng, không ghi đè answers thật đã có.
  function hasAnyRealAnswer(){
    return Object.values(state.answers||{}).some(v=>{
      if(typeof v === 'string') return v.trim().length>0;
      if(v && typeof v==='object') return (v.chosen&&v.chosen.length>0) || (v.other&&v.other.trim().length>0);
      return false;
    });
  }
  async function maybeReconstructAnswers(){
    if(hasAnyRealAnswer() || !state.luot1) return;
    state.reconstructingAnswers = true; state.reconstructFailed = false; draw();
    try{
      const data = await callApi('/api/dinh-vi-reconstruct-answers', { luot1: state.luot1, luot2: state.luot2 });
      if(data.answers) state.answers = { ...normalizeAnswers(data.answers), ...state.answers };
    } catch(e){ /* lỗi thì thôi, vẫn cho vào sửa bình thường (trống như trước), không chặn người dùng */ }
    // Gọi xong (dù lỗi hay AI trả về toàn chuỗi rỗng vì không suy luận được) mà vẫn không có câu
    // trả lời nào — báo rõ cho người dùng biết đây là "không khôi phục được", không phải bug làm
    // mất dữ liệu, và kết quả Định Vị đã lưu (luot1/luot2) vẫn nguyên vẹn, không mất gì.
    state.reconstructFailed = !hasAnyRealAnswer();
    state.reconstructingAnswers = false;
  }

  // Cập nhật CHỈ mục câu chuyện cá nhân — không đụng phần còn lại của định vị đã chốt, không cần
  // đi lại 16 câu hỏi/chạy lại Lượt 1 (2026-08-20, theo phản hồi chị Quỳnh: "cho người ta làm lại
  // đúng cái câu chuyện của người ta thôi").
  async function updateStory(){
    if(state.storyUpdating) return;
    const cc = state.luot1 && state.luot1.cau_chuyen_ca_nhan;
    if(!cc) return;
    const cauHoi = cc.cau_hoi_lam_ro || [];
    const boSung = cauHoi.map((q,i)=>({ cau_hoi:q, tra_loi:(state.storyBoSung[i]||'').trim() })).filter(a=>a.tra_loi);
    if(!boSung.length){ state.storyUpdateError = 'Trả lời ít nhất 1 câu ở trên trước đã.'; draw(); return; }
    state.storyUpdating = true; state.storyUpdateError = null; draw();
    try{
      const data = await callApi('/api/dinh-vi-cap-nhat-cau-chuyen', {
        cau_chuyen_hien_tai: cc.cau_chuyen, cau_hoi_lam_ro: cauHoi, bo_sung: boSung,
      });
      const newLuot1 = { ...state.luot1, cau_chuyen_ca_nhan: data.result };
      await persist({ luot1: newLuot1, luot2: state.luot2 });
      state.luot1 = newLuot1;
      state.storyBoSung = [];
    } catch(e){ state.storyUpdateError = e.message; }
    state.storyUpdating = false; draw();
  }

  // Lưu thẳng câu chuyện cá nhân do người dùng tự gõ — chỉ ghi DB (persist(), không gọi AI nào cả),
  // nên KHÔNG tốn lượt AI. Giữ nguyên cau_hoi_lam_ro/qua_so_sai cũ trong object (không xoá) — chỉ
  // đổi mỗi câu chuyện; nếu sau này AI đánh giá lại (chạy lại Định Vị) sẽ tự cập nhật các cờ đó.
  async function saveStoryManual(){
    if(state.editStorySaving) return;
    if(!state.editStoryText.trim()){ state.editStoryError = 'Chưa nhập câu chuyện.'; draw(); return; }
    state.editStorySaving = true; state.editStoryError = null; draw();
    try{
      const cc = (state.luot1 && state.luot1.cau_chuyen_ca_nhan) || {};
      const newLuot1 = { ...state.luot1, cau_chuyen_ca_nhan: { ...cc, cau_chuyen: state.editStoryText.trim() } };
      await persist({ luot1: newLuot1, luot2: state.luot2 });
      state.luot1 = newLuot1;
      state.editingStory = false;
    } catch(e){ state.editStoryError = e.message; }
    state.editStorySaving = false; draw();
  }

  async function saveTruc(){
    if(!state.editTrucChinh.trim() || state.editTrucSaving) return;
    state.editTrucSaving = true; state.editTrucError = null; draw();
    try{
      const cleanTruPhu = state.editTruPhu.filter(t=>t.ten.trim() || t.vai_tro.trim());
      const newLuot2 = { ...state.luot2, he_truc_noi_dung: { ...state.luot2.he_truc_noi_dung, truc_chinh: state.editTrucChinh.trim(), tru_phu: cleanTruPhu } };
      await persist({ luot1: state.luot1, luot2: newLuot2 });
      state.luot2 = newLuot2;
      state.editingTruc = false;
    } catch(e){ state.editTrucError = e.message; }
    state.editTrucSaving = false;
    draw();
  }

  async function persist(fields){
    const payload = { user_id: ctx.user.id, answers: flattenAnswers(), ...fields, updated_at: new Date().toISOString() };
    const { data, error } = await ctx.supabase.from('positioning_results').upsert(payload, { onConflict:'user_id' }).select().single();
    if(error) throw error;
    state.savedId = data.id;
  }

  async function submitPaste(){
    if(!state.pasteText.trim()) return;
    state.pasteLoading = true; state.pasteError = null;
    const prevScreen = state.screen;
    state.screen = 'parsing'; draw();
    startHeavyProgress(60);
    try{
      const data = await callApi('/api/dinh-vi-parse', { raw_text: state.pasteText }, 280000);
      state.luot1 = data.luot1;
      state.luot2 = data.luot2 || null;
      // AI suy luận ngược lại 13 câu trả lời dạng textarea từ văn bản đã dán, để khi bấm "Sửa lại
      // câu trả lời" sau này không bị trống trơn — chỉ merge, không ghi đè câu đã có sẵn (dù hiếm
      // khi xảy ra vì đây là lần dán đầu tiên).
      if(data.answers){
        state.answers = { ...normalizeAnswers(data.answers), ...state.answers };
      }
      await persist({ luot1: data.luot1, luot2: data.luot2 || null, format_suggestions: null });
      state.pasteLoading = false; state.error = null;
      if(stopHeavyProgress) stopHeavyProgress();
      state.screen = 'results';
      draw();
    } catch(e){
      state.pasteLoading = false;
      state.error = e.message;
      state.pasteError = e.message;
      if(stopHeavyProgress) stopHeavyProgress();
      state.screen = prevScreen === 'paste' ? 'paste' : 'parsing';
      draw();
    }
  }

  async function loadAssets(){
    const { data } = await ctx.supabase.from('promo_assets').select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:true });
    state.assets = data || [];
  }

  async function loadBrands(){
    const { data } = await ctx.supabase.from('brands').select('*').eq('user_id', ctx.user.id).order('created_at', { ascending:true });
    state.brands = data || [];
  }

  // Hồ sơ kênh từ Bộ Kit Xây Kênh Tự Động (lệnh /hieukenh-1-phan-tich-kenh, học viên tự đẩy lên qua
  // api/hieukenh-publish.js) — CÙNG 1 Supabase/auth.users với Nhân Hiệu nên đọc thẳng được nếu khách
  // dùng CHUNG tài khoản ở cả 2 nơi. Chị Quỳnh 21/12: "khách tự làm Định Vị đôi khi dở hơi", dữ liệu
  // Kit đã quét Facebook + hỏi trắc nghiệm nên thường đúng hơn — không tự ghi đè, chỉ gợi ý điền sẵn
  // vào màn "dán kết quả có sẵn" (submitPaste tốn 6 lượt AI) để khách tự xem lại rồi mới bấm chạy.
  async function loadKitHoSo(){
    try{
      const { data } = await ctx.supabase.from('hieukenh_pages').select('data').eq('user_id', ctx.user.id).eq('page_key','ho-so').maybeSingle();
      state.kitHoSo = (data && data.data && Array.isArray(data.data.muc)) ? data.data : null;
    } catch(e){ state.kitHoSo = null; }
  }

  // Ghép các khối "bang"/"the" của hồ sơ Kit thành văn bản tiếng Việt thường, giống hệt kiểu khách tự
  // gõ dán vào — để dùng lại NGUYÊN api/dinh-vi-parse.js (đã có sẵn, không viết API mới). Tìm khối
  // theo chữ trong "tieu" (không khoá cứng tên field) vì cấu trúc muc là mảng khối trình bày chung
  // (kpi/bang/the), không phải field định vị đặt tên sẵn.
  function kitHoSoSummaryText(data){
    const lines = [];
    (data.muc||[]).forEach(m=>{
      const tieu = (m.tieu||'').toLowerCase();
      if(m.loai==='bang' && tieu.includes('ngách') && Array.isArray(m.hang)){
        lines.push('NGÁCH TỪ HỒ SƠ KÊNH (Bộ Kit Xây Kênh Tự Động, đã quét Facebook thật):');
        m.hang.forEach(h=>{
          const vai = h.vai && h.vai.t ? h.vai.t : '';
          const bc = h.bc || '';
          lines.push(`- ${vai ? vai+': ' : ''}${h.nganh||''}${bc ? ' ('+bc+')' : ''}`);
        });
      }
      if(m.loai==='the' && (tieu.includes('tệp khách') || tieu.includes('khách hàng')) && Array.isArray(m.the)){
        lines.push('\nTỆP KHÁCH HÀNG (từ hồ sơ Kit):');
        m.the.forEach(c=>{ lines.push(`- ${c.tieu||''}: ${(c.dong||[]).join('; ')}`); });
      }
      if(m.loai==='the' && tieu.includes('bio') && Array.isArray(m.the)){
        lines.push('\nCÂU BIO ĐỀ XUẤT (từ hồ sơ Kit):');
        m.the.forEach(c=>{ (c.dong||[]).forEach(d=>lines.push(`- ${d}`)); });
      }
    });
    if(!lines.length) return '';
    return 'Dữ liệu dưới đây lấy từ hồ sơ kênh của Bộ Kit Xây Kênh Tự Động (đã quét Facebook thật + hỏi trắc nghiệm), dùng làm nguyên liệu để điền Định Vị:\n\n' + lines.join('\n');
  }

  async function addBrand(){
    if(!state.newBrandName.trim()) return;
    const { error } = await ctx.supabase.from('brands').insert({ user_id: ctx.user.id, name: state.newBrandName.trim() });
    if(error){ state.saveError = error.message; draw(); return; }
    state.saveError = null;
    state.newBrandName = '';
    await loadBrands();
    draw();
  }

  async function saveEditBrand(){
    if(!state.editingBrandId || !state.editBrandName.trim()) return;
    const { error } = await ctx.supabase.from('brands').update({ name: state.editBrandName.trim() }).eq('id', state.editingBrandId);
    if(error){ state.saveError = error.message; draw(); return; }
    state.saveError = null;
    state.editingBrandId = null;
    await loadBrands();
    draw();
  }

  async function addAsset(){
    if(!state.newAsset.label.trim()) return;
    const { error } = await ctx.supabase.from('promo_assets').insert({
      user_id: ctx.user.id, label: state.newAsset.label, url: state.newAsset.url || null, kind: state.newAsset.kind,
      cta_mau: state.newAsset.cta_mau.trim() || null,
    });
    if(error){ state.saveError = error.message; draw(); return; }
    state.saveError = null;
    state.newAsset = { label:'', url:'', kind:'san_pham_so', cta_mau:'' };
    await loadAssets();
    draw();
  }

  async function addGroup(){
    if(!state.newGroup.label.trim()) return;
    const { error } = await ctx.supabase.from('promo_assets').insert({
      user_id: ctx.user.id, label: state.newGroup.label, url: state.newGroup.url || null, kind: 'cong_dong',
      cta_mau: state.newGroup.cta_mau.trim() || null,
    });
    if(error){ state.saveError = error.message; draw(); return; }
    state.saveError = null;
    state.newGroup = { label:'', url:'', cta_mau:'' };
    await loadAssets();
    draw();
  }

  async function saveEditAsset(){
    if(!state.editingAssetId || !state.editAsset.label.trim()) return;
    await ctx.supabase.from('promo_assets').update({
      label: state.editAsset.label, url: state.editAsset.url || null, kind: state.editAsset.kind,
      cta_mau: state.editAsset.cta_mau.trim() || null,
    }).eq('id', state.editingAssetId);
    state.editingAssetId = null;
    await loadAssets();
    draw();
  }

  async function saveChannelHandle(){
    if(state.channelSaving) return;
    state.channelSaving = true; state.channelSaved = false; draw();
    const { error } = await ctx.supabase.rpc('update_my_channel_handle', { new_handle: state.channelHandle.trim() || null });
    if(!error && ctx.profile){ ctx.profile.channel_handle = state.channelHandle.trim() || null; }
    state.channelSaving = false; state.channelSaved = !error; state.error = error ? error.message : null;
    draw();
  }

  async function runLuot1(){
    try{
      const data = await callApi('/api/dinh-vi', { luot:1, answers: flattenAnswers(), channel_images: state.kenhAnh || {} }, 280000);
      state.luot1 = data.result;
      await persist({ luot1: data.result, luot2: null, format_suggestions: null });
      clearModuleDraft(ctx, WIZARD_DRAFT_KEY);
      state.error = null;
      if(stopHeavyProgress) stopHeavyProgress();
      state.screen='results'; draw();
      runLuot2(); // chạy tiếp Lượt 2 ngầm ngay sau đó — hiện Lượt 1 trước, Lượt 2 tự điền vào cùng trang khi xong
    } catch(e){
      state.error = e.message;
      if(stopHeavyProgress) stopHeavyProgress();
      draw();
    }
  }

  async function runLuot2(){
    state.luot2Loading = true; state.luot2Error = null; draw();
    const stopL2Progress = animateProgressBar(container.querySelector('#progress-bar-el-luot2'), 60);
    // Khác Lượt 1 (dùng startHeavyProgress, có giữ wake lock), Lượt 2 chạy ngầm trong lúc user đã
    // thấy màn hình kết quả — dễ bị bỏ sót giữ màn hình, nếu khoá màn hình giữa chừng thì kết nối
    // mạng của tab bị treo im lìm (khách báo bị "treo ở 48% cả 15 phút" 2026-08-22), không lỗi cũng
    // không xong. Giữ wake lock riêng ở đây, nhả lại khi xong (thành công hoặc lỗi).
    acquireWakeLock();
    try{
      // skipGatedCallback: server chỉ trừ lượt ở lần gọi Lượt 1 (xem comment trong api/dinh-vi.js)
      // — không bỏ qua thì sidebar sẽ cộng optimistic thêm 8 lượt nữa dù server không trừ, hiện sai
      // thành "16 lượt" cho cả Định Vị dù thực tế chỉ 8.
      const data = await callApi('/api/dinh-vi', { luot:2, answers: flattenAnswers(), luot1: state.luot1 }, 280000, { skipGatedCallback: true });
      state.luot2 = data.result;
      await persist({ luot1: state.luot1, luot2: data.result });
      state.luot2Error = null;
    } catch(e){ state.luot2Error = e.message; }
    releaseWakeLock();
    stopL2Progress();
    state.luot2Loading = false;
    state.screen = 'results';
    draw();
  }

  boot();
}

window.Modules = window.Modules || {};
window.Modules['dinh-vi'] = { title:'Định Vị', render };
})();
