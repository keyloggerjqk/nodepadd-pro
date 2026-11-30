const http = require('node:http');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

const routes = {
    '/api/shopee': './api/shopee',
    '/api/get': './api/get',
    '/api/create': './api/create',
    '/api/docs': './api/docs'
};

function createServer() {
    return http.createServer(async (req, res) => {
        res.status = code => { res.statusCode = code; return res; };
        res.send = body => {
            if (!res.hasHeader('Content-Type')) res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.end(body);
            return res;
        };
        res.json = body => {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            return res.send(JSON.stringify(body));
        };
        try {
            const url = new URL(req.url, 'http://localhost');
            if (Object.hasOwn(routes, url.pathname)) {
                req.query = Object.fromEntries(url.searchParams);
                if (req.method === 'POST') {
                    let size = 0;
                    const chunks = [];
                    for await (const chunk of req) {
                        size += chunk.length;
                        if (size > 1024 * 1024) return res.status(413).send('Request too large');
                        chunks.push(chunk);
                    }
                    try {
                        req.body = JSON.parse(Buffer.concat(chunks).toString() || '{}');
                    } catch {
                        return res.status(400).send('Invalid JSON');
                    }
                }
                return await require(routes[url.pathname])(req, res);
            }
            if (['/', '/index.html'].includes(url.pathname) || /^\/[a-zA-Z0-9]{5}\/?$/.test(url.pathname)) {
                if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).send('Method not allowed');
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                res.setHeader('Cache-Control', 'no-store');
                return res.end(req.method === 'HEAD' ? undefined : await readFile(path.join(__dirname, 'index.html')));
            }
            return res.status(404).send('Not found');
        } catch (error) {
            console.error(error.message);
            if (!res.headersSent) return res.status(500).send('Local server error. Check the terminal for details.');
            res.end();
        }
    });
}

module.exports = { createServer };
if (require.main === module) {
    try {
        process.loadEnvFile(path.join(__dirname, '.env'));
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
    const port = Number(process.env.PORT || 3000);
    const server = createServer();
    server.on('error', error => {
        console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use.` : error.message);
        process.exitCode = 1;
    });
    server.listen(port, '127.0.0.1', () => console.log(`Notepad: http://127.0.0.1:${port}`));
}
