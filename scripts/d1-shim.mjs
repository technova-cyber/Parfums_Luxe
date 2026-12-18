// Minimal D1-compatible wrapper over node:sqlite — for local development and tests only (Cloudflare provides the real D1).
import { DatabaseSync } from 'node:sqlite';
const norm = v => v === undefined ? null : typeof v === 'boolean' ? +v : v;
export function openD1(file = ':memory:') {
  const db = new DatabaseSync(file); db.exec('PRAGMA foreign_keys=ON;');
  class Stmt { constructor(sql) { this.sql = sql; this.a = []; } bind(...a) { this.a = a.map(norm); return this; }
    async first() { const r = db.prepare(this.sql).get(...this.a); return r ? { ...r } : null; }
    async all() { return { results: db.prepare(this.sql).all(...this.a).map(r => ({ ...r })), success: true }; }
    async run() { const r = db.prepare(this.sql).run(...this.a); return { success: true, meta: { last_row_id: Number(r.lastInsertRowid), changes: Number(r.changes) } }; } }
  return { raw: db, exec: async sql => db.exec(sql), prepare: sql => new Stmt(sql),
    async batch(stmts) { db.exec('BEGIN'); try { const out = []; for (const s of stmts) out.push(await s.run()); db.exec('COMMIT'); return out; } catch (e) { try { db.exec('ROLLBACK'); } catch { } throw e; } } };
}
