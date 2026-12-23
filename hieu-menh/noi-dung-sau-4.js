/* Hiểu Mệnh — đọc sâu: 10 nhật chủ (HM.SAU.NHAT_CHU: viec, tien, honnhan, yeu) và 8 cung phi (HM.SAU.CUNG_PHI). */
(function () {
  var H = (window.HM = window.HM || {});
  H.SAU = H.SAU || { SO: {} };
  H.SAU.NHAT_CHU = {
    'Giáp': {
      viec: 'Ở công sở, bạn là người đứng mũi chịu sào: thấy chỗ trống thì bước vào, thấy việc không ai nhận thì nhận. Bạn hợp vai trò dẫn dắt, lập quy trình, gây dựng nền cho nhóm. Điều dễ gây hiểu lầm là cách nói thẳng trong họp liên phòng, khiến đồng nghiệp tự ái dù ý bạn tốt. Hãy thêm một câu mở như "mình đề xuất vậy vì…" và để người khác góp ý cho phần của họ.',
      tien: 'Bạn thích xây nền bền vững: một công việc có lộ trình, một tài sản tăng dần. Lướt sóng ngắn hạn không hợp với tính cách. Tiền đến theo năm tháng, khi bạn có chức danh hoặc uy tín. Một điểm cần để ý là bạn dễ nhận trách nhiệm tài chính cho người khác vì thấy mình nên làm vậy.',
      honnhan: 'Trong hôn nhân, bạn bao bọc, nói thẳng nghĩ thật, muốn gia đình có nền nếp. Người bạn đời có thể thấy bạn hơi "gia trưởng" khi bạn quyết nhanh. Hãy hỏi ý kiến trước khi chốt các việc chung và công nhận điều họ đã gánh.',
      yeu: 'Mặt yếu của cây lớn là cứng: khi đối đầu mà không chịu uốn thì dễ gãy. Tự trọng cao khiến bạn khó xin lỗi trước. Hãy tập mềm ở cách nói và chia việc cho người khác thay vì tự gánh hết.'
    },
    'Ất': {
      viec: 'Bạn mềm mỏng, khéo léo, giỏi làm cầu nối. Ở công sở, bạn hợp những vai trò cần thương lượng, chăm sóc khách hàng, phối hợp nhiều bên. Bạn đạt kết quả bằng sự kiên trì chứ không bằng đối đầu. Điểm cần chú ý là bạn nhún nhường quá mức, để người khác lấy phần công. Hãy ghi lại và nói ra phần đóng góp của mình.',
      tien: 'Tiền đến qua các mối quan hệ và sự bền bỉ. Bạn thích những nguồn thu nhỏ nhưng ổn định, và ít liều. Bạn nên có người hướng dẫn tài chính đáng tin để không bị người thân nhờ vả quá nhiều.',
      honnhan: 'Bạn chiều và thấu hiểu, giữ hòa khí. Điều cần để ý là đừng im lặng quá lâu: nói sớm một điều làm mình không thoải mái giúp quan hệ nhẹ hơn nhiều so với để dồn.',
      yeu: 'Giống dây leo cần giá đỡ: bạn dễ lệ thuộc vào người mạnh hơn, và khó từ chối. Hãy dựng cho mình một nguồn thu và một vòng bạn bè độc lập, để lựa chọn của bạn luôn tự do.'
    },
    'Bính': {
      viec: 'Bạn như mặt trời: nhiệt huyết, cởi mở, dễ khơi dậy năng lượng trong nhóm. Hợp truyền thông, bán hàng, đào tạo, quản lý đội ngũ, bất cứ vai trò nào cần sức hút. Điểm cần cẩn trọng là bạn dễ hứa nhiều hơn khả năng. Hãy ghi lại các cam kết và kiểm tra lại mỗi tuần.',
      tien: 'Bạn kiếm tiền nhanh khi làm điều mình hào hứng, và chi cũng rộng. Thói quen nên có là tách ngay một phần thu nhập vào quỹ cố định, để phần còn lại bạn tiêu thoải mái mà không áy náy.',
      honnhan: 'Bạn ấm áp, hào phóng, thích tạo không khí vui trong nhà. Người kia đôi khi thấy mình bị lu mờ cạnh bạn. Hãy chủ động hỏi ý và dành sân khấu cho họ.',
      yeu: 'Nóng vội và dễ tự ái khi không được ghi nhận. Mặt trời cũng cần nghỉ: hãy dành thời gian yên tĩnh để nạp lại và học nói điều mình cần bằng giọng bình tĩnh.'
    },
    'Đinh': {
      viec: 'Bạn như ngọn đèn: sáng vừa đủ, tinh tế, giỏi soi ra chi tiết người khác bỏ sót. Hợp công việc cần sự tỉ mỉ và chiều sâu: nghiên cứu, thiết kế, giảng dạy, tư vấn, nghề thủ công. Bạn làm rất tốt khi được tin tưởng và cho không gian yên tĩnh. Hãy nói rõ khi bạn cần thời gian tập trung.',
      tien: 'Thu nhập của bạn đến từ chuyên môn và sự tin cậy, thường ổn định hơn là đột biến. Bạn chi cho điều có ý nghĩa hoặc đẹp đẽ. Hãy đặt ngân sách cho "thứ làm mình vui" để không phải chi theo cảm xúc buồn.',
      honnhan: 'Bạn sâu sắc và giàu cảm xúc, muốn sự thấu hiểu hơn là ồn ào. Có lúc bạn giữ trong lòng quá lâu rồi bùng ra. Hãy tập nói từ sớm, ngắn, đúng chuyện.',
      yeu: 'Ngọn đèn nhỏ dễ bị gió làm tắt: bạn nhạy với lời phê bình và môi trường căng thẳng. Hãy chọn nơi làm việc và người đồng hành biết trân trọng sự tinh tế, và tạo một nghi thức nghỉ cuối ngày.'
    },
    'Mậu': {
      viec: 'Bạn là núi đồi: vững, đáng tin, người ta tựa vào bạn. Hợp quản lý, tài chính, xây dựng, vận hành, các vai trò cần ổn định. Bạn ít thay đổi nhanh nên người ngoài thấy chậm. Khi cần đổi hướng, hãy tự đặt ngày thử nghiệm nhỏ để giảm cảm giác "mất kiểm soát".',
      tien: 'Bạn tích lũy chắc, thích tài sản hữu hình như nhà đất. Dòng tiền ít đột biến. Rủi ro là bỏ lỡ cơ hội vì quá thận trọng; hãy cho phép một phần nhỏ vốn thử cơ hội mới.',
      honnhan: 'Bạn chung thủy, trách nhiệm, là điểm tựa của gia đình. Cái thiếu có thể là sự lãng mạn thể hiện bằng lời. Một câu cảm ơn mỗi ngày làm quan hệ ấm lên rất nhiều.',
      yeu: 'Cứng và chậm bắt nhịp là điểm yếu của đất núi. Khi bị ép đổi nhanh bạn dễ bướng. Hãy hỏi mình "điều gì thật sự cần giữ, điều gì có thể thay" trước khi phản ứng.'
    },
    'Kỷ': {
      viec: 'Bạn như đất ruộng: nuôi dưỡng, kiên nhẫn, khéo vun xới. Hợp chăm sóc, giáo dục, nhân sự, hành chính, nghề cần sự tỉ mỉ và tinh thần phục vụ. Bạn làm việc tốt khi có sự rõ ràng và quan hệ ấm. Hãy học nói "không" khi nhận quá nhiều việc.',
      tien: 'Bạn tiết kiệm, biết tính toán, tích lũy đều. Cần tránh cho vay không điều kiện hoặc chịu thiệt vì ngại nói. Hãy ghi rõ các thỏa thuận tiền bạc, kể cả với người thân.',
      honnhan: 'Bạn chu đáo, lo cho gia đình từng chi tiết nhỏ. Dễ mệt vì ôm hết và nuôi oán thầm. Hãy nói nhu cầu bằng lời và chia việc rõ ràng.',
      yeu: 'Lo nghĩ nhiều, nhạy với đánh giá của người khác, dễ thiếu tự tin. Hãy ghi lại những việc đã làm tốt mỗi tuần để nhìn rõ giá trị của mình.'
    },
    'Canh': {
      viec: 'Bạn như thanh sắt, kiếm chưa mài: dứt khoát, thẳng, có tinh thần kỷ luật và tiêu chuẩn cao. Hợp pháp lý, kỹ thuật, quân đội, tài chính, quản trị vận hành, việc cần phán đoán nhanh. Cách nói thẳng có thể khiến người khác thấy bạn lạnh. Hãy nói lý do và ghi nhận điểm đúng của họ trước khi sửa.',
      tien: 'Bạn kiếm tiền bằng năng lực và quyết đoán, ít dựa vào may. Bạn có xu hướng chi mạnh cho thứ mình tin là đúng. Hãy có quy tắc dừng lỗ và dừng chi để không bị cuốn theo cảm giác "mình đúng".',
      honnhan: 'Bạn bảo vệ và chung thủy, nhưng nói chuyện như báo cáo. Người kia cần nghe cảm xúc. Thử bắt đầu câu bằng "mình thấy" thay vì "đúng là".',
      yeu: 'Cứng, sắc, dễ làm đau người khác dù không có ý. Cần được rèn bằng thử thách mới bền. Hãy dành thời gian cho những hoạt động mềm như đi dạo, nghe nhạc để giữ cân bằng.'
    },
    'Tân': {
      viec: 'Bạn như viên ngọc, đồ trang sức: tinh tế, có gu, để ý thẩm mỹ và chất lượng. Hợp thiết kế, thời trang, dịch vụ cao cấp, thẩm định, truyền thông hình ảnh. Bạn khó chịu với sự cẩu thả và dễ bị tổn thương bởi lời chê. Hãy tách đánh giá công việc khỏi đánh giá con người mình.',
      tien: 'Bạn chi cho chất lượng và vẻ đẹp, thu nhập tốt khi làm đúng sở trường. Cần tránh chi để chứng minh giá trị bản thân. Đặt ngân sách cho gu của mình và để phần còn lại vào quỹ.',
      honnhan: 'Bạn lãng mạn, tinh tế, coi trọng nghi thức. Dễ giận khi bị coi nhẹ. Hãy nói điều mình cần bằng một câu cụ thể thay vì chờ người kia nhận ra.',
      yeu: 'Nhạy cảm và sợ trầy xước: một lời nói nặng có thể ám ảnh bạn lâu. Hãy xây vòng bạn bè nhẹ nhàng, và tập xem lời phê bình như thông tin chứ không phải phán xét.'
    },
    'Nhâm': {
      viec: 'Bạn như sông lớn: linh hoạt, tầm nhìn rộng, thích sự thay đổi và thử thách mới. Hợp thương mại, logistics, kinh doanh, công nghệ, truyền thông, mọi việc cần xoay chuyển và kết nối. Bạn dễ nhàm khi việc lặp lại. Hãy chọn một "dòng chảy chính" và để các dự án phụ là nhánh.',
      tien: 'Tiền đến theo dòng: có đợt dâng, có đợt cạn. Bạn dám đầu tư nhưng cũng dễ chi theo hứng. Hãy tạo một hồ chứa (quỹ dự phòng sáu tháng) để dòng tiền lên xuống không làm bạn hoảng.',
      honnhan: 'Bạn phóng khoáng, cởi mở, cần tự do trong quan hệ. Nếu người kia cần sự gắn bó chặt, hãy thống nhất những thời điểm bạn chắc chắn có mặt.',
      yeu: 'Thiếu bờ thì nước tràn: bạn dễ phân tán, khó hoàn thành. Cần có kỷ luật mềm, như mục tiêu hằng tuần và người cùng đồng hành kiểm tra tiến độ.'
    },
    'Quý': {
      viec: 'Bạn như mưa, sương: nhạy, thấm, có trực giác. Hợp nghiên cứu, viết, nghệ thuật, tư vấn, tâm lý, những việc cần sự tinh tế và chiều sâu. Bạn có thể làm việc rất tốt một mình. Hãy chủ động chia sẻ ý tưởng, vì sự im lặng đôi khi bị hiểu là thiếu ý kiến.',
      tien: 'Bạn thích sự an toàn và thường dè dặt với tiền. Thu nhập ổn khi bạn có chuyên môn rõ. Nên có người đồng hành về tài chính để cùng đưa ra quyết định, vì cảm xúc dễ ảnh hưởng đến lựa chọn.',
      honnhan: 'Bạn dịu dàng, thấu hiểu, hay giữ cảm xúc kín. Người kia có thể không biết bạn đang buồn. Hãy tập một câu ngắn: "hôm nay mình hơi nặng lòng, bạn ngồi với mình một lát nhé".',
      yeu: 'Dễ lo, dễ thấm cảm xúc người khác và mệt. Cần giờ yên tĩnh, ngủ đủ, tiếp xúc với thiên nhiên và hạn chế tiếp nhận quá nhiều tin tức tiêu cực.'
    }
  };
  H.SAU.CUNG_PHI = {
    'Khảm': 'Cung Khảm thuộc Thủy, hợp với không gian có chiều sâu và yên tĩnh. Giường nên đặt đầu về một trong bốn hướng tốt của cung để giấc ngủ sâu hơn; bàn làm việc nên nhìn về Đông Nam hoặc Đông để tư duy rõ ràng. Khu bếp và nhà vệ sinh nên ở các hướng xấu để "đè" khí xấu. Nếu nhà không thể sắp xếp lại, hãy ưu tiên đúng hai việc quan trọng nhất: hướng đầu giường và hướng nhìn của bàn làm việc.',
    'Ly': 'Cung Ly thuộc Hỏa, hợp không gian sáng, thoáng, có ánh sáng tự nhiên. Bàn làm việc nên đón ánh sáng và nhìn về hướng tốt của cung để nâng tinh thần. Tránh đặt giường sát tường quá tối hoặc nơi ẩm. Khu bếp nên tránh đối diện cửa chính. Với căn hộ nhỏ, hãy dùng rèm sáng, đèn ấm và giữ bàn làm việc gọn để năng lượng của cung phát huy.',
    'Chấn': 'Cung Chấn thuộc Mộc, hợp không gian có sức sống và chuyển động. Hãy đặt cây xanh ở phía Đông hoặc Đông Nam, giữ cửa sổ thông thoáng. Bàn làm việc quay về hướng tốt giúp khởi sự thuận hơn. Hạn chế nhiều đồ kim loại sắc cạnh đối diện giường. Nếu bạn hay bồn chồn, một góc đọc sách yên tĩnh hướng tốt sẽ giúp bạn nghỉ ngơi.',
    'Tốn': 'Cung Tốn thuộc Mộc, hợp không gian mềm mại, có gió và cây. Bàn làm việc hướng tốt, thêm cây và ánh sáng tự nhiên giúp ý tưởng chảy hơn. Giường nên tránh đặt dưới xà ngang hay đối diện gương lớn. Khu nấu ăn gọn gàng, sạch sẽ giúp tài vận và sức khỏe tinh thần. Với người hay lo, hãy giữ phòng ngủ ít đồ điện tử.',
    'Càn': 'Cung Càn thuộc Kim, hợp không gian ngăn nắp, rộng rãi, tông màu sáng hoặc kim. Bàn làm việc nên đặt vững, lưng tựa tường, nhìn về hướng tốt, giúp uy tín và quyết định rõ. Tránh đặt giường dưới cửa sổ lớn hoặc nơi quá ồn. Khu bếp không nên ở ngay trung tâm nhà. Đồ cũ, hỏng nên được dọn thường xuyên để không gian giữ được sự gọn.',
    'Khôn': 'Cung Khôn thuộc Thổ, hợp không gian ấm, ổn định, gần gũi. Phòng ngủ ấm với chăn gối dày, màu đất, đầu giường hướng tốt giúp bạn thấy an tâm. Bàn làm việc nên chắc, lưng có chỗ tựa. Khu nhà bếp là nơi quan trọng, nên sạch và ấm. Đặt vài đồ gốm hoặc đá tự nhiên để tăng cảm giác ổn định.',
    'Cấn': 'Cung Cấn thuộc Thổ, hợp không gian ngăn nắp, tĩnh và có điểm dừng. Góc học tập hoặc làm việc nên yên, ít người qua lại, nhìn về hướng tốt. Tránh để phòng ngủ quá nhiều đồ lộn xộn hoặc nằm cạnh khu ồn. Cầu thang, nhà vệ sinh đặt ở hướng xấu của cung sẽ cân bằng hơn. Một góc đọc sách cố định giúp bạn tập trung.',
    'Đoài': 'Cung Đoài thuộc Kim, hợp không gian vui, có âm nhạc, có người đến thăm. Phòng khách ấm cúng, bàn ăn gần gũi hợp với cung này. Bàn làm việc hướng tốt giúp giao tiếp thuận lợi. Tránh để phòng ngủ có quá nhiều gương đối diện giường. Giữ khu vực sinh hoạt chung gọn gàng, vì bạn có khả năng làm không khí cả nhà tốt lên.'
  };
})();
