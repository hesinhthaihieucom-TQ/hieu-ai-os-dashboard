/* Hiểu Mệnh — nội dung Bản đồ thần số học: ý nghĩa từng số trong biểu đồ, tương hợp các số. Chỉ là chữ. */
(function () {
  'use strict';
  var HM = window.HM = window.HM || {};
  var BD = HM.BD = {};

  /* số xuất hiện trong ngày sinh + tên: 1-2 lần là vừa đủ, 3 lần trở lên là nhiều, vắng là thiếu */
  BD.NUM = {
    1: { ten: 'Cá tính, tự lập', co: 'Bạn có chính kiến, dám nói và dám làm một mình.', nhieu: 'Quá nhiều số 1: bạn dễ cứng đầu, thích điều khiển và khó nhờ người khác giúp.', thieu: 'Thiếu số 1: bạn ngại nói ý mình, hay chờ người khác quyết rồi mới theo. Mỗi ngày tập nói một ý kiến rõ ràng.' },
    2: { ten: 'Nhạy cảm, hợp tác', co: 'Bạn biết lắng nghe và cảm được người khác đang nghĩ gì.', nhieu: 'Quá nhiều số 2: bạn dễ nhạy cảm quá mức, hay tự ái và ôm cảm xúc của người khác.', thieu: 'Thiếu số 2: bạn hay hấp tấp, ít để ý cảm xúc người đối diện. Tập hỏi người ta thấy thế nào trước khi chốt.' },
    3: { ten: 'Sáng tạo, thể hiện', co: 'Bạn nói chuyện cuốn, có óc hài hước và nhiều ý tưởng.', nhieu: 'Quá nhiều số 3: bạn nói nhiều, phân tán và hay phóng đại.', thieu: 'Thiếu số 3: bạn ngại thể hiện cảm xúc và ý tưởng. Viết nhật ký, nói về mình nhiều hơn sẽ mở được phần này.' },
    4: { ten: 'Kỷ luật, thực tế', co: 'Bạn làm việc có phương pháp, đáng tin và làm đến nơi đến chốn.', nhieu: 'Quá nhiều số 4: bạn cứng nhắc, cầu toàn và khó thích nghi khi kế hoạch đổi.', thieu: 'Thiếu số 4: bạn hay làm việc theo hứng, thiếu quy trình. Lập danh sách và giờ giấc cố định sẽ giúp bạn nhiều.' },
    5: { ten: 'Tự do, thay đổi', co: 'Bạn linh hoạt, thích thử cái mới và thích nghi nhanh.', nhieu: 'Quá nhiều số 5: bạn hay chán, bốc đồng và khó giữ cam kết dài.', thieu: 'Thiếu số 5: bạn ngại thay đổi và thích ở trong vùng quen. Mỗi tháng thử một điều mới nhỏ.' },
    6: { ten: 'Yêu thương, trách nhiệm', co: 'Bạn chăm lo người thân và coi trọng gia đình, sự hài hòa.', nhieu: 'Quá nhiều số 6: bạn ôm việc của người khác, kỳ vọng cao và hay hy sinh rồi ấm ức.', thieu: 'Thiếu số 6: bạn khó đặt tình cảm gia đình lên cao. Chủ động hỏi thăm và có mặt sẽ bồi đắp phần này.' },
    7: { ten: 'Phân tích, nội tâm', co: 'Bạn thích tìm hiểu sâu, có trực giác và cần khoảng riêng để nghĩ.', nhieu: 'Quá nhiều số 7: bạn khép kín, hay nghi ngờ và xa cách với người xung quanh.', thieu: 'Thiếu số 7: bạn ít khi dừng lại để suy ngẫm. Mỗi ngày dành mười phút yên tĩnh để nghe chính mình.' },
    8: { ten: 'Tiền bạc, quyền lực', co: 'Bạn có tư duy quản lý và nhìn ra cơ hội kiếm tiền.', nhieu: 'Quá nhiều số 8: bạn quá coi trọng thành tích và tiền, dễ thành người kiểm soát.', thieu: 'Thiếu số 8: bạn hay ngại nói chuyện tiền và khó đòi giá trị của mình. Học đặt giá và nói không.' },
    9: { ten: 'Nhân ái, nhìn rộng', co: 'Bạn rộng lượng, nhìn xa và muốn đóng góp cho người khác.', nhieu: 'Quá nhiều số 9: bạn dễ mệt vì gánh chuyện thiên hạ và khó buông cái cũ.', thieu: 'Thiếu số 9: bạn hay nghĩ cho mình trước. Làm việc giúp người không đòi lại sẽ bồi đắp phần này.' }
  };

  /* tương hợp giữa hai số gốc: h = hợp, x = dễ xung, còn lại là bình thường */
  BD.PAIR = { 1: { h: [3, 5, 9], x: [4, 8] }, 2: { h: [4, 6, 8], x: [5, 9] }, 3: { h: [1, 5, 6, 9], x: [4, 7] }, 4: { h: [2, 6, 8], x: [1, 3, 5, 9] }, 5: { h: [1, 3, 7], x: [2, 4, 6] }, 6: { h: [2, 3, 4, 9], x: [5, 7] }, 7: { h: [5, 9], x: [3, 6, 8] }, 8: { h: [2, 4, 6], x: [1, 7] }, 9: { h: [1, 3, 6, 7], x: [2, 4, 8] } };
  BD.LOVE = {
    1: { tinh: 'Yêu thẳng, chủ động, cần người tôn trọng sự độc lập của mình.', an: 'Làm ăn một mình hoặc làm trưởng nhóm thì mạnh. Chia việc rõ, chia quyền rõ.' },
    2: { tinh: 'Yêu dịu dàng, nhạy cảm, cần cảm giác được lắng nghe.', an: 'Hợp làm cặp, làm đối tác. Cần người chủ động chốt, nhớ nói ra điều mình muốn.' },
    3: { tinh: 'Yêu vui, nói nhiều, cần người cùng cười và cùng chơi.', an: 'Hợp việc cần giao tiếp. Cần người lo chi tiết và giấy tờ cùng.' },
    4: { tinh: 'Yêu bằng việc làm, trung thành, cần sự ổn định.', an: 'Là người giữ hệ thống chạy trơn. Cần học đón nhận thay đổi từ đối tác.' },
    5: { tinh: 'Yêu tự do, thích mới, sợ bị ràng buộc.', an: 'Hợp việc đa dạng, đi nhiều. Cần đối tác giữ giúp phần giấy tờ và cam kết.' },
    6: { tinh: 'Yêu chăm sóc, trách nhiệm, muốn dựng một mái ấm.', an: 'Hợp việc gắn với người và gia đình. Tránh ôm việc thay cả nhóm.' },
    7: { tinh: 'Yêu kín đáo, sâu, cần không gian riêng và sự thật lòng.', an: 'Hợp việc chuyên môn sâu. Cần đối tác lo phần giao thiệp.' },
    8: { tinh: 'Yêu mạnh, che chở bằng vật chất, cần người ngang tầm.', an: 'Hợp làm chủ, quản lý, kinh doanh. Cẩn thận biến quan hệ thành mua bán.' },
    9: { tinh: 'Yêu rộng lượng, lý tưởng, dễ cho đi nhiều hơn nhận.', an: 'Hợp việc có ý nghĩa với cộng đồng. Cần đối tác nhắc giữ lợi ích của mình.' }
  };
  BD.REL = {
    h: 'Hai số này đi cùng một nhịp và bổ sung cho nhau, nên ở cạnh nhau thường thấy dễ chịu và tiến nhanh.',
    x: 'Hai số này khác nhịp, hay hiểu nhầm ý nhau. Không phải là không hợp được, chỉ cần nói thẳng và tôn trọng cách làm của nhau.',
    b: 'Hai số này không bổ sung mạnh cũng không xung đột, nên chất lượng quan hệ phụ thuộc vào mức hiểu và cố gắng của hai người.'
  };
  BD.PHONE = {
    h: 'Con số này hợp với năng lượng của bạn: dùng làm số điện thoại, số nhà hoặc biển số thường tạo cảm giác thuận.',
    x: 'Con số này khác nhịp với bạn. Dùng cũng được, nhưng bạn có thể thấy hơi căng hoặc phải nỗ lực hơn. Nếu được chọn, bạn có thể cân nhắc số khác.',
    b: 'Con số này trung tính với bạn: không giúp mạnh cũng không cản trở.'
  };
})();
