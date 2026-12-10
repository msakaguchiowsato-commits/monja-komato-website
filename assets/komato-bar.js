/* もんじゃ駒と 下部バー（.kb-bar）の表示切替
 * ページ内の予約CTA（[data-kb-watch]）が画面内に見えている間は
 * 下部バーを隠し（.kb-hidden）、見えなくなったら再表示する。 */
(function () {
  var bar = document.querySelector('.kb-bar');
  if (!bar) return;
  var targets = document.querySelectorAll('[data-kb-watch]');
  if (!targets.length) return;
  var visibleTargets = new Set();
  function update() {
    var hide = visibleTargets.size > 0;
    bar.classList.toggle('kb-hidden', hide);
    if (hide) {
      var panel = bar.querySelector('details[open]');
      if (panel) panel.removeAttribute('open');
    }
  }
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) { visibleTargets.add(entry.target); } else { visibleTargets.delete(entry.target); }
    });
    update();
  }, { threshold: 0 });
  targets.forEach(function (target) { observer.observe(target); });
})();
