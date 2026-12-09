/* ==========================================================================
   Sazam Tecnologia — countdown.js
   Countdown to the official return: January 1st, 2027 (00:00, America/Sao_Paulo).
   When the date passes, the countdown is replaced by a "we are back" message.
   The target date is fixed and timezone-aware — never invented on the fly.
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'sazam-countdown-done';

  // 2027-01-01T00:00:00-03:00 (Brasília time) == 2027-01-01T03:00:00Z
  var TARGET_UTC_MS = Date.UTC(2027, 0, 1, 3, 0, 0);

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function labels() {
    var api = window.SazamI18n;
    return {
      days: (api && api.t('countdown.days')) || 'Dias',
      hours: (api && api.t('countdown.hours')) || 'Horas',
      minutes: (api && api.t('countdown.minutes')) || 'Minutos',
      seconds: (api && api.t('countdown.seconds')) || 'Segundos',
      returnedTitle: (api && api.t('countdown.returnedTitle')) || 'A Sazam retornou.',
      returnedText: (api && api.t('countdown.returnedText')) || 'A Sazam está de volta oficialmente. Uma nova era começa agora.'
    };
  }

  function buildCountdown(root, parts) {
    root.innerHTML = '';
    root.classList.remove('returned-card');
    root.classList.add('countdown');

    var label = document.createElement('p');
    label.className = 'countdown-label';
    label.setAttribute('data-i18n', 'countdown.title');
    label.textContent = labels().days && window.SazamI18n && window.SazamI18n.t('countdown.title') || 'Contagem regressiva para o retorno';

    var grid = document.createElement('div');
    grid.className = 'count-grid';
    grid.setAttribute('role', 'timer');
    grid.setAttribute('aria-live', 'off');

    var units = [
      { cls: 'count-days', name: parts.days },
      { cls: 'count-hours', name: parts.hours },
      { cls: 'count-minutes', name: parts.minutes },
      { cls: 'count-seconds', name: parts.seconds }
    ];

    units.forEach(function (unit) {
      var cell = document.createElement('div');
      cell.className = 'count-cell';

      var value = document.createElement('span');
      value.className = 'count-value ' + unit.cls;
      value.textContent = '00';

      var name = document.createElement('span');
      name.className = 'count-name';
      name.textContent = unit.name;

      cell.appendChild(value);
      cell.appendChild(name);
      grid.appendChild(cell);
    });

    root.appendChild(label);
    root.appendChild(grid);
    return {
      days: root.querySelector('.count-days'),
      hours: root.querySelector('.count-hours'),
      minutes: root.querySelector('.count-minutes'),
      seconds: root.querySelector('.count-seconds')
    };
  }

  function showReturned(root) {
    root.innerHTML = '';
    root.classList.remove('countdown');
    root.classList.add('returned-card');

    var title = document.createElement('h3');
    title.textContent = labels().returnedTitle;

    var text = document.createElement('p');
    text.textContent = labels().returnedText;

    root.appendChild(title);
    root.appendChild(text);
  }

  function render(els, remaining) {
    var totalSeconds = Math.max(0, Math.floor(remaining / 1000));
    var days = Math.floor(totalSeconds / 86400);
    var hours = Math.floor((totalSeconds % 86400) / 3600);
    var minutes = Math.floor((totalSeconds % 3600) / 60);
    var seconds = totalSeconds % 60;

    els.days.textContent = String(days);
    els.hours.textContent = pad(hours);
    els.minutes.textContent = pad(minutes);
    els.seconds.textContent = pad(seconds);
  }

  function init() {
    var root = document.querySelector('[data-countdown]');
    if (!root) return;

    var arrived = false;
    try {
      arrived = sessionStorage.getItem(STORAGE_KEY) === '1' || Date.now() >= TARGET_UTC_MS;
    } catch (e) {
      arrived = Date.now() >= TARGET_UTC_MS;
    }

    if (arrived || Date.now() >= TARGET_UTC_MS) {
      showReturned(root);
      return;
    }

    var parts = labels();
    var els = buildCountdown(root, parts);
    render(els, TARGET_UTC_MS - Date.now());

    var timer = setInterval(function () {
      var remaining = TARGET_UTC_MS - Date.now();
      if (remaining <= 0) {
        clearInterval(timer);
        try { sessionStorage.setItem(STORAGE_KEY, '1'); } catch (e) { /* ignore */ }
        showReturned(root);
        return;
      }
      render(els, remaining);
    }, 1000);

    // Re-render labels when the language changes
    document.addEventListener('sazam:languagechanged', function () {
      var stillCounting = root.classList.contains('countdown');
      if (stillCounting) {
        var newParts = labels();
        var newEls = buildCountdown(root, newParts);
        // preserve current values
        els = newEls;
        render(els, TARGET_UTC_MS - Date.now());
      } else {
        showReturned(root);
      }
    });
  }

  window.SazamCountdown = { init: init };
})();
