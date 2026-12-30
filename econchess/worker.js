const UPSTREAM_ORIGIN = 'https://eonchess1.pages.dev';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/api/')) {
      const targetUrl = UPSTREAM_ORIGIN + url.pathname + url.search;
      const headers = new Headers(request.headers);
      headers.set('X-Forwarded-Host', url.host);
      headers.set('X-Forwarded-Proto', url.protocol.replace(':', ''));

      const upstreamReq = new Request(targetUrl, {
        method: request.method,
        headers: headers,
        body: (request.method === 'GET' || request.method === 'HEAD') ? undefined : request.body,
        redirect: 'manual',
      });

      const resp = await fetch(upstreamReq);
      const outHeaders = new Headers(resp.headers);
      outHeaders.set('X-EconChess-API-Bridge', 'active');

      return new Response(resp.body, {
        status: resp.status,
        statusText: resp.statusText,
        headers: outHeaders,
      });
    }

    return env.ASSETS.fetch(request);
  },
};
