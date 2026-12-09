/* ==========================================================================
   Sazam Tecnologia — i18n.js
   Multilingual system: loads JSON locales, applies translations via
   data-i18n attributes, persists the choice, handles RTL for Arabic.
   Translation values are inserted with textContent only (XSS-safe).
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'sazam-lang';
  var DEFAULT_LANG = 'pt-BR';

  var LANGUAGES = [
    { code: 'pt-BR', file: 'pt-BR.json', nativeName: 'Português (Brasil)', dir: 'ltr' },
    { code: 'en', file: 'en.json', nativeName: 'English', dir: 'ltr' },
    { code: 'es', file: 'es.json', nativeName: 'Español', dir: 'ltr' },
    { code: 'ru', file: 'ru.json', nativeName: 'Русский', dir: 'ltr' },
    { code: 'zh-CN', file: 'zh-CN.json', nativeName: '简体中文', dir: 'ltr' },
    { code: 'el', file: 'el.json', nativeName: 'Ελληνικά', dir: 'ltr' },
    { code: 'fr', file: 'fr.json', nativeName: 'Français', dir: 'ltr' },
    { code: 'de', file: 'de.json', nativeName: 'Deutsch', dir: 'ltr' },
    { code: 'it', file: 'it.json', nativeName: 'Italiano', dir: 'ltr' },
    { code: 'ja', file: 'ja.json', nativeName: '日本語', dir: 'ltr' },
    { code: 'ar', file: 'ar.json', nativeName: 'العربية', dir: 'rtl' },
    { code: 'hi', file: 'hi.json', nativeName: 'हिन्दी', dir: 'ltr' }
  ];

  var currentLang = DEFAULT_LANG;
  var dictionaries = {};
  var pending = [];

  function meta(code) {
    for (var i = 0; i < LANGUAGES.length; i++) {
      if (LANGUAGES[i].code === code) return LANGUAGES[i];
    }
    return null;
  }

  function savedLang() {
    try {
      var stored = localStorage.getItem(STORAGE_KEY);
      if (stored && meta(stored)) return stored;
    } catch (e) { /* storage unavailable */ }
    return null;
  }

  function browserLang() {
    var candidates = [];
    if (navigator.languages) candidates = navigator.languages.slice();
    if (navigator.language) candidates.push(navigator.language);
    for (var i = 0; i < candidates.length; i++) {
      var value = String(candidates[i]).toLowerCase();
      for (var j = 0; j < LANGUAGES.length; j++) {
        var code = LANGUAGES[j].code.toLowerCase();
        if (value === code || value.indexOf(code + '-') === 0 || value.split('-')[0] === code.split('-')[0]) {
          return LANGUAGES[j].code;
        }
      }
    }
    return DEFAULT_LANG;
  }

  function fetchLocale(code) {
    if (dictionaries[code]) return Promise.resolve(dictionaries[code]);
    var info = meta(code);
    if (!info) return Promise.reject(new Error('unknown language'));
    return fetch('locales/' + info.file, { cache: 'force-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('locale request failed');
        return res.json();
      })
      .then(function (data) {
        dictionaries[code] = data;
        return data;
      });
  }

  function lookup(dict, key) {
    if (!dict) return null;
    var parts = key.split('.');
    var node = dict;
    for (var i = 0; i < parts.length; i++) {
      if (node == null || typeof node !== 'object') return null;
      node = node[parts[i]];
    }
    return typeof node === 'string' ? node : null;
  }

  function applyLanguage(code) {
    var info = meta(code) || meta(DEFAULT_LANG);
    currentLang = info.code;

    document.documentElement.lang = info.code;
    document.documentElement.dir = info.dir;

    var dict = dictionaries[info.code];

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var value = lookup(dict, key);
      if (value !== null) el.textContent = value;
    });

    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var spec = el.getAttribute('data-i18n-attr');
      var idx = spec.indexOf(':');
      if (idx < 1) return;
      var attr = spec.slice(0, idx);
      var key = spec.slice(idx + 1);
      var value = lookup(dict, key);
      if (value !== null) el.setAttribute(attr, value);
    });

    document.querySelectorAll('[data-i18n-active-lang]').forEach(function (el) {
      el.textContent = info.code === 'pt-BR' ? 'PT' : info.code.toUpperCase();
    });

    document.dispatchEvent(new CustomEvent('sazam:languagechanged', {
      detail: { lang: info.code, dict: dict || null }
    }));
  }

  function setLanguage(code, persist) {
    var info = meta(code);
    if (!info) return Promise.resolve();
    return fetchLocale(info.code).then(function () {
      applyLanguage(info.code);
      if (persist) {
        try { localStorage.setItem(STORAGE_KEY, info.code); } catch (e) { /* ignore */ }
      }
    });
  }

  /* ------------------------------------------------------------------
     Language selector UI
  ------------------------------------------------------------------ */
  function buildLangMenu() {
    var menu = document.querySelector('.lang-menu');
    if (!menu) return;
    menu.innerHTML = '';

    LANGUAGES.forEach(function (lang) {
      var item = document.createElement('button');
      item.type = 'button';
      item.setAttribute('role', 'option');
      item.setAttribute('data-lang-code', lang.code);
      item.setAttribute('aria-selected', lang.code === currentLang ? 'true' : 'false');

      var name = document.createElement('span');
      name.textContent = lang.nativeName;
      item.appendChild(name);

      item.addEventListener('click', function () {
        setLanguage(lang.code, true);
        closeLangMenu();
      });

      menu.appendChild(item);
    });
  }

  function refreshLangMenu() {
    document.querySelectorAll('.lang-menu [data-lang-code]').forEach(function (item) {
      item.setAttribute('aria-selected', item.getAttribute('data-lang-code') === currentLang ? 'true' : 'false');
    });
  }

  function closeLangMenu() {
    var menu = document.querySelector('.lang-menu');
    var btn = document.querySelector('.lang-btn');
    if (menu) menu.classList.remove('open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  function initLangSelector() {
    var btn = document.querySelector('.lang-btn');
    var menu = document.querySelector('.lang-menu');
    if (!btn || !menu) return;

    buildLangMenu();

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', function (e) {
      if (!menu.classList.contains('open')) return;
      if (!menu.contains(e.target) && e.target !== btn && !btn.contains(e.target)) closeLangMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        closeLangMenu();
        btn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------
     Public API & boot
  ------------------------------------------------------------------ */
  window.SazamI18n = {
    init: function () {
      initLangSelector();
      var initial = savedLang() || browserLang();
      setLanguage(initial, false).then(function () {
        refreshLangMenu();
        pending.splice(0).forEach(function (fn) { fn(); });
      });
    },
    setLanguage: setLanguage,
    getCurrent: function () { return currentLang; },
    t: function (key) {
      return lookup(dictionaries[currentLang], key);
    },
    onReady: function (fn) {
      if (dictionaries[currentLang]) fn();
      else pending.push(fn);
    },
    refreshMenu: refreshLangMenu
  };
})();
