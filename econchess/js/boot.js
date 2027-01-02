(function () {
      try {
        var savedTheme = localStorage.getItem('ec_active_theme');
        if (!savedTheme) {
          var raw = localStorage.getItem('econchess_display_prefs_v2') || localStorage.getItem('econchess_ui_prefs_v1');
          if (raw) {
            var p = JSON.parse(raw);
            if (p && p.theme) savedTheme = p.theme;
          }
        }
        if (savedTheme === 'light') {
          document.documentElement.classList.add('ec-theme-light');
        }
      } catch (e) {}
    })();

(function (root) {
  'use strict';
  try {
    if (typeof document === 'undefined' || !root.location || root.location.protocol === 'file:') return;
    var meta = document.querySelector('meta[name="econchess-sentry-dsn"]');
    var dsn = String(root.__ECONCHESS_SENTRY_DSN__ || (meta && meta.content) || '').trim();
    if (!dsn) return; // Empty DSN: 0 network requests, 0 listeners, 0 overhead

    var m = dsn.match(/^https:\/\/([^@]+)@([^/]+)\/(\d+)$/);
    if (!m) return;
    var endpoint = 'https://' + m[2] + '/api/' + m[3] + '/envelope/?sentry_key=' + encodeURIComponent(m[1]) + '&sentry_version=7';
    var sent = 0;
    var MAX_EVENTS = 5;

    function report(kind, err, extra) {
      if (sent >= MAX_EVENTS) return;
      sent += 1;
      try {
        if (root.Sentry && typeof root.Sentry.captureException === 'function') {
          root.Sentry.captureException(err || new Error(kind), { extra: extra || {} });
          return;
        }
        var msg = (err && err.message) ? String(err.message) : String(err || kind);
        var stack = (err && err.stack) ? String(err.stack).slice(0, 2000) : '';
        var body = JSON.stringify({ sent_at: new Date().toISOString() }) + '\n' +
          JSON.stringify({ type: 'event' }) + '\n' +
          JSON.stringify({
            platform: 'javascript',
            level: 'error',
            environment: root.location.hostname === 'econchess.com.tr' ? 'production' : 'preview',
            release: 'econchess@2.1.6',
            exception: { values: [{ type: kind, value: msg }] },
            extra: { stack: stack, url: root.location.pathname, detail: extra || null }
          });
        if (root.navigator && typeof root.navigator.sendBeacon === 'function') {
          root.navigator.sendBeacon(endpoint, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
        } else if (typeof root.fetch === 'function') {
          root.fetch(endpoint, { method: 'POST', body: body, keepalive: true, mode: 'no-cors' }).catch(function () {});
        }
      } catch (_) {}
    }

    root.addEventListener('error', function (ev) {
      if (!ev) return;
      report('Error', ev.error || ev.message, { filename: ev.filename || '', lineno: ev.lineno || 0, colno: ev.colno || 0 });
    });
    root.addEventListener('unhandledrejection', function (ev) {
      if (!ev) return;
      report('UnhandledRejection', ev.reason);
    });
  } catch (_) {}
})(typeof window !== 'undefined' ? window : globalThis);

(function (root) {
  'use strict';
  var DEFAULTS = {
    part3FiscalTaxes: true,
    policyCoordinationCard: true,
    transmissionLagQueue: true,
    bankDurationRisk: true,
    fiscalBlowoutWall: true
  };
  var state = Object.assign({}, DEFAULTS);
  try {
    var saved = root.localStorage && root.localStorage.getItem('ec_feature_flags_v3');
    if (saved) Object.assign(state, JSON.parse(saved));
  } catch (_) {}
  root.EconChessFlags = {
    isEnabled: function (key, fallback) {
      if (Object.prototype.hasOwnProperty.call(state, key)) return !!state[key];
      return fallback !== undefined ? !!fallback : false;
    },
    getAll: function () { return Object.assign({}, state); },
    setLocal: function (key, val) {
      state[key] = !!val;
      try { if (root.localStorage) root.localStorage.setItem('ec_feature_flags_v3', JSON.stringify(state)); } catch (_) {}
    }
  };
  try {
    if (typeof document === 'undefined' || !root.location || root.location.protocol === 'file:') return;
    var meta = document.querySelector('meta[name="econchess-configcat-key"]');
    var sdkKey = String(root.__ECONCHESS_CONFIGCAT_KEY__ || (meta && meta.content) || '').trim();
    if (!sdkKey) return; // Empty SDK key: 0 network calls, 0 overhead
    if (typeof root.fetch === 'function') {
      root.fetch('https://cdn-global.configcat.com/configuration-files/' + encodeURIComponent(sdkKey) + '/config_v6.json', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (cfg) {
          if (!cfg || !cfg.f) return;
          Object.keys(DEFAULTS).forEach(function (k) {
            if (cfg.f[k] && typeof cfg.f[k].v === 'object' && typeof cfg.f[k].v.b === 'boolean') {
              state[k] = cfg.f[k].v.b;
            }
          });
        })
        .catch(function () {});
    }
  } catch (_) {}
})(typeof window !== 'undefined' ? window : globalThis);
