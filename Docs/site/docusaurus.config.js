const {themes}=require('prism-react-renderer');
const fs = require('node:fs');
const path = require('node:path');
const {ru} = require('./src/manual/catalog.json');
const {en} = require('./src/english');

function englishManual({siteConfig}) {
 return {
  name: 'rf-english-manual',
  async contentLoaded({actions: {addRoute, createData}}) {
   for (const page of ru) {
    const translated = en.find(item => item.key === page.key);
    if (page.component) {
     for (const entry of [page, translated]) {
      const source = await createData(entry.lang + '-' + entry.key.replaceAll('/', '-') + '.json',
       JSON.stringify({...entry, body:'', toc:[]}));
      addRoute({
       path: siteConfig.baseUrl + entry.route.slice(1),
       component: '@site/src/' + entry.component + '.jsx', exact: true, modules: {source}
      });
     }
     continue;
    }
    const file = 'ru-' + page.key.replaceAll('/', '-') + '.json';
    const input = path.join(__dirname, 'src/manual', file);
    // Profile and data class pages are generated entirely from SDK metadata.
    const source = fs.existsSync(input) ? input :
      await createData(file, JSON.stringify({...page, body:'', toc:[]}));
    addRoute({
     path: siteConfig.baseUrl + translated.route.slice(1),
     component: '@site/src/English.jsx', exact: true, modules: {source}
    });
   }
  }
 };
}
module.exports={
 plugins:[englishManual,function preferences(){return {name:'rf-preferences',injectHtmlTags:()=>({headTags:[{tagName:'script',innerHTML:`
 try {
   const root=document.documentElement;
   root.dataset.rfTheme=localStorage.getItem('rf-theme')||'light';
   for(const key of ['rf-nav-width','rf-toc-width']){
     const width=Number(localStorage.getItem(key));
     if(width>0)root.style.setProperty('--'+key,width+'px');
   }
 } catch {}
 `}]})}}],
 title:'RF62X-SDK',url:'https://riftek-llc.github.io',baseUrl:'/RF62X-SDK/',
 favicon:'riftek-mark.png',
 trailingSlash:true,i18n:{defaultLocale:'ru',locales:['ru']},
 presets:[['classic',{docs:false,blog:false,theme:{customCss:require.resolve('./src/style.css')}}]],
 themeConfig:{prism:{theme:themes.vsDark,additionalLanguages:['cpp']}}
};
