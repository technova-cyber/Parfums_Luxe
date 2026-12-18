// Platform-neutral API (Cloudflare Pages Functions + D1). Also run locally by scripts/dev-server.mjs and tests.
const STATUSES = ['new', 'pending', 'confirmed', 'preparing', 'ready', 'shipped', 'delivered', 'cancelled', 'returned'];
const PERM = { products: ['owner', 'products'], orders: ['owner', 'orders'], reports: ['owner', 'accountant'], settings: ['owner'], content: ['owner', 'content', 'products'], locations: ['owner'], shipping: ['owner', 'orders'], audit: ['owner'] };
const SETTING_KEYS = ['store_name_ar', 'store_name_fr', 'tagline_ar', 'tagline_fr', 'whatsapp', 'facebook1', 'facebook2', 'youtube', 'tiktok', 'email', 'address_ar', 'address_fr', 'currency', 'home_enabled', 'office_enabled', 'default_home_price', 'default_office_price', 'free_over', 'low_stock', 'color_gold', 'autoplay_ms'];
const PUBLIC_KEYS = SETTING_KEYS.filter(k => k !== 'low_stock');
class HttpErr extends Error { constructor(c, m) { super(m); this.code = c; } }
const bad = (m, c = 400) => { throw new HttpErr(c, m); };
const str = (v, n = 500) => String(v ?? '').trim().slice(0, n);
const int = (v, d = 0) => { const n = parseInt(v, 10); return Number.isFinite(n) ? n : d; };
const enc = new TextEncoder();
const b64 = u8 => btoa(String.fromCharCode(...u8)); const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64u = s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); const unb64u = s => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
const rndHex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const first = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).first();
const all = async (env, sql, ...a) => (await env.DB.prepare(sql).bind(...a).all()).results || [];
const run = (env, sql, ...a) => env.DB.prepare(sql).bind(...a).run();
const stmt = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
const audit = (env, user, action, detail) => run(env, 'INSERT INTO audit_log(user,action,detail) VALUES(?,?,?)', user || '-', action, typeof detail === 'string' ? detail : JSON.stringify(detail || ''));

async function getSettings(env) { const o = {}; for (const r of await all(env, 'SELECT key,value FROM settings')) o[r.key] = r.value; return o; }
async function secret(env) { if (env.SESSION_SECRET) return env.SESSION_SECRET; let r = await first(env, "SELECT value FROM settings WHERE key='session_secret'"); if (!r) { await run(env, "INSERT OR IGNORE INTO settings(key,value) VALUES('session_secret',?)", rndHex(32)); r = await first(env, "SELECT value FROM settings WHERE key='session_secret'"); } return r.value; }
const hmacKey = async env => crypto.subtle.importKey('raw', enc.encode(await secret(env)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
async function makeToken(env, payload) { const p = b64u(JSON.stringify(payload)); const sig = b64(new Uint8Array(await crypto.subtle.sign('HMAC', await hmacKey(env), enc.encode(p)))); return p + '.' + sig.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
async function readToken(env, t) { try { const [p, s] = t.split('.'); const sig = Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); if (!(await crypto.subtle.verify('HMAC', await hmacKey(env), sig, enc.encode(p)))) return null; const d = JSON.parse(unb64u(p)); return d.exp > Date.now() ? d : null; } catch { return null; } }
async function pbkdf2(pw, salt, it) { const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']); return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: it }, k, 256)); }
async function hashPw(pw) { const salt = crypto.getRandomValues(new Uint8Array(16)); return `pbkdf2$100000$${b64(salt)}$${b64(await pbkdf2(pw, salt, 100000))}`; }
async function verifyPw(pw, stored) { try { const [a, it, s, h] = stored.split('$'); if (a !== 'pbkdf2') return false; const x = await pbkdf2(pw, unb64(s), +it), y = unb64(h); if (x.length !== y.length) return false; let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0; } catch { return false; } }
async function attempts(env, key, sec) { return (await first(env, 'SELECT COUNT(*) n FROM attempts WHERE k=? AND at>?', key, Date.now() - sec * 1000)).n; }
async function hit(env, key) { await run(env, 'INSERT INTO attempts(k,at) VALUES(?,?)', key, Date.now()); if (Math.random() < 0.05) await run(env, 'DELETE FROM attempts WHERE at<?', Date.now() - 86400000); }
async function limit(env, key, max, sec) { if (await attempts(env, key, sec) >= max) bad('محاولات كثيرة، حاول لاحقاً', 429); await hit(env, key); }

// Normalizes image links: Google Drive / Dropbox share links become direct links; only https, /img and /api/img allowed.
function normImg(u) {
  u = str(u, 600); if (!u) return null;
  let m = /drive\.google\.com\/file\/d\/([\w-]+)/.exec(u) || /drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/.exec(u);
  if (m) return `https://drive.google.com/thumbnail?id=${m[1]}&sz=w1200`;
  if (/^https:\/\/www\.dropbox\.com\//.test(u)) return u.replace('www.dropbox.com', 'dl.dropboxusercontent.com').replace(/[?&]dl=0/, '');
  if (/^https:\/\/[^\s"'<>]+$/.test(u) || /^\/img\/[\w\/.-]+$/.test(u) || /^\/api\/img\/\d+$/.test(u)) return u;
  bad('رابط صورة غير صالح (يجب أن يبدأ بـ https://)');
}
const imgList = v => { let a = v; if (typeof v === 'string') a = v.split(/\r?\n/); return (Array.isArray(a) ? a : []).map(x => str(x, 600)).filter(Boolean).slice(0, 8).map(normImg); };

async function quote(env, wc, type, subtotal) {
  const s = await getSettings(env); if (!(await first(env, 'SELECT 1 x FROM wilayas WHERE code=?', wc))) bad('ولاية غير صالحة');
  if (type !== 'home' && type !== 'office') bad('نوع التوصيل غير صالح'); if (s[type + '_enabled'] !== '1') bad('هذا النوع من التوصيل غير متاح حالياً');
  const w = await first(env, 'SELECT * FROM shipping WHERE wilaya_code=?', wc); if (w && !w.enabled) bad('التوصيل غير متاح لهذه الولاية');
  const price = w && w[type + '_price'] != null ? w[type + '_price'] : int(s['default_' + type + '_price']); const free = int(s.free_over) > 0 && subtotal >= int(s.free_over);
  return { price: free ? 0 : price, free };
}
const prodSel = 'SELECT p.*,c.name_ar cat_ar,c.name_fr cat_fr FROM products p LEFT JOIN categories c ON c.id=p.category_id';
const pub = p => { const { cost, ...r } = p; try { r.images = JSON.parse(r.images || '[]'); } catch { r.images = []; } return r; };

const R = []; const route = (m, p, fn) => R.push({ m, re: new RegExp('^' + p.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn });
// ---------------- public ----------------
route('GET', '/api/settings', async c => { const s = await getSettings(c.env); return Object.fromEntries(PUBLIC_KEYS.map(k => [k, s[k] ?? ''])); });
route('GET', '/api/categories', c => all(c.env, 'SELECT c.*,(SELECT COUNT(*) FROM products p WHERE p.category_id=c.id AND p.active=1) n FROM categories c ORDER BY sort,id'));
route('GET', '/api/slides', c => all(c.env, 'SELECT * FROM slides WHERE active=1 ORDER BY sort,id'));
route('GET', '/api/page/:slug', async c => { const r = await first(c.env, 'SELECT * FROM pages WHERE slug=?', c.p.slug); if (!r) bad('الصفحة غير موجودة', 404); return r; });
route('GET', '/api/products', async c => {
  let sql = prodSel + ' WHERE p.active=1'; const a = [];
  if (c.q.cat) { sql += ' AND p.category_id=?'; a.push(int(c.q.cat)); } if (c.q.featured) sql += ' AND p.featured=1'; if (c.q.bestseller) sql += ' AND p.bestseller=1'; if (c.q.sale) sql += ' AND p.sale_price IS NOT NULL AND p.sale_price<p.price';
  if (c.q.ids) { const ids = String(c.q.ids).split(',').map(x => int(x)).filter(x => x > 0).slice(0, 30); sql += ` AND p.id IN (${ids.map(() => '?').join(',') || 'NULL'})`; a.push(...ids); }
  if (c.q.gender) { sql += ' AND p.gender=?'; a.push(str(c.q.gender, 30)); }
  if (c.q.q) { sql += ' AND (p.name_ar LIKE ? OR p.name_fr LIKE ? OR p.brand LIKE ?)'; const l = `%${str(c.q.q, 60).replace(/[%_]/g, '')}%`; a.push(l, l, l); }
  sql += c.q.sort === 'price' ? ' ORDER BY COALESCE(p.sale_price,p.price)' : c.q.sort === 'price_desc' ? ' ORDER BY COALESCE(p.sale_price,p.price) DESC' : ' ORDER BY p.id DESC'; sql += ' LIMIT ' + Math.min(100, int(c.q.limit, 60));
  return (await all(c.env, sql, ...a)).map(pub);
});
route('GET', '/api/products/:id', async c => { const r = await first(c.env, prodSel + ' WHERE p.id=? AND p.active=1', int(c.p.id)); if (!r) bad('المنتج غير موجود', 404); const o = pub(r);
  o.related = (await all(c.env, 'SELECT id,name_ar,name_fr,price,sale_price,image,stock FROM products WHERE active=1 AND category_id=? AND id<>? LIMIT 4', r.category_id, r.id)); return o; });
route('GET', '/api/locations/wilayas', c => all(c.env, 'SELECT code,name_ar,name_fr FROM wilayas ORDER BY code'));
route('GET', '/api/locations/communes', c => all(c.env, 'SELECT id,name_ar,name_fr FROM communes WHERE wilaya_code=? ORDER BY name_ar', int(c.q.wilaya)));
route('GET', '/api/shipping/quote', c => quote(c.env, int(c.q.wilaya), c.q.type, int(c.q.subtotal)));
route('GET', '/api/img/:id', async c => { const r = await first(c.env, 'SELECT mime,data FROM images WHERE id=?', int(c.p.id)); if (!r) bad('غير موجود', 404); const bin = unb64(r.data);
  return new Response(bin, { headers: { 'content-type': r.mime, 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } }); });
route('POST', '/api/orders', async c => {
  await limit(c.env, 'order:' + c.ip, 10, 600); const b = await c.json(); const env = c.env;
  const idem = str(b.idem_key, 80); if (idem.length < 8) bad('طلب غير صالح'); const ex = await first(env, 'SELECT number,total FROM orders WHERE idem_key=?', idem); if (ex) return { ok: true, number: ex.number, total: ex.total, duplicate: true };
  const first_name = str(b.first_name, 60), last_name = str(b.last_name, 60), phone = str(b.phone, 20).replace(/[\s.-]/g, ''), phone2 = str(b.phone2, 20).replace(/[\s.-]/g, '');
  if (!first_name || !last_name) bad('الاسم واللقب مطلوبان'); const ph = /^(\+?213|0)[567]\d{8}$/; if (!ph.test(phone)) bad('رقم الهاتف غير صالح'); if (phone2 && !ph.test(phone2)) bad('رقم الهاتف الاحتياطي غير صالح'); if (b.accept !== true) bad('يجب الموافقة على شروط الطلب');
  const wc = int(b.wilaya_code); const w = await first(env, 'SELECT * FROM wilayas WHERE code=?', wc); if (!w) bad('اختر الولاية');
  const cm = await first(env, 'SELECT * FROM communes WHERE id=? AND wilaya_code=?', int(b.commune_id), wc); if (!cm) bad('البلدية لا تنتمي إلى الولاية المختارة');
  const type = b.delivery_type; if (type === 'home' && str(b.address).length < 5) bad('العنوان التفصيلي مطلوب'); if (type === 'office' && !str(b.office)) bad('حدد مكتب التوصيل');
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 20) bad('السلة فارغة');
  let subtotal = 0; const lines = [];
  for (const it of b.items) { const qty = int(it.qty); if (qty < 1 || qty > 99) bad('كمية غير صالحة'); const p = await first(env, 'SELECT * FROM products WHERE id=? AND active=1', int(it.id)); if (!p) bad('منتج غير متاح'); if (p.stock < qty) bad(`الكمية المتاحة من "${p.name_ar}" هي ${p.stock} فقط`);
    const price = p.sale_price != null && p.sale_price < p.price ? p.sale_price : p.price; subtotal += price * qty; lines.push({ p, qty, price }); }
  const sh = await quote(env, wc, type, subtotal); const total = subtotal + sh.price; const taken = [];
  try {
    for (const l of lines) { const r = await run(env, 'UPDATE products SET stock=stock-? WHERE id=? AND stock>=?', l.qty, l.p.id, l.qty); if (!r.meta.changes) bad(`نفدت الكمية من "${l.p.name_ar}"`); taken.push(l); }
    let number, oid; for (let i = 0; i < 5 && !oid; i++) { number = 'NP-' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + '-' + (1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
      try { oid = (await run(env, 'INSERT INTO orders(number,idem_key,first_name,last_name,phone,phone2,wilaya_code,wilaya_name,commune_name,delivery_type,address,office,notes,subtotal,shipping,total) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', number, idem, first_name, last_name, phone, phone2, wc, w.name_ar || w.name_fr, cm.name_ar || cm.name_fr, type, str(b.address, 300), str(b.office, 200), str(b.notes, 500), subtotal, sh.price, total)).meta.last_row_id; }
      catch (e) { const d = await first(env, 'SELECT number,total FROM orders WHERE idem_key=?', idem); if (d) { for (const l of taken) await run(env, 'UPDATE products SET stock=stock+? WHERE id=?', l.qty, l.p.id); return { ok: true, number: d.number, total: d.total, duplicate: true }; } if (i === 4) throw e; } }
    await env.DB.batch([...lines.map(l => stmt(env, 'INSERT INTO order_items(order_id,product_id,name,price,cost,qty) VALUES(?,?,?,?,?,?)', oid, l.p.id, l.p.name_ar, l.price, l.p.cost || 0, l.qty)), stmt(env, 'INSERT INTO order_history(order_id,status,reason,by_user) VALUES(?,?,?,?)', oid, 'new', 'إنشاء الطلب', 'customer')]);
    return { ok: true, number, total, shipping: sh.price };
  } catch (e) { if (e instanceof HttpErr) for (const l of taken) await run(env, 'UPDATE products SET stock=stock+? WHERE id=?', l.qty, l.p.id); throw e; }
});
route('POST', '/api/track', async c => { await limit(c.env, 'track:' + c.ip, 20, 600); const b = await c.json(); const phone = str(b.phone, 20).replace(/[\s.-]/g, '');
  const o = await first(c.env, 'SELECT * FROM orders WHERE number=? AND (phone=? OR phone2=?)', str(b.number, 40), phone, phone); if (!o) bad('لم يتم العثور على طلب بهذه البيانات', 404);
  return { number: o.number, status: o.status, total: o.total, shipping: o.shipping, created_at: o.created_at, tracking_no: o.tracking_no, history: await all(c.env, 'SELECT status,at FROM order_history WHERE order_id=? ORDER BY id', o.id), items: await all(c.env, 'SELECT name,qty,price FROM order_items WHERE order_id=?', o.id) }; });

// ---------------- admin ----------------
async function auth(c, area, write) {
  const sid = c.cookies.sid; const s = sid && await readToken(c.env, sid); if (!s) bad('يلزم تسجيل الدخول', 401);
  if (area && !PERM[area].includes(s.r)) bad('ليست لديك صلاحية', 403); if (write && c.req.headers.get('x-csrf-token') !== s.csrf) bad('رمز الحماية غير صالح', 403); return s;
}
route('POST', '/api/admin/login', async c => {
  const b = await c.json(); const u = str(b.username, 60).toLowerCase(); const key = 'login:' + c.ip + ':' + u;
  if (await attempts(c.env, key, 900) >= 5) bad('تم تجاوز عدد المحاولات. حاول بعد 15 دقيقة', 429);
  const a = await first(c.env, 'SELECT * FROM admins WHERE lower(username)=? AND active=1', u); const ok = a ? await verifyPw(String(b.password || ''), a.pass_hash) : (await verifyPw('x', 'pbkdf2$1000$AA==$AA=='), false);
  if (!ok) { await hit(c.env, key); await audit(c.env, u, 'login_failed', c.ip); bad('بيانات الدخول غير صحيحة', 401); }
  await run(c.env, 'DELETE FROM attempts WHERE k=?', key); const csrf = rndHex(16);
  const tok = await makeToken(c.env, { u: a.username, r: a.role, csrf, exp: Date.now() + 8 * 3600e3 }); await audit(c.env, a.username, 'login', '');
  c.setCookie = `sid=${tok}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${c.url.protocol === 'https:' ? '; Secure' : ''}`; return { ok: true, user: a.username, role: a.role, csrf, default_pw: !!a.default_pw };
});
route('POST', '/api/admin/logout', async c => { c.setCookie = 'sid=; Max-Age=0; Path=/; HttpOnly'; return { ok: true }; });
route('GET', '/api/admin/me', async c => { const s = await auth(c); const a = await first(c.env, 'SELECT default_pw FROM admins WHERE username=?', s.u); return { user: s.u, role: s.r, csrf: s.csrf, default_pw: !!(a && a.default_pw), perms: Object.keys(PERM).filter(k => PERM[k].includes(s.r)) }; });
route('POST', '/api/admin/password', async c => { const s = await auth(c, null, true); const b = await c.json(); const a = await first(c.env, 'SELECT * FROM admins WHERE username=?', s.u);
  if (!(await verifyPw(String(b.old || ''), a.pass_hash))) bad('كلمة المرور الحالية غير صحيحة'); if (String(b.new || '').length < 8) bad('كلمة المرور الجديدة قصيرة (8 أحرف على الأقل)');
  await run(c.env, 'UPDATE admins SET pass_hash=?,default_pw=0 WHERE id=?', await hashPw(String(b.new)), a.id); await audit(c.env, s.u, 'password_change', ''); return { ok: true }; });
route('GET', '/api/admin/stats', async c => {
  await auth(c, 'reports'); const env = c.env; const low = int((await getSettings(env)).low_stock, 5); const by = Object.fromEntries(STATUSES.map(s => [s, 0]));
  for (const r of await all(env, 'SELECT status,COUNT(*) n FROM orders GROUP BY status')) by[r.status] = r.n;
  const t = await first(env, 'SELECT COUNT(*) n, COALESCE(SUM(total),0) v FROM orders'), d = await first(env, "SELECT COUNT(*) n, COALESCE(SUM(total),0) v FROM orders WHERE status='delivered'");
  const m = await first(env, "SELECT COALESCE(SUM((i.price-i.cost)*i.qty),0) m FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.status='delivered'");
  return { orders: t.n, orders_value: t.v, delivered_count: d.n, delivered_value: d.v, estimated_profit: m.m, by_status: by, customers: (await first(env, 'SELECT COUNT(DISTINCT phone) n FROM orders')).n, products: (await first(env, 'SELECT COUNT(*) n FROM products')).n,
    avg_order: t.n ? Math.round(t.v / t.n) : 0, completion_rate: t.n ? Math.round(d.n * 1000 / t.n) / 10 : 0,
    top_products: await all(env, "SELECT i.name, SUM(i.qty) qty FROM order_items i JOIN orders o ON o.id=i.order_id WHERE o.status NOT IN ('cancelled','returned') GROUP BY i.product_id ORDER BY qty DESC LIMIT 5"),
    low_stock: await all(env, 'SELECT id,name_ar,stock FROM products WHERE stock<=? AND active=1 ORDER BY stock LIMIT 20', low),
    daily: await all(env, "SELECT date(created_at) d, COUNT(*) n, SUM(CASE WHEN status='delivered' THEN total ELSE 0 END) delivered FROM orders WHERE date(created_at)>=date('now','-30 day') GROUP BY d ORDER BY d"),
    by_wilaya: await all(env, "SELECT wilaya_name name, COUNT(*) n, SUM(CASE WHEN status='delivered' THEN total ELSE 0 END) delivered FROM orders GROUP BY wilaya_code ORDER BY n DESC LIMIT 10") };
});
route('GET', '/api/admin/orders', async c => { await auth(c, 'orders'); let w = ' WHERE 1=1'; const a = [], q = c.q;
  if (q.status) { w += ' AND status=?'; a.push(q.status); } if (q.wilaya) { w += ' AND wilaya_code=?'; a.push(int(q.wilaya)); } if (q.from) { w += ' AND date(created_at)>=date(?)'; a.push(q.from); } if (q.to) { w += ' AND date(created_at)<=date(?)'; a.push(q.to); }
  if (q.q) { w += ' AND (number LIKE ? OR phone LIKE ? OR last_name LIKE ? OR first_name LIKE ?)'; const l = `%${str(q.q, 40)}%`; a.push(l, l, l, l); } return all(c.env, 'SELECT * FROM orders' + w + ' ORDER BY id DESC LIMIT 300', ...a); });
route('GET', '/api/admin/orders/:id', async c => { await auth(c, 'orders'); const o = await first(c.env, 'SELECT * FROM orders WHERE id=?', int(c.p.id)); if (!o) bad('غير موجود', 404); o.items = await all(c.env, 'SELECT * FROM order_items WHERE order_id=?', o.id); o.history = await all(c.env, 'SELECT * FROM order_history WHERE order_id=? ORDER BY id', o.id); return o; });
route('PUT', '/api/admin/orders/:id/status', async c => { const s = await auth(c, 'orders', true); const b = await c.json(); const o = await first(c.env, 'SELECT * FROM orders WHERE id=?', int(c.p.id)); if (!o) bad('غير موجود', 404);
  if (!STATUSES.includes(b.status)) bad('حالة غير صالحة'); if (b.status === 'cancelled' && !str(b.reason)) bad('سبب الإلغاء مطلوب');
  const was = ['cancelled', 'returned'].includes(o.status), now = ['cancelled', 'returned'].includes(b.status); const items = await all(c.env, 'SELECT * FROM order_items WHERE order_id=?', o.id); const ops = [];
  if (!was && now) for (const i of items) ops.push(stmt(c.env, 'UPDATE products SET stock=stock+? WHERE id=?', i.qty, i.product_id)); if (was && !now) for (const i of items) ops.push(stmt(c.env, 'UPDATE products SET stock=MAX(0,stock-?) WHERE id=?', i.qty, i.product_id));
  ops.push(stmt(c.env, 'UPDATE orders SET status=?,internal_note=COALESCE(?,internal_note),tracking_no=COALESCE(?,tracking_no) WHERE id=?', b.status, b.internal_note ? str(b.internal_note) : null, b.tracking_no ? str(b.tracking_no, 60) : null, o.id), stmt(c.env, 'INSERT INTO order_history(order_id,status,reason,by_user) VALUES(?,?,?,?)', o.id, b.status, str(b.reason), s.u));
  await c.env.DB.batch(ops); await audit(c.env, s.u, 'order_status', { id: o.id, to: b.status }); return { ok: true }; });
function prodFields(b) {
  if (!str(b.name_ar)) bad('اسم المنتج مطلوب'); const price = int(b.price, -1); if (price < 0) bad('السعر غير صالح'); const sale = b.sale_price === '' || b.sale_price == null ? null : int(b.sale_price); if (sale != null && (sale < 0 || sale >= price)) bad('سعر التخفيض يجب أن يكون أقل من السعر الأصلي');
  const gal = imgList(b.images); const main = normImg(b.image) || gal[0] || null;
  return [str(b.name_ar, 150), str(b.name_fr, 150), str(b.desc_ar, 3000), str(b.desc_fr, 3000), str(b.brand, 80), b.category_id ? int(b.category_id) : null, b.size_ml ? int(b.size_ml) : null, str(b.gender, 20), str(b.notes, 500), price, sale, Math.max(0, int(b.cost)), Math.max(0, int(b.stock)), main, JSON.stringify(gal), b.featured ? 1 : 0, b.bestseller ? 1 : 0, b.active === 0 || b.active === false ? 0 : 1];
}
route('GET', '/api/admin/products', async c => { await auth(c, 'products'); return (await all(c.env, prodSel + ' ORDER BY p.id DESC')).map(p => { try { p.images = JSON.parse(p.images || '[]'); } catch { p.images = []; } return p; }); });
route('POST', '/api/admin/products', async c => { const s = await auth(c, 'products', true); const f = prodFields(await c.json());
  const r = await run(c.env, `INSERT INTO products(name_ar,name_fr,desc_ar,desc_fr,brand,category_id,size_ml,gender,notes,price,sale_price,cost,stock,image,images,featured,bestseller,active) VALUES(${'?,'.repeat(17)}?)`, ...f); await audit(c.env, s.u, 'product_create', { id: r.meta.last_row_id }); return { ok: true, id: r.meta.last_row_id }; });
route('PUT', '/api/admin/products/:id', async c => { const s = await auth(c, 'products', true); const f = prodFields(await c.json());
  await run(c.env, 'UPDATE products SET name_ar=?,name_fr=?,desc_ar=?,desc_fr=?,brand=?,category_id=?,size_ml=?,gender=?,notes=?,price=?,sale_price=?,cost=?,stock=?,image=?,images=?,featured=?,bestseller=?,active=? WHERE id=?', ...f, int(c.p.id)); await audit(c.env, s.u, 'product_update', { id: int(c.p.id) }); return { ok: true }; });
route('DELETE', '/api/admin/products/:id', async c => { const s = await auth(c, 'products', true); const id = int(c.p.id);
  if (await first(c.env, 'SELECT 1 x FROM order_items WHERE product_id=?', id)) { await run(c.env, 'UPDATE products SET active=0 WHERE id=?', id); await audit(c.env, s.u, 'product_hide', { id }); return { ok: true, hidden: true }; }
  await run(c.env, 'DELETE FROM products WHERE id=?', id); await audit(c.env, s.u, 'product_delete', { id }); return { ok: true }; });
route('POST', '/api/admin/demo/clear', async c => { const s = await auth(c, 'settings', true); await run(c.env, 'DELETE FROM products WHERE is_demo=1 AND id NOT IN (SELECT product_id FROM order_items)'); await run(c.env, 'UPDATE products SET active=0 WHERE is_demo=1'); await audit(c.env, s.u, 'demo_clear', ''); return { ok: true }; });
route('POST', '/api/admin/categories', async c => { const s = await auth(c, 'products', true); const b = await c.json(); if (!str(b.name_ar)) bad('اسم التصنيف مطلوب'); const r = await run(c.env, 'INSERT INTO categories(name_ar,name_fr,image,sort) VALUES(?,?,?,?)', str(b.name_ar, 80), str(b.name_fr, 80), normImg(b.image), int(b.sort)); await audit(c.env, s.u, 'category_create', b.name_ar); return { ok: true, id: r.meta.last_row_id }; });
route('PUT', '/api/admin/categories/:id', async c => { const s = await auth(c, 'products', true); const b = await c.json(); if (!str(b.name_ar)) bad('اسم التصنيف مطلوب'); await run(c.env, 'UPDATE categories SET name_ar=?,name_fr=?,image=?,sort=? WHERE id=?', str(b.name_ar, 80), str(b.name_fr, 80), normImg(b.image), int(b.sort), int(c.p.id)); await audit(c.env, s.u, 'category_update', c.p.id); return { ok: true }; });
route('DELETE', '/api/admin/categories/:id', async c => { const s = await auth(c, 'products', true); await c.env.DB.batch([stmt(c.env, 'UPDATE products SET category_id=NULL WHERE category_id=?', int(c.p.id)), stmt(c.env, 'DELETE FROM categories WHERE id=?', int(c.p.id))]); await audit(c.env, s.u, 'category_delete', c.p.id); return { ok: true }; });
route('GET', '/api/admin/slides', async c => { await auth(c, 'content'); return all(c.env, 'SELECT * FROM slides ORDER BY sort,id'); });
const slideF = b => { const im = normImg(b.image); if (!im) bad('صورة الشريحة مطلوبة'); const l = str(b.link, 200); if (l && !/^(\/[\w\-./?=&%#]*|https:\/\/[^\s"'<>]+)$/.test(l)) bad('رابط الزر غير صالح');
  return [im, str(b.title_ar, 120), str(b.title_fr, 120), str(b.sub_ar, 240), str(b.sub_fr, 240), str(b.btn_ar, 40), str(b.btn_fr, 40), l, int(b.sort), b.active === 0 || b.active === false ? 0 : 1]; };
route('POST', '/api/admin/slides', async c => { const s = await auth(c, 'content', true); const r = await run(c.env, 'INSERT INTO slides(image,title_ar,title_fr,sub_ar,sub_fr,btn_ar,btn_fr,link,sort,active) VALUES(?,?,?,?,?,?,?,?,?,?)', ...slideF(await c.json())); await audit(c.env, s.u, 'slide_create', ''); return { ok: true, id: r.meta.last_row_id }; });
route('PUT', '/api/admin/slides/:id', async c => { const s = await auth(c, 'content', true); await run(c.env, 'UPDATE slides SET image=?,title_ar=?,title_fr=?,sub_ar=?,sub_fr=?,btn_ar=?,btn_fr=?,link=?,sort=?,active=? WHERE id=?', ...slideF(await c.json()), int(c.p.id)); await audit(c.env, s.u, 'slide_update', c.p.id); return { ok: true }; });
route('DELETE', '/api/admin/slides/:id', async c => { const s = await auth(c, 'content', true); await run(c.env, 'DELETE FROM slides WHERE id=?', int(c.p.id)); await audit(c.env, s.u, 'slide_delete', c.p.id); return { ok: true }; });
route('GET', '/api/admin/pages', async c => { await auth(c, 'content'); return all(c.env, 'SELECT * FROM pages ORDER BY slug'); });
route('PUT', '/api/admin/pages/:slug', async c => { const s = await auth(c, 'content', true); const b = await c.json(); await run(c.env, 'INSERT INTO pages(slug,title_ar,title_fr,body_ar,body_fr) VALUES(?,?,?,?,?) ON CONFLICT(slug) DO UPDATE SET title_ar=excluded.title_ar,title_fr=excluded.title_fr,body_ar=excluded.body_ar,body_fr=excluded.body_fr',
  str(c.p.slug, 40), str(b.title_ar, 150), str(b.title_fr, 150), str(b.body_ar, 20000), str(b.body_fr, 20000)); await audit(c.env, s.u, 'page_update', c.p.slug); return { ok: true }; });
route('POST', '/api/admin/upload', async c => { // body: {data: base64} of a PNG/JPEG/WEBP (resized by the browser). Stored in D1.
  const s = await auth(c, 'content', true); const b = await c.json(); const d = String(b.data || ''); if (!d || d.length > 1_600_000) bad('الصورة كبيرة جداً (الحد حوالي 1.1MB بعد الضغط)');
  let bin; try { bin = unb64(d); } catch { bad('بيانات الصورة غير صالحة'); } const h = [...bin.slice(0, 12)]; let mime = '';
  if (h[0] === 0x89 && h[1] === 0x50 && h[2] === 0x4e && h[3] === 0x47) mime = 'image/png'; else if (h[0] === 0xff && h[1] === 0xd8 && h[2] === 0xff) mime = 'image/jpeg'; else if (String.fromCharCode(...h.slice(0, 4)) === 'RIFF' && String.fromCharCode(...h.slice(8, 12)) === 'WEBP') mime = 'image/webp'; else bad('المسموح فقط: PNG, JPG, WEBP');
  const r = await run(c.env, 'INSERT INTO images(mime,data) VALUES(?,?)', mime, d); await audit(c.env, s.u, 'upload', { id: r.meta.last_row_id, bytes: bin.length }); return { ok: true, url: '/api/img/' + r.meta.last_row_id }; });
route('POST', '/api/admin/normalize-image', async c => { await auth(c, 'content', true); const b = await c.json(); return { url: normImg(b.url) }; });
route('GET', '/api/admin/settings', async c => { await auth(c, 'settings'); const s = await getSettings(c.env); return Object.fromEntries(SETTING_KEYS.map(k => [k, s[k] ?? ''])); });
route('PUT', '/api/admin/settings', async c => { const s = await auth(c, 'settings', true); const b = await c.json(); const ops = [];
  for (const [k, v] of Object.entries(b)) if (SETTING_KEYS.includes(k)) ops.push(stmt(c.env, 'INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', k, str(v, 500))); if (ops.length) await c.env.DB.batch(ops); await audit(c.env, s.u, 'settings_update', Object.keys(b)); return { ok: true }; });
route('GET', '/api/admin/shipping', async c => { await auth(c, 'shipping'); return all(c.env, 'SELECT w.code,w.name_ar,s.enabled,s.home_price,s.office_price FROM wilayas w LEFT JOIN shipping s ON s.wilaya_code=w.code ORDER BY w.code'); });
route('PUT', '/api/admin/shipping', async c => { const s = await auth(c, 'shipping', true); const b = await c.json(); if (!Array.isArray(b.rows)) bad('بيانات غير صالحة'); const n = v => (v === '' || v == null ? null : Math.max(0, int(v)));
  const ops = b.rows.map(r => stmt(c.env, 'INSERT INTO shipping(wilaya_code,enabled,home_price,office_price) VALUES(?,?,?,?) ON CONFLICT(wilaya_code) DO UPDATE SET enabled=excluded.enabled,home_price=excluded.home_price,office_price=excluded.office_price', int(r.code), r.enabled === 0 || r.enabled === false ? 0 : 1, n(r.home_price), n(r.office_price)));
  for (let i = 0; i < ops.length; i += 50) await c.env.DB.batch(ops.slice(i, i + 50)); await audit(c.env, s.u, 'shipping_update', ops.length + ' rows'); return { ok: true }; });
route('GET', '/api/admin/locations/status', async c => { await auth(c, 'locations'); return { wilayas: (await first(c.env, 'SELECT COUNT(*) n FROM wilayas')).n, communes: (await first(c.env, 'SELECT COUNT(*) n FROM communes')).n, demo: !!(await first(c.env, 'SELECT 1 x FROM wilayas WHERE is_demo=1')) }; });
route('POST', '/api/admin/locations/import', async c => { // JSON parsed in the browser from xlsx/docx/csv/json: {mode, wilayas:[{code,name_ar,name_fr,communes:[{ar,fr}]}]}
  const s = await auth(c, 'locations', true); const b = await c.json(); if (!Array.isArray(b.wilayas) || !b.wilayas.length) bad('لا توجد بيانات'); if (b.wilayas.length > 100) bad('عدد الولايات كبير جداً');
  const ops = [stmt(c.env, 'DELETE FROM communes WHERE is_demo=1'), stmt(c.env, 'DELETE FROM wilayas WHERE is_demo=1')]; if (b.mode === 'replace') ops.push(stmt(c.env, 'DELETE FROM communes'), stmt(c.env, 'DELETE FROM wilayas'));
  let nc = 0; const rows = [];
  for (const w of b.wilayas) { const code = int(w.code, -1); if (code < 1 || code > 99 || (!str(w.name_ar) && !str(w.name_fr))) bad('بيانات ولاية غير صالحة: ' + str(w.code, 10));
    ops.push(stmt(c.env, "INSERT INTO wilayas(code,name_ar,name_fr,is_demo) VALUES(?,?,?,0) ON CONFLICT(code) DO UPDATE SET name_ar=COALESCE(NULLIF(excluded.name_ar,''),name_ar),name_fr=COALESCE(NULLIF(excluded.name_fr,''),name_fr),is_demo=0", code, str(w.name_ar, 100), str(w.name_fr, 100)));
    for (const m of w.communes || []) { if (!str(m.ar) && !str(m.fr)) continue; rows.push([code, str(m.ar, 100), str(m.fr, 100)]); nc++; } }
  for (let i = 0; i < rows.length; i += 25) { const ch = rows.slice(i, i + 25); ops.push(stmt(c.env, 'INSERT OR IGNORE INTO communes(wilaya_code,name_ar,name_fr) VALUES ' + ch.map(() => '(?,?,?)').join(','), ...ch.flat())); }
  for (let i = 0; i < ops.length; i += 40) await c.env.DB.batch(ops.slice(i, i + 40)); await audit(c.env, s.u, 'locations_import', { mode: b.mode, wilayas: b.wilayas.length, communes: nc });
  return { ok: true, wilayas: b.wilayas.length, communes: (await first(c.env, 'SELECT COUNT(*) n FROM communes')).n }; });
route('GET', '/api/admin/audit', async c => { await auth(c, 'audit'); return all(c.env, 'SELECT * FROM audit_log ORDER BY id DESC LIMIT 200'); });

export async function handle(request, env) {
  const url = new URL(request.url); const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'local';
  const cookies = Object.fromEntries((request.headers.get('cookie') || '').split(';').map(x => x.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, v.join('=')]));
  const c = { req: request, env, url, ip, cookies, q: Object.fromEntries(url.searchParams), p: {}, setCookie: null, json: async () => { const t = await request.text(); if (t.length > 2_000_000) bad('الحجم كبير جداً', 413); if (!t) return {}; try { return JSON.parse(t); } catch { bad('JSON غير صالح'); } } };
  const H = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
  try {
    for (const r of R) { if (r.m !== request.method) continue; const m = r.re.exec(url.pathname); if (!m) continue; c.p = m.groups || {};
      const out = await r.fn(c); if (out instanceof Response) return out; const h = new Headers(H); if (c.setCookie) h.append('set-cookie', c.setCookie); return new Response(JSON.stringify(out), { headers: h }); }
    bad('غير موجود', 404);
  } catch (e) { if (e instanceof HttpErr) return new Response(JSON.stringify({ error: e.message }), { status: e.code, headers: H }); console.error(e); return new Response(JSON.stringify({ error: 'خطأ داخلي في الخادم' }), { status: 500, headers: H }); }
}
