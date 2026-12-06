-- KHO CHUNG v15: mục riêng "Câu quote" (06/12/2026, theo yêu cầu chị Quỳnh).
-- Nguồn: 14 bài trên 8.000 lượt thích/cảm xúc của trang Facebook "Người Bản Lĩnh" (quét 06/12/2026,
-- chỉ lấy bài có chữ trong phần mô tả; bài chỉ có ảnh không chữ chưa đọc được nên chưa nạp).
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
) as v(title, content, source_type, tags)
where not exists (select 1 from content_bank_shared s where s.title = v.title);
