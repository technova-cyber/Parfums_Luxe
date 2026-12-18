// Reads wilayas/communes from XLSX, DOCX, CSV or JSON entirely in the browser (no upload of the raw file). Works in Node 22 too (tests).
const ALIASES = {
  code: ['wilayacode', 'code', 'id', 'رقمالولاية', 'رمزالولاية', 'الرقم', 'رقم', 'n', 'no', 'num'],
  w_ar: ['wilayaar', 'wilayanamear', 'الولاية', 'اسمالولاية', 'الولايةعربي', 'الولايةبالعربية', 'wilayaarabic'],
  w_fr: ['wilayafr', 'wilayanamefr', 'wilaya', 'wilayafrancais', 'الولايةفرنسي', 'الولايةبالفرنسية', 'wilayaascii'],
  c_ar: ['communear', 'communenamear', 'البلدية', 'اسمالبلدية', 'البلديةعربي', 'البلديةبالعربية', 'communearabic'],
  c_fr: ['communefr', 'communenamefr', 'commune', 'communefrancais', 'البلديةفرنسي', 'البلديةبالفرنسية', 'communeascii']
};
const norm = s => String(s ?? '').toLowerCase().replace(/[\s_\-.:]/g, '');
const clean = s => String(s ?? '').replace(/\s+/g, ' ').trim();
const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&amp;/g, '&');
const arabicDigits = s => String(s).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const td = new TextDecoder('utf-8');

async function readZip(buf) {
  const u = new Uint8Array(buf), dv = new DataView(buf.buffer ? buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) : buf);
  let eocd = -1; for (let i = u.length - 22; i >= Math.max(0, u.length - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('الملف ليس بصيغة xlsx/docx صالحة');
  const count = dv.getUint16(eocd + 10, true); let p = dv.getUint32(eocd + 16, true); const files = {};
  for (let n = 0; n < count; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('ملف مضغوط تالف');
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
    files[td.decode(u.subarray(p + 46, p + 46 + nl))] = { method, csize, off }; p += 46 + nl + el + cl;
  }
  return { names: Object.keys(files), async read(name) {
    const f = files[name]; if (!f) return null; const nl = dv.getUint16(f.off + 26, true), el = dv.getUint16(f.off + 28, true); const data = u.subarray(f.off + 30 + nl + el, f.off + 30 + nl + el + f.csize);
    if (f.method === 0) return td.decode(data); if (f.method !== 8) throw new Error('طريقة ضغط غير مدعومة');
    const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')); return td.decode(await new Response(ds).arrayBuffer()); } };
}
function parseCSV(text) {
  text = text.replace(/^\uFEFF/, ''); const firstLine = text.split(/\r?\n/)[0] || '';
  const delim = [',', ';', '\t'].map(d => [d, firstLine.split(d).length]).sort((a, b) => b[1] - a[1])[0][0]; const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true; else if (c === delim) { row.push(cur); cur = ''; } else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; } else if (c !== '\r') cur += c; }
  if (cur || row.length) { row.push(cur); rows.push(row); } return rows;
}
const colIndex = ref => { let n = 0; for (const ch of ref.replace(/[0-9]/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
async function parseXLSX(buf) {
  const z = await readZip(buf); const ss = await z.read('xl/sharedStrings.xml'); const shared = [];
  if (ss) for (const m of ss.matchAll(/<si[^>]*>([\s\S]*?)<\/si>/g)) shared.push(dec([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join('')));
  const sn = z.names.filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0]; if (!sn) throw new Error('لا توجد ورقة عمل في الملف');
  const xml = await z.read(sn); const rows = [];
  for (const rm of xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) { const r = [];
    for (const cm of rm[1].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) { const ref = /r="([A-Z]+\d+)"/.exec(cm[1]), t = /t="(\w+)"/.exec(cm[1]), body = cm[2] || ''; let v = '';
      if (t && t[1] === 's') { const m = /<v>(\d+)<\/v>/.exec(body); v = m ? shared[+m[1]] : ''; } else if (t && t[1] === 'inlineStr') v = dec([...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join('')); else { const m = /<v>([\s\S]*?)<\/v>/.exec(body); v = m ? dec(m[1]) : ''; }
      r[ref ? colIndex(ref[1]) : r.length] = v; } rows.push(Array.from(r, x => x ?? '')); }
  return rows;
}
async function parseDOCX(buf) {
  const z = await readZip(buf); const xml = await z.read('word/document.xml'); if (!xml) throw new Error('ملف Word غير صالح'); const rows = [];
  for (const tr of xml.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)) rows.push([...tr[0].matchAll(/<w:tc[ >][\s\S]*?<\/w:tc>/g)].map(tc => dec([...tc[0].matchAll(/<w:t(?: [^>]*)?>([\s\S]*?)<\/w:t>/g)].map(x => x[1]).join(''))));
  if (!rows.length) throw new Error('لم يتم العثور على جدول داخل ملف Word. ضع البيانات داخل جدول بعناوين أعمدة.'); return rows;
}
function rowsToRecords(rows) {
  rows = rows.filter(r => r.some(c => clean(c))); if (!rows.length) throw new Error('الملف فارغ'); const head = rows[0].map(norm); const map = {};
  for (const [k, al] of Object.entries(ALIASES)) { const i = head.findIndex(h => al.includes(h)); if (i >= 0) map[k] = i; }
  if (map.code === undefined || (map.w_ar === undefined && map.w_fr === undefined) || (map.c_ar === undefined && map.c_fr === undefined)) throw new Error('تعذّر التعرف على الأعمدة. المطلوب: رقم الولاية، اسم الولاية (عربي و/أو فرنسي)، اسم البلدية (عربي و/أو فرنسي).');
  const g = (r, k) => map[k] === undefined ? '' : clean(r[map[k]]); return rows.slice(1).map((r, i) => ({ line: i + 2, code: g(r, 'code'), w_ar: g(r, 'w_ar'), w_fr: g(r, 'w_fr'), c_ar: g(r, 'c_ar'), c_fr: g(r, 'c_fr') }));
}
const pick = (o, keys) => { for (const k of keys) if (o && o[k] != null && clean(o[k])) return clean(o[k]); return ''; };
function jsonToRecords(data) {
  if (data && !Array.isArray(data)) data = data.wilayas || data.data || Object.values(data); if (!Array.isArray(data)) throw new Error('بنية JSON غير مفهومة'); const out = []; let line = 0;
  for (const w of data) { const code = pick(w, ['code', 'wilaya_code', 'id', 'number']), w_ar = pick(w, ['name_ar', 'ar_name', 'arabic_name', 'name', 'ar']), w_fr = pick(w, ['name_fr', 'fr_name', 'french_name', 'fr']); const list = w.communes || w.baladiyat || w.municipalities || [];
    if (!list.length) out.push({ line: ++line, code, w_ar, w_fr, c_ar: '', c_fr: '' });
    for (const c of list) out.push(typeof c === 'string' ? { line: ++line, code, w_ar, w_fr, c_ar: clean(c), c_fr: '' } : { line: ++line, code, w_ar, w_fr, c_ar: pick(c, ['name_ar', 'ar_name', 'ar', 'name']), c_fr: pick(c, ['name_fr', 'fr_name', 'fr']) }); }
  return out;
}
export async function parseLocations(buf, filename) {
  const ext = (filename.split('.').pop() || '').toLowerCase(); const warnings = []; let recs;
  if (ext === 'xlsx') recs = rowsToRecords(await parseXLSX(buf)); else if (ext === 'docx') recs = rowsToRecords(await parseDOCX(buf)); else if (ext === 'csv' || ext === 'txt') recs = rowsToRecords(parseCSV(td.decode(buf))); else if (ext === 'json') recs = jsonToRecords(JSON.parse(td.decode(buf).replace(/^\uFEFF/, ''))); else throw new Error('صيغة غير مدعومة. المسموح: xlsx, docx, csv, json');
  const wilayas = new Map(); let dups = 0, skipped = 0, communes = 0;
  for (const r of recs) { const code = parseInt(arabicDigits(r.code), 10);
    if (!Number.isInteger(code) || code < 1 || code > 99) { skipped++; warnings.push(`سطر ${r.line}: رقم ولاية غير صالح "${r.code}" — تم تجاهله`); continue; }
    let w = wilayas.get(code);
    if (!w) { if (!r.w_ar && !r.w_fr) { skipped++; warnings.push(`سطر ${r.line}: ولاية ${code} بلا اسم — تم تجاهله`); continue; } w = { code, name_ar: r.w_ar, name_fr: r.w_fr, communes: [], seen: new Set() }; wilayas.set(code, w); }
    else { if (!w.name_ar && r.w_ar) w.name_ar = r.w_ar; if (!w.name_fr && r.w_fr) w.name_fr = r.w_fr; if ((r.w_ar && w.name_ar && r.w_ar !== w.name_ar) || (r.w_fr && w.name_fr && r.w_fr !== w.name_fr)) warnings.push(`سطر ${r.line}: اسم مختلف للولاية ${code} — اعتُمد الاسم الأول`); }
    if (!r.c_ar && !r.c_fr) continue; const key = norm(r.c_ar) + '|' + norm(r.c_fr); if (w.seen.has(key)) { dups++; continue; } w.seen.add(key); w.communes.push({ ar: r.c_ar, fr: r.c_fr }); communes++; }
  const list = [...wilayas.values()].sort((a, b) => a.code - b.code).map(({ seen, ...w }) => w); const noC = list.filter(w => !w.communes.length).map(w => w.code); if (noC.length) warnings.push(`ولايات بلا بلديات: ${noC.join(', ')}`);
  return { wilayas: list, stats: { wilayas: list.length, communes, duplicatesSkipped: dups, rowsSkipped: skipped }, warnings };
}
