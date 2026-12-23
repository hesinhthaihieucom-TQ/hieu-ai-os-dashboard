/* Hiểu Mệnh — luận giải TỬ VI / CAN CHI / NGŨ HÀNH / CUNG PHI / HOÀNG ĐẠO (gắn với đời sống thật). */
window.HM = window.HM || {};

window.HM.CON_GIAP = {
  'Tý': { tinh: 'Nhanh nhạy, khéo xoay xở, nhìn ra cơ hội trước người khác và biết tích lũy.', viec: 'Hợp việc cần nhạy bén: kinh doanh, tài chính, truyền thông, buôn bán. Dễ lo xa nên hay ôm việc.', tien: 'Có óc tính toán; hay "giữ chặt" và ngại tiêu cho bản thân. Nên có khoản thưởng cố định cho mình.', tinhYeu: 'Quan tâm kín đáo, thích người biết điều. Hay lo bị phụ nên dè dặt.', khuyen: 'Mở lòng hơn: nói ra điều lo, nhờ giúp, đừng tự gồng.' },
  'Sửu': { tinh: 'Chăm chỉ, kiên định, đáng tin; ít nói nhưng làm đến nơi đến chốn.', viec: 'Hợp việc cần bền bỉ: kỹ thuật, nông nghiệp, kế toán, quản lý. Thành công đến muộn nhưng vững.', tien: 'Tích lũy chắc, ít đầu cơ. Ngại thay đổi nên đôi khi bỏ lỡ cơ hội mới.', tinhYeu: 'Chung thủy, chậm nhưng sâu. Ít lời ngọt, thể hiện bằng hành động.', khuyen: 'Tập nói lời yêu thương và thử thay đổi nhỏ mỗi năm.' },
  'Dần': { tinh: 'Mạnh mẽ, can đảm, có khí chất dẫn đầu và lòng tự trọng cao.', viec: 'Hợp vị trí lãnh đạo, kinh doanh, thể thao, nghề cần dám đối mặt. Dễ nóng với người chậm.', tien: 'Kiếm tiền khá, nhưng dễ tiêu cho thể diện, cho người khác. Cần quản lý chi tiêu.', tinhYeu: 'Nồng nhiệt, thẳng thắn, ghét giả dối. Cần người đủ mạnh để không bị lấn.', khuyen: 'Mềm hơn trong lời nói; hỏi ý kiến trước khi quyết.' },
  'Mão': { tinh: 'Dịu dàng, tinh tế, có gu và khéo léo trong giao tiếp; ghét xung đột.', viec: 'Hợp nghề đòi hỏi tinh tế: thiết kế, giáo dục, ngoại giao, dịch vụ, làm đẹp. Dễ né tránh quyết định khó.', tien: 'Tiêu cho cái đẹp, trải nghiệm. Nên có kế hoạch ngân sách rõ.', tinhYeu: 'Lãng mạn, nhạy cảm, cần cảm giác an toàn. Dễ tổn thương vì lời nói.', khuyen: 'Dám nói "không", dám đối thoại thay vì lảng tránh.' },
  'Thìn': { tinh: 'Tự tin, nhiều hoài bão, có sức hút và năng lượng mạnh; thích làm điều lớn.', viec: 'Hợp khởi nghiệp, lãnh đạo, truyền thông, nghề có tầm. Dễ hứa nhiều hơn làm.', tien: 'Có thể kiếm lớn, cũng có thể chi lớn. Cần có người nhắc về thực tế.', tinhYeu: 'Nhiệt thành, hào phóng, muốn được ngưỡng mộ. Cần người tôn trọng tham vọng.', khuyen: 'Kiên nhẫn với chi tiết; chọn ít việc, làm tới nơi.' },
  'Tỵ': { tinh: 'Sâu sắc, bí ẩn, thông minh, trực giác tốt; hay suy tư và kín đáo.', viec: 'Hợp nghiên cứu, tư vấn, đầu tư, y học, tâm lý. Làm việc một mình hiệu quả.', tien: 'Biết tính toán, giữ tiền tốt. Có thể sở hữu tài sản nhờ chiến lược dài hạn.', tinhYeu: 'Sâu sắc, chung thủy khi đã tin, ghen nhẹ. Cần được tôn trọng sự riêng tư.', khuyen: 'Chia sẻ nhiều hơn, tránh nghi ngờ thái quá.' },
  'Ngọ': { tinh: 'Năng động, phóng khoáng, yêu tự do, nhiệt tình và thích di chuyển.', viec: 'Hợp nghề giao tiếp, di chuyển, biểu diễn, bán hàng, du lịch. Dễ nhàm chán và đổi hướng.', tien: 'Tiền đến nhanh đi nhanh. Nên có tài khoản tiết kiệm tự động.', tinhYeu: 'Say mê, thẳng thắn, ghét bị ràng buộc. Cần người cho không gian.', khuyen: 'Cam kết dài hạn từng bước nhỏ và kiểm soát cảm xúc nóng.' },
  'Mùi': { tinh: 'Hiền hòa, nghệ sĩ, giàu lòng trắc ẩn, sống tình cảm và thích sự yên ổn.', viec: 'Hợp nghệ thuật, chăm sóc, giáo dục, nghề cần sáng tạo. Cần môi trường dễ chịu, ít áp lực.', tien: 'Có người giúp đỡ, nhưng dễ cho đi quá nhiều. Cần giới hạn rõ.', tinhYeu: 'Dịu dàng, cần được che chở và hiểu. Dễ lụy tình, hay nhường nhịn.', khuyen: 'Đặt ranh giới, tin vào giá trị của mình.' },
  'Thân': { tinh: 'Lanh lợi, hài hước, linh hoạt, giỏi giải quyết vấn đề và thích thử cái mới.', viec: 'Hợp công nghệ, bán hàng, truyền thông, nghề cần ứng biến. Dễ phân tán.', tien: 'Biết kiếm nhiều nguồn, nhưng dễ bốc đồng. Cần kỷ luật tài chính.', tinhYeu: 'Vui vẻ, hóm hỉnh, thích khám phá. Cần người cùng chơi và cùng nghĩ.', khuyen: 'Chọn mục tiêu dài hạn và kiên trì, đừng chỉ tìm sự mới.' },
  'Dậu': { tinh: 'Chỉn chu, thẳng thắn, chăm chỉ, có óc tổ chức và thích đúng giờ.', viec: 'Hợp quản lý, kế toán, bán lẻ, dịch vụ, làm đẹp. Dễ cầu toàn và hay chê.', tien: 'Giữ tiền tốt, chi tiêu có kế hoạch. Thích đồ đẹp nhưng cân nhắc.', tinhYeu: 'Chân thành, trọng chữ tín, khó tính ở chi tiết nhỏ. Cần người tinh tế.', khuyen: 'Bớt chê, thêm khen; chấp nhận sự không hoàn hảo.' },
  'Tuất': { tinh: 'Trung thành, chính trực, trách nhiệm và nghĩa tình; bảo vệ người mình thương.', viec: 'Hợp pháp lý, an ninh, giáo dục, quản lý, dịch vụ công. Dễ lo lắng và hoài nghi.', tien: 'Kiếm bằng công sức; không giàu nhanh nhưng vững. Ít tính toán lợi riêng.', tinhYeu: 'Chung thủy, che chở; cần được tin tưởng, khó chịu khi bị nghi ngờ.', khuyen: 'Tin người hơn, thôi lo xa không cần thiết.' },
  'Hợi': { tinh: 'Chân thành, rộng lượng, có phúc phần và biết hưởng thụ cuộc sống; dễ tin người.', viec: 'Hợp ẩm thực, dịch vụ, nghệ thuật, kinh doanh. Dễ bị lợi dụng vì tốt bụng.', tien: 'Tiền đến nhờ quan hệ tốt. Cẩn thận cho vay, bảo lãnh.', tinhYeu: 'Hào phóng, ấm áp, thích gia đình. Dễ nhẹ dạ.', khuyen: 'Kiểm chứng trước khi tin; đặt giới hạn tài chính.' }
};

window.HM.NGU_HANH = {
  'Kim': { tinh: 'Mệnh Kim: sắc sảo, chính trực, kỷ luật. Bạn có nguyên tắc rõ ràng, quyết đoán và tinh tế trong lựa chọn.', doi: 'Trong cuộc sống, bạn thích mọi thứ có chuẩn mực: gọn gàng, đúng hẹn, rõ ràng. Người khác kính trọng bạn nhưng đôi lúc cảm thấy bạn khó gần hoặc quá khắt khe.', khuyen: 'Mềm hơn trong lời nói, chấp nhận sự không hoàn hảo. Màu hợp: trắng, xám, bạc, vàng, nâu đất (Thổ sinh Kim).', nghe: 'Tài chính, kỹ thuật, pháp lý, cơ khí, trang sức, quản lý.' },
  'Mộc': { tinh: 'Mệnh Mộc: sinh trưởng, nhân hậu, sáng tạo và hướng về phía trước như cây đón nắng.', doi: 'Bạn dễ học, dễ mở lòng, thích phát triển và giúp người khác phát triển. Nhưng dễ cả nể, khó nói "không", và hay lo cho người khác hơn mình.', khuyen: 'Đặt ranh giới và chăm sóc bản thân như cách bạn chăm cây. Màu hợp: xanh lá, xanh rêu, đen, xanh dương (Thủy sinh Mộc).', nghe: 'Giáo dục, thiết kế, thời trang, nông lâm, y học cổ truyền, nội dung.' },
  'Thủy': { tinh: 'Mệnh Thủy: mềm mại, linh hoạt, thông minh, giàu trực giác và biết thích nghi.', doi: 'Bạn khéo léo, nhìn ra mạch ngầm, biết "lách" khi gặp trở ngại. Nhược điểm là thay đổi nhanh, dễ lo, và đôi lúc thiếu kiên định.', khuyen: 'Chọn một hướng đi và kiên trì. Màu hợp: đen, xanh dương, trắng, xám (Kim sinh Thủy).', nghe: 'Thương mại, logistics, du lịch, truyền thông, nghiên cứu, ẩm thực.' },
  'Hỏa': { tinh: 'Mệnh Hỏa: đam mê, nhiệt huyết, cuốn hút, dám nghĩ dám làm và truyền lửa cho người xung quanh.', doi: 'Bạn nhanh hứng khởi và nhanh nản. Giao tiếp tốt, thích nổi bật, dễ nóng. Người khác thích ở gần bạn vì năng lượng.', khuyen: 'Học bình tĩnh, giữ nhịp đều thay vì bùng nổ. Màu hợp: đỏ, hồng, cam, tím, xanh lá (Mộc sinh Hỏa).', nghe: 'Truyền thông, nghệ thuật, bán hàng, năng lượng, ẩm thực, giải trí.' },
  'Thổ': { tinh: 'Mệnh Thổ: vững chãi, bao dung, đáng tin cậy, kiên nhẫn và biết nuôi dưỡng.', doi: 'Bạn là chỗ dựa của nhiều người. Bạn làm việc chắc, ít nói, ghét thay đổi đột ngột. Dễ ôm hết trách nhiệm.', khuyen: 'Chấp nhận thay đổi nhỏ, nhờ giúp đỡ khi cần. Màu hợp: vàng, nâu, be, đỏ, cam (Hỏa sinh Thổ).', nghe: 'Bất động sản, xây dựng, nông nghiệp, hành chính, y tế, giáo dục.' }
};

window.HM.NAP_AM_DOI = {
  'Hải Trung Kim': 'Vàng dưới đáy biển: giá trị lớn nhưng cần thời gian và hoàn cảnh để được thấy. Bạn càng lên tiếng, càng được biết đến.',
  'Lư Trung Hỏa': 'Lửa trong lò: nhiệt huyết bền, cần môi trường tốt để phát huy; làm việc có chiều sâu.',
  'Đại Lâm Mộc': 'Cây rừng lớn: ý chí mạnh, tầm nhìn xa, sống có chí khí; cần không gian để lớn.',
  'Lộ Bàng Thổ': 'Đất ven đường: thực tế, chịu đựng, nuôi dưỡng nhiều người; hợp nghề phục vụ, xây dựng.',
  'Kiếm Phong Kim': 'Vàng ở mũi kiếm: sắc sảo, quyết đoán, dám nói; cần học mềm dẻo.',
  'Sơn Đầu Hỏa': 'Lửa trên đỉnh núi: nổi bật, ý tưởng lớn, thích dẫn dắt; dễ hao khi quá sức.',
  'Giản Hạ Thủy': 'Nước dưới khe: dịu dàng, bền bỉ, nhẹ nhàng mà thấm sâu.',
  'Thành Đầu Thổ': 'Đất trên thành: vững chắc, bảo vệ, đáng tin; nên có kế hoạch rõ ràng.',
  'Bạch Lạp Kim': 'Vàng trong nến: tinh tế, cần được trui rèn; đam mê cần nuôi dưỡng.',
  'Dương Liễu Mộc': 'Gỗ liễu: mềm mại, linh hoạt, duyên dáng; dễ nhạy cảm, cần cành rễ vững.',
  'Tuyền Trung Thủy': 'Nước trong suối: trong sáng, chảy đều, trực giác tốt.',
  'Ốc Thượng Thổ': 'Đất trên mái nhà: che chở, bảo vệ gia đình, coi trọng tổ ấm.',
  'Tích Lịch Hỏa': 'Lửa sấm sét: bùng phát mạnh, quyết liệt, thay đổi nhanh; cần kiểm soát nóng nảy.',
  'Tùng Bách Mộc': 'Cây tùng bách: kiên cường, chịu được gian khó, càng khó càng vững.',
  'Trường Lưu Thủy': 'Nước chảy dài: bền bỉ, rộng lượng, nhiều ý tưởng; hợp việc đường dài.',
  'Sa Trung Kim': 'Vàng trong cát: cần sàng lọc, tài năng ẩn; trưởng thành muộn.',
  'Sơn Hạ Hỏa': 'Lửa chân núi: ấm áp, kín đáo, năng lượng bền; hợp việc hỗ trợ.',
  'Bình Địa Mộc': 'Cây đồng bằng: phát triển nhờ môi trường; hợp tác, giao tiếp tốt.',
  'Bích Thượng Thổ': 'Đất trên vách: trang trí, tinh tế, coi trọng hình thức và nề nếp.',
  'Kim Bạch Kim': 'Vàng bạch kim: trong sáng, sạch, thích sự tinh khiết; tự trọng cao.',
  'Phú Đăng Hỏa': 'Lửa đèn: soi đường cho người khác, tận tâm, thích chia sẻ.',
  'Thiên Hà Thủy': 'Nước trên trời: tình cảm sâu, lý tưởng, thích điều đẹp và có ý nghĩa.',
  'Đại Trạch Thổ': 'Đất đầm lớn: nuôi dưỡng rộng, vững vàng, khả năng tích lũy tốt.',
  'Thoa Xuyến Kim': 'Vàng trang sức: tinh tế, quý, cần được trân trọng; thích cái đẹp.',
  'Tang Đố Mộc': 'Gỗ dâu: cần cù, tỉ mỉ, thực tế; hợp nghề thủ công, chăm sóc.',
  'Đại Khê Thủy': 'Nước khe lớn: mạnh mẽ, phóng khoáng, hướng ra xa; hợp việc di chuyển, mở rộng.',
  'Sa Trung Thổ': 'Đất pha cát: linh hoạt, dễ hòa hợp, nhưng dễ thay đổi.',
  'Thiên Thượng Hỏa': 'Lửa trên trời: rực rỡ, nổi bật, có tầm nhìn; cần quý nhân.',
  'Thạch Lựu Mộc': 'Cây thạch lựu: duyên dáng, kín đáo, bên trong nhiều tài năng, thích gia đình.',
  'Đại Hải Thủy': 'Nước biển lớn: bao dung, rộng lượng, năng lượng dồi dào, tầm nhìn xa.'
};

window.HM.NHAT_CHU = {
  'Giáp': { ten: 'Giáp Mộc (cây đại thụ)', y: 'Thẳng thắn, có chí hướng, thích dẫn dắt và bảo vệ người yếu hơn. Hay cứng khi bị ép; cần học uốn mà không gãy.' },
  'Ất': { ten: 'Ất Mộc (hoa cỏ, dây leo)', y: 'Mềm dẻo, khéo léo, biết dựa vào môi trường để sống tốt. Giỏi quan hệ; đôi lúc thiếu chủ kiến, hay phụ thuộc.' },
  'Bính': { ten: 'Bính Hỏa (mặt trời)', y: 'Nhiệt tình, hào phóng, thích chiếu sáng cho người khác. Hay làm quá lên khi vui, nóng nhanh nguội nhanh.' },
  'Đinh': { ten: 'Đinh Hỏa (ngọn nến, đèn)', y: 'Tinh tế, ấm áp, giàu cảm xúc, tập trung sâu. Dễ lo nghĩ và dễ buồn khi không được thấu hiểu.' },
  'Mậu': { ten: 'Mậu Thổ (núi, đê)', y: 'Vững chãi, đáng tin, chín chắn; ít nói, quyết định chậm nhưng chắc. Dễ cứng đầu và ngại thay đổi.' },
  'Kỷ': { ten: 'Kỷ Thổ (đất ruộng)', y: 'Khiêm tốn, chu đáo, nuôi dưỡng người khác; kỹ càng, hay lo. Cần học đặt bản thân lên trước một chút.' },
  'Canh': { ten: 'Canh Kim (gươm, rìu)', y: 'Quyết đoán, thẳng, trọng nghĩa; không thích vòng vo. Dễ nói câu sắc làm đau người khác dù không cố ý.' },
  'Tân': { ten: 'Tân Kim (trang sức)', y: 'Tinh tế, nhạy cảm, yêu cái đẹp, tự trọng cao. Dễ tổn thương vì bị chê, cần được trân trọng.' },
  'Nhâm': { ten: 'Nhâm Thủy (sông lớn)', y: 'Phóng khoáng, thông minh, nhiều ý tưởng, thích tự do. Hay thay đổi và khó giữ một lối đi lâu.' },
  'Quý': { ten: 'Quý Thủy (mưa, sương)', y: 'Nhạy bén, trực giác tốt, suy nghĩ sâu, âm thầm. Dễ lo nghĩ, khép mình khi bị tổn thương.' }
};

window.HM.CUNG_PHI = {
  'Khảm': { y: 'Quẻ Khảm (Thủy): linh hoạt, sâu sắc, trí tuệ như dòng nước. Hợp việc cần tư duy và thích nghi.', nha: 'Đặt cửa chính, bàn làm việc, đầu giường hướng về Đông Nam (Sinh khí), Đông (Thiên y), Nam (Diên niên) hoặc Bắc (Phục vị).', tranh: 'Hạn chế ngủ hoặc làm việc quay về Tây Nam, Đông Bắc, Tây, Tây Bắc.' },
  'Ly': { y: 'Quẻ Ly (Hỏa): rực rỡ, sáng suốt, giàu cảm hứng, thích cái đẹp và sự công nhận.', nha: 'Hợp hướng Đông (Sinh khí), Đông Nam (Thiên y), Bắc (Diên niên), Nam (Phục vị).', tranh: 'Hạn chế Tây Bắc, Tây, Đông Bắc, Tây Nam.' },
  'Chấn': { y: 'Quẻ Chấn (Mộc): năng động, khởi phát, tiến về phía trước; nhanh nhẹn và dũng cảm.', nha: 'Hợp hướng Nam (Sinh khí), Bắc (Thiên y), Đông Nam (Diên niên), Đông (Phục vị).', tranh: 'Hạn chế Tây, Tây Bắc, Tây Nam, Đông Bắc.' },
  'Tốn': { y: 'Quẻ Tốn (Mộc): mềm mỏng, lan tỏa, khéo léo như làn gió; giỏi giao tiếp và thuyết phục.', nha: 'Hợp hướng Bắc (Sinh khí), Nam (Thiên y), Đông (Diên niên), Đông Nam (Phục vị).', tranh: 'Hạn chế Đông Bắc, Tây Nam, Tây Bắc, Tây.' },
  'Càn': { y: 'Quẻ Càn (Kim): mạnh mẽ, chủ động, có khí chất lãnh đạo; thích kiểm soát và trách nhiệm.', nha: 'Hợp hướng Tây (Sinh khí), Đông Bắc (Thiên y), Tây Nam (Diên niên), Tây Bắc (Phục vị).', tranh: 'Hạn chế Nam, Đông, Bắc, Đông Nam.' },
  'Khôn': { y: 'Quẻ Khôn (Thổ): bao dung, nuôi dưỡng, nhẫn nại như đất mẹ; thương người.', nha: 'Hợp hướng Đông Bắc (Sinh khí), Tây (Thiên y), Tây Bắc (Diên niên), Tây Nam (Phục vị).', tranh: 'Hạn chế Bắc, Đông Nam, Đông, Nam.' },
  'Cấn': { y: 'Quẻ Cấn (Thổ): vững vàng, kiên định, tĩnh lặng như núi; giữ lời hứa.', nha: 'Hợp hướng Tây Nam (Sinh khí), Tây Bắc (Thiên y), Tây (Diên niên), Đông Bắc (Phục vị).', tranh: 'Hạn chế Đông Nam, Bắc, Nam, Đông.' },
  'Đoài': { y: 'Quẻ Đoài (Kim): vui vẻ, duyên dáng, giao tiếp khéo, dễ gần.', nha: 'Hợp hướng Tây Bắc (Sinh khí), Tây Nam (Thiên y), Đông Bắc (Diên niên), Tây (Phục vị).', tranh: 'Hạn chế Đông, Nam, Đông Nam, Bắc.' }
};
window.HM.CUNG_PHI_LUU_Y = 'Hướng nhà / hướng bàn làm việc chỉ nên cân nhắc khi bạn có điều kiện chọn. Quan trọng hơn hướng là ánh sáng, thông thoáng, gọn gàng và đủ yên tĩnh để ngủ.';

window.HM.HOANG_DAO = {
  'Bạch Dương': { tinh: 'Nhanh, thẳng, dám làm. Nhiệt huyết, thích dẫn đầu.', doi: 'Ngoài đời, bạn muốn việc xong ngay, ghét chờ đợi. Cãi nhau nhanh và quên cũng nhanh. Dễ bỏ giữa chừng khi hết hào hứng.', khuyen: 'Chia việc lớn thành chặng ngắn; tập hít thở trước khi trả lời lúc nóng.' },
  'Kim Ngưu': { tinh: 'Kiên định, thực tế, yêu cái đẹp và sự ổn định.', doi: 'Bạn thích nhà cửa ấm áp, bữa ăn ngon, tiền bạc chắc chắn. Khi đã quyết thì khó đổi, dễ bị coi là bướng.', khuyen: 'Cho bản thân thử những thay đổi nhỏ; cẩn thận quá gắn bó với tiện nghi.' },
  'Song Tử': { tinh: 'Thông minh, nhanh nhẹn, hay chữ, tò mò.', doi: 'Bạn nói chuyện giỏi, nhiều ý tưởng, nhiều mối quan hệ. Hay thay đổi ý kiến, dễ phân tán.', khuyen: 'Chọn 1 mục tiêu chính mỗi quý; dành thời gian tĩnh để kiểm tra cảm xúc thật.' },
  'Cự Giải': { tinh: 'Nhạy cảm, tình cảm, gắn bó gia đình.', doi: 'Nhà là nơi an toàn nhất. Bạn nhớ rất lâu những lời tổn thương, hay khép lại khi buồn.', khuyen: 'Nói ra điều mình cảm thấy thay vì chờ người khác đoán.' },
  'Sư Tử': { tinh: 'Tự tin, hào phóng, thích tỏa sáng và được ghi nhận.', doi: 'Bạn là người đứng ra tổ chức, bảo vệ người thân. Cần được khen thật lòng; bị phớt lờ sẽ rất tổn thương.', khuyen: 'Trao sân khấu cho người khác đôi lúc; xin lời khen khi cần, đừng im lặng giận.' },
  'Xử Nữ': { tinh: 'Tỉ mỉ, thực tế, chăm chỉ, hay phân tích.', doi: 'Bạn để ý chi tiết người khác bỏ sót, thích sắp xếp, hay lo xa. Tự đòi hỏi bản thân rất cao.', khuyen: 'Chấp nhận "đủ tốt"; mỗi ngày làm 1 điều chỉ vì vui.' },
  'Thiên Bình': { tinh: 'Hài hòa, công bằng, thích cái đẹp và các mối quan hệ.', doi: 'Bạn tế nhị, khéo xử, ghét mâu thuẫn. Lưỡng lự khi chọn, hay nhường để yên.', khuyen: 'Đặt thời hạn cho quyết định và thực hành nói "mình muốn…".' },
  'Bọ Cạp': { tinh: 'Mạnh mẽ, sâu sắc, trực giác sắc bén, trung thành.', doi: 'Bạn cảm xúc mãnh liệt nhưng kín đáo. Khó tin người, một khi tin thì rất mực. Có thể ghen và nhớ lâu.', khuyen: 'Tập tin người từng chút, nói ra nỗi bất an thay vì thử lòng.' },
  'Nhân Mã': { tinh: 'Lạc quan, yêu tự do, thích học hỏi và khám phá.', doi: 'Bạn thẳng thắn, vui tính, thích đi xa. Hay nói quá và khó cam kết, dễ bị coi là vô tâm.', khuyen: 'Giữ lời hứa nhỏ; nghe hết trước khi nhận xét.' },
  'Ma Kết': { tinh: 'Kỷ luật, tham vọng, trách nhiệm và kiên nhẫn.', doi: 'Bạn làm việc nghiêm túc, kế hoạch dài hạn, ít than. Dễ nghiêm khắc với bản thân, kém thư giãn.', khuyen: 'Đặt giờ nghỉ cố định, cho bản thân thưởng khi đạt mốc.' },
  'Bảo Bình': { tinh: 'Độc lập, sáng tạo, thích điều khác biệt và có lý tưởng.', doi: 'Bạn thích tự do tư duy, quan hệ rộng nhưng giữ khoảng cách. Dễ bị coi là lạnh lùng.', khuyen: 'Cho người thân biết bạn quý họ bằng những điều rất cụ thể.' },
  'Song Ngư': { tinh: 'Giàu cảm xúc, mơ mộng, nghệ sĩ, thấu cảm.', doi: 'Bạn nhạy với nỗi buồn người khác, dễ mơ tưởng và né thực tế. Dễ bị lợi dụng vì mềm lòng.', khuyen: 'Có một người bạn thực tế để cân nhắc; ghi chép kế hoạch cụ thể.' }
};

window.HM.QUAN_HE_HANH = {
  dong: 'Số Đường đời và bản mệnh cùng hành. Tính cách và hướng đi nhất quán: ít giằng xé nhưng dễ thiên lệch nếu không cân bằng.',
  a_sinh_b: 'Hành của Đường đời sinh cho bản mệnh. Hướng đi nuôi dưỡng bản chất của bạn: bạn dễ thấy tự nhiên khi theo đuổi sứ mệnh.',
  b_sinh_a: 'Bản mệnh sinh cho hành của Đường đời. Bản chất của bạn nâng đỡ sứ mệnh; nhưng bạn có thể thấy mình cho đi nhiều.',
  a_khac_b: 'Hành của Đường đời khắc bản mệnh. Con đường bạn chọn đôi lúc thử thách bản chất: có giằng xé nhưng cũng trưởng thành mạnh.',
  b_khac_a: 'Bản mệnh khắc hành của Đường đời. Bản năng đôi khi kìm hãm mục tiêu lớn; cần chủ động đổi cách nghĩ để không tự cản mình.'
};

window.HM.TIEP_THEO = [
  ['Thần số học', 'Soi qua họ tên và ngày sinh. Đây là lớp "tính cách, bài học, năng lực" mà bạn mang theo từ lúc chào đời. Phương pháp Pythagoras: mỗi chữ cái và mỗi chữ số quy về 1–9 (và các số chủ đạo 11, 22, 33).'],
  ['Tử vi – Can Chi', 'Dựa trên lịch âm và 60 Hoa Giáp. Bản mệnh nạp âm, con giáp, cung phi bát trạch, sao hạn và Thái Tuế. Đây là lớp "bối cảnh, nhịp năm, hướng thuận" theo văn hóa Á Đông.'],
  ['Chiêm tinh', 'Cung Mặt Trời cho biết nguồn sáng cá tính. Nó không thể thay thế bản đồ sao đầy đủ (cần giờ và nơi sinh), nhưng đủ để hiểu phong cách cơ bản.']
];

window.HM.FAQ = [
  ['Mình không biết giờ sinh có xem được không?', 'Được. Thần số học, cung hoàng đạo, con giáp, nạp âm, cung phi, sao hạn đều chỉ cần ngày sinh. Giờ sinh chỉ giúp thêm trụ giờ trong Tứ trụ.'],
  ['Nên dùng ngày sinh trên giấy tờ hay ngày sinh thật?', 'Hãy dùng ngày sinh thật (dương lịch). Nếu khác giấy tờ, bạn có thể tra cả hai để so sánh. Thần số học dùng tên khai sinh, hãy nhập đúng như giấy khai sinh.'],
  ['Kết quả có quyết định số phận của mình không?', 'Không. Đây là bản đồ gợi mở để bạn hiểu mình và chọn cách sống tốt hơn. Kết quả không thay thế tư vấn y tế, tài chính hoặc pháp lý.'],
  ['Vì sao mình thấy khác với trang tra cứu khác?', 'Mỗi nơi có thể dùng cách quy đổi khác nhau (ví dụ cách coi chữ Y, hay cắt năm âm lịch ở Tết hay Lập Xuân). Hiểu Mệnh dùng năm âm lịch cho con giáp, nạp âm, cung phi, sao hạn và dùng tiết khí cho Tứ trụ.'],
  ['Mình có bị lưu dữ liệu không?', 'Họ tên và ngày sinh chỉ lưu trên máy của bạn để lần sau mở lại không phải nhập lại. Mình không gửi chúng đi đâu.'],
  ['Sao hạn, Thái Tuế có đáng sợ không?', 'Đó là quan niệm dân gian dùng như lời nhắc cẩn trọng. Quan trọng nhất là cách bạn sống: giữ sức khỏe, giữ tiền, giữ lời nói.']
];
