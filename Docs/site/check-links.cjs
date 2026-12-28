const fs = require('node:fs');
const root = new URL('https://riftek-llc.github.io/RF62X-SDK/');
const files = new Set(fs.readdirSync('build', {recursive:true}).map(s=>s.replaceAll('\\','/')));
const pages = new Map();
for (const file of files) {
  if (file.endsWith('.html')) pages.set(file, fs.readFileSync('build/'+file,'utf8'));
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
console.log(pages.size+' pages, '+checked+' local references, '+errors.size+' errors');
if (errors.size) {
  console.error([...errors].slice(0,20).join('\n'));
  process.exitCode=1;
}
