// tạm: sửa dạng bài theo dạng thật trên Facebook (Quỳnh 03/12), xoá ngay sau khi chạy
(function(G){
var FB='https://www.facebook.com/', NEN_IMG='https://hesinhthaihieu.com/lotrinh90ngay/assets/chu-nen-mau.jpg', FM='https://hesinhthaihieu.com/webxaynhanhieu/assets/formats/';
var LAM={
 nen:{id:'chu-nen-mau',ten:'Chữ trên nền màu có sẵn của Facebook',anh:NEN_IMG,buoc:['Mở Facebook, bấm "Bạn đang nghĩ gì?" (điện thoại hay máy tính đều được).','Dán bản bạn chọn, giữ đúng xuống dòng và chữ HOA. Không cần làm ảnh.','Bấm biểu tượng Aa nhiều màu (điện thoại: hàng ô màu ngay dưới khung viết) rồi chọn một nền: bài tâm linh chọn nền trời sao hoặc nền tối, bài kêu gọi chọn nền đỏ hoặc nền tươi.','Bài dài quá thì Facebook tự tắt nền: rút gọn còn 1 đến 5 dòng.','Đăng đúng giờ, ghim bình luận ngay sau khi đăng.'],cong_cu:[{t:'Mở Facebook',u:FB}]},
 chu:{id:'chu-thuan',ten:'Bài chữ thuần (không nền, không ảnh)',anh:'',buoc:['Copy nguyên bản bạn chọn, giữ đúng xuống dòng, gạch đầu dòng và chữ HOA.','Dòng đầu là câu mở, không thêm lời chào. Bài dài nên KHÔNG bật nền màu (Facebook cũng tự tắt).','Đăng đúng giờ, ghim bình luận ngay sau khi đăng.'],cong_cu:[{t:'Viết Content (app Xây Nhân Hiệu)',u:'https://hesinhthaihieu.com/webxaynhanhieu/#viet-content'}]},
 anhthat:{id:'text-anh-that',ten:'Ảnh thật của bạn có chữ tiêu đề',anh:FM+'text-anh-that.jpg',buoc:['Chọn 1 ảnh thật của bạn (chân dung, đang nói chuyện, đang làm việc).','Đặt dòng đầu (chữ HOA) làm tiêu đề to trên ảnh, tô vàng 2 đến 3 từ khoá, ký tên nhỏ ở góc.','Đăng ảnh kèm toàn bộ phần lời làm chú thích, ghim bình luận.'],cong_cu:[{t:'Tạo Ảnh Thương Hiệu (app Xây Nhân Hiệu)',u:'https://hesinhthaihieu.com/webxaynhanhieu/#tao-anh'},{t:'Canva',u:'https://www.canva.com/'}]},
 daianhthat:{id:'bai-dai-anh-that',ten:'Bài viết dài kèm 1 ảnh thật, KHÔNG có chữ trên ảnh',anh:'',buoc:['Chụp hoặc chọn 1 ảnh thật đẹp, hợp chủ đề (mâm cúng, cây hoa ngày Tết, bàn thờ, góc nhà, ảnh bạn). Không chèn chữ lên ảnh.','Dán nguyên bản bạn chọn làm phần chữ; 2 đến 3 dòng đầu là câu mở để người đọc bấm "Xem thêm".','Đăng đúng giờ, ghim bình luận.'],cong_cu:[{t:'Mở Facebook',u:FB}]},
 daianhai:{id:'bai-dai-anh-ai',ten:'Bài viết dài kèm 1 ảnh minh hoạ AI, KHÔNG có chữ trên ảnh',anh:'',buoc:['Vào Gemini tạo 1 ảnh minh hoạ đúng biểu tượng của bài (con giáp của năm, đồng tiền, ngọn lửa, hoa sen…), ánh sáng trầm, không chữ.','Dán nguyên bản bạn chọn làm phần chữ; 2 đến 3 dòng đầu là câu mở để người đọc bấm "Xem thêm".','Đăng đúng giờ, ghim bình luận.'],cong_cu:[{t:'Gemini (tạo ảnh minh hoạ)',u:'https://gemini.google.com/'}]}
};
// dạng thật đã xem trên Facebook 03/12/2026
var MAU={M1:['Chữ','chu','Kênh của bạn · bài chữ thuần (gạch đầu dòng, không nền)'],M3:['Chữ','chu','Kênh của bạn · bài chữ thuần (gạch đầu dòng, không nền)'],
 M2:['Chữ nền màu','nen','Kênh của bạn · chữ trên nền màu Facebook'],M4:['Chữ nền màu','nen','Kênh của bạn · chữ trên nền màu Facebook'],M8:['Chữ nền màu','nen','Kênh của bạn · chữ trên nền màu Facebook'],
 V7:['Chữ nền màu','nen','Đoàn Đức Đồng (338.000 theo dõi) · chữ trên nền màu Facebook (nền đỏ)'],
 M5:['Ảnh','anhthat','Kênh của bạn · ảnh thật của bạn có chữ tiêu đề'],M9:['Ảnh','anhthat','Kênh của bạn · ảnh có chữ tiêu đề'],
 V11:['Bài dài + ảnh','daianhthat','Phạm Đinh Phương Đông (167.000 theo dõi) · bài viết dài kèm 1 ảnh thật, không chữ trên ảnh'],
 V12:['Bài dài + ảnh','daianhai','Phạm Đinh Phương Đông (167.000 theo dõi) · bài viết dài kèm 1 ảnh minh hoạ AI, không chữ trên ảnh']};
function fixCell(c){ if(!c||!MAU[c.mau]) return 0; var f=MAU[c.mau]; c.dang=f[0]; c.lam=JSON.parse(JSON.stringify(LAM[f[1]])); return 1; }
G.fixLich=function(L){ var n=0, T=L.tuan_nay; T.o.forEach(function(row){ row.forEach(function(c){ n+=fixCell(c); }); }); (T.du_phong||[]).forEach(function(c){ n+=fixCell(c); });
  (L.bai_viral||[]).forEach(function(b){ if(MAU[b.id]) b.kenh=MAU[b.id][2]; }); return n; };
// bài đã chọn và bài viết sẵn hôm nay: tìm ô lịch cùng ngày giờ để lấy dạng mới
G.fixHomNay=function(H,L){ var T=L.tuan_nay, n=0, base=new Date(T.thu_hai+'T00:00:00');
  function cell(ngay,gio){ var d=new Date(ngay+'T00:00:00'), i=Math.round((d-base)/864e5), r=T.slots.indexOf(gio); return (i>=0&&i<7&&r>=0)?T.o[r][i]:null; }
  (H.da_chon||[]).forEach(function(x){ var c=cell(x.ngay,x.gio); if(c&&c.chude===x.chude){ x.dang=c.dang; x.lam=c.lam; n++; } });
  (H.bai||[]).forEach(function(b){ var c=cell(H.ngay,b.gio); if(c&&MAU[c.mau]){ b.dang=c.dang; b.lam=c.lam; n++; } }); return n; };
})(typeof window!=='undefined'?window:global);
