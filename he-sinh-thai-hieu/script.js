// ---------- Story video ----------
(function () {
  var thumb = document.getElementById('storyThumb');
  var video = document.getElementById('storyVideo');
  if (!thumb || !video) return;

  function play() {
    thumb.classList.add('hide');
    video.style.display = 'block';
    video.play().catch(function (e) { console.warn(e); });
  }

  thumb.addEventListener('click', play);
  video.addEventListener('ended', function () {
    video.style.display = 'none';
    video.currentTime = 0;
    thumb.classList.remove('hide');
  });

  var ctaPlay = document.getElementById('storyCtaPlay');
  if (ctaPlay) {
    ctaPlay.addEventListener('click', function (e) {
      e.preventDefault();
      play();
      thumb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
})();

// ---------- Proof tabs + lightbox ----------
function proofSwitch(tab) {
  document.querySelectorAll('.tabs .tab-btn').forEach(function (t) { t.classList.toggle('active', t.dataset.tab === tab); });
  document.querySelectorAll('#proof .panel').forEach(function (p) { p.classList.toggle('active', p.id === 'panel-' + tab); });
}
function proofZoom(card) {
  var src = card.querySelector('img').src;
  document.getElementById('lightboxImg').src = src;
  document.getElementById('lightbox').classList.add('open');
}

// ---------- Quiz ----------
// 3 câu, mỗi câu 3 lựa chọn đại diện 3 nhánh. Kết quả chỉ 1 món MIỄN PHÍ để bắt đầu.
// Ba câu ra ba nhánh khác nhau thì lấy theo câu 1 (khó khăn lớn nhất), không chọn bừa.
(function () {
  var KQ = {
    hanh: { nhanh: 'Hiểu Hạnh · Tiền & tâm thức', ten: 'Sổ Dòng Tiền', vi: 'Nhìn rõ tiền đi đâu trước, rồi mới gỡ được chỗ kẹt.', nut: 'Dùng thử miễn phí', link: 'https://hesinhthaihieu.com/sodongtientamthuc/lp/' },
    manh: { nhanh: 'Hiểu Mạnh · Sức khoẻ', ten: 'Bản Đồ Sức Khoẻ', vi: 'Biết cơ thể đang yếu chỗ nào thì mới sửa đúng chỗ.', nut: 'Đánh giá miễn phí', link: 'https://hieu-de-khoe-manh.vercel.app/' },
    kenh: { nhanh: 'Hiểu Kênh · Nhân hiệu & dòng tiền', ten: 'Tìm định vị kênh', vi: 'Rõ mình nói cho ai nghe thì bài đăng mới có người dừng lại.', nut: 'Tìm định vị miễn phí', link: 'https://hesinhthaihieu.com/tailieu/tim-dinh-vi-kenh/' }
  };
  var TOTAL = 3, answers = {};
  var overlay = document.getElementById('quizOverlay');

  function goToStep(step) {
    overlay.querySelectorAll('.quiz-step').forEach(function (el) { el.classList.toggle('active', el.dataset.step == step); });
    var wrap = document.getElementById('quizProgressWrap');
    wrap.style.display = step === 'result' ? 'none' : 'flex';
    if (step !== 'result') {
      document.getElementById('quizProgressFill').style.width = (step / TOTAL * 100) + '%';
      document.getElementById('quizProgressLabel').textContent = 'Câu ' + step + '/' + TOTAL;
    }
  }
  function showResult() {
    var diem = { hanh: 0, manh: 0, kenh: 0 };
    Object.keys(answers).forEach(function (q) { diem[answers[q]]++; });
    var top = Object.keys(diem).filter(function (k) { return diem[k] >= 2; })[0] || answers[1];
    var r = KQ[top];
    document.getElementById('quizBranch').textContent = r.nhanh;
    document.getElementById('quizName').textContent = 'Bắt đầu với ' + r.ten;
    document.getElementById('quizWhy').textContent = r.vi;
    var go = document.getElementById('quizGo'); go.textContent = r.nut + ' →'; go.href = r.link;
    document.getElementById('quizMore').href = '/he-sinh-thai-hieu/san-pham#s-' + top;
    goToStep('result');
  }
  window.quizOpen = function () {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    answers = {};
    overlay.querySelectorAll('.quiz-opt').forEach(function (o) { o.classList.remove('selected'); });
    goToStep(1);
  };
  window.quizClose = function () {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  };
  overlay.querySelectorAll('.quiz-options').forEach(function (group) {
    var busy = false; // chạm 2 lần liền không được nhảy 2 câu
    group.addEventListener('click', function (e) {
      var btn = e.target.closest('.quiz-opt');
      if (!btn || busy) return;
      busy = true;
      var q = +group.dataset.q;
      group.querySelectorAll('.quiz-opt').forEach(function (o) { o.classList.toggle('selected', o === btn); });
      answers[q] = btn.dataset.val;
      setTimeout(function () { busy = false; if (q < TOTAL) goToStep(q + 1); else showResult(); }, 320);
    });
  });
  document.getElementById('quizMore').addEventListener('click', function () { quizClose(); });
  overlay.addEventListener('click', function (e) { if (e.target === this) quizClose(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay.classList.contains('open')) quizClose(); });
})();
