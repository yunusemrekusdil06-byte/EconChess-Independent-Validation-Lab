// EconChess Frontend Observability (Sentry EU Lazy Loader — PII-scrubbed, production/preview tagged)
(function (root) {
  'use strict';
  if (typeof document === 'undefined' || !root.location || root.location.protocol === 'file:') return;

  function configureSentry() {
    if (!root.Sentry || typeof root.Sentry.init !== 'function') return;
    try {
      root.Sentry.init({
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
  }

  if (root.Sentry && typeof root.Sentry.onLoad === 'function') {
    root.Sentry.onLoad(configureSentry);
  } else if (root.Sentry && typeof root.Sentry.init === 'function') {
    configureSentry();
  }
})(typeof window !== 'undefined' ? window : globalThis);
