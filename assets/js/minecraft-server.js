(function () {
  'use strict';

  var POLL_INTERVAL_MS = 15000;
  var STATUS_PATH = '/status';
  var ROOT_ID = 'minecraft-server';
  var SERVERS_ID = 'mc-servers';
  var TRAILING_SLASH = /\/+$/;
  var VALID_ICON = /^(data:image\/|https?:\/\/)/i;
  var VERSION_RE = /\d+(?:\.\d+)+/;
  var VERSION_WIKI_PREFIX = 'https://ru.minecraft.wiki/w/';
  var VERSION_WIKI_SUFFIX = '_(Java_Edition)';
  var COPIED_FEEDBACK_MS = 1500;
  var CSS_COPIED = 'is-copied';
  var CSS_COPY = 'mc-copy';
  var CSS_MAP_ACTIVE = 'mc-map-active';
  var MAP_ID = 'mc-map';
  var MAP_OPEN_ID = 'mc-map-btn';
  var MAP_CLOSE_ID = 'mc-map-close';
  var MAP_TEMPLATE_ID = 'mc-map-template';
  var MAP_STORAGE_KEY = 'mc-map';             // ставит команда mc-map-show консоли главной страницы (те же константы в script.js)
  var MAP_STORAGE_SHOW = 'show';

  var TXT = {
    error: 'Не удалось получить статус',
    noConfig: 'Источник данных не настроен',
    online: 'Онлайн',
    starting: 'Запускается…',
    offline: 'Оффлайн',
    copied: 'Скопировано!'
  };

  var CSS_STATUS = 'mc-card__status';
  var CSS_DOT = 'mc-status-dot';
  var CSS_LABEL = 'mc-status-label';
  var CSS_SEP = 'mc-card__sep';
  var CSS_ONLINE = 'is-online';
  var CSS_STARTING = 'is-starting';
  var CSS_OFFLINE = 'is-offline';

  var root = document.getElementById(ROOT_ID);
  if (!root) return;

  var box = document.getElementById(SERVERS_ID);
  if (!box) return;

  var cards = Array.prototype.slice.call(box.querySelectorAll('[data-server-id]'));

  initCopyButtons();
  initMap();

  var base = (root.getAttribute('data-proxy-base') || '').replace(TRAILING_SLASH, '');
  if (!base) {
    setState(TXT.noConfig);
    return;
  }

  function setState(text) {
    cards.forEach(function (card) {
      card.querySelector('.mc-card__meta').textContent = text;
    });
  }

  // Crafty при недоступном сервере отдаёт строку "False" / null вместо данных — считаем это «нет значения».
  function cleanStr(value) {
    if (value === null || value === undefined) return '';
    var s = String(value).trim();
    var low = s.toLowerCase();
    if (s === '' || low === 'false' || low === 'none' || low === 'null') return '';
    return s;
  }

  function truthy(value) {
    if (value === true) return true;
    if (typeof value === 'number') return value !== 0;
    if (typeof value === 'string') {
      var s = value.trim().toLowerCase();
      return s === 'true' || s === '1' || s === 'yes';
    }
    return false;
  }

  function createStatus(state) {
    var map = {
      online: { mod: CSS_ONLINE, text: TXT.online },
      starting: { mod: CSS_STARTING, text: TXT.starting },
      offline: { mod: CSS_OFFLINE, text: TXT.offline }
    };
    var s = map[state] || map.offline;

    var wrap = document.createElement('span');
    wrap.className = CSS_STATUS;

    var dot = document.createElement('span');
    dot.className = CSS_DOT + ' ' + s.mod;
    wrap.appendChild(dot);

    var label = document.createElement('span');
    label.className = CSS_LABEL + ' ' + s.mod;
    label.textContent = s.text;
    wrap.appendChild(label);

    return wrap;
  }

  function updateCard(card, server) {
    var meta = card.querySelector('.mc-card__meta');
    if (!server) {
      meta.textContent = TXT.error;
      return;
    }
    var icon = card.querySelector('.mc-card__icon');
    if (server.icon && VALID_ICON.test(server.icon) && icon.getAttribute('src') !== server.icon) {
      icon.src = server.icon;
    }
    var version = cleanStr(server.version);
    var state = truthy(server.running) ? (version ? 'online' : 'starting') : 'offline';
    meta.textContent = '';
    meta.appendChild(createStatus(state));

    var max = Number(server.max) || 0;
    var extras = [];
    if (max > 0) extras.push((Number(server.online) || 0) + ' / ' + max);
    if (version !== '') extras.push(version);
    extras.forEach(function (text) {
      var sep = document.createElement('span');
      sep.className = CSS_SEP;
      sep.textContent = '·';
      meta.appendChild(sep);
      var seg = document.createElement('span');
      seg.textContent = text;
      meta.appendChild(seg);
    });

    updateVersion(card.querySelector('.mc-version-link'), version);
  }

  function updateVersion(el, rawVersion) {
    if (!el) return;
    var clean = cleanStr(rawVersion);
    if (clean === '') return;                 // нет данных (сервер не опрошен) — оставляем дефолт
    var match = clean.match(VERSION_RE);
    if (!match) return;                       // обновляем только если нашли номер версии
    el.textContent = match[0];
    if (el.tagName === 'A') {                 // ссылка на вики синхронизируется с версией
      el.href = VERSION_WIKI_PREFIX + match[0] + VERSION_WIKI_SUFFIX;
    }
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (e) {
        reject(e);
      }
    });
  }

  function initCopyButtons() {
    var buttons = root.querySelectorAll('.' + CSS_COPY);
    Array.prototype.forEach.call(buttons, function (btn) {
      var card = btn.closest('[data-server-id]');
      var label = card && card.querySelector('.mc-connect__addr-label');
      var original = label && label.textContent;
      var feedback = label || btn;
      var timeout;
      btn.addEventListener('click', function () {
        copyText((btn.getAttribute('data-copy') || btn.textContent).trim()).then(function () {
          clearTimeout(timeout);
          if (label) label.textContent = TXT.copied;
          feedback.classList.add(CSS_COPIED);
          timeout = setTimeout(function () {
            feedback.classList.remove(CSS_COPIED);
            if (label) label.textContent = original;
          }, COPIED_FEEDBACK_MS);
        }).catch(function () {});
      });
    });
  }

  // Карта мира выключена: фон BlueMap лежит в <template> и не грузится, кнопка «Посмотреть карту» скрыта.
  // Включает их в этом браузере команда mc-map-show консоли главной страницы - флагом в localStorage.
  function mapEnabled() {
    try {
      return localStorage.getItem(MAP_STORAGE_KEY) === MAP_STORAGE_SHOW;
    } catch (e) {
      return false;                           // браузер запретил хранилище - карта остаётся выключенной
    }
  }

  // Кнопка «Посмотреть карту»: карта на весь экран и интерактивна, затенение убрано.
  function initMap() {
    var template = document.getElementById(MAP_TEMPLATE_ID);
    var openBtn = document.getElementById(MAP_OPEN_ID);
    if (!template || !openBtn || !mapEnabled()) return;
    template.parentNode.replaceChild(document.importNode(template.content, true), template);
    openBtn.hidden = false;

    var iframe = document.getElementById(MAP_ID);
    var closeBtn = document.getElementById(MAP_CLOSE_ID);
    var rootEl = document.documentElement;

    function setOpen(open) {
      if (open) {
        rootEl.classList.add(CSS_MAP_ACTIVE);
        iframe.removeAttribute('aria-hidden');
      } else {
        rootEl.classList.remove(CSS_MAP_ACTIVE);
        iframe.setAttribute('aria-hidden', 'true');
      }
    }

    openBtn.addEventListener('click', function () { setOpen(true); });
    closeBtn.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
  }

  function render(json) {
    var list = json && json.status === 'ok' && json.data ? json.data : null;
    if (!Array.isArray(list)) {
      setState(TXT.error);
      return;
    }
    var byId = Object.create(null);
    list.forEach(function (server) { byId[server.id] = server; });
    cards.forEach(function (card) {
      updateCard(card, byId[card.getAttribute('data-server-id')]);
    });
  }

  function load() {
    fetch(base + STATUS_PATH, { cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(render)
      .catch(function () {
        setState(TXT.error);
      });
  }

  var timer = null;

  function startPolling() {
    stopPolling();
    timer = setInterval(load, POLL_INTERVAL_MS);
  }

  function stopPolling() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  load();
  startPolling();

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stopPolling();
    } else {
      load();
      startPolling();
    }
  });
})();
