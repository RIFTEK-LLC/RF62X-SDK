import React,{useEffect,useState} from 'react';
import Head from '@docusaurus/Head';
import {PageMetadata} from '@docusaurus/theme-common';
import {useHistory} from '@docusaurus/router';
import {en, englishPage} from './english';
import {withCopyButtons, copyCode} from './copyCode';
import {edit} from './editorial';
const beforePaint=typeof window==='undefined'?useEffect:React.useLayoutEffect;
let sidebar;
import {Menu,X,Moon,Sun,Github,ChevronRight,ArrowRight,ArrowLeft} from 'lucide-react';
import manual from './manual/catalog.json';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Profile from './Profile';
import './manual.css';
import './syntax.css';
const catalog={ru:manual.ru,en};
const navigation={ru:manual.ru.filter(page=>!page.hidden),en:en.filter(page=>!page.hidden)};


function Contents({toc,ru}){
 const groups=[];
 for(const [id,text,level] of toc){
  const entry={id,text,children:[]};
  if(level==='h3' && groups.length)groups[groups.length-1].children.push(entry);
  else groups.push(entry);
 }
 return <div className="toc">
  <strong>{ru?'На этой странице':'On this page'}</strong>
  {groups.map(({id,text,children})=>children.length?
   <details key={id}>
    <summary>{text}</summary>
    <a className="h3" href={'#'+id}>{ru?'К началу раздела':'Section overview'}</a>
    {children.map(child=><a className="h3" key={child.id} href={'#'+child.id}>{child.text}</a>)}
   </details>:<a className="h2" key={id} href={'#'+id}>{text}</a>)}
 </div>;
}

function Splitter({right=false,ru}){
 const min=right?140:160;
 const [viewport,resize]=useState(1530);
 const initial=Math.max(min,Math.round(viewport*.18-22));
 const max=Math.max(right?300:340,Math.round(viewport*.28));
 const key=right?'rf-toc-width':'rf-nav-width';
 const [custom,setWidth]=useState(null);
 const drag=React.useRef(null);
 const clamp=v=>Math.min(max,Math.max(min,Math.round(v)));
 const width=custom===null?initial:clamp(custom);
 beforePaint(()=>{
  const update=()=>resize(document.documentElement.clientWidth);
  update();
  setWidth(Number(localStorage.getItem(key))||null);
  window.addEventListener('resize',update);
  return ()=>window.removeEventListener('resize',update);
 },[key]);
 function reset(){setWidth(null);localStorage.removeItem(key);document.documentElement.style.removeProperty('--'+key)}
 function save(value){setWidth(clamp(value));localStorage.setItem(key,String(clamp(value)));document.documentElement.style.setProperty('--'+key,clamp(value)+'px')}
 const label=right?(ru?'Ширина оглавления':'Contents width'):(ru?'Ширина меню':'Menu width');
 return <div className={'split '+(right?'right':'left')} tabIndex={0} role="separator"
   aria-orientation="vertical" aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={width}
   title={ru?'Перетащите для изменения ширины. Двойной щелчок — сброс.':'Drag to resize. Double-click to reset.'}
   ref={el=>{if(el)el.parentElement.style.setProperty('--'+key,custom===null?'':width+'px')}}
   onDoubleClick={reset}
   onKeyDown={e=>{
    const delta=({ArrowLeft:-10,ArrowRight:10})[e.key];
    if(delta||e.key==='Home'){e.preventDefault();if(delta)save(width+delta*(right?-1:1));else reset()}
   }}
   onPointerDown={e=>{
    if(e.button!==0)return;
    drag.current={x:e.clientX,width};e.currentTarget.setPointerCapture(e.pointerId);
   }}
   onPointerMove={e=>{
    const start=drag.current;
    if(start)setWidth(clamp(start.width+(e.clientX-start.x)*(right?-1:1)));
   }}
   onLostPointerCapture={()=>{if(drag.current&&width!==drag.current.width)save(width);drag.current=null}}/>
}

export default function Manual({doc:source,english=false,children,sidePanel,titleInPath=false}){
 const history=useHistory();
 // A static page has no URL fragment. Read it only after hydration.
 const [hash,setHash]=useState('');
 const doc=React.useMemo(()=>{
  if(source.component)return source;
  const original=edit(source,navigation.ru);
  return english ? englishPage(original) : original;
 },[source,english]);
 const {lang,route,group,title,toc,body,home}=doc;
 const ru=lang==='ru', t=(a,b)=>ru?a:b;
 const pageTitle=title+' · RF62X-SDK';
 const shareTitle=home?t('РИФТЭК | RF62X-SDK','RIFTEK | RF62X-SDK'):pageTitle;
 const description=t(
  'Документация SDK для лазерных сканеров серии РФ62Х. Примеры интеграции на C, C++, C# и Python.',
  'SDK documentation for RIFTEK RF62X laser scanners. Integration examples in C, C++, C# and Python.'
 );
 const imageAlt=t('РИФТЭК | RF62X-SDK — лазерный профиль паза с фасками','RIFTEK | RF62X-SDK — laser profile of a chamfered groove');
 const [dark,theme]=useState(false),[open,menu]=useState(false);
 const base=useBaseUrl('/');
 const local=path=>base+path.replace(/^\//,'');
 const content=React.useMemo(()=>withCopyButtons(body.replace(/(\s(?:href|src)=["'])\/(?!\/)/g,'$1'+base),ru),[body,base,ru]);
 const alternate=catalog[ru?'en':'ru'].find(page=>page.key===doc.key);
 const list=navigation[lang],index=list.findIndex(x=>x.route===route);
 const groups=Array.from(new Set(list.map(x=>x.group)));
 const first=list.find(x=>x.home);
 beforePaint(()=>{
  theme(localStorage.getItem('rf-theme')==='dark');
  const nav=document.querySelector('.layout nav');
  const el=nav.querySelector('[aria-current]');
  if(sidebar?.lang===lang){
   nav.querySelectorAll('details').forEach((d,i)=>{d.open=sidebar.expanded[i]||d.contains(el)});
   nav.scrollTop=sidebar.top;
  }
  if(el&&nav.clientHeight&&(el.offsetTop<nav.scrollTop||el.offsetTop+el.offsetHeight>nav.scrollTop+nav.clientHeight))
   nav.scrollTop=Math.max(0,el.offsetTop-180);
  const syncHash=()=>setHash(location.hash);
  syncHash();
  window.addEventListener('hashchange',syncHash);
  if(location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  const close=e=>{if(e.key==='Escape')menu(false)};
  document.addEventListener('keydown',close);
  return ()=>{
   sidebar={lang,top:nav.scrollTop,expanded:Array.from(nav.querySelectorAll('details'),d=>d.open)};
   document.removeEventListener('keydown',close);
   window.removeEventListener('hashchange',syncHash);
  };
 },[route]);
 function navigate(e){
  const button=e.target.closest('button.copy-code');
  if(button)return copyCode(button,ru);
  const a=e.target.closest('a[href]');
  if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||a.target||a.origin!==location.origin)return;
  if(!catalog.ru.concat(catalog.en).some(p=>local(p.route)===a.pathname))return;
  if(a.pathname===location.pathname&&!a.hash&&(a.hasAttribute('aria-current')||a.search===location.search)){
   e.preventDefault();
   if(open)menu(false);
   return;
  }
  if(a.pathname===location.pathname&&a.search===location.search&&a.hash)return;
  if(a.search!==location.search&&a.pathname===location.pathname)return;
  e.preventDefault();
  menu(false);
  history.push(a.pathname+a.search+a.hash);
 }
 const themeLabel=dark?t('Включить светлую тему','Switch to light mode'):t('Включить тёмную тему','Switch to dark mode');
 return <div className={'site guide '+(dark?'night':'day')+(body.includes('class="method-entry"')?' api-reference':'')} onClick={navigate}>
 <Head><title>{pageTitle}</title><html lang={lang}/></Head>
 <PageMetadata description={description} image={'/rf62x-preview-'+lang+'.png'}>
  <meta property="og:title" content={shareTitle}/>
  <meta property="og:type" content="website"/>
  <meta property="og:site_name" content={t('РИФТЭК','RIFTEK')}/>
  <meta property="og:locale" content={t('ru_RU','en_US')}/>
  <meta property="og:image:width" content="1200"/>
  <meta property="og:image:height" content="630"/>
  <meta property="og:image:alt" content={imageAlt}/>
  <meta name="twitter:title" content={shareTitle}/>
  <meta name="twitter:description" content={description}/>
  <meta name="twitter:image:alt" content={imageAlt}/>
 </PageMetadata>
 <header><div className="bar">
 <button className="mobile" aria-label={t('Меню','Menu')} aria-expanded={open} onClick={()=>menu(!open)}>{open?<X/>:<Menu/>}</button>
 <a className="brand" href={local(first.route)}>
  <img src={local('/riftek-mark.png')} width="56" height="56" alt="RIFTEK"/>
  RF62X-SDK
 </a>
 <a className="git" href="https://github.com/RIFTEK-LLC/RF62X-SDK" aria-label="GitHub"><Github/>GitHub</a>
 <a href={local(alternate.route)+hash} className="lang">{ru?'EN':'RU'}</a>
 <button className="theme-toggle" aria-label={themeLabel} title={themeLabel} onClick={()=>{document.documentElement.dataset.rfTheme=dark?'light':'dark';localStorage.setItem('rf-theme',dark?'light':'dark');theme(!dark)}}>
  <Moon aria-hidden="true"/><Sun aria-hidden="true"/>
 </button>
 </div></header>
 <div className="layout">
 <nav className={open?'opened':''}>
 {groups.map(g=><details key={g} open={g===group}><summary>{g}</summary>
 {list.filter(x=>x.group===g).map(x=><a key={x.route} href={local(x.route)} aria-current={route===x.route?'page':undefined}>{x.label}</a>)}</details>)}
 </nav>
 <Splitter ru={ru}/>
 <main>
 <div className={titleInPath?'path path-with-title':'path'}>
  {t('Документация','Documentation')} <ChevronRight/>{group}
  {titleInPath&&<h1 aria-current="page"><ChevronRight/>{title}</h1>}
 </div>
 {home&&<div className="intro plot">
  <div className="profile-banner"><h1>RF62X-SDK</h1><Profile ru={ru} dark={dark}/></div>
  <p>{doc.lead}</p>
 </div>}
 {children ? <article className="markdown appendix" lang={lang}>{children}</article> :
 <article className="markdown" lang={lang} dangerouslySetInnerHTML={{__html:content}}/>}
 <div className="pager">{index>0&&<a rel="prev" href={local(list[index-1].route)}><ArrowLeft/>{list[index-1].label}</a>}
 {index>=0&&index<list.length-1&&<a rel="next" href={local(list[index+1].route)}>{list[index+1].label}<ArrowRight/></a>}</div>
 </main>
 <Splitter right ru={ru}/>
 <aside>{sidePanel ?? (toc.length>0&&<Contents key={route} toc={toc} ru={ru}/>)}</aside>
 </div></div>
}
