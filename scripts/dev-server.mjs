// Local development server (no Cloudflare needed): serves /public and the same API code on top of a local SQLite file.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { openD1 } from './d1-shim.mjs'; import { handle } from '../functions/_lib/app.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const PUB = path.join(root, 'public');
const DB_FILE = process.env.DB_PATH || path.join(root, '.local', 'dev.db'); fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const DB = openD1(DB_FILE); await DB.exec(fs.readFileSync(path.join(root, 'schema.sql'), 'utf8'));
if (!(await DB.prepare('SELECT COUNT(*) n FROM admins').first()).n) { await DB.exec(fs.readFileSync(path.join(root, 'seed.sql'), 'utf8')); await DB.exec(fs.readFileSync(path.join(root, 'locations.sql'), 'utf8')); console.log('تم تهيئة قاعدة البيانات المحلية (بيانات تجريبية + 69 ولاية و1541 بلدية).'); }
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.txt': 'text/plain', '.xml': 'application/xml' };
const CSP = "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
const server = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost'); res.setHeader('Content-Security-Policy', CSP); res.setHeader('X-Content-Type-Options', 'nosniff');
  if (u.pathname.startsWith('/api/')) { const chunks = []; for await (const c of req) chunks.push(c); const body = Buffer.concat(chunks);
    const r = await handle(new Request('http://localhost:' + PORT + req.url, { method: req.method, headers: { ...req.headers, 'x-forwarded-for': req.socket.remoteAddress }, body: ['GET', 'HEAD'].includes(req.method) ? undefined : body }), { DB });
    const h = {}; r.headers.forEach((v, k) => { h[k] = v; }); const sc = r.headers.getSetCookie?.(); if (sc?.length) h['set-cookie'] = sc; res.writeHead(r.status, h); return res.end(Buffer.from(await r.arrayBuffer())); }
  let p = u.pathname; if (p.endsWith('/')) p += 'index.html'; if (p === '/admin') p = '/admin/index.html';
  const f = path.normalize(path.join(PUB, p)); if (!f.startsWith(PUB + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }); return res.end(fs.existsSync(path.join(PUB, '404.html')) ? fs.readFileSync(path.join(PUB, '404.html')) : 'Not found'); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); fs.createReadStream(f).pipe(res);
});
const PORT = +process.env.PORT || 8788; server.listen(PORT, () => console.log(`المتجر: http://localhost:${PORT}   |   لوحة التحكم: http://localhost:${PORT}/admin/`));
