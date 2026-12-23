/* Copies js/locales/ar.js into index.html, so the page reads correctly before scripts run and
   for search engines. Run after editing Arabic text:  node tools/sync-arabic.mjs            */
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';

const base = new URL('../', import.meta.url);
const box = { window: {} };
box.window.window = box.window;
const load = f => vm.runInNewContext(readFileSync(new URL(f, base), 'utf8'), box.window);
load('js/locales/ar.js');
load('js/locales/en.js');
const { ar, en } = box.window.NABD.locales;
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const file = new URL('index.html', base);
let html = readFileSync(file, 'utf8'), missing = new Set();
const get = k => { if (!(k in ar) || !(k in en)) missing.add(k); return esc(ar[k] ?? ''); };
html = html.replace(/(<(\w+)[^>]*\sdata-i18n="([^"]+)"[^>]*>)[^<]*(<\/\2>)/g, (_, a, t, k, b) => a + get(k) + b);
html = html.replace(/<[^>]*\sdata-i18n-attr="([^"]+)"[^>]*>/g, (tag, list) => {
  for (const pair of list.split(';')) {
    const [attr, key] = pair.split(':');
    tag = tag.replace(new RegExp(` ${attr}="[^"]*"`), '').replace(/ data-i18n-attr=/, ` ${attr}="${get(key)}" data-i18n-attr=`);
  }
  return tag;
});
writeFileSync(file, html);
if (missing.size) { console.error('Missing translations:', [...missing]); process.exit(1); }
console.log('index.html updated from ar.js');
