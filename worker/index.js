import { handleContact } from './contact.js';

const TERMINAL_UA = /\b(curl|wget|httpie|aria2|fetch)\b/i;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'POST' && (url.pathname === '/api/contact' || url.pathname === '/api/contact/')) {
      return handleContact(request, env);
    }

    if (url.pathname === '/' && (request.method === 'GET' || request.method === 'HEAD')) {
      return home(request, env);
    }

    const asset = await env.ASSETS.fetch(request);
    // The redirects in public/_redirects do not receive _headers on Workers.
    if (asset.status === 301 && url.pathname.startsWith('/.well-known/')) {
      const response = new Response(asset.body, asset);
      response.headers.set('Access-Control-Allow-Origin', '*');
      return response;
    }
    return asset;
  },
};

async function home(request, env) {
  if (TERMINAL_UA.test(request.headers.get('user-agent') ?? '')) {
    const card = await env.ASSETS.fetch(new Request(new URL('/card.txt', request.url), {
      method: request.method,
    }));
    if (card.ok) {
      return new Response(card.body, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          Vary: 'User-Agent',
        },
      });
    }
  }

  const asset = await env.ASSETS.fetch(request);
  const response = new Response(asset.body, asset);
  response.headers.append('Vary', 'User-Agent');
  return response;
}
