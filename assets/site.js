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
    if (!a) return;
    try { localStorage.setItem('sdc-lang', a.getAttribute('hreflang')); } catch (err) {}
    // Страница школы одна и длинная: при смене языка остаться в том же разделе.
    if (document.body.getAttribute('data-zone') === 'school' && location.hash && a.getAttribute('href').indexOf('#') < 0) a.href = a.getAttribute('href') + location.hash;
  });
  // Фотографии школы: по нажатию открыть крупно. В старом браузере ссылка просто откроет снимок.
  var gal = document.querySelector('[data-gallery]');
  if (gal && window.HTMLDialogElement) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lb';
    dlg.innerHTML = '<form method="dialog"><button aria-label="' + (gal.getAttribute('data-close') || 'Close') + '">\u00d7</button></form><img alt="">';
    document.body.appendChild(dlg);
    gal.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      e.preventDefault();
      var im = dlg.querySelector('img'), th = a.querySelector('img');
      im.src = a.getAttribute('href');
      im.alt = th ? th.alt : '';
      dlg.showModal();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }
  // Ролик с инструктором не крутится сам у тех, кто просил поменьше движения.
  var vid = document.querySelector('video[autoplay]');
  if (vid && window.matchMedia('(prefers-reduced-motion:reduce)').matches) { vid.removeAttribute('autoplay'); vid.pause(); vid.controls = true; }
})();
