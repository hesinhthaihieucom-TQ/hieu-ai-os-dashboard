-- KHO CHUNG v14: bài VIRAL thật dùng làm bài mẫu trong bộ kit "Xây Kênh Viral Tự Động" (03/12/2026).
-- Gồm bài của chính kênh Tú Quỳnh (M) và bài viral của các kênh cùng ngách (V), đã kiểm dạng bài trên bài thật.
-- Reel: nội dung là lời nói chép từ video (Whisper chạy trên máy, đã sửa chính tả tên riêng).
-- Phân loại: tag đầu = trục (tam_linh / tai_chinh / xay_kenh / phat_trien_ban_than), kèm nhãn dạng bài:
-- chu_nen_mau, chu_thuan, anh_co_chu, bai_dai_anh, reel_ngoi_noi, reel_giong_doc, reel_lam_mau.
-- Bộ kit đọc lại kho này theo trục để lấy thêm bài mẫu (references/kho-content-xay-nhan-hieu.md).
-- Chạy 1 lần trong Supabase SQL Editor. Chạy lại an toàn: bài trùng tiêu đề thì bỏ qua.

insert into content_bank_shared (title, content, source_type, tags)
select v.title, v.content, v.source_type, v.tags from (values
('SẮP 2027 RỒI. QUỲNH XIN BẠN ĐẤY! · 1,6 triệu xem (95,9% là người chưa theo dõi)', 'SẮP 2027 RỒI. QUỲNH XIN BẠN ĐẤY!
• Lập ngay 1 nick/page Facebook BÍ MẬT
• thấy ngại thì CHẶN HẾT người quen, không chừa một ai
• ĐĂNG MỖI NGÀY, liên tục 365 ngày, không có ngày nghỉ
Làm được thì 3 tháng nữa bạn sẽ cảm ơn chính mình.
7 bước để bắt đầu ngay hôm nay ở dưới', 'bai_mau', ARRAY['xay_kenh','chu_thuan']),
('Giai đoạn bế tắc nhất cuộc đời của bạn chính thức KHÉP LẠI. Từ nay trở đi, mọi sự sẽ từ THUẬN LỢI đến vô cùng HANH THÔNG! · 387.000 xem', 'Giai đoạn bế tắc nhất cuộc đời của bạn chính thức KHÉP LẠI. Từ nay trở đi, mọi sự sẽ từ THUẬN LỢI đến vô cùng HANH THÔNG!', 'bai_mau', ARRAY['phat_trien_ban_than','tam_linh','chu_nen_mau']),
('BỎ NGAY CÁI SUY NGHĨ "PHẢI LÀM VIDEO MỚI CÓ TIỀN"! · 345.000 xem', 'BỎ NGAY CÁI SUY NGHĨ "PHẢI LÀM VIDEO MỚI CÓ TIỀN"!
• Ảnh ra TIỀN
• Text ra TIỀN
• Album ra TIỀN
Reels chỉ cần 3 cái trong 90 ngày. HẾT.
7 dạng bài RA TIỀN ở dưới', 'bai_mau', ARRAY['xay_kenh','chu_thuan']),
('Giờ mà thấy ai đăng Fb, post bài liên tục là biết họ đang muốn xây kênh và kiếm xiền rồi! lướt thấy ai là tui sẽ liên tục thả tym với cmt nhiệt tình lun · 158.000 xem', 'Giờ mà thấy ai đăng Fb, post bài liên tục là biết họ đang muốn xây kênh và kiếm xiền rồi! lướt thấy ai là tui sẽ liên tục thả tym với cmt nhiệt tình lun', 'bai_mau', ARRAY['xay_kenh','chu_nen_mau']),
('TIỀN ĐI LÀ NGHIỆP ĐI · 416.000 xem', 'TIỀN ĐI LÀ NGHIỆP ĐI
Tiền rời khỏi tay bạn là đang mang nghiệp cũ đi theo.
Khoản bạn mất hôm nay là khoản đã trả thay cho một kiếp nạn lớn.
Hao tiền mà nhà vẫn yên, người vẫn khỏe, đó là phước chứ không phải xui.
Nghèo tiền chưa đáng sợ. Nghèo đức, cạn phước mới là lúc đời thật sự sụp đổ.
Tiền mất còn kiếm lại được. Phước mất rồi, không gì mua lại được.
Giữ được tâm sáng, thì tiền đi rồi cũng sẽ tìm đường quay về. Nhớ nhé !', 'bai_mau', ARRAY['tam_linh','tai_chinh','anh_co_chu']),
('GHI NHỚ 7 ĐIỀU SAU VẬN MỆNH SẼ TỐT LÊN (chữ trên video, nói thẳng vào camera) · 155.000 xem', 'Chẳng cần mượn ai xem boi đoán mệnh, chỉ cần ghi nhớ 7 điều sau đây, vận mệnh của bạn áp tự nhiên tốt đẹp lên.
Thứ nhất, đường tắt nhanh nhất của đời người chính là chăm chút cho vẻ bề ngoài.
Con người ấy có thể gặp vận xui nhưng tuyệt đối không được mang tướng xui.
Vận thế và cách ăn mặc của bạn có mối liên hệ trực tiếp với nhau.
Tục ngữ có cái câu là lời lẽ thì thuyết phục người quân tử, còn y phục e thì chấn áp kẻ tiểu nhân.
Ở hầu hết nhiều nơi thì người ta sẽ thường trọng áo, trọng quần trước khi trọng người,
nể cái vẻ bề ngoài trước khi nể cốt cách, nên là có hình thức vẫn cần phải đi trước năng lực.
Nếu không thì năng lực của bạn rất dễ bị đánh giá thấp.
Thứ hai là bạn càng vui vẻ thì vận khí càng hành thông.
Trường năng lượng của bạn càng cao thì quý nhân, tiền tài và vận may sẽ tự động tìm đến.
Nơi có nguồn năng lượng rồi rào ấy, đó chính là cái nguyên lý tần số tương đồng sẽ cộng hưởng.
Những thứ củng loại sẽ thu hút lận nhào.
Thứ ba là tuyệt đối tránh can thiệp quá sâu vào cuộc sống của người khác.
Lương thiện cũng cần phải có trí tuệ.
Đừng can thiệp thái quá vào hoàn cảnh của người khác.
Bởi vì đôi khi sự giúp đỡ không đúng lúc, đúng chỗ, đúng người của bạn
lại vô tình khiến bạn gánh vác luôn vận mệnh và nghiệp quả của người đó.
Thứ tư, lời nói là tiếng lỏng.
Cái miệng là cửa ngõ của phúc họa.
Một lời buông ra có thể tiêu tán cả trăm vạn phúc báo.
Miệng của một người độc thiệm bao nhiêu thì số mệnh của họ sẽ cay đắng bấy nhiêu.
Những gì mà thoát ra từ cửa mệng ấy chính là vận mệnh của bạn.
Đừng có bao giờ mà oán than số mệnh hầm hưu.
Càng đừng che bay sức khỏe của mình kém cỏi.
Bởi vì đó chính là một dạng tự ám thị và thu hút điểm gở đến với mình.
Hãy luôn tự hủ rằng là mình sẽ rất ổn, cơ thể của mình rất khỏe mãi.
Và mình là người có phúc, mình rất may mắn.
Bạn thực sự tin tưởng vào điều gì thì bạn sẽ có một cuộc đời y như thế.
Thứ 5 mệ là hãy năng gần gũi với cả thiết nhiên.
Khi tâm trạng tồi tệ, hãy đi dạo để ngắm nhìn vạn vật xung quanh.
Để lan gió cuốn trôi đi muộn phiền.
Để tiếng chim hót vỗ về và truyền cho bạn nguồn sức mạnh rồi rào.
Và nhất định là phải tin tưởng vào trực giác của chính mình.
Nếu như mà bạn cảm thấy có một cái điều gì đó không ổn thì chắc chắn là có vấn đề.
Bất kể là đi đến đâu, chỉ cần bước vào mà cảm thấy buồn trồn, bất an í.
Muốn rời đi, muốn về nhà thì lúc đó nhất định là phải làm theo trực giác mếch bạc.
Trực giác ệ sinh ra chính là để bảo vệ bạn.
Thứ 6 là hãy học cách để lật sang trang mới.
Đừng dùng chuyện của ngày hôm qua để giăng vật bản thân của hiện tại.
Đừng để cho những người của quá khứ tiếp tục bào mòn tương lai của chính bạn.
Con người thì đâu phải là thánh nhân, ai mà chẳng có lúc sai lầm.
Chỉ cần rút ra được bài học, thế là đủ rồi.
Những chuyện đã qua thì coi như là đã chết cùng ngày hôm qua.
Còn những việc hiện tại thì coi như là mới tái sinh vào ngày hôm nay.
Cái điều thứ 7 là hãy học cách để vận dụng đúng luật hấp dẫn.
Mình gửi tặng cho bạn một câu thần chú như này nhé.
Mình sinh ra đã có số hưởng rồi.
Cầu được ước thấy, làm gì cũng thành.
Mình là cái người vượng nhân, vượng tài, vượng da.
Đời mình sinh ra là mang số kiết thịnh vượng.
Thu nhập của mình sẽ ngày càng tăng cao.
Phô khí, tài khí, nhân khí, vận may và tình yêu thương.
Tất thảy đều đang tuân chảy về phía mình.
Mình đang rất vui vẻ, rất khỏe mạnh và ngập tràn hạnh phúc.
Mỗi buổi sáng thức dậy bạn hãy nhìn vào gương và tự nhủ về chính mình những cái lời như trên nhé.
Bước hoạt cuộc đời bạn sẽ mau chóng võ cửa.
Và nếu bạn có duyên nghe được đến đây, hãy để lại bên dưới comment một câu cho chính bản thân mình.
Là tôi ngày càng thịnh vượng, ngày càng tốt đẹp và hạnh phúc hơn.
Và bày cái điều trên ấy nó chính là chiếc la bàn giúp cho bạn tự chuyển hóa kết trường năng lượng.
Xoay chuyển tâm thức để tự làm chủ được phận mệnh của chính mình mà không cần phải cầu cạnh ai.
Tuy nhiên thì từ cái việc nghe để hiểu, cho đến cái việc có thể thực sự buông bỏ được chấp nhận
để cho tâm của mình an nhiên và tự tạ.
Nó lại là cả một cái hành trình tu dưỡng nội lực sâu dày.
Và đó cũng chính là lý do tại sao mà mình đã tạo ra cái hành trình 21 ngày chuyển hóa nghiệp
để giúp bạn từng ngày chuyển hóa và thay đổi được dòng trải nghiệp lực.
Hãy để lại bên dưới comment chữ giải nghiệp và mình sẽ gửi thông tin cho bạn tìm hiểu cụ thể nha.', 'bai_mau', ARRAY['tam_linh','reel_ngoi_noi']),
('5 hạn phải tránh và 5 vận phải đón 2027 · 153.000 xem', 'Bước vào 2027, năm bậc thầy 11 trên 2, 5 hạn phải tránh và 5 vận phải đón
Năm 2027, thật và giả sẽ lẫn vào nhau nhiều hơn bao giờ hết
Ai mà nhìn ra sự thật thì người đó sẽ được mở vận
Còn ai mà vẫn bị cái giả che mắt thì người đó sẽ gặp hạn
Hãy bấm lưu ngay video này lại bởi vì bạn sẽ cần nghe lại nó rất nhiều lần trong năm sau
Từ ngày mùng 1 tháng 10 năm 2026 thì thế giới đã bước vào năm bậc thầy 11 trên 2
Số 11 thì khuếch đại tất cả
Số 2 thì kéo mọi chuyện phải đi qua con người
Vì thế mà cái năm này vận nó đến qua người mà hạn thì nó cũng sẽ đến qua người
Và sau đây là 5 cái hạn chung của năm 2027
Thứ nhất là hạn giả mạng
Rọng nói giả, video giả, tin, nhắn giả, người quen giả luôn
Năm này sẽ có rất nhiều người chúng ta mất tiền bởi vì những cái cuộc gọi tưởng là người thân
Thế nên là hãy thật sự là cẩn trọng trước khi chuyển tiền cho bất cứ ai
Thứ hai, nó là hạn hùng hạc
Tiền mất vào cái năm này nó sẽ không phải là vào tay người lạ đâu
Mà đôi khi còn là vào tay người thân rất là nhiều
Đặc biệt là cho vay vì nể, góp vốn vì tình nghĩa, đứng, tên, dùng vì thương
Đều là những cái cửa hao tài lớn nhất năm này nhá
Cái điều thứ ba là hạn bí mật bị lộ
Bước sang năm thế giới 11 nó sẽ làm cho mọi thứ hiện ra nhanh hơn bao giờ hết
Những cái chuyện mà giấu trong hôn nhân, trong làm ăn, trong các cái mối quan hệ
Sẽ lần lượt bị phơi bầy rất nhanh
Đương nhiên là ai sống thật thì chúng ta sẽ không cần phải sợ
Chỉ có những ai mà chúng ta sống 2 mặt sẽ thấy là năm nay nó sẽ trở nên càng ngày càng nặng đề hơn
Thứ 4, nó là hạn khẩu nghiệp
Năm nay sẽ có nhiều người mất uy tín, mất việc, mất bạn chỉ vì 1 câu nói lỡ lời
Thậm chí là 1 bài đăng hay là 1 bình luận vô ý trên mạng xã hội
Cái thông điệp mà được chuyển đi lúc nóng dẫn, lúc mất kiểm soát nó sẽ lang đi rất là xa
Thứ 5, nó là hạn kiệt sức
Bởi vì cái năng lượng của năm thế giới số 11 nó sẽ tác động rất là mạnh lên tinh thần của chúng ta nhá
Mất ngủ này, căng thẳng này, mệt mỏi keo dài sẽ trở nên phổ biến hơn bao giờ hết
Và tiếp theo đây chính là 5 vận chung của năm 2027
Thứ 1, nó là vận người thật
Dưới cái thời đại mà người người dùng lây ai, nhà nhà dùng lây ai
Thì người thật, con người thật, cảm xúc thật, câu chuyện thật nó sẽ trở nên vô cùng tắt giá
Ai mà dám xuất hiện bằng chính mình sẽ được tin tưởng và được chọn
Thứ 2, nó là vận phụ nữ
Mọi người để ý nhá, số 2 nó là năng lượng âm, năng lượng của tính nữ
Thế nên là năm 2027, nó là năm mà phụ nữ sẽ đứng ra làm chủ
Đứng ra cầm tiền, đứng ra để ra quyết định rất nhiều
Nhiều chị em chúng ta sẽ bắt đầu sự nghiệp riêng trong năm nay
Và thứ 3, nó là vận quý nhân cũ
Cái người từng giúp bạn, bạn cũ, đồng nghiệp cũ, thậm chí người yêu cũ
Sẽ quay lại và mang theo cơ hội
Thế nên là đừng bỏ qua những cái lời hỏi thăm bất ngờ đến từ một ai đó
Thứ 4, nó là vận hợp sức
Năm này mà chúng ta còn tiếp tục làm một mình thì chắc chắn sẽ bị hụt hơi
Còn đi cùng với đúng người thì sẽ được gấp đôi
Cộng đồng, đôi nhóm, vợ chồng cùng la mẹ
Nó là cái mô hình lên vận nhất năm nhá
Và thứ 5, nó là vận chữa lành
Con người mệt mỏi sẽ tìm về những cái gì mà khiến cho họ cảm thấy bình an
Sức khỏe này, tâm linh này, giáo dục này, tư vấn này
Sẽ là cái lĩnh vực được tìm đến nhiều nhất trong năm này
Thế nên là nếu bạn muốn đón vận hóa hạn trong năm 2027
Thì chỉ cần nhớ 3 cái chữ này thôi
Thứ nhất là chậm trước khi tin
Thứ hai là thật trong từng lời nói
Thứ ba là đúng người để đi cùng
Hãy lưu bài này lại và gửi cho người thân của bạn
Để cùng tránh hạn và đón vận 2027 nha', 'bai_mau', ARRAY['tam_linh','reel_ngoi_noi']),
('Tiết kiệm là đổi vận. Ngủ sớm là sống thọ · 111.000 xem', 'Tiết kiệm là đổi vận. Ngủ sớm là sống thọ
Giữ miệng là tránh họa
Hiếu thuận là phước báu
Hòa khí có thể sanh tài', 'bai_mau', ARRAY['tam_linh','phuoc_khi','chu_nen_mau']),
('MẤT TIỀN LÀ HẠN NHẸ NHẤT TRONG CUỘC ĐỜI · 79.000 xem', 'MẤT TIỀN LÀ HẠN NHẸ NHẤT TRONG CUỘC ĐỜI
Năm 2026, rất nhiều người cùng rơi vào một trạng thái:
Tiền hao liên tục.
Kế hoạch tài chính đổ vỡ.
Đầu tư mất trắng.
Làm bao nhiêu cũng không giữ nổi.
Có người mất một khoản lớn đến mức không dám kể với ai.
Có người mất từng khoản nhỏ, dồn lại đủ để mất ngủ hàng đêm.
Và ai cũng tự hỏi: "Mình đang bị hạn gì?"
Câu trả lời là: bạn đang gặp hạn nhẹ nhất.
Trong một kiếp người, có thể mất sức khỏe, mất cha mẹ, mất người thương, mất chính mình. So với tất cả những thứ đó, tiền là thứ nhẹ nhất. Vì tiền mất còn làm lại được. Những thứ kia thì không.
Mất tiền không bao giờ ngẫu nhiên. Nó luôn rơi vào một trong ba tầng.
TẦNG THỨ NHẤT: MẤT TIỀN ĐỂ TRẢ HỌC PHÍ
Bạn tin nhầm người. Bạn chọn sai hướng. Bạn lao vào vì sợ bỏ lỡ.
Cuộc đời không lấy của bạn thứ lớn. Nó lấy tiền trước.
Không mất khoản đó, bạn sẽ còn sai thêm nhiều năm, và cái giá phải trả sẽ không còn là tiền nữa.
TẦNG THỨ HAI: MẤT TIỀN ĐỂ ĐỔI M.Ạ.NG
Có những khoản mất đi, lúc đó bạn chỉ thấy xui.
Nhưng nếu không có nó, bạn đã ở sai nơi, sai lúc, ký sai một bản hợp đồng, bước sai một bước không thể quay đầu.
Cuộc đời không nói trước được. Nó bẻ lái bằng tiền. Vì tiền là thứ duy nhất lấy đi mà không làm bạn gãy.
TẦNG THỨ BA: MẤT TIỀN ĐỂ LỌC NGƯỜI
Chỉ cần một lần dính đến tiền, mọi lớp mặt nạ đều rơi.
Người nói thương bạn, người gọi bạn là anh em, người hứa sẽ ở bên. Ai thật, ai giả, tiền sẽ trả lời.
Mất tiền lúc này là mất người không đáng giữ. Và đó là may mắn.
Người xưa nói "CỦA ĐI THAY NGƯỜI".
Đó không phải câu an ủi. Đó là quy luật.
Khi một biến cố lớn cần được hóa giải, cuộc đời luôn chọn cách nhẹ nhất. Và cách nhẹ nhất là tiền.
Nên đừng hỏi "sao mình xui vậy". Hãy hỏi:
"Nếu không mất khoản tiền này, mình đã phải mất điều gì?"
Nếu năm nay bạn hao tiền, nhưng vẫn còn sức khỏe, còn gia đình, còn chính mình, thì bạn đã được giữ lại những thứ quý nhất.
Nhưng nếu không dọn sạch trước khi bước sang năm mới, vòng lặp đó sẽ quay lại.
Mình đã tổng hợp bản 21 NGÀY GIẢI NGHIỆP – NÂNG TẦN SỐ.
Không phải để cầu may. Mà để tháo tận gốc những nút thắt vô hình khiến tiền bạc, cảm xúc và cuộc đời bạn cứ lặp lại một vòng cũ.
Comment "21 NGÀY", mình gửi bạn.
Tiền đi rồi có thể kiếm lại. Sức khỏe, gia đình, bình an và nhân duyên mà mất, có những thứ cả đời không lấy lại được.', 'bai_mau', ARRAY['tai_chinh','tam_linh','bai_dai_anh']),
('Trật tự 2026 đã thay đổi: top AI giúp xây kênh dễ dàng · 1,5 triệu xem', 'Trật tự thế giới 2026 đã thay đổi
Top những con AI giúp các bạn sáng tạo nội dung một cách hiệu quả hơn
Dùng Chrome để tìm kiếm thông tin sản vật
Ai dùng Chrome tầm này nữa, dùng Comet đi
Tạo ảnh thumb xịn như này thì chắc là dùng Photoshop hoặc là Canva rồi
Trời ơi, mà cái thumb này tôi dùng Nano Banana đấy các bạn ơi
Video tự quay vẫn là đẳng cấp nhất
Trời ơi, không phải quay video nữa đâu, dùng Kling đi
Đắt nhưng mà xắt ra miếng nha
Edit video thì vẫn là Premiere hoặc là CapCut là đỉnh cao nhất thế giới rồi
Vật vã cái gì, Runway mà phang
Làm như cái Bio Link xịn như tôi, phải dùng WordPress hoặc là Wix mới đẳng cấp
Trời ơi, Webflow AI để làm gì, lạc hậu quá
Thế sao mày biết mấy cái con AI hay thế?
Bởi vì tôi là Phạm Củ, admin group, làm video phải kiếm mức tiền
Nhận muôn tài nguyên AI giá rẻ ở link Bio của mình nhé', 'bai_mau', ARRAY['xay_kenh','reel_lam_mau']),
('Đọc đều đều = 100 lượt xem, ngắt nghỉ = 500 lượt xem · 8.800 thích', 'Bạn sẽ không bao giờ có video triệu view nếu cứ nói như thế này
Bạn sẽ không bao giờ có video triệu view nếu cứ nói như thế này
Đã học được chưa?
Follow nha!', 'bai_mau', ARRAY['xay_kenh','reel_lam_mau']),
('Hiện tượng lạ chưa lý giải được sau phiên live tiền tỷ · 2.800 thích', 'Có bạn vừa gửi cho mình cái video này
Thì cái số liệu mà mình thấy là rất đáng để phục
Nhưng mà tuy nhiên là sau khi mà xem xong cái biểu đồ danh thu thì mình thấy là
Khá là lạ, khá là nể
Nó vượt ngoài cái tầm hiểu biết của mình luôn
Mọi người xem nhé
Cái này mình không biết nhưng mà nhờ anh em chuyên môn giải thích xem là
Tại sao mà cái thời gian trung bình xem là 22 giây
Thì người dùng đã đưa ra cái quyết định mua hàng rồi
Mà giá trị sản phẩm ở đây rất là cao
Ở đây có hơn 1.300 người mua hàng
Và giá trị thì 5 tỷ 680 triệu
Trung bình mỗi người mua 4 triệu tiền hàng
Giữa suy thoái kinh tế như thế này
Mà dân tình vẫn mua đầy như thế này
Tỷ lệ clip CTR giảm sâu
Nhưng mà giá trị đơn hàng Oliver new thì lại đăng
Mình thì cũng tham gia và chứng kiến nhiều phiên like gọi là triệu đô
Cũng gọi là tiền tỷ rồi đấy
Nhưng mà cái biểu đồ mắt xem thì mình cũng chưa bao giờ
Mình nhìn thấy một cái phiên like nào mà nó lại lạ lùng như thế này
Đây là điều từ cái lúc mà mình làm nghề rồi
Mình chưa bao giờ mình nhìn được luôn
Đây là một cái hiện tượng lạ
Không biết là nhờ anh em xem giúp xem là
Cái này thì lý do tại sao
Chứ còn mình thì mình nghĩ mãi vẫn chưa ra là vì sao', 'bai_mau', ARRAY['xay_kenh','kinh_doanh','reel_ngoi_noi']),
('Nếu bạn đang xem video này, đó không phải là sự trùng hợp ngẫu nhiên · 586.000 xem', 'Hãy cẩn thận vào thứ 4, ngày 9 tháng 9 năm 2026, nếu bạn đang xem video này, đó không phải là sự trùng hợp ngẫu nhiên, ngày trọng đại và thay đổi cuộc đời bạn nhất sẽ bắt đầu.
Nếu bạn bỏ qua, đó sẽ là ngày đáng thất vọng nhất. Bạn sẽ gặp phải năm 2026 với vận rủi cực độ,
nhưng nếu bạn xem đến cuối, thích và chia sẻ video này, nó sẽ dẫn đến ngày tuyệt vời nhất trong cuộc đời bạn tràn ngập tiền bạc, tình yêu và hạnh phúc.
Nếu bạn nhận được số tiền mà bạn không ngờ tới, ý tôi là một số tiền khổng lồ, tôi ở đây để nói cho bạn biết làm thế nào và tại sao điều đó sẽ xảy ra.
Hãy lắng nghe tôi thật kỹ, nghiệp quả là có thật vào ngày nay, mọi thứ sẽ thay đổi đối với bạn và gia đình bạn, phải không?
Tôi tin tưởng vào những bình luận và sự chia sẻ của các bạn, bạn có thể chia sẻ nó chỉ cho riêng mình, bởi vì nó sẽ giúp bạn kết nối với vận may tốt.
Nếu bạn không chia sẻ, bạn có thể bỏ lỡ những phước lành tốt đẹp và cảm thấy không may mắn trong những ngày sắp tới.
Sau ngày này, một người bạn quen biết trước đây sẽ liên lạc với bạn và mang đến tin vui.
Hãy sử dụng âm thanh này ngay cả khi chỉ là trong riêng tư, và chỉ trong vài ngày, bạn sẽ chứng kiến một phép màu về tiền bạc.
Điều sẽ thay đổi mọi thứ trong cuộc sống của bạn, nếu bạn tin tưởng điều đó, những điều tốt đẹp có thể xảy ra.
Và nếu bạn thực sự muốn điều đó xảy ra, đừng bỏ qua lời chúc phúc này mà không theo dõi tôi.
Hãy gõ S để nhận được lời cầu nguyện bí mật, thu hút tiền bạc, giúp bạn mở khóa khả năng, thu hút sự giàu có ngay lập tức.', 'bai_mau', ARRAY['tam_linh','reel_giong_doc']),
('Ai đang xây kênh thì điểm danh nhé! · 3.700 thích', 'Ai đang xây kênh thì điểm danh nhé!
Cùng kết nối, tương tác và hỗ trợ nhau phát triển mỗi ngày!', 'bai_mau', ARRAY['xay_kenh','chu_nen_mau']),
('HƯỚNG DẪN BẬT KIẾM TIỀN (chữ to đỏ vàng, nền là màn hình số liệu thật 925$) · 2 triệu xem', 'Hơn 900 đô, Facebook trả tiền cho kênh này trong vòng 1 tháng
Chúng ta thấy là 925 đô
Hay là 1 cái kênh khác đi, 1 kênh khác nữa
Là 675 đô, Facebook trả tiền thụ động trong vòng 1 tháng
Chúng ta thấy Facebook rất là hào phóng
Chưa bao giờ mà Facebook trả tiền hào phóng như thời điểm hiện tại
Cho những ai tạo ra những video có nhiều người xem
Hay là những bài viết nhiều người xem
Thậm chí là kênh của chúng ta, những bài viết chúng ta đăng lên chia sẻ về cuộc sống
Cũng đang được trả tiền
Nhưng mà nhiều anh chị chúng ta lại chưa biết cách
Bật kiếm tiền ở trên Facebook
Thì hãy xem hết video này
Em đồng xin hướng dẫn cho chúng ta
Cái cách mà bật kiếm tiền trên Facebook
Làm sao để Facebook trả tiền cho chúng ta mỗi tháng
Và rất nhiều học viên của MAPI
Cũng đang nhận tiền hàng tháng như thế này
Chúng ta thấy đây là 2 trong số nhiều kênh chưa biểu thôi
Thấy là chúng ta hãy xem hết video này để biết cách bật kiếm tiền nha
Thì trong việc bật kiếm tiền
Là có 2 lời để chúng ta nhận được tiền của Facebook
Lời số 1 đó là Facebook cá nhân
Thì Facebook cá nhân chúng ta đăng bài, đăng video lên
Nếu mà có nhiều người xem
Thì vẫn được Facebook trả tiền
Cắt đầu kênh thứ 2
Được nhiều tiền hơn
Đó là kênh Fanpage
Vậy thì trong video này em đồng sẽ hướng dẫn chúng ta bật cả 2 nơi
Em đồng sẽ hướng dẫn chậm, chi tiết luôn
Đầu tiên là mình sẽ mở Facebook lên
Đấy
Thì đầu tiên em sẽ hướng dẫn chúng ta bật
Kiếm tiền ở Facebook cá nhân
Mình sẽ ấn vào hình avatar của mình
Đấy
Được chưa
Đây là giao diện này
Sau đó mình ấn vào cái lút mà 3 chấm ở đây này
Chúng ta thấy không ạ? Tiếng Anh hay Tiếng Việt
Thì chúng ta đều thao tác giống nhau
Ấn vào nút 3 chấm này
Rồi
Chúng ta kéo đến cái phần 1, 2, 3, 4
Cái dòng số 4 từ dưới lên
Thì nó sẽ có cái chữ là
Bật chế độ chuyên nghiệp thì chúng ta ấn vào là bật lên nhé
Còn đầu tiên Anh thì nó là Turn on professional
Dat Ross
Thì chúng ta ấn vào cái dòng số 4 này đây đây
Nhưng mà hiện tại là cái kênh này của em đồng là đang được bật rồi
Sau khi bật xong chế độ chuyên nghiệp lên
Thì chúng ta ấn nút ra ngoài này
Nó sẽ có 1 cái
Nút màu xanh dường đây
Đó là công cụ chuyên nghiệp
Còn đầu tiên Anh thì nó là professional
Đó
Thì chúng ta ấn vào đây nhé
Sau đó sau khi bật được thì nó mới sẽ có cái ô màu xanh này
Rồi chúng ta ấn ở ô màu xanh này
Nó sẽ ra tất cả thông tin chi tiết
Trên cái kênh Facebook cá nhân của mình
Sau đó mình vuốt cái thanh bên trên này
Vuốt thanh bên trên này
Đấy đến cái phần kiếm tiền này
Ấn vào kiếm tiền này
Đấy
Và ví dụ anh nhá
Sau đó nó có chữ kiếm tiền từ lợi dung này
Vì kênh đang được bật rồi
Nếu mà chưa được bật thì chúng ta ấn vào nút này
Ấn vào nút này nè
Đấy chúng ta thấy mọi cái kênh này mới được bật kiếm tiền sau
Thì nó đang được hơn 3 đô
Đấy
Đấy là cái cách mà chúng ta
Bật kiếm tiền ở Facebook cá nhân nhé
Đấy
Còn đâu bây giờ thì chúng ta sẽ
Đồng sẽ hướng dẫn chúng ta cách
Bật kiếm tiền ở trên fanpage
Và chúng ta nhớ rằng là fanpage mới được trả nhiều tiền
Tại vì fanpage được tiếp cận rất là lớn
Thì đây là cái cách mà chúng ta làm trên fanpage này
Thì chúng ta sẽ chọn vào cái ô này
Rồi
Sau đó chúng ta chuyển sang cái fanpage nhé
Chuyển sang cái fanpage này
Đây
Đồng sẽ chuyển sang một cái fanpage mà chưa được bật kiếm tiền nhé
Fanpage này đi
Đây là một fanpage mới chưa được bật kiếm tiền
Thì cách bật kiếm tiền ở trên fanpage sẽ như sau
Mình sẽ ấn vào cái hình avatar này
Đấy
Sau đó thì mình sẽ ấn vào cái hình 3 chấm
Đúng ạ
Mình ấn vào hình avatar nhé
Sau đó mình ấn vào cái hình xanh xanh này
Công cụ chuyên nghiệp này
Đấy
Tiếng Anh thì nó cũng chuyển sang tiếng Anh thôi
Rồi
Sau đó thì chúng ta sẽ kéo cái thành ở trên đây
Kéo thành trên kéo thành trên
Kiếm cái thành cuối cùng nhé
Ấn vào thành cuối cùng này
Kiếm tiền này
Sau đó mình nhìn cái chữ
Cái dòng thứ 2 ở dưới lên
Đó là kiếm tiền từ lợi dung
Mình ấn là kiếm tiền từ lợi dung
Rồi
Vì mình chưa ấn tôi quan tâm
Sau đó mình ấn tôi quan tâm này
Đấy
Sau đó thì mình ấn
Tôi muốn kiếm tiền
Ấn vào tôi
Mình chat là
Tôi
Tôi muốn kiếm tiền
Muốn bật kiếm tiền
Bật
Kiếm
Tiền cùng facebook
Cùng facebook
Cùng facebook chứ facebook thôi nhé
Xin hãy
Xin hãy giúp tôi
Xin hãy
Bật giúp tôi
Bật giúp tôi
Kiểu này như là mình đang đăng ký facebook
Mình đang đăng ký facebook xong mình ấn là tôi quan tâm
Đấy chúng ta thấy không ạ
Đã gửi mẫu thành công
Vậy thì nó lúc này đã gửi là chúng ta đã đăng ký với facebook rồi
Đấy
Vậy là bây giờ thì chúng ta chờ thôi
Chờ là khi mà facebook chấp nhận
Thì say facebook sẽ trả tiền cho chúng ta
Mỗi lần nếu mà lần sau mà có tiền
Chúng ta thử thẳng chúng ta sẽ vào đây chúng ta kiểm tra này
Đấy chúng ta lại nhìn lại vào fanpage nhé
Xong chúng ta ấn vào cái hình xanh này
Chúng ta ấn vào phần cuối cùng này
Đấy
Nếu mà cái chỗ này nó bỏ cái ổ khóa này ra
Cái phần kiếm tiền từ lựa dung nó bỏ cái khóa này ra
Vậy là chúng ta đã bật kiếm tiền thành công
Vậy là facebook đã chấp nhận cái bật kiếm tiền của chúng ta rồi
Và có rất nhiều anh chị hỏi nói với em Đồng rằng
Đồng ơi tại sao mà cái facebook cá nhân của chị ấy
Nó không có chế độ chuyên nghiệp
Thì phải làm sao
Cái facebook cá nhân của chúng ta chưa chối chế độ chuyên nghiệp
Thì là do em Đồng sẽ giải thích đơn giản đó là
Facebook ấy hiện tại có hơn 3 tỷ tài khoản
Nên là họ không thể cập nhật cái chế độ đấy cho tất cả tài khoản ngay lập tức
Thì họ đang cập nhật dần dần trên toàn cầu
Bởi vì Đồng đã gọi điện với nhân viên facebook để hỏi về điều này rồi
Thì chúng ta chỉ còn cách là chờ
Cho đến khi mà nó thua xoay vòng đến cái facebook cá nhân của chúng ta thôi
Còn đâu ở trên fanpage cũng vậy
Nhiều người ấn đăng ký kiếm tiền rồi
Nhưng mà có những người là được ngay 1-2 ngày được ngay
Có những người 1 tuần, 2 tuần, 3 tuần
Thậm chí là 4-5 tuần
Thì vẫn chưa được vậy thì chúng ta hãy chờ
Cho đến khi mà nó xoay tua đến tài khoản của mình nhé
Có những trang bật được ngay, có những trang mà chưa bật được thì chúng ta hãy chờ
Cho đến khi mà facebook cấp đến tài khoản chúng ta dần dần thì họ sẽ phủ toàn bộ thế giới thôi
Nên là chúng ta phải bật kiếm tiền lên nhé
Rất là nhiều anh chị chúng ta đang có rất là nhiều lượt xem
Nhưng mà chúng ta quên mất không ấn vào cái phần bật kiếm tiền
Nên là chúng ta đã bỏ lỡ rất nhiều tiền facebook cho chúng ta rồi
Đấy, lên là cái thời đại này là 1 cái thời đại mà
Facebook đang rất là hào sản cho chúng ta nhất là năm 2026
Là 1 năm về tương hiệu cá nhân
Lên là chúng ta không chỉ là xem thời điểm cá nhân
Có thêm khách hàng mà facebook còn trả thêm tiền cho chúng ta liên tạng trả thêm tiền
Đồng thấy đây là 1 cái sự rất tuyệt vời, rất hào phóng vào facebook
Vậy thì chúng ta hãy bật kiếm tiền của mình lên nhé
Để nhận tiền từ facebook nhé
Có rất nhiều học viên của Mappy đã nhận được vài trăm đô mỗi tháng
Thậm chí có những học viên lên hàng ngàn đô mỗi tháng rồi
Cảm ơn anh chị đã xem video này
Hy vọng là video này hiệu ích cho chúng ta
Hãy làm theo video này để có thể bật được kiếm tiền nhé', 'bai_mau', ARRAY['xay_kenh','kinh_doanh','reel_ngoi_noi']),
('CÁCH KIẾM TIỀN AFFILIATE SHOPEE · Hướng dẫn từ A đến Z · 1,8 triệu xem', 'Hướng dẫn kiếm tiền affiliate trên Shopee từ A đến Z
Nếu mà anh chị muốn kiếm tiền ở trên Shopee
Chúng ta hãy xem hết video này
Bởi vì trong video này Em Đồng sẽ hướng dẫn chi tiết từ việc tạo tài khoản này
Gắn link này, rồi làm sao để cho cái link Shopee đấy
Cho lên được video và người ta mua hàng như thế nào
Đấy, và trước khi mà Em Đồng hướng dẫn chi tiết
Thì Em Đồng sẽ phỏng vấn ở đây là vợ của Em Đồng này
Giao này với gần đây cũng tập tành làm Shopee
Thì có thể chia sẻ cho mọi người kết quả
Thử là mấy ngày nay làm đúng không nào?
Tại vì là bầu, đây là rảnh
Mình cũng thấy mọi người lên online, mình cũng phải lên online thôi
Đây là kết quả của Linh
Làm trong vòng 30 ngày
Đây là là Linh còn ít ra video
Mới đâu đấy chỉ khoảng là 10 video trong tháng vừa rồi thôi
Nói tiền ạ
Và rảnh số là 51 triệu 300
Và hoa hồng ước tiên là 6 triệu rưỡi
Và hầu như là làm video kiểu làm chơi thôi
Cũng chưa thực sự nghiêm túc hay là mình làm cái sạch chăm chỉ đâu
Mà chỉ làm chơi thôi, để cả tháng mới ra được 10 cái video
Ngày hôm qua được bao tiền?
Ngày hôm qua ở đây thì làm được 213 nghìn
Còn những ngày cao điểm nhất thì em được kiếm được bao tiền?
Còn những ngày cao điểm hơn thì được 800 nghìn này, 600 nghìn này, 500 nghìn này
Ngày nào cũng cứ mở ra xem
Ngày nào cũng mở ra xem thấy được 100 nghìn, 200 nghìn, 500 nghìn thì cũng thấy vui vui
Có động lực để làm video
Nhưng mà không mất thời gian không hay có gì không?
Thực sự là không mất thời gian đâu
Bởi vì là mình cứ gắn link và nó rất là thụ động ấy
Chứ không phải là thay vì mình cứ phải tư vấn rồi quảng cáo các thứ
Mà ở đây là nó rất là thụ động
Tiền một cái nguồn không làm gì mà không được 6 triệu
Vậy là cái kênh của mình nắm mươi mấy cái follow này
Cái này là phải hỏi thêm rồi đấy
Không hỏi nữa đấy
Chai của vợ em ấy có mười mấy hả?
Chai của em ấy có mười sáu nghìn
Mười sáu nghìn ơi, còn đó kênh của chị là bao nhiêu rồi?
Cái kênh của chị là bây giờ là được hình như 50k hay 56k rồi
86k đấy
Mà video 1 triệu 8 người xem
Ui dồi
Đây hôm nay em sẽ hướng dẫn chị nhé
Thôi chị camera quay đây đây
Bây giờ đầu tiên hướng dẫn là chị Ánh
Từ A đến Z
Từ việc là đầu tiên là
Cái bước 1 đấy đó là kết nối
Giữa Facebook và Shopee
Bước 2 đó là mình sẽ đăng ký cái tài gản Shopee
Cái bước 3 mình sẽ cách gắn link từ Shopee sang cái Facebook
Thì cái bước 1 đấy là chị mở Facebook cho em này
Thôi chị mở Facebook cho em này
Facebook hả?
Đấy
Vô Facebook hay vô fanpage?
Vô fanpage được rồi
Đấy sau đó thì chị ấn vào đây
Đúng rồi
Rồi chị ấn vào công cụ chuyên nghiệp đi ạ
Chuyên nghiệp
Bây giờ mình sẽ gắn nó nhé
Mình sẽ ấn kiếm tiền ạ
Chị sẽ chuyển sang kiếm tiền
Rồi đấy
Chị ấn lại đi ạ
Kiếm tiền này
Rồi ở dưới ạ chị kéo dưới
Kéo dưới cuối cùng cuối cùng cuối cùng
Rồi bây giờ mình sẽ ấn là
À đây đối tác liên kết chị ấn ạ đối tác liên kết cho em
Rồi sau đó thì chị sẽ ấn kéo xuống cuối cùng
Đấy Shopee đây đây
Bây giờ mình sẽ liên kết nhé
Chị ấn bắt đầu đi ạ
Rồi bây giờ chị ấn tiếp tục
Vì đồ rất chi tiết nha
Mọi người cứ xem và làm theo là kiểu dĩnh làm được
Mình ấn cho phép
Đấy
Mọi người thấy dễ không ạ?
Rất là dễ luôn
Rồi chị ấn mở đi ạ
Mở
Rồi
Bây giờ chị chưa có tài khoản Shopee đúng không?
Bây giờ mình sẽ đăng ký nhé
Mình sẽ ấn và tiếp tục với Google này
À từ từ trước khi đấy
Thì chúng ta phải tải Shopee về nhé
Em bảo này
Thôi đầu tiên mọi người App Store
Chị mở App Store cho mọi người xem ạ
App Store đây thì chúng ta sẽ gó là Shopee nhé
Đây chúng ta gó Shopee vào cái App Store này
Để chúng ta tải về nhé
Đây chị Ánh đã tải về rồi đúng không ạ?
Thì chị mở lên ạ
Chị mở vừa lấy ạ
Rồi bây giờ chị ấn vào Google đi ạ
Đấy chúng ta nhớ đăng nhập bằng tài khoản Google nhé
Rồi tiếp tục
Chị chọn tài khoản Google của chị
Đấy
Tại vì Google thì tài khoản nó sẽ bền hơn Facebook
thì có thể chẳng mấy nó mất thì sao ạ
Đúng không ạ? Đấy
Rồi
Đấy rồi được rồi bây giờ
Mình đã kết nối
Chờ một xíu nha xong chị ấn tiếp tục
Tiếp tục để kết nối cho phép Facebook kết nối với Shopee
Cho phép chị ạ
Rồi cho phép
Bắt đầu đăng ký đây
Đoạn này bắt đầu đăng ký này
Đăng ký liên kết chị ấn rồi đăng ký liên kết
Sau khi mà tạo tài khoản xong
Rồi chờ một xíu nha
Chị thấy nó rất nhanh
Đấy chúc mừng chúc mừng chúc mừng ạ
Chị ấn xong
Chị ấn xong đi
Đấy chị thấy không?
Rất là dễ để đăng
Đấy là đã liên kết cái tài khoản Shopee và Facebook rồi
Và bây giờ có tiền là nó sẽ chảy vào tài khoản Shopee
Ok vậy bây giờ
Thì bây giờ mình sẽ gắn kiểu gì?
Đúng không?
Thì bây giờ
Chị sẽ
Mở ra cho em một cái
Mở Shopee ra
Bây giờ mở cái video cho chị cẩn thận
Chị mở một cái video 1 triệu 8 người xem xem nào
Một cái video 1 triệu 8 ở Facebook ra
Chị mở cái video 1 triệu 8 người xem
Rồi
Real real real
Đấy chị mở cái video 1 triệu 8 cho xem nào
1 triệu 8 đâu?
Cái video mà chị mới quay
Rồi 146 nghìn này
Uầy tuyệt vời chưa?
Thôi chị mở cái video 1 triệu 8 cho gắn cho nó sướng
1 triệu 8
Ây 1 triệu 9 rồi
Chị ấn đây đã
Không ạ
Ây lại lại
Ây ấn lại ấn lại
Đây
Đấy
Rồi bây giờ để link máy xe tóc đúng không?
Bình đang lấy rồi
Và video 1 triệu 8
Thì bây giờ
Đăng rồi thì mình gắn link kiểu gì?
Thực ra đăng rồi hay chưa gắn đều gắn được hết
Em nghĩ là bây giờ đăng rồi gắn nó tốt mà
Rồi bây giờ chúng ta sẽ lấy cái đường link
Máy xe tóc xong chúng ta gắn vào đây
Thì nó sẽ hiển thị lên phần này
Chị ạ
Vậy thì bây giờ mình sẽ làm như nào?
Thì bước 1 đây là chị mở cho em Shopee ra
Chị mở Shopee đây nha
Rồi chị mở Shopee ra
Rồi
Sau khi mở tài khoản Shopee
Thì mình sẽ ấn vào tôi này
Rồi chị kéo đến cái phần tiếp thị này
Tiếp thị lên kia này
Đấy
Chúng ta nhớ phải ấn vào phần này
Chị ấn cho phép
Cho phép
Cho phép đi ạ
Rồi
Phần này ấn vào phần này
Thì nó mới hiện ra hoa hồng
Thì chị kéo xuống dưới
Thì chị thấy không ạ
Nó hiển thị hoa hồng này
Chị thấy không ạ
Thì khi liên kết xong
Thì cái đoạn này nó sẽ có hoa hồng này
Đấy
Và cái phần này ấn vào đây
Nó sẽ hiển thị hoa hồng
Chị ghi là máy xế tóc đi ạ
Bây giờ mình sẽ tìm 1 cái máy xế tóc
Kinh nghiệm của em là phải bán sản phẩm chất
Chất lượng
Nhưng mà
Và có nhiều người mua
Thì tỷ lệ người ta mua sẽ cao hơn
Đấy
Đấy
Chị ấn vào bán chạy đi
Xem vào cái bán chạy có mấy cái này
Đấy
Xem
Đừng 2 cái rẻ
Ví dụ là
Mình bán
Đây này chị nhìn này
Cái này 9% hoa hồng đúng không?
Cái này là bao nhiêu ạ?
Cái này 4%
4%
Cái nào mình cứ cao
Thì mình sẽ lấy
Ôi cái này 16%
Có cái 16%
Thì đây
Cái này 300 mấy
Ôi 16%
Đúng
Lấy luôn chị lấy luôn
Chị ấn vào
Chị ấn vào đấy
Rồi bên đó chị chia sẻ liên kết để kiếm tiền này
Chị ấn đấy
Rồi chị ấn sau check link ạ
Rồi xong rồi chị quay ra Facebook cho em
Quay ra cái video vừa lấy
Rồi
Bây giờ chị tạm tạm dừng cái video này
Rồi chị comment đi ạ
Rồi
Chị ghi là
Muốn máy xáy chất lượng ngồi ở đây
Xong đó chị gửi
Chị page cái link này
Cái này nó có 1 cái hay đó là
Facebook hiện tại nó đang rất tạo điều kiện cho Shopee luôn
Kiểu nó không bị flop hay mà cái video
Thậm chí
Mà cái này nó vẫn
Kiểu kiểu mà nó ghi mở bình luận ấy
Gián ở đây đúng không ạ?
Rồi chị gián nào
Đấy
Xong rồi chị ấn gửi
Chị ấn gửi
Rồi
Được chưa?
Chị ấn gửi
Đấy trả nó lên
Nó có cái hay là đó mà mình comment vào đây
Thì nó ghim hẳn lên cái bài viết này luôn
Nó ý nó ghim hẳn lên cái video luôn
Mình không cần phải
Nó có 2 cách
Có 1 cách nữa là mình đăng ấy
Thì mình ghim luôn vào
Hoặc là mình đăng rồi mình comment được
Nhưng mà em nghĩ là
Đăng xong comment ấy nó dễ hơn chị ấy ạ
Đấy
Trời trời trời
Nó đăng
Rồi
Chị thấy không ạ?
Đấy
Nó lên đây rồi ạ?
Thì tí ấy
Bây giờ tí ấy nó sẽ lên đây ạ
Bây giờ nó chưa lên đấy
Bây giờ chị thử vào
Đoát lại trang nó lên rồi
Bây giờ chị vào
Rồi bây giờ chị ấn lại đi
Xem nó lên được
Đoát lại rồi
Bây giờ vào lại cái video đấy đi
Hoặc là chị vào tài khoản khác
Cái chị xem thì nó dễ hơn
Cái chị ấn vào để thử nè
Đợi tí nó chưa nhập được ngay
Thì bây giờ chị vào Facebook cá nhân đi
Facebook cá nhân
Vào Facebook cá nhân chị xem
Tại vì nó cần phải thời gian rồi
Rồi chị chuyển qua Facebook cá nhân
Chị vào đúng cái video đấy
Xem thử là nó có
Nó có cái máy xáy của mình ở đấy không?
Đấy
Ánh dinh dưỡng
Rồi
Đấy
Chị ấn vào
Đây đây đây video này
Vậy là link của máy xáy tóc
Đã được hiển thị lên video rồi mọi người nha
Chúng ta phải chờ khoảng tầm đâu đó
5 đến 10 phút thì mới hiển thị được
Và đây là đang tử xem cái máy khác nhá
Máy này nó chưa hiển thị được
Đấy
Thì biết là lên được rồi nhá
Vậy thì đấy là cái cách mà mình gắn link
Thẳng vào cái video đã đăng chị ạ
Và tất cả những cái video này
Chị Ánh ạ
Thì nếu mà chị muốn gắn link
Thì chị cứ
Vì 1 triệu năm mai chị ấn vào nhá
Thì chị chỉ cần vào số p
Sau đó chị copy link
Sau chị thả vào cái comment này nó tự lên đây
Chị thấy tiện không?
Tiện
Tiện mà đúng không?
Đúng rồi
Nhưng mà bây giờ
Thì làm sao để mà khi mà đăng mình gắn luôn
Mình phải gắn luôn
Đấy
Thì bây giờ em hướng dẫn chị nhá
Đây là chị quay đây nè
Thì đầu tiên là chị sẽ
Tải 1 cái video lên
Chị chọn 1 cái video đi
Rồi chị ấn tiếp đi ạ
Rồi cái phần này nhá
Thì mình vẫn ghi tiêu đề các thứ như bình thường
Vì ở đây là 1 cái video mẫu rồi
Thì chị sẽ ấn vào
Chứ chưa cần chị đây
Chị ấn cho em cái phần
Kiếm tiền đó ạ
Cái ống dưới kiếm tiền
Kiếm tiền
Rồi chị ấn vào kiếm tiền đi ạ
Rồi chị ấn vào thêm link sản phẩm này
Đấy
Xong rồi chị ấn vào liên kết từ chỉnh
Liên kết từ chỉnh
Rồi bây giờ nhá
Chị sẽ vào Shopee
Chị lấy cho em 1 cái đường link mất kỳ
Mà Shopee ạ
Đây video chị bán cái dầu quầy đầu đi
Thì chị
Sau chép này
Rồi xong rồi chị sau chép
Rồi đấy
Xong rồi chị ghi cái đường link ở đây
Ở trên đầu chị ghi đường link
Trên đầu mình ghi đường link
Rồi đúng rồi
Xong chị ghi là
Dầu quầy đầu sạch gầu ở đây đi
Giả dũ nhá
Dầu quầy đầu sạch gầu
Ừ
Kiểu kiểu chứ vậy
Dầu quầy đầu sạch gầu
Đấy chị thấy nó hiển thị lên đây không?
Ừ
Rất tiện luôn
Rồi chị ấn xong
Chị ấn xong
Rồi xong chị ấn xong tiếp
Rồi
Xong chị ấn liu vào
Chị ấn liu vào là được
Đấy
Vậy chị theo ạ
Chị ấn liu vào
Đấy
Đấy xong rồi chị ấn quay ra
Đấy bây giờ mà chị mà đăng cái
Đây ạ chị theo ạ
Thì bây giờ chị ấn chia sẻ ạ
Thì là ngay lập tức nó sẽ gắn link
Ngay lập tức khi mà đăng lên
Nó có hai cách
Một là mình comment
Vào cái video đã đăng
Quả đâu video mới mà mình gắn link luôn ấy
Thì mình cho vào phần này
Sau đây chị đăng nó hiển thị luôn ở trong video
Đấy chị thấy có dễ không nào?
Dễ
Rất là đơn giản luôn
Ờ
Đơn giản dễ hiểu mà nó gọn gàng đó
Vâng
Vậy thì nếu mà mọi người cứ hãy
Làm theo cái video này để có thể là
Biết cách gắn link
Kiếm tiền từ affiliate của
Shopee và Facebook nhá
Nếu mà chúng ta có câu hỏi gì á
Hay là có thắc mắc gì á
Comment xuống để cho em đồng biết nha
Và cảm ơn chị Ánh
Hy vọng là cái hướng dẫn này hữu ích cho chị
Ok chị cảm ơn em và hai vợ chồng
Huấn luyện viên ở Đức Đồng rất là nhiều
Nhờ có những cái video nó đơn giản như vậy đấy
Nhưng mà chắc chắn luôn là chị em chúng ta sẽ kiếm được
Gọi là
Những đồng tiền rau mắm ra nhà đúng không ạ?
Vâng cảm ơn huấn luyện viên
Và cảm ơn mọi người đã theo dõi hết video nha
Cảm ơn mọi người nha', 'bai_mau', ARRAY['xay_kenh','kinh_doanh','reel_ngoi_noi']),
('Năm 2026-2027 là năm của hành Hoả đó nghen mấy bà. · 5.300 thích', 'Năm 2026-2027 là năm của hành Hoả đó nghen mấy bà.
HOẢ KHẮC KIM.
Tức là những gì liên quan tới hành Kim là sụm nụ hết nghen, kim cương, tiền bạc, tiền ảo, chứng khoán, vàng bạc là bị thiêu đốt hết.
Nên trong hai năm này tiền bạc hao hụt, tiền ảo lao dốc, trang sức kim cương các loại mất giá, vàng bạc gãy cánh.
Và có một thứ khắc Kim nữa chính là lửa hận thù, lửa sân si, bốc hỏa nóng giận. Đó đó, mấy bà nóng giận đi nha, sân si cọc cằn đồ đi nha, nộ khí xung thiên đi nha là nghèo hết. Tiền tới mà hoả từ trong người mấy bà toả ra là thiêu rụi hết luôn.
Năm tới ai kiên trì như Đất, bình tĩnh, bao dung, kiên trì, nuôi dưỡng như Thổ thì sinh Kim, mà còn được Hoả trợ lực cho để càng thêm vững vàng, bởi Hoả sinh Thổ.
Tui nhắc mấy bà rồi đó nha. Nóng giận là nghèo, bình tĩnh thì giàu. Bao dung chứ không bung dao. Làm chuyện lớn chứ không làm lớn chuyện.', 'bai_mau', ARRAY['tam_linh','tai_chinh','bai_dai_anh']),
('Từ giờ đến hết hai năm nữa 2027-2028 cuộc sống sẽ vô cùng khó khăn, mọi người hãy chi tiêu và giữ gìn tiền bạc của mình một cách cẩn trọng. · 3.300 thích', 'Từ giờ đến hết hai năm nữa 2027-2028 cuộc sống sẽ vô cùng khó khăn, mọi người hãy chi tiêu và giữ gìn tiền bạc của mình một cách cẩn trọng.
Hãy sử dụng tiền bạc một cách thông minh và mua sắm những thứ thật sự cần thiết cho đời sống.
Bởi vì chúng ta đang đi vào một giai đoạn trũng của xã hội. Cũng bởi sự đổ vỡ các mô hình kinh doanh cũ, cộng thêm với luật lệ mới nghiêm minh hơn và tình hình thế giới hỗn loạn nên tất cả cộng lại tạo ra một tình huống khắc nghiệt bóp nghẹt đời sống.
Tiền bạc sẽ khó kiếm hơn, vật chất tạo ra dư thừa, nhu cầu con người ít dần, tâm lý của xã hội bất an nên việc chi tiêu sẽ không còn thoải mái như xưa. Đặc biệt trong tình hình khó khăn như vậy sẽ sinh ra nhiều cách, nhiều kiểu tinh vi để hại nhau, cũng mong mọi người cảnh giác.
Nếu xét theo Huyền Học Tâm Linh thì vận nước của chúng ta đang đi năng lượng của con số 4.
Từ 01/10/2026-01/11/2027 sẽ 13 tháng trong dòng chảy năng lượng của số 4.
Số 4 trong chu kì chín năm là một trong hai năm trũng 4 và 7.
Năng lượng của con số 4 là sắp xếp lại, thiết lập nền tảng. Xới tung toàn bộ nền tảng cũ, đập đi xây lại. Và số 4 là số liên quan đến vật chất, nên bất động sản, tài chính, tiền bạc sẽ là vấn đề chính của năm nay của Đất Nước.
Và số 4 cũng là con số của sức khỏe. Sức khỏe của chúng ta, sức khỏe của tổ chức, sức khỏe của quốc gia và y tế là điểm nổi cộm.
Số 4 là con số của xây dựng. Bạn không cần đi nhanh, nhưng phải đi chắc. Những gì thành hình, thành dạng trong năm nay chính là hình dáng của chúng ta, hình dáng của thời cuộc và hình dáng của Đất Nước.
Chúc mọi người hiểu được vấn đề chúng ta sẽ gặp trong năm 2027 này để có cách hiệu chỉnh cuộc sống cho phù hợp nha.', 'bai_mau', ARRAY['tai_chinh','tam_linh','bai_dai_anh']),
('Phước báu ẩn sâu của người phụ nữ luôn gọn gàng sạch sẽ chỉn chu. · 19.900 thích', 'Đằng sau với sự gọn gàng sạch sẽ của một người phụ nữ là cả một nội lực rất đáng nể.
Đừng bớ giờ xem nhẹ một người phụ nữ luôn giữ cho bản thân, quần áo, nhà cửa và mọi thứ xung quanh mình được sạch sẽ ngăn lắp.
Bởi sự gọn gàng ấy đôi khi nó không đơn thuần là một thoái quen đâu mà còn phản ánh rất nhiều điều về tính cách và cách người ấy đối diện với cuộc sống như thế nào.
Thứ nhất, đó không phải là một người thích qua loa đại gái.
Họ có thể không cần mọi thứ phải hoàn hảo, nhưng đã làm thì muốn làm cho thủ tế chiếc áo được làm phẳng, một góc nhà được sắp xếp ngay ngắn,
một công việc được hoàn thành đến nơi đến chốn.
Họ hiểu ra rằng, thái độ đối với một việc nhỏ thường phản ánh cách một người đối với những việc lớn như thế nào.
Cái thứ hai là họ không chịu được sự bừa bộ và thiếu trật tự không phải bởi vì họ khó tính,
mà bởi họ có nhu cầu rất lớn về sự rõ ràng và ngăn nắp.
Một không gian lộn rộng dễ khiến họ cảm thấy rất khó chịu.
Họ thích mọi thứ có vị trí, mọi việc có trước qua sau.
Đó cũng là biểu diện của một người có ý thức về danh giới và tiêu chuẩn sống của riêng mình.
Và cái thứ ba, điều đáng huy nhất là họ có tính chủ động rất cao.
Họ không có thoái quen chờ đợi người khác nhắc nhỏ.
Thấy việc cần làm thì tự mình bắt tay vào làm.
Thấy nhà cửa chưa gọn gàng thì tự mình sắp xếp.
Thấy điều gì chưa ổn thì chủ động giải quyết.
Họ không muốn cuộc sống của mình bị phụ thuộc quá nhiều vào sự thúc dụng hay chăm sóc của bất kỳ ai.
Thực ra, một người phụ đức như vậy thì thường mang trong mình một cái phẩm chất rất đáng quý.
Đó là sự tự giác và tinh thần trách nhiệm rất cao.
Tỏ có thể dịu dàng, mềm mỏng nhưng bên trong lại có tinh nguyên tắc.
Có thể không nói quá nhiều về tiêu chuẩn của mình nhưng cách sống của họ đã nói lên tất cả.
Và tôi nghĩ rằng vẻ đẹp của một người phụ nữ nó không chỉ nằm ở cái gương mặt, vóc ráng hay những cái món đồ của ấy khoác lên người.
Đôi khi nó nằm ở trong cách cối chăm sóc cái không gian sống,
giữ gìn những cái điều nhỏ bé và tự mình khiến cái cuộc sống trở nên tử tế hơn mỗi ngày.
Một người phụ nữ biết giữ cho cái cuộc sống của mình luôn ngăn nắp.
Thường cũng là một cái người không dễ dàng chấp nhận mong cuộc đời cầu thả.
Bạn đã từng gặp những người phụ nữ như vậy chưa?
Có thể comment xuống bài viết nha.', 'bai_mau', ARRAY['tam_linh','reel_ngoi_noi'])
) as v(title, content, source_type, tags)
where not exists (select 1 from content_bank_shared s where s.title = v.title);
