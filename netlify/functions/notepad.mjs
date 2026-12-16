import create from '../../api/create.js';
import get from '../../api/get.js';
import docs from '../../api/docs.js';
import shopee from '../../api/shopee.js';

export const config = { path: ['/api/create', '/api/get', '/api/docs', '/api/shopee'] };

const routes = { '/api/create': create, '/api/get': get, '/api/docs': docs, '/api/shopee': shopee };

export default async function handler(request) {
    const url = new URL(request.url);
    const route = routes[url.pathname];
    if (!route) return new Response('Not found', { status: 404 });
    const req = {
        method: request.method,
        query: Object.fromEntries(url.searchParams),
        headers: { host: url.host, 'x-forwarded-proto': url.protocol.slice(0, -1) }
    };
    if (req.method === 'POST') {
        const data = await request.text();
        if (Buffer.byteLength(data) > 1024 * 1024) return new Response(null, { status: 413 });
        try {
            req.body = JSON.parse(data || '{}');
        } catch {
            return new Response('Invalid JSON', { status: 400 });
        }
    }

    // Adapt the existing Vercel handlers to Netlify's Web Response API.
    const headers = new Headers();
    let status = 200;
    let response;
    const res = {
        setHeader(name, value) { headers.set(name, value); },
        status(code) { status = code; return this; },
        end(body) { response = new Response(body, { status, headers }); },
        send(body) { this.end(body); },
        json(body) {
            headers.set('Content-Type', 'application/json; charset=utf-8');
            this.end(JSON.stringify(body));
        }
    };
    await route(req, res);
    return response;
}
