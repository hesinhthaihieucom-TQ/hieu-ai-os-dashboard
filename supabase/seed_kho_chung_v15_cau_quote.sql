-- KHO CHUNG v15: mục riêng "Câu quote" (06/12/2026, theo yêu cầu chị Quỳnh).
-- Nguồn: 44 bài trên 5.000 lượt thích/cảm xúc của trang Facebook "Người Bản Lĩnh" (quét 06/12/2026,
-- từ bài mới nhất lùi tới khoảng đầu tháng 6/2026; chỉ lấy bài có chữ trong phần mô tả; bài chỉ có ảnh không chữ chưa đọc được nên chưa nạp).
-- source_type='cau_quote' để app tách thành chip "Câu quote" riêng trong Kho Content Viral.
-- Dùng làm nguồn cảm hứng/viết lại theo giọng riêng, không đăng nguyên văn.
-- Chạy 1 lần trong Supabase SQL Editor. Chạy lại an toàn: trùng tiêu đề thì bỏ qua.

insert into content_bank_shared (title, content, source_type, tags)
select v.title, v.content, v.source_type, v.tags from (values
($q$Nhớ nhé: Việc chưa thành thì đừng vội công khai.$q$, $q$Nhớ nhé:
Việc chưa thành thì đừng vội công khai.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Thông điệp hôm nay: Trừ việc kiếm tiền và tập thể dục ra thì không cần quá nhiều mối qu…$q$, $q$Thông điệp hôm nay:
Trừ việc kiếm tiền và tập thể dục ra thì không cần quá nhiều mối quan hệ xã hội hay quá ồn ào.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Bạn có tin không? “Bạn gánh cả gia đình, ông trời sẽ gánh lại cuộc đời bạn.”$q$, $q$Bạn có tin không?
“Bạn gánh cả gia đình, ông trời sẽ gánh lại cuộc đời bạn.”$q$, 'cau_quote', ARRAY['cau_quote','tam_linh']),
($q$Tiền kiếm khó lắm, nhớ tiết kiệm nhé.$q$, $q$Tiền kiếm khó lắm,
nhớ tiết kiệm nhé.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Ai cũng sống rất 'uy tín' cho đến khi túi cạn tiền. Vậy nên, đừng vội cười chê người kh…$q$, $q$Ai cũng sống rất 'uy tín' cho đến khi túi cạn tiền. Vậy nên, đừng vội cười chê người khác khi chưa đi qua giông bão của họ.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Tránh xa rượu bia bằng mọi giá. Nó không mang lại bất cứ lợi ích nào cho cuộc đời một n…$q$, $q$Tránh xa rượu bia bằng mọi giá.
Nó không mang lại bất cứ lợi ích nào cho cuộc đời một người đàn ông cả.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Kẻ tiểu nhân thích tụ bè kết phái. Người quân tử lại chọn sống lặng lẽ và tránh xa thị…$q$, $q$Kẻ tiểu nhân thích tụ bè kết phái.
Người quân tử lại chọn sống lặng lẽ và tránh xa thị phi.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Mình rất tâm đắc câu này: "Tử tế vừa thôi, có phải đứa nào nó cũng biết ơn đâu."$q$, $q$Mình rất tâm đắc câu này:
"Tử tế vừa thôi, có phải đứa nào nó cũng biết ơn đâu."$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Phải tiết kiệm phước từng tí một: xe đi được là được, điện thoại dùng được là được, quầ…$q$, $q$Phải tiết kiệm phước từng tí một: xe đi được là được, điện thoại dùng được là được, quần áo vẫn mặc được thì cứ mặc.
Đừng đua đòi theo người khác thì đỡ áp lực về kinh tế.
Cái gì không đáng 1 nghìn cũng không mua.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Nửa đời trước sống tử tế với tất cả, nửa đời sau lại chọn im lặng và xa cách. Không vô…$q$, $q$Nửa đời trước sống tử tế với tất cả, nửa đời sau lại chọn im lặng và xa cách.
Không vô cớ, chỉ là đã đủ bài học.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$"Nhất định phải hạn chế mua những thứ không cần thiết. Bởi vì biến tiền thành đồ vật th…$q$, $q$"Nhất định phải hạn chế mua những thứ không cần thiết. Bởi vì biến tiền thành đồ vật thì quá dễ dàng, nhưng muốn biến đồ vật trở lại thành tiền thì lại vô cùng khó khăn."$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Thông Điệp: “Vong ân bội nghĩa, sớm muộn cũng tàn. Ăn cháo đá bát, trước sau cũng nát”.$q$, $q$Thông Điệp:
“Vong ân bội nghĩa, sớm muộn cũng tàn.
Ăn cháo đá bát, trước sau cũng nát”.$q$, 'cau_quote', ARRAY['cau_quote','tam_linh']),
($q$Tiền ra đi là nghiệp ra đi. Số tiền mình mất chính là cái giá phải trả để tránh một tai…$q$, $q$Tiền ra đi là nghiệp ra đi.
Số tiền mình mất chính là cái giá phải trả để tránh một tai nạn lớn.
Mất tiền nhưng giữ được bình an, thì đó là phước.
Chỉ khi mất đi đạo đức và phước đức thì cuộc đời mới thật sự khó khăn.$q$, 'cau_quote', ARRAY['cau_quote','tam_linh']),
($q$Khi bạn không còn giá trị lợi dụng, Nhiều mối quan hệ cũng tự động “mất sóng”.$q$, $q$Khi bạn không còn giá trị lợi dụng,
Nhiều mối quan hệ cũng tự động “mất sóng”.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than'])
,
($q$Trong thời đại này, lợi thế lớn nhất chỉ có một: Giữ cho cơ thể luôn khoẻ mạnh!$q$, $q$Trong thời đại này, lợi thế lớn nhất chỉ có một:
Giữ cho cơ thể luôn khoẻ mạnh!$q$, 'cau_quote', ARRAY['cau_quote','suc_khoe_lam_dep']),
($q$Khi bạn hết tiền, 90% mối quan hệ xung quanh tự động biến mất.$q$, $q$Khi bạn hết tiền, 90% mối quan hệ xung quanh tự động biến mất.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Bỏ nhậu, bớt lè nhè, gia đình hạnh phúc, đừng sĩ diện.$q$, $q$Bỏ nhậu,
bớt lè nhè,
gia đình hạnh phúc,
đừng sĩ diện.$q$, 'cau_quote', ARRAY['cau_quote','hon_nhan_gia_dinh']),
($q$Có khi nào bạn từng vay 500k nhưng không được chưa? Có tiền đừng quên những ngày khốn k…$q$, $q$Có khi nào bạn từng vay 500k nhưng không được chưa?
Có tiền đừng quên những ngày khốn khó, đã giúp bạn thấy giá trị thật của tiền và cả lòng người.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$THÔNG ĐIỆP HÔM NAY: "Bạn càng lạnh lùng, càng dứt khoát, càng không dây dưa, thì lại cà…$q$, $q$THÔNG ĐIỆP HÔM NAY:
"Bạn càng lạnh lùng, càng dứt khoát, càng không dây dưa, thì lại càng có người trân trọng bạn."$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Hợp thì chơi, không hợp thì tránh. Không ghét bỏ cũng chẳng cần thân. Đời ngắn lắm, đừn…$q$, $q$Hợp thì chơi, không hợp thì tránh. Không ghét bỏ cũng chẳng cần thân.
Đời ngắn lắm, đừng ép mình chịu đựng những mối quan hệ dư thừa. Chân tình để đúng người, còn lại xin phép im lặng.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Manifest: Tôi hạnh phúc. Tôi khoẻ mạnh. Tôi đủ đầy. Tôi giàu có. Tôi thịnh vượng. Tôi y…$q$, $q$Manifest:
Tôi hạnh phúc. Tôi khoẻ mạnh. Tôi đủ đầy. Tôi giàu có. Tôi thịnh vượng.
Tôi yêu tiền, và tiền cũng yêu tôi.$q$, 'cau_quote', ARRAY['cau_quote','tam_linh']),
($q$Người ta nợ hàng trăm tỷ vẫn chưa chọn bỏ cuộc, mình nợ vài tỷ thì đã là gì! Nợ thì tìm…$q$, $q$Người ta nợ hàng trăm tỷ vẫn chưa chọn bỏ cuộc, mình nợ vài tỷ thì đã là gì!
Nợ thì tìm cách trả, ngã thì đứng dậy.
Chỉ cần còn sống thì không có lý do gì để đầu hàng.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Mất tiền là trả nghiệp, mất của để tránh họa. Còn bình an, còn sống đã là phước. Tiền m…$q$, $q$Mất tiền là trả nghiệp, mất của để tránh họa. Còn bình an, còn sống đã là phước. Tiền mất còn kiếm lại được, phước cạn đức hao mới là mất mát lớn nhất đời người.$q$, 'cau_quote', ARRAY['cau_quote','tam_linh']),
($q$Khi bạn kiếm được đồng tiền một cách dễ dàng, hãy học cách tiết kiệm đừng phung phí. Vì…$q$, $q$Khi bạn kiếm được đồng tiền một cách dễ dàng, hãy học cách tiết kiệm đừng phung phí.
Vì cuộc đời không phải lúc nào cũng thuận buồm xuôi gió đâu...$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Nhớ nhé: Dù cuộc sống có vùi dập bạn như nào đi chăng nữa thì bạn nhất định ko được bỏ…$q$, $q$Nhớ nhé:
Dù cuộc sống có vùi dập bạn như nào đi chăng nữa thì bạn nhất định ko được bỏ cuộc, phải cố gắng và tiếp tục sinh tồn.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Tiền: giải quyết 99% vấn đề. Thể dục: ngăn ngừa 80% bệnh tật.$q$, $q$Tiền: giải quyết 99% vấn đề.
Thể dục: ngăn ngừa 80% bệnh tật.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Chỉ cần một chiến thắng lớn là xóa sạch mọi thất bại. Chỉ một thôi, nhớ nhé!$q$, $q$Chỉ cần một chiến thắng lớn là xóa sạch mọi thất bại.
Chỉ một thôi, nhớ nhé!$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Làm gì thì làm… hãy luôn chừa cho mình một đường lui. Mất tiền còn kiếm lại được, mất l…$q$, $q$Làm gì thì làm… hãy luôn chừa cho mình một đường lui.
Mất tiền còn kiếm lại được, mất luôn chính mình thì khó lấy lại lắm.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Thông điệp hôm nay: Hãy tránh đăng ảnh vợ chồng, con cái, cha mẹ hoặc gia đình lên mạng…$q$, $q$Thông điệp hôm nay:
Hãy tránh đăng ảnh vợ chồng, con cái, cha mẹ hoặc gia đình lên mạng xã hội. Chuyện buồn không nên để người ngoài biết, chuyện vui lại càng không. Ẩn dật, lẳng lặng, ngu si mà hưởng lấy thái bình.$q$, 'cau_quote', ARRAY['cau_quote','hon_nhan_gia_dinh']),
($q$Sau này có tiền, có cuộc sống tốt hơn, đừng quên những ngày khốn khó và những người từn…$q$, $q$Sau này có tiền, có cuộc sống tốt hơn, đừng quên những ngày khốn khó và những người từng xem thường mình lúc chẳng có gì trong tay.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Rất thích thông điệp này: "Nếu bạn đã trao đi tất cả họ vẫn không thấy đủ, hãy trao đi…$q$, $q$Rất thích thông điệp này:
"Nếu bạn đã trao đi tất cả họ vẫn không thấy đủ, hãy trao đi sự vắng mặt!"$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Tiền sạch nuôi người. Tiền tội nuôi nghiệp. Kiếm chậm một chút cũng được, miễn là đêm n…$q$, $q$Tiền sạch nuôi người.
Tiền tội nuôi nghiệp.
Kiếm chậm một chút cũng được, miễn là đêm nằm xuống tâm mình được an.$q$, 'cau_quote', ARRAY['cau_quote','tam_linh']),
($q$"Khoe khoang thường là khởi đầu của tai hoạ."$q$, $q$"Khoe khoang thường là khởi đầu của tai hoạ."$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Thông điệp hôm nay: Hãy giữ khoảng cách với những người ko bao giờ thừa nhận mình sai v…$q$, $q$Thông điệp hôm nay:
Hãy giữ khoảng cách với những người ko bao giờ thừa nhận mình sai và luôn đổ lỗi mọi chuyện là do bạn.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Dù tôi không biết bạn là ai nhưng nếu bạn là 1 người con, người chồng, người cha đang b…$q$, $q$Dù tôi không biết bạn là ai nhưng nếu bạn là 1 người con, người chồng, người cha đang bươn chải nỗ lực hàng ngày để lo cho gia đình, thì hôm nay: Tôi chúc bạn 1 ngày thật hạnh phúc!$q$, 'cau_quote', ARRAY['cau_quote','hon_nhan_gia_dinh']),
($q$Đừng bao giờ xem thường sức mạnh của việc ăn mặc chỉn chu!$q$, $q$Đừng bao giờ xem thường sức mạnh của việc ăn mặc chỉn chu!$q$, 'cau_quote', ARRAY['cau_quote','suc_khoe_lam_dep']),
($q$Rời khỏi những người không cùng tần số chính là cơ hội tốt để bảo vệ bản thân và mục ti…$q$, $q$Rời khỏi những người không cùng tần số chính là cơ hội tốt để bảo vệ bản thân và mục tiêu cuộc đời...$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Thông điệp: Từ giờ đến cuối năm: Công việc thuận lợi, gia đình khoẻ mạnh, tài chính dư dả.$q$, $q$Thông điệp:
Từ giờ đến cuối năm: Công việc thuận lợi, gia đình khoẻ mạnh, tài chính dư dả.$q$, 'cau_quote', ARRAY['cau_quote','tam_linh']),
($q$Phũ nhưng thật: Khi kinh tế bạn ổn định, tự khắc sẽ có được sự tôn trọng từ trong gia đ…$q$, $q$Phũ nhưng thật:
Khi kinh tế bạn ổn định, tự khắc sẽ có được sự tôn trọng từ trong gia đình và xã hội. Còn khi nghèo khó, bạn sẽ bị xem thường từ không ít người, kể cả những người thân quen của bạn.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Thông điệp hôm nay: "Hãy tập trung 90% vào việc kiếm tiền... Người mà ta thích chưa chắ…$q$, $q$Thông điệp hôm nay:
"Hãy tập trung 90% vào việc kiếm tiền...
Người mà ta thích chưa chắc đã thích ta.
Nhưng thứ ta thích chỉ cần thanh toán thì đã là của ta rồi."$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Nợ thì phải trả, chưa trả được ngay thì có một lời tử tế. Đừng vì vài đồng bạc mà tự bi…$q$, $q$Nợ thì phải trả, chưa trả được ngay thì có một lời tử tế.
Đừng vì vài đồng bạc mà tự biến mình thành kẻ vô giá trị trong mắt người khác.$q$, 'cau_quote', ARRAY['cau_quote','tai_chinh']),
($q$Đời lạ lắm, bạn chẳng đụng chạm ai nhưng vẫn bị người ta ghét. Đôi khi chính cuộc sống…$q$, $q$Đời lạ lắm, bạn chẳng đụng chạm ai nhưng vẫn bị người ta ghét.
Đôi khi chính cuộc sống bình yên của bạn khiến họ không vui.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than']),
($q$Người nịnh bợ! Bản chất: Tự cao, giả tạo, vô ơn, thích gần gũi người có tiền, có quyền.…$q$, $q$Người nịnh bợ!
Bản chất: Tự cao, giả tạo, vô ơn, thích gần gũi người có tiền, có quyền.
Đặc biệt là gió chiều nào, theo chiều đó.$q$, 'cau_quote', ARRAY['cau_quote','phat_trien_ban_than'])
) as v(title, content, source_type, tags)
where not exists (select 1 from content_bank_shared s where s.title = v.title);
