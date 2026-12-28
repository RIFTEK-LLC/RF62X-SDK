const {themes}=require('prism-react-renderer');
module.exports={
 plugins:[function preferences(){return {name:'rf-preferences',injectHtmlTags:()=>({headTags:[{tagName:'script',innerHTML:`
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
 trailingSlash:true,i18n:{defaultLocale:'ru',locales:['ru']},
 presets:[['classic',{docs:false,blog:false,theme:{customCss:require.resolve('./src/style.css')}}]],
 themeConfig:{prism:{theme:themes.vsDark,additionalLanguages:['cpp']}}
};
