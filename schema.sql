-- Cloudflare D1 schema (SQLite). Safe to run more than once.
CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS admins(id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, pass_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'owner', default_pw INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS wilayas(code INTEGER PRIMARY KEY, name_ar TEXT, name_fr TEXT, is_demo INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS communes(id INTEGER PRIMARY KEY, wilaya_code INTEGER NOT NULL, name_ar TEXT, name_fr TEXT, is_demo INTEGER DEFAULT 0, UNIQUE(wilaya_code,name_ar,name_fr));
CREATE INDEX IF NOT EXISTS idx_communes_w ON communes(wilaya_code);
CREATE TABLE IF NOT EXISTS shipping(wilaya_code INTEGER PRIMARY KEY, enabled INTEGER DEFAULT 1, home_price INTEGER, office_price INTEGER);
CREATE TABLE IF NOT EXISTS categories(id INTEGER PRIMARY KEY, name_ar TEXT NOT NULL, name_fr TEXT, image TEXT, sort INTEGER DEFAULT 0);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, name_ar TEXT NOT NULL, name_fr TEXT, desc_ar TEXT, desc_fr TEXT, brand TEXT, category_id INTEGER, size_ml INTEGER, gender TEXT, notes TEXT,
  price INTEGER NOT NULL, sale_price INTEGER, cost INTEGER DEFAULT 0, stock INTEGER DEFAULT 0, image TEXT, images TEXT DEFAULT '[]', featured INTEGER DEFAULT 0, bestseller INTEGER DEFAULT 0, active INTEGER DEFAULT 1, is_demo INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS slides(id INTEGER PRIMARY KEY, image TEXT NOT NULL, title_ar TEXT, title_fr TEXT, sub_ar TEXT, sub_fr TEXT, btn_ar TEXT, btn_fr TEXT, link TEXT, sort INTEGER DEFAULT 0, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS pages(slug TEXT PRIMARY KEY, title_ar TEXT, title_fr TEXT, body_ar TEXT, body_fr TEXT);
CREATE TABLE IF NOT EXISTS images(id INTEGER PRIMARY KEY, mime TEXT, data TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, number TEXT UNIQUE NOT NULL, idem_key TEXT UNIQUE, first_name TEXT, last_name TEXT, phone TEXT, phone2 TEXT, wilaya_code INTEGER, wilaya_name TEXT, commune_name TEXT,
  delivery_type TEXT, address TEXT, office TEXT, notes TEXT, subtotal INTEGER, shipping INTEGER, total INTEGER, status TEXT DEFAULT 'new', internal_note TEXT, tracking_no TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS order_items(id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER, name TEXT, price INTEGER, cost INTEGER, qty INTEGER);
CREATE TABLE IF NOT EXISTS order_history(id INTEGER PRIMARY KEY, order_id INTEGER, status TEXT, reason TEXT, by_user TEXT, at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS audit_log(id INTEGER PRIMARY KEY, user TEXT, action TEXT, detail TEXT, at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS attempts(id INTEGER PRIMARY KEY, k TEXT, at INTEGER);
CREATE INDEX IF NOT EXISTS idx_attempts ON attempts(k,at);
