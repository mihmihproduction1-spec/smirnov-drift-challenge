// Заявка пилота, счётчик мест и открытый список участников.
// Адрес приёма заявок приходит из атрибута data-api у <body>. Если он пуст, форма работает как образец и ничего не отправляет.
(function () {
  var api = document.body.getAttribute('data-api') || '';
  var lang = document.documentElement.lang;
  if (lang !== 'ru' && lang !== 'el') lang = 'en';
  var T = lang === 'ru' ? {
    count: function (t, p) { return 'Занято мест: ' + t + ' из ' + p; },
    full: 'Все места заняты. Новая заявка попадёт в лист ожидания.',
    st: { ok: 'Подтверждён', fresh: 'Заявка', wait: 'Лист ожидания' },
    cols: ['№', 'Пилот', 'Машина', 'Статус'],
    empty: 'Пока никто не записался. Будьте первым.',
    listErr: 'Не удалось загрузить список. Обновите страницу.',
    tally: 'мест занято',
    detail: function (c) { return 'Подтверждено: ' + c.ok + '. Заявок: ' + c.fresh + '. Лист ожидания: ' + c.wait + '.'; },
    takenList: 'Уже заняты: ',
    e: {
      first: 'Напишите имя', last: 'Напишите фамилию', phone: 'Напишите телефон с кодом страны, например +357 99 123456',
      tg: 'Напишите ник в Телеграме: латинские буквы, цифры и подчёркивание', mail: 'Проверьте адрес почты',
      car: 'Напишите марку и модель', hp: 'Мощность числом, от 30 до 2000', num: 'Номер числом, от 1 до 999',
      adult: 'Участвовать можно с 18 лет', rules: 'Подтвердите, что прочитали регламент и требования',
      list: 'Без этого согласия мы не можем показать вас в списке участников'
    },
    taken: function (n) { return 'Номер ' + n + ' уже занят. Выберите другой.'; },
    gone: 'Этот номер только что заняли. Выберите другой.',
    fix: 'Проверьте отмеченные поля.',
    sending: 'Отправляем заявку…',
    net: 'Заявка не отправилась. Проверьте интернет и нажмите «Отправить заявку» ещё раз: всё, что вы ввели, осталось в форме.',
    dup: 'Заявка с таким телефоном или Телеграмом уже есть. Если нужно что-то изменить, напишите организатору.',
    closed: 'Приём заявок закрыт.',
    preview: 'Это образец формы: заявка не отправлена. Приём заявок ещё не подключён.',
    doneOk: function (place, places) { return place ? 'Заявка принята. Ваше место в списке: ' + place + ' из ' + places + '.' : 'Заявка принята.'; },
    doneWait: function () { return 'Заявка принята, но свободных мест уже нет: вы в листе ожидания. Если место освободится, организатор напишет вам.'; },
    photoLost: 'Фото прочитать не удалось: пришлите его организатору в Телеграме.'
  } : lang === 'el' ? {
    count: function (t, p) { return 'Θέσεις που έχουν καλυφθεί: ' + t + ' από ' + p; },
    full: 'Όλες οι θέσεις έχουν καλυφθεί. Η νέα δήλωση μπαίνει στη λίστα αναμονής.',
    st: { ok: 'Επιβεβαιώθηκε', fresh: 'Δήλωση', wait: 'Λίστα αναμονής' },
    cols: ['Αρ.', 'Οδηγός', 'Αυτοκίνητο', 'Κατάσταση'],
    empty: 'Δεν έχει δηλώσει κανείς ακόμη. Κάνε την πρώτη δήλωση.',
    listErr: 'Η λίστα δεν φόρτωσε. Ανανέωσε τη σελίδα.',
    tally: 'θέσεις έχουν καλυφθεί',
    detail: function (c) { return 'Επιβεβαιώθηκαν: ' + c.ok + '. Δηλώσεις: ' + c.fresh + '. Λίστα αναμονής: ' + c.wait + '.'; },
    takenList: 'Έχουν ήδη δοθεί: ',
    e: {
      first: 'Γράψε το όνομά σου', last: 'Γράψε το επώνυμό σου', phone: 'Γράψε το τηλέφωνό σου με τον κωδικό χώρας, για παράδειγμα +357 99 123456',
      tg: 'Γράψε το όνομα χρήστη σου στο Telegram: λατινικά γράμματα, αριθμοί και κάτω παύλα', mail: 'Έλεγξε τη διεύθυνση email',
      car: 'Γράψε μάρκα και μοντέλο', hp: 'Οι ίπποι με αριθμό, από 30 έως 2000', num: 'Ο αριθμός αυτοκινήτου, από 1 έως 999',
      adult: 'Η συμμετοχή επιτρέπεται από 18 ετών', rules: 'Επιβεβαίωσε ότι διάβασες τον κανονισμό και τις απαιτήσεις αυτοκινήτου',
      list: 'Χωρίς αυτή τη συγκατάθεση δεν μπορούμε να σε εμφανίσουμε στη λίστα συμμετοχών'
    },
    taken: function (n) { return 'Ο αριθμός ' + n + ' έχει ήδη δοθεί. Διάλεξε άλλον.'; },
    gone: 'Αυτός ο αριθμός μόλις δόθηκε. Διάλεξε άλλον.',
    fix: 'Έλεγξε τα σημειωμένα πεδία.',
    sending: 'Η δήλωση στέλνεται…',
    net: 'Η δήλωση δεν στάλθηκε. Έλεγξε τη σύνδεσή σου και πάτησε ξανά «Αποστολή δήλωσης»: ό,τι έγραψες έμεινε στη φόρμα.',
    dup: 'Υπάρχει ήδη δήλωση με αυτό το τηλέφωνο ή το Telegram. Αν θέλεις να αλλάξεις κάτι, γράψε στον διοργανωτή.',
    closed: 'Οι δηλώσεις συμμετοχής έκλεισαν.',
    preview: 'Αυτό είναι δείγμα της φόρμας: δεν στάλθηκε τίποτα. Οι δηλώσεις δεν έχουν συνδεθεί ακόμη.',
    doneOk: function (place, places) { return place ? 'Η δήλωσή σου καταχωρίστηκε. Η θέση σου στη λίστα: ' + place + ' από ' + places + '.' : 'Η δήλωσή σου καταχωρίστηκε.'; },
    doneWait: function () { return 'Η δήλωσή σου καταχωρίστηκε, αλλά δεν υπάρχουν πια ελεύθερες θέσεις: είσαι στη λίστα αναμονής. Αν ελευθερωθεί θέση, ο διοργανωτής θα σου γράψει.'; },
    photoLost: 'Η φωτογραφία δεν διαβάστηκε: στείλε τη στον διοργανωτή στο Telegram.'
  } : {
    count: function (t, p) { return 'Places taken: ' + t + ' of ' + p; },
    full: 'All places are taken. A new entry goes on the waiting list.',
    st: { ok: 'Confirmed', fresh: 'Applied', wait: 'Waiting list' },
    cols: ['No.', 'Driver', 'Car', 'Status'],
    empty: 'Nobody has entered yet. Be the first.',
    listErr: 'The list did not load. Refresh the page.',
    tally: 'places taken',
    detail: function (c) { return 'Confirmed: ' + c.ok + '. Applied: ' + c.fresh + '. Waiting list: ' + c.wait + '.'; },
    takenList: 'Already taken: ',
    e: {
      first: 'Enter your first name', last: 'Enter your last name', phone: 'Enter your phone with the country code, for example +357 99 123456',
      tg: 'Enter your Telegram username: Latin letters, digits and underscores', mail: 'Check the email address',
      car: 'Enter the make and model', hp: 'Horsepower as a number, 30 to 2000', num: 'Car number as a number, 1 to 999',
      adult: 'You must be 18 or older to take part', rules: 'Confirm that you have read the rules and the car requirements',
      list: 'Without this consent we cannot show you in the entry list'
    },
    taken: function (n) { return 'Number ' + n + ' is already taken. Choose another one.'; },
    gone: 'This number has just been taken. Choose another one.',
    fix: 'Check the marked fields.',
    sending: 'Sending your entry…',
    net: 'Your entry was not sent. Check your connection and press "Send entry" again: everything you typed is still in the form.',
    dup: 'There is already an entry with this phone or Telegram. If you need to change something, message the organiser.',
    closed: 'Entries are closed.',
    preview: 'This is a sample form: nothing was sent. Entries are not connected yet.',
    doneOk: function (place, places) { return place ? 'Your entry is in. Your place in the list: ' + place + ' of ' + places + '.' : 'Your entry is in.'; },
    doneWait: function () { return 'Your entry is in, but there are no free places left: you are on the waiting list. If a place opens up, the organiser will message you.'; },
    photoLost: 'The photo could not be read: please send it to the organiser on Telegram.'
  };

  function $(s, root) { return (root || document).querySelector(s); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;   // только текст: имя из заявки никогда не становится разметкой
    return n;
  }

  var loaded = null;
  function load() {
    if (!api) return Promise.reject(new Error('off'));
    if (!loaded) {
      loaded = fetch(api + (api.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now())
        .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
        .then(function (d) { if (!d || !d.ok || !d.items) throw new Error('bad'); return d; });
    }
    return loaded;
  }
  function tally(d) {
    var c = { ok: 0, fresh: 0, wait: 0 };
    d.items.forEach(function (x) { c[x.s === 'ok' || x.s === 'wait' ? x.s : 'fresh']++; });
    return c;
  }

  // Строка «Занято мест: 7 из 20» на главной и над формой.
  var countBox = $('[data-count]');
  if (countBox && api) load().then(function (d) {
    ($('a', countBox) || countBox).textContent = T.count(d.taken, d.places);
    countBox.hidden = false;
  }).catch(function () {});

  // Страница «Участники».
  var listBox = $('[data-list]');
  if (listBox && api) load().then(function (d) {
    var big = $('[data-tally]');
    if (big) {
      big.textContent = '';
      big.appendChild(el('b', '', d.taken + ' / ' + d.places));
      big.appendChild(el('span', '', T.tally));
      big.hidden = false;
      var det = $('[data-tally-detail]');
      if (det) { det.textContent = T.detail(tally(d)); det.hidden = false; }
    }
    listBox.textContent = '';
    if (!d.items.length) { listBox.appendChild(el('p', '', T.empty)); return; }
    var wrap = el('div', 'tw'), table = el('table', 'entries'), head = el('tr'), body = el('tbody');
    T.cols.forEach(function (c) { var th = el('th', '', c); th.scope = 'col'; head.appendChild(th); });
    var thead = el('thead'); thead.appendChild(head); table.appendChild(thead);
    d.items.forEach(function (x) {
      var tr = el('tr'), st = el('td'), mark = el('span', 'st st-' + (T.st[x.s] ? x.s : 'fresh'), T.st[x.s] || T.st.fresh);
      tr.appendChild(el('td', '', x.n || ''));
      tr.appendChild(el('td', '', x.name));
      tr.appendChild(el('td', '', x.car));
      st.appendChild(mark); tr.appendChild(st);
      body.appendChild(tr);
    });
    table.appendChild(body); wrap.appendChild(table); listBox.appendChild(wrap);
  }).catch(function () {
    listBox.textContent = '';
    listBox.appendChild(el('p', 'form-status bad', T.listErr));
  });

  // Заявка пилота.
  var form = $('#entry');
  if (!form) return;
  var btn = $('button[type=submit]', form), stat = $('.form-status', form), done = $('[data-done]'), closedBox = $('[data-closed]');
  var ORDER = ['first', 'last', 'phone', 'tg', 'mail', 'car', 'hp', 'num', 'adult', 'rules', 'list'];
  var takenNums = [], busy = false;
  function field(id) { return document.getElementById('f-' + id); }
  function setErr(id, msg) {
    var f = field(id), e = document.getElementById('e-' + id);
    if (f) { if (msg) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); }
    if (e) { e.textContent = msg || ''; e.hidden = !msg; }
  }
  function say(msg, bad) { stat.textContent = msg; stat.className = 'form-status' + (bad ? ' bad' : ''); }
  function read() {
    var v = function (id) { return field(id).value.replace(/\s+/g, ' ').trim(); };
    return {
      first: v('first'), last: v('last'), phone: v('phone'),
      tg: v('tg').replace(/^(https?:\/\/)?(t\.me|telegram\.me)\//i, '').replace(/^@+/, ''),
      mail: v('mail'), ig: v('ig').replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').replace(/^@+/, '').replace(/\/+$/, ''),
      city: v('city'), car: v('car'), hp: v('hp'), num: v('num'), note: v('note'),
      adult: field('adult').checked, rules: field('rules').checked, list: field('list').checked,
      lang: lang, site: field('site').value
    };
  }
  function check(d) {
    var e = {}, digits = d.phone.replace(/\D/g, ''), hp = parseInt(d.hp, 10), num = parseInt(d.num, 10);
    if (d.first.length < 2) e.first = T.e.first;
    if (d.last.length < 2) e.last = T.e.last;
    if (digits.length < 7 || digits.length > 15) e.phone = T.e.phone;
    if (!/^[A-Za-z0-9_]{4,32}$/.test(d.tg)) e.tg = T.e.tg;
    if (d.mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.mail)) e.mail = T.e.mail;
    if (d.car.length < 2) e.car = T.e.car;
    if (!/^\d+$/.test(d.hp) || hp < 30 || hp > 2000) e.hp = T.e.hp;
    if (!/^\d+$/.test(d.num) || num < 1 || num > 999) e.num = T.e.num;
    else if (takenNums.indexOf(num) >= 0) e.num = T.taken(num);
    if (!d.adult) e.adult = T.e.adult;
    if (!d.rules) e.rules = T.e.rules;
    if (!d.list) e.list = T.e.list;
    return e;
  }
  function showErrors(e) {
    var first = null;
    ORDER.forEach(function (id) { setErr(id, e[id]); if (e[id] && !first) first = field(id); });
    return first;
  }
  ORDER.forEach(function (id) {
    var f = field(id);
    f.addEventListener(f.type === 'checkbox' ? 'change' : 'input', function () {
      var n = parseInt(f.value, 10);
      setErr(id, id === 'num' && takenNums.indexOf(n) >= 0 ? T.taken(n) : '');
      if (stat.className.indexOf('bad') >= 0) say('');
    });
  });

  // Фото уменьшается прямо в телефоне или компьютере, чтобы заявка уходила быстро и по мобильной связи.
  function photoData(file) {
    return new Promise(function (resolve) {
      if (!file) return resolve('');
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var out = '';
        try {
          [[1600, 0.82], [1200, 0.72], [900, 0.6]].some(function (o) {
            var k = Math.min(1, o[0] / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            var s = c.toDataURL('image/jpeg', o[1]);
            if (s.indexOf('data:image/jpeg;base64,') === 0 && s.length < 2700000) { out = s; return true; }
            return false;
          });
        } catch (err) { out = ''; }
        URL.revokeObjectURL(url); resolve(out);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(''); };
      img.src = url;
    });
  }

  if (api) load().then(function (d) {
    takenNums = d.items.map(function (x) { return x.n; }).filter(Boolean).sort(function (a, b) { return a - b; });
    var hint = document.getElementById('h-num');
    if (hint && takenNums.length) hint.textContent += ' ' + T.takenList + takenNums.join(', ') + '.';
    if (!d.open) { form.hidden = true; if (closedBox) closedBox.hidden = false; return; }
    var fullBox = $('[data-full]');
    if (fullBox && d.taken >= d.places) { fullBox.textContent = T.full; fullBox.hidden = false; }
  }).catch(function () {});

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (busy) return;
    var d = read(), first = showErrors(check(d));
    if (first) { say(T.fix, true); first.focus(); return; }
    if (!api) { say(T.preview, true); return; }
    var pick = function (id) { var f = field(id); return f && f.files && f.files[0]; };
    var carFile = pick('photo'), faceFile = pick('face'), photoLost = false;
    busy = true; btn.disabled = true; say(T.sending);
    // Два фото готовятся по очереди, чтобы слабому телефону хватило памяти.
    photoData(carFile).then(function (car) {
      return photoData(faceFile).then(function (face) { return [car, face]; });
    }).then(function (p) {
      photoLost = (!!carFile && !p[0]) || (!!faceFile && !p[1]);
      d.photo = p[0]; d.face = p[1];   // photo: машина, face: пилот
      // Тело уходит простым текстом: так браузер не шлёт предварительный запрос, который Apps Script не принимает.
      return fetch(api, { method: 'POST', body: JSON.stringify(d) });
    }).then(function (r) {
      if (!r.ok) throw new Error('http');
      return r.json();
    }).then(function (r) {
      if (r.ok) {
        form.hidden = true;
        $('[data-done-text]', done).textContent = (r.status === 'wait' ? T.doneWait(r.places) : T.doneOk(r.place, r.places)) + (photoLost ? ' ' + T.photoLost : '');
        done.hidden = false; done.focus();
        if (countBox) countBox.hidden = true;
        return;
      }
      if (r.error === 'number') { setErr('num', T.gone); field('num').focus(); say(T.fix, true); }
      else if (r.error === 'duplicate') say(T.dup, true);
      else if (r.error === 'closed') { say(T.closed, true); }
      else if (r.error === 'invalid') { var e = {}; (r.fields || []).forEach(function (id) { e[id] = T.e[id] || T.fix; }); var f = showErrors(e); say(T.fix, true); if (f) f.focus(); }
      else say(T.net, true);
    }).catch(function () {
      say(T.net, true);
    }).then(function () {
      busy = false; btn.disabled = false;
    });
  });
})();
