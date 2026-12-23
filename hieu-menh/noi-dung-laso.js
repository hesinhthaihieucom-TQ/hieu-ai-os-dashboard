/* Hiểu Mệnh — luận giải lá số Tử Vi: ý nghĩa 12 cung, 14 chính tinh trong từng cung, phụ tinh, tứ hóa.
   Mỗi chính tinh có 12 câu theo thứ tự cung: Mệnh, Phụ Mẫu, Phúc Đức, Điền Trạch, Quan Lộc, Nô Bộc, Thiên Di, Tật Ách, Tài Bạch, Tử Tức, Phu Thê, Huynh Đệ. */
(function () {
  'use strict';
  var HM = window.HM = window.HM || {};
  HM.LASO = {};
  var L = HM.LASO;

  L.CUNG = {
    'Mệnh': { y: 'Chính bạn: tính cách gốc, cách bạn đối diện cuộc đời và điều bạn mang theo từ nhỏ.', hoi: 'Tôi là người thế nào, và điều gì kéo tôi đi?' },
    'Phụ Mẫu': { y: 'Cha mẹ, thầy cô, cấp trên và những người dẫn dắt bạn; cả giấy tờ, bằng cấp, văn bản.', hoi: 'Tôi được dạy dỗ ra sao và quan hệ với bề trên thế nào?' },
    'Phúc Đức': { y: 'Phúc phần để lại, dòng họ, đời sống tinh thần, và cách bạn tự thấy bình yên hay day dứt.', hoi: 'Bên trong tôi có an không, và tôi được phúc từ đâu?' },
    'Điền Trạch': { y: 'Nhà cửa, đất đai, tài sản đứng yên, và cảm giác "có một chỗ để về".', hoi: 'Tôi có giữ được nhà, đất, tổ ấm không?' },
    'Quan Lộc': { y: 'Công danh, nghề nghiệp, cách bạn làm việc và con đường sự nghiệp hợp với mình.', hoi: 'Tôi hợp làm nghề gì, làm thuê hay làm chủ?' },
    'Nô Bộc': { y: 'Bạn bè, đồng nghiệp, nhân viên, người dưới quyền; những mối quan hệ ngang hàng và người giúp việc.', hoi: 'Bạn bè, đồng nghiệp giúp tôi hay làm khổ tôi?' },
    'Thiên Di': { y: 'Bạn khi ra ngoài xã hội, đi xa, môi trường mới; hình ảnh người ngoài nhìn thấy và may rủi ngoài nhà.', hoi: 'Ra ngoài tôi gặp thuận hay gặp trở?' },
    'Tật Ách': { y: 'Sức khỏe, thể trạng, bệnh dễ gặp và kiểu tai ách hay đến; cũng là "điểm yếu cơ thể" của bạn.', hoi: 'Cơ thể tôi yếu chỗ nào, cần giữ gìn gì?' },
    'Tài Bạch': { y: 'Tiền bạc: cách bạn kiếm, cách bạn giữ và cách bạn tiêu.', hoi: 'Tiền đến từ đâu và đi về đâu?' },
    'Tử Tức': { y: 'Con cái, quan hệ với con; cũng là những thứ bạn "sinh ra": dự án, sáng tạo, đầu tư.', hoi: 'Con cái và những điều tôi gây dựng ra sao?' },
    'Phu Thê': { y: 'Hôn nhân và người bạn đời: kiểu người bạn chọn, cách hai người sống với nhau.', hoi: 'Tôi hợp với người thế nào và hôn nhân ra sao?' },
    'Huynh Đệ': { y: 'Anh chị em ruột, bạn thân, người hùn hạp; quan hệ ngang hàng gần gũi nhất.', hoi: 'Anh em, bạn thân nâng đỡ hay kéo tôi?' }
  };

  /* mỗi sao: mo (một câu hình dung), tc (tính cách), tot, chu (điều cần để ý), c = 12 câu theo cung */
  L.SAO = {
    'Tử Vi': {
      mo: 'Đế tinh: tôn quý, thích dẫn dắt, coi trọng thể diện.', hanh: 'Thổ',
      tc: 'Tự trọng cao, có dáng của người đứng đầu. Bạn muốn được tôn trọng, ghét bị coi thường và dễ thấy cô đơn khi phải "ngồi trên cao".',
      tot: 'Có tầm nhìn, giữ chữ tín, dễ được người khác nể và nghe theo.', chu: 'Hay cứng đầu, khó nhận sai trước mặt người khác, ôm hết việc vì không tin ai làm bằng mình.',
      c: [
        'Bạn có tố chất người cầm trịnh: điềm tĩnh, tự trọng, muốn mọi thứ có thứ bậc rõ ràng. Hay bị hiểu là khó gần vì giữ kẽ.',
        'Cha mẹ hoặc cấp trên là người có uy, nề nếp; bạn lớn lên trong khuôn phép, được kỳ vọng cao.',
        'Bên trong bạn luôn muốn "ra dáng". Phúc đến từ danh dự và nề nếp dòng họ, nhưng dễ tự gây áp lực cho mình.',
        'Bạn muốn có nhà đẹp, ra hồn, tài sản đứng tên mình. Thường có nhà đất đáng giá, hoặc được thừa hưởng.',
        'Hợp vị trí quản lý, điều hành, ngành nhà nước, tổ chức lớn. Làm việc cho ra việc, ghét làm qua loa.',
        'Bạn bè, nhân viên có người đáng nể, nhưng đôi khi bạn hơi "bề trên" nên người ta kính hơn là thân.',
        'Ra ngoài được kính trọng, dễ gặp quý nhân. Hợp phát triển xa nhà, nơi có môi trường bài bản.',
        'Cần để ý dạ dày, tiêu hóa, huyết áp do hay nén áp lực và giữ thể diện.',
        'Kiếm tiền theo hướng bài bản, có chức, có vị. Tiêu xài sang, giữ phẩm cách; ít khi dùng cách làm liều.',
        'Con cái có cá tính mạnh, có triển vọng; bạn kỳ vọng nhiều ở con. Các dự án bạn gây dựng thường có tầm.',
        'Người bạn đời có vị thế, tự trọng, hay muốn dẫn dắt. Cần tránh hai người cùng muốn "làm chủ" trong nhà.',
        'Anh chị em có người nổi trội, bạn có thể được nhờ vả hoặc nhờ cậy. Quan hệ kính nhau hơn là chuyện trò thân mật.'
      ]
    },
    'Thiên Cơ': {
      mo: 'Mưu sĩ: nhanh trí, hay tính toán, hay lo xa.', hanh: 'Mộc',
      tc: 'Đầu óc nhanh, học nhanh, thích nghĩ cách. Bạn hay nghĩ trước nghĩ sau, đôi khi nghĩ nhiều đến mức mất ngủ.',
      tot: 'Linh hoạt, thích nghi nhanh, có óc chiến lược và giỏi giải quyết vấn đề bằng cách nghĩ mới.', chu: 'Hay đổi ý, hay lo, dễ bỏ dở khi chán; thông minh nhưng thiếu kiên trì nếu không có mục tiêu.',
      c: [
        'Bạn nhanh nhạy, nhiều ý tưởng, thích học điều mới. Cái khó của bạn là ngừng nghĩ và dám chốt một hướng.',
        'Cha mẹ hoặc thầy cô là người khéo, nhiều ý; bạn học được nhiều nhờ quan sát hơn là lời dạy.',
        'Đầu óc bạn ít khi nghỉ. Phúc đến từ trí tuệ và sự khéo léo, nhưng tâm dễ bất an, lo xa.',
        'Nhà cửa hay đổi: chuyển nhà, sửa nhà, mua đi bán lại. Hợp bất động sản linh hoạt hơn là giữ một chỗ.',
        'Hợp việc cần đầu óc: tư vấn, kế hoạch, công nghệ, giáo dục, truyền thông. Dễ chuyển hướng nghề.',
        'Bạn bè thông minh, nhiều ý; có người giúp bằng lời khuyên hay mưu kế. Hay đổi bạn, đổi nhóm.',
        'Ra ngoài thích nghi tốt, hợp đi nhiều nơi, hợp công việc có di chuyển và gặp nhiều người.',
        'Dễ liên quan thần kinh, mất ngủ, tay chân, gan do suy nghĩ nhiều. Cần ngủ đủ và giảm lo nghĩ.',
        'Tiền đến nhờ đầu óc, mưu kế, nhiều nguồn nhỏ hơn là một nguồn lớn. Cẩn thận tính quá kỹ mà bỏ lỡ.',
        'Con cái thông minh, lanh lợi nhưng hay đổi ý; cần dạy sự kiên trì. Dự án của bạn hay thay đổi hướng.',
        'Người bạn đời thông minh, hay lo, nói chuyện hợp. Dễ có chuyện hai bên suy diễn vì nghĩ quá nhiều.',
        'Anh chị em thông minh, mỗi người một ý; có người ở xa. Hợp tác khi có kế hoạch rõ ràng.'
      ]
    },
    'Thái Dương': {
      mo: 'Mặt trời: nhiệt thành, rộng rãi, hay vì người khác.', hanh: 'Hỏa',
      tc: 'Sáng sủa, thẳng thắn, thích giúp đỡ và được ghi nhận. Bạn cho đi nhiều, nhưng cũng cần được thấy giá trị của mình.',
      tot: 'Hào phóng, quang minh, có sức lan tỏa, hợp việc công khai, đứng trước đám đông.', chu: 'Hay gánh việc người khác, làm nhiều mà ít được nhận; dễ nóng, dễ mệt vì cho đi hết.',
      c: [
        'Bạn nhiệt tình, thẳng thắn, ánh lên khi được làm điều có ích. Cần học cách giữ lại năng lượng cho mình.',
        'Cha (hoặc người thầy, sếp là nam giới) có ảnh hưởng lớn; bạn được nâng đỡ nhưng cũng chịu kỳ vọng.',
        'Phúc đến từ việc cho đi và sống ngay thẳng. Tâm sáng, ít để bụng, nhưng dễ kiệt sức vì lo cho người khác.',
        'Nhà cửa sáng, rộng, hướng tốt thì hợp. Có thể giữ nhà đất qua cha hoặc dòng nam.',
        'Hợp công việc công khai: giảng dạy, truyền thông, quản lý, chính quyền, dịch vụ. Danh tiếng đi theo việc bạn làm.',
        'Bạn bè, đồng nghiệp quý bạn vì sự rộng rãi, nhưng cũng có người nhờ vả nhiều, ít đáp lại.',
        'Ra ngoài được mến, dễ gây thiện cảm; càng ở môi trường rộng, đông người càng tỏa sáng.',
        'Chú ý mắt, tim, huyết áp, đầu; dễ nóng trong người và mệt do làm quá sức.',
        'Kiếm tiền từ danh tiếng, công khai, dịch vụ; tiêu thoải mái cho người khác. Tiền đến rồi đi nếu không tích lũy.',
        'Con cái thông minh, sáng sủa, hay được mến. Bạn tận tâm với con, đôi khi can thiệp nhiều.',
        'Người bạn đời hào phóng, nhiệt thành, hay lo cho gia đình. Cần để ý ai đó hy sinh nhiều mà không nói ra.',
        'Anh chị em ấm áp, có người đứng ra gánh việc nhà. Bạn hay là người giúp, đôi khi bị lợi dụng lòng tốt.'
      ]
    },
    'Vũ Khúc': {
      mo: 'Tài tinh: cứng cỏi, kỷ luật, gắn với tiền bạc và hành động.', hanh: 'Kim',
      tc: 'Thẳng, dứt khoát, ít nói lời hoa mỹ. Bạn tin vào việc làm hơn lời nói, và coi tiền, kết quả là thước đo rõ ràng.',
      tot: 'Kỷ luật, quyết đoán, có đầu óc tài chính, làm việc là làm đến nơi đến chốn.', chu: 'Khô khan, cứng, hay ít bày tỏ tình cảm; dễ cô độc vì quá thực tế và ôm việc một mình.',
      c: [
        'Bạn thực tế, quyết đoán, làm gì nghiêm túc. Người thân phải đọc tình cảm của bạn qua việc làm chứ ít qua lời nói.',
        'Cha mẹ nghiêm, thực tế, coi trọng việc làm ăn; bạn sớm có ý thức tự lập và lo tiền.',
        'Tâm hay nghĩ đến trách nhiệm, tiền nong và việc phải làm. Phúc đến từ siêng năng, nhưng ít khi thấy mình được nghỉ.',
        'Bạn có đầu óc tích lũy tài sản cố định; nhà đất là mục tiêu lâu dài, mua được nhờ tự thân.',
        'Hợp tài chính, kế toán, ngân hàng, kỹ thuật, quân đội, kinh doanh có kỷ luật. Công việc đòi hỏi kết quả đo được.',
        'Bạn bè, nhân viên ít nhưng chắc; bạn đòi hỏi cao nên có người ngại. Hay chọn người làm được việc.',
        'Ra ngoài làm việc, kiếm tiền thuận; hợp công việc ở nơi xa, có tính cạnh tranh.',
        'Chú ý phổi, hô hấp, da, xương khớp, vết thương do dụng cụ; dễ chấn thương khi làm việc quá sức.',
        'Kiếm tiền bằng sức làm và kỷ luật; tiết kiệm, tính toán kỹ. Có số làm tài chính, nhưng ít khi chịu "ăn chơi".',
        'Con cái có cá tính mạnh, thực tế. Bạn nghiêm với con; dự án của bạn đi theo hướng chắc chắn, từng bước.',
        'Người bạn đời mạnh mẽ, thực tế, hay lo kinh tế gia đình. Cần để ý cứng quá thì khó mềm lòng, dễ lạnh.',
        'Anh chị em ít nói chuyện tình cảm nhưng sẵn sàng giúp bằng tiền, việc. Hợp tác làm ăn cần minh bạch rõ ràng.'
      ]
    },
    'Thiên Đồng': {
      mo: 'Phúc tinh: hiền hòa, thích bình yên, tâm còn trẻ con.', hanh: 'Thủy',
      tc: 'Dễ chịu, mềm, ít muốn tranh giành. Bạn thích cuộc sống thoải mái, nhiều niềm vui nhỏ, và có phần ngại xung đột.',
      tot: 'Hiền, dễ gần, biết hưởng, có phúc nhờ người; vượt khó bằng sự nhẹ nhàng.', chu: 'Hay ỷ lại, dễ trì hoãn, ngại va chạm nên để chuyện kéo dài; thiếu động lực khi không bị thúc.',
      c: [
        'Bạn hiền, dễ thương, thích bình yên. Điều cần học là dám nói "không" và tự tạo động lực cho mình.',
        'Cha mẹ hiền, thương con; bạn lớn lên trong sự che chở, dễ giữ tính trẻ con khi lớn.',
        'Phúc dày nhờ tính hiền; tâm khá nhẹ, biết hưởng. Cái khó là lười thay đổi khi mọi thứ vừa đủ.',
        'Nhà cửa ấm cúng, thoải mái; hợp có tổ ấm, thích ở nhà. Có thể được cha mẹ hỗ trợ nhà đất.',
        'Hợp công việc ít áp lực, dịch vụ, giáo dục, chăm sóc, nghệ thuật. Làm chủ khó hơn làm trong môi trường hòa hợp.',
        'Bạn bè hiền, dễ hòa đồng; có người giúp nhẹ nhàng. Hay mềm lòng nên bị nhờ vả.',
        'Ra ngoài dễ chịu, hợp đi chơi, đi du lịch, môi trường vui. Ít khi gặp xung đột lớn.',
        'Chú ý thận, bàng quang, tiêu hóa, bệnh do ăn uống và lười vận động; stress nhẹ nhưng kéo dài.',
        'Tiền đến vừa đủ, ổn định; không đặt nặng chuyện giàu lớn. Dễ chi cho ăn uống, hưởng thụ, quà tặng.',
        'Con cái hiền, dễ nuôi, gần gũi bạn như bạn bè. Dự án bạn làm thiên về niềm vui, ít áp lực.',
        'Người bạn đời hiền, nhẹ nhàng, ít gây gổ; hai bên dễ sống hòa. Cần thêm một chút quyết liệt để tránh trì trệ.',
        'Anh chị em hòa thuận, tình cảm; có người nhờ vả nhẹ. Hợp tác cần có người chốt việc.'
      ]
    },
    'Liêm Trinh': {
      mo: 'Sao của nguyên tắc và cảm xúc mạnh, hơi "kín mà nóng".', hanh: 'Hỏa',
      tc: 'Có chính kiến, trọng nguyên tắc, cảm xúc đậm nhưng hay giấu. Bạn có sức hút riêng và tham vọng âm thầm.',
      tot: 'Đam mê, có nguyên tắc, làm việc cực chăm, hấp dẫn người khác bằng chiều sâu.', chu: 'Dễ ghen, nóng, thị phi, vướng chuyện tình cảm hoặc pháp lý nếu không giữ ranh giới.',
      c: [
        'Bạn có sức hút kín đáo, ý chí mạnh. Cảm xúc của bạn sâu hơn vẻ ngoài, và bạn dễ tự làm khó mình.',
        'Cha mẹ hoặc cấp trên nghiêm, nguyên tắc; có thể có va chạm nhưng bạn học được tính kỷ luật.',
        'Tâm hay đấu tranh giữa lý trí và cảm xúc. Bình yên đến khi bạn sống đúng nguyên tắc của mình.',
        'Nhà đất hay gắn với giấy tờ, tranh chấp hoặc thay đổi. Cần cẩn thận hợp đồng khi mua bán.',
        'Hợp công việc có luật lệ, quy trình: pháp lý, nhân sự, kỹ thuật, quản lý, nghệ thuật. Có chí tiến thủ rõ.',
        'Bạn bè có người cá tính, đa tình, hay ghen; mối quan hệ thân nhưng nhiều cảm xúc.',
        'Ra ngoài thu hút, nổi bật; dễ gặp duyên và cả thị phi. Giữ ranh giới khi xã giao.',
        'Chú ý tim mạch, huyết, viêm nhiễm, phụ khoa hoặc nam khoa; dễ liên quan nóng trong.',
        'Kiếm tiền bằng nỗ lực và quan hệ, có lúc lên xuống thất thường. Hợp việc có quy tắc rõ ràng.',
        'Con cái có cá tính, có sức hút, cần uốn nắn. Dự án bạn gây dựng đòi hỏi bạn đam mê thật sự.',
        'Duyên tình sâu đậm, nhiều cảm xúc; người bạn đời cá tính, hấp dẫn nhưng dễ ghen. Cần nói rõ ranh giới.',
        'Anh chị em cá tính, có người nóng; quan hệ thân nhưng hay dính chuyện tình cảm hoặc tiền.'
      ]
    },
    'Thiên Phủ': {
      mo: 'Kho lớn: ổn định, biết giữ, thích an toàn.', hanh: 'Thổ',
      tc: 'Điềm đạm, chín chắn, thích mọi thứ ổn định. Bạn biết tích lũy, biết giữ, không thích mạo hiểm quá mức.',
      tot: 'Cẩn trọng, đáng tin, có phúc, biết quản tài sản và giữ mối quan hệ lâu dài.', chu: 'Bảo thủ, ngại thay đổi, giữ quá chặt; có thể bỏ lỡ cơ hội vì muốn chắc chắn tuyệt đối.',
      c: [
        'Bạn điềm đạm, chắc chắn, người ta thấy yên tâm khi ở cạnh bạn. Cần thêm một chút dám thử cái mới.',
        'Cha mẹ có điều kiện, chu đáo; bạn được cưu mang, học hành tương đối ổn định.',
        'Phúc dày, tâm khá vững; biết đủ, ít để chuyện nhỏ làm rối. Dòng họ có nền nếp.',
        'Số có nhà đất, tài sản đứng tên; thích có chỗ ở lớn, vững. Dễ tích lũy bất động sản.',
        'Hợp quản lý tài chính, hành chính, ngân hàng, bất động sản, doanh nghiệp bền vững; thăng tiến chậm mà chắc.',
        'Bạn bè, nhân viên đáng tin, trung thành; bạn biết giữ người. Quan hệ ít nhưng bền.',
        'Ra ngoài được tin cậy, có quý nhân giúp. Hợp làm ăn ổn định ở nơi quen biết.',
        'Sức khỏe nhìn chung vững; chú ý dạ dày, gan, béo phì do ăn uống dư dả.',
        'Tiền đến đều, tích lũy tốt; có "của để dành". Tiêu có tính toán nhưng không keo kiệt với người thân.',
        'Con cái ngoan, chu đáo; bạn lo cho con đầy đủ. Dự án bạn làm đi chậm mà chắc.',
        'Người bạn đời chín chắn, có điều kiện, biết lo nhà; hôn nhân ổn định, bền theo năm tháng.',
        'Anh chị em hòa thuận, có người giúp đỡ khi cần; hợp tác an toàn nhưng ít đột phá.'
      ]
    },
    'Thái Âm': {
      mo: 'Mặt trăng: tinh tế, đa cảm, gắn với nhà cửa và người phụ nữ.', hanh: 'Thủy',
      tc: 'Dịu, kín, giàu cảm xúc và trực giác. Bạn quan sát tinh, nhớ lâu, và cần một không gian riêng để nạp lại năng lượng.',
      tot: 'Tinh tế, chu đáo, có duyên, hợp nghệ thuật, chăm sóc, tài chính nhỏ lẻ tích lũy.', chu: 'Hay buồn vu vơ, giữ trong lòng, dễ ngờ vực; tâm trạng lên xuống theo hoàn cảnh.',
      c: [
        'Bạn dịu dàng, nhạy cảm, quan sát sâu. Cần học cách nói ra điều mình cảm thấy thay vì để trong lòng.',
        'Mẹ (hoặc người nữ trong nhà) có ảnh hưởng lớn; bạn được yêu thương, gắn bó với mẹ.',
        'Tâm hay thiên về nội tâm; phúc đến từ sự tinh tế. Hay hoài niệm, dễ cô đơn dù xung quanh đông người.',
        'Rất tốt cho nhà đất, bất động sản; thích không gian đẹp, kín đáo. Hay được mẹ hoặc người nữ giúp có nhà.',
        'Hợp nghề tinh tế: tài chính, nghệ thuật, thiết kế, giáo dục, y tế, dịch vụ chăm sóc. Làm tốt ở môi trường yên tĩnh.',
        'Bạn bè nữ giúp nhiều; quan hệ thân thiết, tinh tế. Có người hay nói chuyện tâm sự với bạn.',
        'Ra ngoài mềm mại, được mến, hợp làm việc ban đêm hoặc môi trường kín đáo hơn là ồn ào.',
        'Chú ý thận, mắt, hệ nội tiết, tâm trạng, phụ khoa; stress ngấm lâu thường biểu hiện bằng mệt mỏi.',
        'Tiền đến chậm mà đều, nhiều nguồn nhỏ; hợp tích lũy, bất động sản, đầu tư dài hạn. Chi tiêu cho nhà, cho người thân.',
        'Con cái dịu dàng, thông minh, gần mẹ (hoặc bạn). Dự án bạn làm nên tinh tế, có thẩm mỹ.',
        'Duyên lành, người bạn đời dịu dàng, tình cảm, biết chăm sóc. Cần để ý ngờ vực và giận ngầm.',
        'Anh chị em tình cảm, thương nhau; có người nữ đóng vai trò chính. Hợp tác dựa trên sự tin cậy.'
      ]
    },
    'Tham Lang': {
      mo: 'Sao của ham muốn: đa tài, đào hoa, thích trải nghiệm.', hanh: 'Thủy',
      tc: 'Nhiều ham muốn, thích mọi thứ vui, đẹp, mới. Bạn giỏi giao tiếp, đa tài, hay muốn thử nhiều con đường cùng lúc.',
      tot: 'Có duyên, nhiều tài lẻ, giao thiệp rộng, biết hưởng và biết kiếm.', chu: 'Dễ phân tán, mê vui, ham nhiều thứ, vướng đào hoa hoặc cờ bạc, ăn chơi nếu không giữ kỷ luật.',
      c: [
        'Bạn đa tài, duyên, khéo giao tiếp. Điều cần học là chọn ít thứ và theo đến cùng thay vì chạy theo mọi thứ.',
        'Cha mẹ hoặc thầy cô khéo xã giao, thích vui; bạn học được nhiều thứ nhưng không đồng đều.',
        'Tâm nhiều ham muốn, thích hưởng thụ. Phúc đến nhờ duyên, nhưng cũng dễ sa vào vui chơi.',
        'Nhà đất có thể mua bán, đổi chỗ; thích nơi ở đẹp, có tiện nghi. Đừng đầu tư theo cảm hứng.',
        'Hợp nghề giao tiếp, kinh doanh, nghệ thuật, giải trí, bán hàng, thương mại. Nhiều cơ hội, cần chọn đúng hướng.',
        'Bạn bè đông, vui, có người đa tài; có người kéo bạn vào ăn chơi. Chọn bạn là chuyện quan trọng.',
        'Ra ngoài rất có duyên, hợp xã giao, hợp sự kiện; dễ có cơ hội và cả cám dỗ.',
        'Chú ý gan, thận, hệ nội tiết, thói quen ăn uống, rượu bia, thức khuya.',
        'Kiếm tiền từ nhiều nguồn, nhanh nhưng dễ tiêu; hợp kinh doanh, bán hàng, quan hệ. Kiểm soát chi vì thú vui.',
        'Con cái đa tài, vui, có sức hút; cần dạy tính kiên nhẫn. Dự án bạn làm nhiều hướng cùng lúc.',
        'Duyên tình rộng, người bạn đời quyến rũ, đa tài; cần giữ ranh giới, tránh ham thử cái mới ngoài hôn nhân.',
        'Anh chị em đa tài, thân thiện; có người sống tự do. Hợp tác làm ăn dễ vui nhưng cần chốt rõ phần việc.'
      ]
    },
    'Cự Môn': {
      mo: 'Sao của lời nói: phân tích sắc, hay nghi ngờ, dễ có thị phi.', hanh: 'Thủy',
      tc: 'Giỏi quan sát, giỏi nói, thích đào sâu vấn đề. Bạn nhìn ra điểm sai nhanh và khó tin ngay điều ai đó nói.',
      tot: 'Biện luận, phân tích, dùng lời nói kiếm sống; không dễ bị lừa; tinh thần phản biện tốt.', chu: 'Hay nghi ngờ, lời nói dễ gây hiểu lầm, thị phi, cãi vã; hay nói thẳng làm mất lòng.',
      c: [
        'Bạn sắc sảo, hay phản biện, nhìn ra điểm bất hợp lý. Cái giá là hay bị hiểu nhầm, đôi khi tự cô lập vì nghi ngờ.',
        'Cha mẹ hay nói, hay lo, có lúc bất đồng quan điểm; bạn học cách tự lập sớm.',
        'Tâm nhiều suy nghĩ, hay đặt câu hỏi; tâm khó yên nếu có chuyện chưa rõ. Cần một nơi để nói ra.',
        'Nhà đất dễ có chuyện giấy tờ, tranh chấp, hàng xóm; cần cẩn thận hợp đồng và ranh giới.',
        'Hợp nghề dùng miệng, chữ: luật, giáo dục, truyền thông, tư vấn, bán hàng, phân tích. Có tài ăn nói.',
        'Bạn bè, nhân viên dễ có hiểu lầm, lời qua tiếng lại; chọn người đáng tin quan trọng hơn số lượng.',
        'Ra ngoài dễ gặp thị phi, cạnh tranh bằng lời; hợp môi trường cần biện luận, ngoại giao.',
        'Chú ý dạ dày, miệng họng, tiêu hóa, hệ hô hấp; stress đi vào miệng, cổ.',
        'Kiếm tiền bằng lời nói, kiến thức, trao đổi; thu nhập có lúc không đều. Cẩn thận tranh chấp tiền bạc bằng lời.',
        'Con cái hay cãi, hay hỏi, thông minh, cần kiên nhẫn dạy; dự án của bạn đi qua nhiều lần chỉnh sửa.',
        'Người bạn đời sắc, hay nói thẳng, dễ có hiểu lầm vì lời nói. Hôn nhân tốt khi hai bên biết lắng nghe.',
        'Anh chị em hay tranh luận, ít khi nghe nhau ngay; hợp tác cần giấy tờ rõ ràng, tránh nói miệng.'
      ]
    },
    'Thiên Tướng': {
      mo: 'Ấn tinh: lịch sự, giúp đỡ, giữ hình ảnh, hay làm người điều hòa.', hanh: 'Thủy',
      tc: 'Chỉn chu, biết điều, thích giúp và đứng giữa hòa giải. Bạn coi trọng hình ảnh, phép lịch sự và sự công bằng.',
      tot: 'Ngay thẳng, nhiều người quý, hợp vai trợ lý, người điều phối, người làm cầu nối.', chu: 'Hay ngại nói không, dễ bị kẹp giữa hai phía, thiếu chủ kiến khi người bên cạnh mạnh.',
      c: [
        'Bạn chỉn chu, biết điều, được nhiều người quý. Điều cần học là dám nêu ý riêng thay vì chiều lòng mọi người.',
        'Cha mẹ hoặc cấp trên nâng đỡ, có nề nếp; bạn được dạy kỹ cách ứng xử, lễ nghĩa.',
        'Phúc đến từ cách sống tử tế; tâm nặng chữ tình, chữ nghĩa, hay lo giữ lòng người khác.',
        'Nhà cửa gọn gàng, nề nếp; hay được người khác hỗ trợ trong chuyện nhà đất, giấy tờ.',
        'Hợp vị trí trợ lý, quản lý, nhân sự, hành chính, pháp lý, dịch vụ; thăng tiến nhờ quý nhân và sự đáng tin.',
        'Bạn bè, đồng nghiệp tốt, quý bạn; có người nhờ bạn làm trung gian. Hay đứng giữa dàn xếp.',
        'Ra ngoài được tin tưởng, dễ có quý nhân; hợp môi trường có quy chuẩn, tổ chức tốt.',
        'Chú ý thận, bàng quang, da, tiêu hóa; hay lo cho người khác mà quên bản thân.',
        'Tiền đến từ công việc ổn định, uy tín; chi tiêu vừa phải, hay giúp người. Hợp làm cho tổ chức có tên tuổi.',
        'Con cái ngoan, biết điều; bạn hay giúp con nhiều. Dự án bạn làm gắn với sự hỗ trợ của người khác.',
        'Người bạn đời biết điều, chu đáo, giữ gìn gia đình; có thể hay nhường nhịn, cần giữ tiếng nói của mình.',
        'Anh chị em biết lo cho nhau, hay giúp đỡ; bạn thường là người điều hòa trong nhà.'
      ]
    },
    'Thiên Lương': {
      mo: 'Ấm tinh: che chở, già dặn, thích chăm lo và sống có nguyên tắc.', hanh: 'Mộc',
      tc: 'Chín chắn từ sớm, thích chăm sóc, bảo vệ, ghét sự bất công. Bạn hay nhìn chuyện bằng con mắt của người từng trải.',
      tot: 'Hay được quý nhân giúp, có phúc, giỏi hóa giải rắc rối, hợp y tế, giáo dục, tư vấn, pháp lý.', chu: 'Hay lo chuyện của người khác, thích dạy đời, xa cách khi bị làm trái; hay thiếu vui, quá nghiêm.',
      c: [
        'Bạn chín chắn, ấm áp, hay lo cho người khác và có phần già hơn tuổi. Cần học cách sống nhẹ hơn, vui hơn.',
        'Cha mẹ hoặc người lớn che chở nhiều, có nguyên tắc; bạn học được cách sống đàng hoàng từ sớm.',
        'Phúc dày, hay gặp quý nhân hóa giải khó khăn; tâm hướng thiện, thích giúp người, hợp tâm linh.',
        'Nhà cửa gắn với người lớn tuổi, của hương hỏa; có chỗ ở ổn, cần giữ gìn và nâng cấp.',
        'Hợp y tế, giáo dục, tư vấn, pháp lý, công vụ, tổ chức xã hội; làm việc có tâm, được tin cậy.',
        'Bạn bè, nhân viên cần bạn che chở; bạn hay giúp, đôi khi ôm đồm việc của họ.',
        'Ra ngoài gặp quý nhân, người lớn tuổi hỗ trợ; hợp làm việc gắn với cộng đồng.',
        'Dễ gặp rắc rối nhỏ về sức khỏe rồi qua khỏi; chú ý dạ dày, gan, thần kinh. Có khả năng hóa giải bệnh.',
        'Tiền đến chậm, ổn; kiếm nhờ uy tín, chuyên môn. Hay chi cho người thân, từ thiện.',
        'Con cái biết điều, hiểu chuyện, có thể nhờ cậy sau này. Dự án bạn làm nên có giá trị lâu dài.',
        'Người bạn đời chín chắn, lớn hơn tuổi tâm; hôn nhân có thể muộn nhưng bền. Cần tránh quá nghiêm.',
        'Anh chị em hay nhờ cậy bạn, bạn là chỗ dựa; quan hệ ấm áp, có phần trách nhiệm nặng.'
      ]
    },
    'Thất Sát': {
      mo: 'Tướng quân: quyết liệt, xông pha, thích tự quyết.', hanh: 'Kim',
      tc: 'Mạnh, thẳng, thích tự mình quyết và hành động. Bạn không ngại khó, ghét bị kiểm soát và hay chọn con đường khó.',
      tot: 'Dũng cảm, nghị lực lớn, quyết đoán, bước lên từ nghịch cảnh; hợp việc cần xông pha.', chu: 'Nóng, cứng, đời nhiều biến động; dễ cô độc, dễ làm mất lòng người vì quá thẳng.',
      c: [
        'Bạn mạnh mẽ, độc lập, dám chọn đường khó. Đời bạn nhiều lần "làm lại"; sức bền của bạn đến từ chính điều đó.',
        'Cha mẹ nghiêm hoặc xa cách; bạn sớm phải tự lo, tự quyết, ít được nuông chiều.',
        'Tâm hay căng, khó ngồi yên; bình yên đến sau những lần vượt qua thử thách. Hợp việc cần hành động.',
        'Nhà đất có thể mua bán nhiều lần, có lúc mất, có lúc được; phải tự gây dựng, ít thừa hưởng.',
        'Hợp việc mạnh: quân đội, công an, kinh doanh, thể thao, kỹ thuật, khởi nghiệp. Hay làm chủ hoặc làm vị trí đột phá.',
        'Bạn bè ít mà chất; có người chung chí, cũng có người va chạm. Bạn đòi hỏi cao với người dưới quyền.',
        'Ra ngoài mạnh, dám xông pha, hợp đi xa, thay đổi môi trường; có lúc gặp thử thách lớn.',
        'Chú ý xương, vết thương, phẫu thuật, tai nạn giao thông; cần cẩn thận khi làm việc nguy hiểm.',
        'Tiền đến từ nỗ lực, có lúc lên xuống lớn; hợp kinh doanh dám làm, nhưng cần quỹ dự phòng.',
        'Con cái mạnh mẽ, cá tính, có chí; bạn nghiêm khắc với con. Dự án bạn làm thường mang tính đột phá.',
        'Người bạn đời mạnh mẽ, cá tính, có thể va chạm; hôn nhân cần học cách nhường và nói nhẹ.',
        'Anh chị em cá tính, mỗi người một đường, ít gắn bó thường xuyên; có người xa nhà.'
      ]
    },
    'Phá Quân': {
      mo: 'Sao của đổi mới: phá cũ để làm lại, thích thay đổi.', hanh: 'Thủy',
      tc: 'Thích đột phá, không chịu theo lối cũ, dám bỏ cái đang có để thử cái mới. Cuộc đời bạn có nhiều ngã rẽ.',
      tot: 'Dũng cảm, sáng tạo, dám cải cách, tái sinh sau thất bại; hợp khởi nghiệp, đổi mới.', chu: 'Hay bỏ dở, hay hao tán, thiếu ổn định; dễ nói phá chứ chưa dựng xong đã đi.',
      c: [
        'Bạn dám bỏ cái cũ, thích làm mới, và có sức hồi phục mạnh. Điều cần học là "dựng xong rồi mới phá thêm".',
        'Cha mẹ có nhiều thay đổi hoặc bất đồng quan điểm; bạn lớn lên trong môi trường biến động, tự lập sớm.',
        'Tâm hay muốn thay đổi, ít chịu ngồi yên; phúc đến sau những lần thử và làm lại.',
        'Nhà đất hay đổi, sửa, bán; ít khi giữ một chỗ lâu dài. Hợp bất động sản cải tạo, làm mới.',
        'Hợp khởi nghiệp, cải cách, đổi mới, kinh doanh biến động, nghệ thuật; ít hợp việc cố định lâu dài.',
        'Bạn bè hay thay đổi, có người đến người đi; có người cùng chí hướng đổi mới. Cẩn thận người kéo bạn đi liều.',
        'Ra ngoài thích nghi mạnh, hợp xa nhà, hợp thay đổi môi trường; có biến động nhưng ra cơ hội mới.',
        'Chú ý tai nạn, chấn thương, thận, hệ sinh dục; đừng chủ quan khi làm việc mạo hiểm.',
        'Tiền lên xuống mạnh, kiếm nhanh, tiêu nhanh; hợp đầu tư mạo hiểm có kiểm soát. Cần lập quỹ dự phòng.',
        'Con cái cá tính, thích tự do, có lúc xa cách; dự án bạn gây dựng thường phải làm lại vài lần mới thành.',
        'Hôn nhân có lúc xáo trộn, có thể kết hôn muộn hoặc đổi nhiều lần; người bạn đời cá tính, thích tự do.',
        'Anh chị em mỗi người một hướng, ít sống chung; có người liều lĩnh, cần chú ý khi hùn vốn.'
      ]
    }
  };

  /* phụ tinh: nghĩa ngắn và mức: cat (tốt), sat (cần để ý), trung */
  L.PHU = {
    'Tả Phụ': 'Quý nhân hỗ trợ từ phía bên cạnh; có người đứng ra giúp khi cần.',
    'Hữu Bật': 'Người giúp đỡ âm thầm, bạn bè hoặc đồng nghiệp sẵn lòng đỡ lời, đỡ việc.',
    'Văn Xương': 'Học hành, chữ nghĩa, tư duy rõ ràng; hợp thi cử, văn bản, hợp đồng.',
    'Văn Khúc': 'Khiếu nghệ thuật, ăn nói hay, cảm thụ tinh; thích âm nhạc, văn chương.',
    'Thiên Khôi': 'Quý nhân đàn ông hoặc người có vai vế giúp đỡ; gặp thời cơ tốt.',
    'Thiên Việt': 'Quý nhân phía nữ hoặc người ngầm giúp đỡ; may mắn đến lúc cần.',
    'Lộc Tồn': 'Giữ tiền, tích lũy, cẩn thận; tiền đến đều nhưng không mạo hiểm.',
    'Kình Dương': 'Sắc và cứng: quyết liệt, dễ va chạm, dễ nóng; cần để ý vết thương, tranh chấp.',
    'Đà La': 'Chậm, vướng, dai dẳng; việc dễ kéo dài, cần kiên nhẫn và tránh trì hoãn.',
    'Hỏa Tinh': 'Nóng bất ngờ, bốc đồng, làm nhanh nhưng dễ nổi giận; cần kiềm chế lúc căng.',
    'Linh Tinh': 'Căng thẳng ngầm, lo âu bất ngờ; cần tránh để chuyện nhỏ nổ lớn.',
    'Địa Không': 'Ý tưởng độc đáo, nhưng dễ "không" thành: hụt, mất, thiếu thực tế; giữ chân vào đất.',
    'Địa Kiếp': 'Biến cố, mất mát đột ngột, nhưng cũng buộc bạn đổi cách sống; nên có dự phòng.',
    'Thiên Mã': 'Di chuyển, thay đổi chỗ ở, công việc đi lại; có cơ hội xa nhà.',
    'Hồng Loan': 'Duyên tình, sức hút; dễ có chuyện tình cảm, cưới hỏi, hoặc nhân duyên đến.',
    'Thiên Hỉ': 'Tin vui, hỷ sự, cưới hỏi, sinh con; không khí vui trong cung.',
    'Long Trì': 'Khéo léo, tinh tế, có khiếu thẩm mỹ, nghệ thuật, ngoại giao.',
    'Phượng Các': 'Thanh lịch, tinh tế, duyên dáng, có khiếu nghệ thuật; được người quý.',
    'Thiên Hình': 'Kỷ luật, nghiêm, tranh chấp, thủ tục pháp lý; cần ranh giới rõ trong lời nói và hợp đồng.',
    'Thiên Riêu': 'Duyên dáng, quyến rũ, hay có chuyện tình cảm và tin đồn; cần giữ ranh giới khi giao tiếp.'
  };
  L.TUHOA = {
    'Hóa Lộc': 'Thuận lợi, hút tiền hút duyên: việc ở cung này đến dễ hơn.',
    'Hóa Quyền': 'Có quyền chủ động, dám quyết, muốn dẫn dắt; mạnh nhưng dễ cứng.',
    'Hóa Khoa': 'Danh tiếng, học hành, tiếng tốt; gặp khó thì có người đỡ.',
    'Hóa Kỵ': 'Vướng mắc, ghen, lo, trì trệ: đây là điểm cần chú ý và hóa giải bằng cách rõ ràng, nói thẳng.'
  };
  L.CUC = {
    2: 'Thủy nhị cục: đời mở ra sớm, hay lo, tâm tính linh hoạt như nước. Đại hạn đầu từ 2 tuổi.',
    3: 'Mộc tam cục: tính hay tìm phát triển, thích sinh sôi, giúp người. Đại hạn đầu từ 3 tuổi.',
    4: 'Kim tứ cục: tính cứng, rõ ràng, trọng nguyên tắc. Đại hạn đầu từ 4 tuổi.',
    5: 'Thổ ngũ cục: tính chắc, chậm mà bền, hợp tích lũy. Đại hạn đầu từ 5 tuổi.',
    6: 'Hỏa lục cục: tính nóng, nhanh, nhiều đam mê; công thành danh toại đến muộn hơn nhưng mạnh. Đại hạn đầu từ 6 tuổi.'
  };
  L.THAN = {
    'Mệnh': 'Thân cư Mệnh: về sau bạn sống đúng với con người mình; tính cách là chủ yếu.',
    'Phúc Đức': 'Thân cư Phúc Đức: càng lớn bạn càng coi trọng đời sống tinh thần, sự yên ổn trong lòng.',
    'Quan Lộc': 'Thân cư Quan Lộc: sự nghiệp là thứ kéo bạn đi; về sau bạn sống vì công việc.',
    'Tài Bạch': 'Thân cư Tài Bạch: càng lớn bạn càng để tâm đến tiền bạc, tích lũy.',
    'Phu Thê': 'Thân cư Phu Thê: hạnh phúc về sau phụ thuộc nhiều vào hôn nhân, bạn đời.',
    'Thiên Di': 'Thân cư Thiên Di: về sau bạn mở rộng ra ngoài: đi xa, xã hội, các mối quan hệ rộng.'
  };
  L.CAT = ['Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Thiên Khôi', 'Thiên Việt', 'Lộc Tồn', 'Hồng Loan', 'Thiên Hỉ', 'Long Trì', 'Phượng Các'];
  L.SAT = ['Kình Dương', 'Đà La', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Thiên Hình', 'Thiên Riêu'];

  /* sao vòng Thái Tuế đóng ở cung Mệnh: tính chất chung của đời mình */
  L.TT = {
    'Thái Tuế': 'Cái tôi của năm tháng: bạn ăn nói có trọng lượng, thích đúng sai rõ ràng, hay bị để ý.',
    'Thiếu Dương': 'Tươi, sáng, dễ gần; được người ta mến và có tin vui đến sớm.',
    'Tang Môn': 'Hay nghĩ đến mất mát, chia ly; tâm dễ trầm, nên giữ thói quen vui và kết nối với người thân.',
    'Thiếu Âm': 'Tinh tế, hay giúp, được phụ nữ quý; có khiếu chăm lo.',
    'Quan Phù': 'Dễ dính thủ tục, giấy tờ, thị phi; cần minh bạch trong lời nói và hợp đồng.',
    'Tử Phù': 'Hay lo xa, có lúc buồn, nhưng cũng thể hiện sự chu đáo và biết giữ thể diện cho người thân.',
    'Tuế Phá': 'Hay có thay đổi lớn, phá cái cũ để làm cái mới; cần chủ động để việc phá thành việc dựng.',
    'Long Đức': 'Được che chở, gặp dữ hóa lành, hay có người đứng ra đỡ.',
    'Bạch Hổ': 'Mạnh, dứt khoát, nhưng dễ va chạm hoặc chấn thương; cần cẩn trọng khi hành động nhanh.',
    'Phúc Đức': 'Phúc phần dày, gặp điều lành, nhẹ lòng; hợp làm việc thiện.',
    'Điếu Khách': 'Hay lo toan chuyện người khác, có lúc nghe tin buồn; cần giữ ranh giới cảm xúc.',
    'Trực Phù': 'Hay vướng thị phi nhỏ, có người "bám", nhưng cũng cho khả năng nắm quyền và giữ việc.'
  };
  /* lai nhân: cung gốc của nhân duyên đời này */
  L.LAI = {
    'Mệnh': 'Đời này bạn tự mình làm chủ số phận; cái bạn mang đến là chính con người và ý chí của mình.',
    'Phụ Mẫu': 'Nhân duyên gắn với cha mẹ, thầy cô, bề trên; bạn được học nhiều, và cũng mang trách nhiệm với thế hệ trước.',
    'Phúc Đức': 'Gốc rễ là phúc phần dòng họ; bạn sống nhờ ân đức tổ tiên và có sứ mệnh giữ gìn, làm tiếp điều thiện.',
    'Điền Trạch': 'Nhân duyên gắn với nhà cửa, tổ ấm, tài sản; bạn đến đời này để dựng chỗ dựa cho người thân.',
    'Quan Lộc': 'Gốc là sự nghiệp và việc đời; bạn đến để làm một việc gì đó có tiếng, có đóng góp.',
    'Nô Bộc': 'Nhân duyên gắn với bạn bè, nhân viên, cộng đồng; bạn sống nhờ vào mạng lưới người quanh mình.',
    'Thiên Di': 'Gốc ở bên ngoài, đi xa, môi trường rộng; bạn phát triển khi ra khỏi vùng quen.',
    'Tật Ách': 'Nhân duyên gắn với việc rèn luyện thân và tâm; bạn học bài học lớn về sức khỏe và chịu đựng.',
    'Tài Bạch': 'Gốc là tiền của và giá trị vật chất; bạn đến để học cách tạo ra, giữ và dùng tiền cho đúng.',
    'Tử Tức': 'Nhân duyên gắn với con cái và những điều bạn sinh ra, dạy dỗ, gây dựng; đời này bạn dồn tâm sức vào thế hệ sau.',
    'Phu Thê': 'Gốc là tình duyên và hôn nhân; bài học lớn nhất của bạn đi qua quan hệ với người bạn đời.',
    'Huynh Đệ': 'Nhân duyên gắn với anh chị em, bạn thân, người đồng hành; bạn lớn lên nhờ những người ngang hàng.'
  };
  /* thiên hướng nghề từ chính tinh ở Quan Lộc */
  L.NGHE = {
    'Tử Vi': ['quản lý, điều hành', 'hành chính, nhà nước', 'tổ chức lớn', 'tư vấn cấp cao'],
    'Thiên Cơ': ['tư vấn, chiến lược', 'công nghệ, phân tích', 'giáo dục', 'nghiên cứu'],
    'Thái Dương': ['giảng dạy, diễn thuyết', 'truyền thông', 'dịch vụ công', 'quản lý nhóm'],
    'Vũ Khúc': ['tài chính, ngân hàng', 'kế toán, kiểm toán', 'kinh doanh', 'kỹ thuật'],
    'Thiên Đồng': ['giáo dục, chăm sóc', 'dịch vụ, ẩm thực', 'nghệ thuật', 'công việc ổn định ít áp lực'],
    'Liêm Trinh': ['pháp lý, nhân sự', 'kỹ thuật, quản lý chất lượng', 'nghệ thuật biểu diễn', 'chính trị, tổ chức'],
    'Thiên Phủ': ['tài chính, ngân hàng', 'bất động sản', 'quản trị doanh nghiệp', 'hành chính'],
    'Thái Âm': ['thiết kế, nghệ thuật', 'giáo dục, y tế', 'tài chính tinh tế', 'bất động sản'],
    'Tham Lang': ['kinh doanh, bán hàng', 'giải trí, nghệ thuật', 'xã giao, sự kiện', 'thương mại'],
    'Cự Môn': ['luật, tư vấn', 'dạy học, đào tạo', 'truyền thông, MC', 'phân tích, nghiên cứu'],
    'Thiên Tướng': ['hành chính, nhân sự', 'dịch vụ khách hàng', 'pháp lý', 'điều phối, trợ lý cấp cao'],
    'Thiên Lương': ['y tế, giáo dục', 'tư vấn, công vụ', 'tổ chức xã hội', 'pháp lý'],
    'Thất Sát': ['khởi nghiệp, kinh doanh', 'quân đội, công an', 'thể thao', 'kỹ thuật, xây dựng'],
    'Phá Quân': ['khởi nghiệp', 'đổi mới, cải tạo', 'nghệ thuật', 'kinh doanh biến động']
  };
})();
