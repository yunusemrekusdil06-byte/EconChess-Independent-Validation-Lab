// EconChess Lightweight Frontend Observability (Sentry Ready Hook — PII-scrubbed, zero impact when DSN is empty)
(function (root) {
  'use strict';
  var dsn = (typeof root.__ECONCHESS_SENTRY_DSN__ === 'string' && root.__ECONCHESS_SENTRY_DSN__.trim())
    ? root.__ECONCHESS_SENTRY_DSN__.trim()
    : '';
  if (!dsn || typeof document === 'undefined' || root.location.protocol === 'file:') return;

  var script = document.createElement('script');
  script.src = 'https://browser.sentry-cdn.com/8.38.0/bundle.tracing.replay.min.js';
  script.crossOrigin = 'anonymous';
  script.async = true;
  script.onload = function () {
    if (!root.Sentry || typeof root.Sentry.init !== 'function') return;
    try {
      root.Sentry.init({
        dsn: dsn,
        release: 'econchess@2.1.4',
        environment: (root.location.hostname === 'econchess.com.tr') ? 'production' : 'preview',
        tracesSampleRate: 0.15,
        replaysSessionSampleRate: 0.0,
        replaysOnErrorSampleRate: 0.5,
        beforeSend: function (event) {
          if (event && event.request && event.request.headers) {
            delete event.request.headers.Authorization;
            delete event.request.headers.Cookie;
          }
          return event;
        }
      });
    } catch (_) {}
  };
  document.head.appendChild(script);
})(typeof window !== 'undefined' ? window : globalThis);
