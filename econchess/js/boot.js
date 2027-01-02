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
