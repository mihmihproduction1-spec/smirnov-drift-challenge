// Оглавление: на широком экране раскрыто всегда, на телефоне закрывается после выбора пункта.
(function () {
  var toc = document.querySelector('.toc details');
  if (toc) {
    var wide = window.matchMedia('(min-width:1020px)');
    var sync = function () { if (wide.matches) toc.open = true; };
    sync();
    if (wide.addEventListener) wide.addEventListener('change', sync);
    toc.addEventListener('click', function (e) {
      if (e.target.tagName === 'A' && !wide.matches) toc.open = false;
    });
  }
  // Ссылка на раздел внутри свёрнутой карточки роли: раскрыть карточку.
  var openTarget = function () {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    var card = el && el.closest('details.card');
    if (card) card.open = true;
  };
  window.addEventListener('hashchange', openTarget);
  openTarget();
  // Меню на телефоне прокручивается вбок: показать пункт текущей страницы.
  var nav = document.querySelector('.nav'), cur = nav && nav.querySelector('[aria-current]');
  if (cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
  // Запомнить выбранный язык, чтобы главная не уводила обратно.
  var lang = document.querySelector('.lang');
  if (lang) lang.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[hreflang]');
    if (a) try { localStorage.setItem('sdc-lang', a.getAttribute('hreflang')); } catch (err) {}
  });
})();
