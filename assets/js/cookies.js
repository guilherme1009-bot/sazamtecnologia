/* ==========================================================================
   Sazam Tecnologia — cookies.js
   LGPD-aligned cookie consent:
   - Strictly necessary storage (language, consent record) works without consent.
   - Analytics/advertising cookies stay OFF until valid consent is given.
   - The choice is persisted and can be changed via the footer button.
   - Navigation alone is never treated as consent.
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'sazam-cookie-consent';
  var CONSENT_VERSION = '1';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function readConsent() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.version === CONSENT_VERSION) return parsed;
      return null;
    } catch (e) {
      return null;
    }
  }

  function writeConsent(consent) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    } catch (e) { /* storage unavailable */ }
  }

  function text(key, fallback) {
    var api = window.SazamI18n;
    var value = api && api.t(key);
    return value || fallback;
  }

  function t(key, fallback) { return text(key, fallback); }

  /* ------------------------------------------------------------------
     Banner
  ------------------------------------------------------------------ */
  function buildBanner(onOpenPrefs) {
    var banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', t('cookies.bannerAria', 'Aviso de cookies'));

    var title = document.createElement('h2');
    title.textContent = t('cookies.title', 'Cookies');

    var message = document.createElement('p');
    message.textContent = t('cookies.message', 'Utilizamos cookies para garantir o funcionamento do site e melhorar sua experiência. Você pode aceitar ou recusar cookies não essenciais.');

    var policyLink = document.createElement('a');
    policyLink.href = 'privacidade.html';
    policyLink.setAttribute('data-i18n', 'cookies.privacyLink');
    policyLink.textContent = t('cookies.privacyLink', 'Política de Privacidade');

    message.appendChild(document.createTextNode(' '));
    message.appendChild(policyLink);

    var actions = document.createElement('div');
    actions.className = 'cookie-actions';

    function makeBtn(cls, i18nKey, fallback, onClick) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ' + cls;
      btn.textContent = t(i18nKey, fallback);
      btn.addEventListener('click', onClick);
      return btn;
    }

    actions.appendChild(makeBtn('btn-primary', 'cookies.acceptAll', 'Aceitar todos', function () {
      saveAndClose({ necessary: true, analytics: true, preferences: true }, banner);
    }));

    actions.appendChild(makeBtn('btn-secondary', 'cookies.rejectNonEssential', 'Recusar não essenciais', function () {
      saveAndClose({ necessary: true, analytics: false, preferences: false }, banner);
    }));

    actions.appendChild(makeBtn('btn-secondary', 'cookies.customize', 'Personalizar', function () {
      onOpenPrefs();
    }));

    banner.appendChild(title);
    banner.appendChild(message);
    banner.appendChild(actions);
    document.body.appendChild(banner);

    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        banner.classList.add('visible');
      });
    });

    return banner;
  }

  function dismissBanner(banner) {
    if (!banner) return;
    banner.classList.remove('visible');
    setTimeout(function () {
      if (banner.parentNode) banner.parentNode.removeChild(banner);
    }, 400);
  }

  function saveAndClose(choice, banner) {
    writeConsent({
      version: CONSENT_VERSION,
      necessary: true,
      analytics: !!choice.analytics,
      preferences: !!choice.preferences,
      date: new Date().toISOString()
    });
    applyConsent(choice);
    dismissBanner(banner);
    closeModal();
  }

  /* ------------------------------------------------------------------
     Preferences modal
  ------------------------------------------------------------------ */
  var modalState = { backdrop: null, banner: null, temp: null };

  var CATEGORIES = [
    {
      key: 'necessary',
      i18nTitle: 'cookies.categories.necessary.title',
      i18nDesc: 'cookies.categories.necessary.description',
      fallbackTitle: 'Estritamente necessários',
      fallbackDesc: 'Essenciais para o funcionamento do site, como idioma escolhido e registro do seu consentimento. Não podem ser desativados.',
      locked: true
    },
    {
      key: 'preferences',
      i18nTitle: 'cookies.categories.preferences.title',
      i18nDesc: 'cookies.categories.preferences.description',
      fallbackTitle: 'Preferências',
      fallbackDesc: 'Ajudam a lembrar escolhas que melhoram sua experiência de navegação.',
      locked: false
    },
    {
      key: 'analytics',
      i18nTitle: 'cookies.categories.analytics.title',
      i18nDesc: 'cookies.categories.analytics.description',
      fallbackTitle: 'Analíticos e estatísticos',
      fallbackDesc: 'Medem de forma agregada como o site é usado. Ficam desativados até receberem consentimento.',
      locked: false
    }
  ];

  function buildModal(onOpenPrefsDeps) {
    var backdrop = document.createElement('div');
    backdrop.className = 'cookie-modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');

    var modal = document.createElement('div');
    modal.className = 'cookie-modal';

    var title = document.createElement('h2');
    title.textContent = t('cookies.prefsTitle', 'Preferências de cookies');

    var intro = document.createElement('p');
    intro.className = 'muted';
    intro.style.fontSize = '0.9rem';
    intro.style.marginBottom = '16px';
    intro.textContent = t('cookies.prefsIntro', 'Escolha quais categorias de cookies podem ser utilizadas. Cookies estritamente necessários permanecem sempre ativos.');

    modal.appendChild(title);
    modal.appendChild(intro);

    var switches = {};

    CATEGORIES.forEach(function (cat) {
      var current = modalState.temp && modalState.temp[cat.key] ? modalState.temp[cat.key] : false;

      var section = document.createElement('div');
      section.className = 'cookie-category';

      var header = document.createElement('header');

      var h3 = document.createElement('h3');
      h3.textContent = t(cat.i18nTitle, cat.fallbackTitle);

      header.appendChild(h3);

      if (cat.locked) {
        var lockedTag = document.createElement('span');
        lockedTag.className = 'tag';
        lockedTag.style.marginBottom = '0';
        lockedTag.textContent = t('cookies.alwaysActive', 'Sempre ativos');
        header.appendChild(lockedTag);
      } else {
        var label = document.createElement('label');
        label.className = 'switch';

        var input = document.createElement('input');
        input.type = 'checkbox';
        input.checked = current;
        input.setAttribute('aria-label', t(cat.i18nTitle, cat.fallbackTitle));
        input.addEventListener('change', function () {
          modalState.temp[cat.key] = input.checked;
        });

        var track = document.createElement('span');
        track.className = 'track';

        label.appendChild(input);
        label.appendChild(track);
        header.appendChild(label);
        switches[cat.key] = input;
      }

      section.appendChild(header);

      var desc = document.createElement('p');
      desc.textContent = t(cat.i18nDesc, cat.fallbackDesc);
      section.appendChild(desc);

      modal.appendChild(section);
    });

    var actions = document.createElement('div');
    actions.className = 'cookie-modal-actions';

    function modalBtn(cls, i18nKey, fallback, onClick) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn ' + cls;
      btn.textContent = t(i18nKey, fallback);
      btn.addEventListener('click', onClick);
      return btn;
    }

    actions.appendChild(modalBtn('btn-secondary', 'cookies.rejectNonEssential', 'Recusar não essenciais', function () {
      modalState.temp = { necessary: true, analytics: false, preferences: false };
      saveAndClose(modalState.temp, modalState.banner);
    }));

    actions.appendChild(modalBtn('btn-secondary', 'cookies.savePrefs', 'Salvar preferências', function () {
      saveAndClose({
        necessary: true,
        preferences: !!(switches.preferences && switches.preferences.checked),
        analytics: !!(switches.analytics && switches.analytics.checked)
      }, modalState.banner);
    }));

    actions.appendChild(modalBtn('btn-primary', 'cookies.acceptAll', 'Aceitar todos', function () {
      saveAndClose({ necessary: true, analytics: true, preferences: true }, modalState.banner);
    }));

    modal.appendChild(actions);
    backdrop.appendChild(modal);
    document.body.appendChild(backdrop);
    modalState.backdrop = backdrop;

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });

    document.addEventListener('keydown', function esc(e) {
      if (e.key === 'Escape') {
        closeModal();
        document.removeEventListener('keydown', esc);
      }
    });

    return backdrop;
  }

  function openPreferences() {
    var consent = readConsent();
    modalState.temp = {
      necessary: true,
      preferences: consent ? !!consent.preferences : false,
      analytics: consent ? !!consent.analytics : false
    };
    buildModal();
    requestAnimationFrame(function () {
      if (modalState.backdrop) modalState.backdrop.classList.add('open');
    });
  }

  function closeModal() {
    if (modalState.backdrop) {
      modalState.backdrop.classList.remove('open');
      var el = modalState.backdrop;
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 300);
      modalState.backdrop = null;
    }
  }

  /* ------------------------------------------------------------------
     Consent application hook.
     Third-party analytics/advertising scripts must only be started
     from here, and only when consent.analytics is true.
     ------------------------------------------------------------------ */
  function applyConsent(consent) {
    document.dispatchEvent(new CustomEvent('sazam:consentchanged', {
      detail: { analytics: !!consent.analytics, preferences: !!consent.preferences }
    }));
    // No analytics or advertising scripts are currently installed on this
    // site. If any are added in the future, load them ONLY inside a check
    // of consent.analytics / consent.preferences here.
  }

  /* ------------------------------------------------------------------
     Footer preferences button & re-open without banner
  ------------------------------------------------------------------ */
  function initFooterButton() {
    var btn = document.querySelector('[data-cookie-prefs]');
    if (!btn) return;
    btn.addEventListener('click', openPreferences);
  }

  function init() {
    initFooterButton();

    var consent = readConsent();
    applyConsent(consent || { necessary: true, analytics: false, preferences: false });

    if (consent) return; // valid choice already stored: no banner

    buildBanner(openPreferences);
  }

  window.SazamCookies = { init: init, openPreferences: openPreferences, readConsent: readConsent };
})();
