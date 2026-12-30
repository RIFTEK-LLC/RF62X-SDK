const fs = require('node:fs');
const root = new URL('https://riftek-llc.github.io/RF62X-SDK/');
const {ru} = require('./src/manual/catalog.json');
const {en} = require('./src/english');
const {commands,codes} = require('./src/manual/device-reference.json');
const referenceCounts = new Map([
  ['src/commands', commands.length],
  ['src/return-codes', codes.length]
]);
const output = process.argv[2] || 'build';
const files = new Set(fs.readdirSync(output, {recursive:true}).map(s=>s.replaceAll('\\','/')));
const pages = new Map();
for (const file of files) {
  if (file.endsWith('.html')) pages.set(file, fs.readFileSync(output+'/'+file,'utf8'));
}
let checked = 0;
const errors = new Set();
for (const [file,html] of pages) {
  for (const [,value] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(value,new URL(file,root));
    if (url.origin !== root.origin) continue;
    // Docusaurus emits a trailing slash in the generated 404 canonical URL.
    if (file === '404.html' && url.href === root.href+'404.html/') continue;
    checked++;
    const target = decodeURIComponent(url.pathname.slice(root.pathname.length)) +
      (url.pathname.endsWith('/') ? 'index.html' : '');
    if (!url.pathname.startsWith(root.pathname) || !files.has(target)) errors.add(file+' -> '+value);
    else if (url.hash && pages.has(target) && !pages.get(target).includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'))
      errors.add(file+' -> '+value);
  }
}
let methods = 0, blocks = 0;
for (const original of ru) {
  const translated = en.find(item => item.key === original.key);
  const read = page => pages.get(page.route.slice(1)+'index.html') || '';
  const articles = [original,translated].map(page => {
    const html = read(page);
    const body = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
    if (!body) throw new Error('Missing article: '+page.route);
    const count = (re) => (body.match(re)||[]).length;
    if (!/<link\b[^>]*\brel="icon"/.test(html)) errors.add(page.route+' missing favicon');
    if (referenceCounts.has(page.key) && count(/class="ref-entry"/g)!==referenceCounts.get(page.key))
      errors.add(page.route+' incomplete device reference');
    if (page.key==='src/commands' && count(/class="ref-uri"/g)!==commands.filter(c=>c.uri).length)
      errors.add(page.route+' incomplete list of Web API paths');
    if (page.key==='index') {
      for (const item of (page.lang==='ru'?ru:en)) {
        if (item.key===page.key) continue;
        if (body.includes('href="'+root.pathname+item.route.slice(1)+'"')===Boolean(item.hidden))
          errors.add(page.route+' unexpected contents entry or missing link: '+item.route);
      }
    }
    if (count(/<pre\b/g) !== count(/class="copy-code"/g)) errors.add(page.route+' missing copy button');
    const alternate = page===original ? translated : original;
    if (!html.includes('href="'+root.pathname+alternate.route.slice(1)+'" class="lang"'))
      errors.add(page.route+' language switch');
    if (page.lang==='en' && (/[а-яё]/i.test(html) || body.includes('href="'+root.pathname+'ru/')))
      errors.add(page.route+' untranslated content or link');
    return {
      sections: Array.from(body.matchAll(/<(?:section|h3) id="([^"]+)"/g),m=>m[1]),
      methods: count(/class="method-entry"/g), examples: count(/<details\b/g),
      rows: count(/<tr\b/g), blocks: count(/<pre\b/g)
    };
  });
  if (JSON.stringify(articles[0]) !== JSON.stringify(articles[1]))
    errors.add(original.route+' and '+translated.route+' differ in structure');
  methods += articles[0].methods;
  blocks += articles[0].blocks;
}
console.log(ru.length+' page pairs, '+methods+' method entries and '+blocks+' code blocks per language');
console.log(pages.size+' pages, '+checked+' local references, '+errors.size+' errors');
if (errors.size) {
  console.error([...errors].slice(0,20).join('\n'));
  process.exitCode=1;
}
