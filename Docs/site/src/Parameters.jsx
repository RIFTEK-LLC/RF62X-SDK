import React,{useState,useEffect,useMemo,Fragment} from 'react';
import {Copy,Search,Columns2,Table2,ChevronRight,RotateCcw} from 'lucide-react';
import Picker from './Picker';
import Manual from './Manual';
import {code} from './current';
import {withCopyButtons} from './copyCode';
import {parameterExample} from './parameterExamples';
import data from './manual/parameters.json';
import './appendix.css';

const sections=[
 ['Матрица и экспозиция','Sensor and exposure'],['Лазер','Laser'],['Поток профилей','Profile stream'],
 ['Область интереса','Region of interest'],['Обработка профиля','Profile processing'],['Синхронизация','Triggering'],
 ['Входы и выходы','Inputs and outputs'],['Запись дампа','Dump recording'],['Сеть','Network'],
 ['Промышленные протоколы','Industrial protocols'],['Веб-интерфейс','Web interface'],['Smart','Smart'],
 ['Мониторинг','Monitoring'],['Устройство','Device']
];
const types={uint32_t:'uint32_t',uint64_t:'uint64_t',float_t:'float',double_t:'double',
 string_t:'std::string',u32_arr_t:'std::vector<uint32_t>',flt_array_t:'std::vector<float>'};
const access={read_only:['Только чтение','Read-only'],write:['Запись','Writable'],locked:['Заблокировано','Locked']};
const units={ns:'нс',Hz:'Гц',us:'мкс',nm:'нм',mm:'мм',s:'с',Mbps:'Мбит/с',points:'точек',
 lines:'строк',pixels:'пикс.',bits:'бит',profiles:'профилей',bytes:'байт',ticks:'тактов',pps:'профилей/с',times:'раз'};
const modes=['Автоматическая','Фиксированная','С коррекцией','Две экспозиции','Три экспозиции','Разность'];
const records=data.map(p=>({...p,choices:p.valuesEnum||p.valuesSet||[],origin:p.name.startsWith('fact_')?'factory':'user'}))
 .sort((a,b)=>a.group-b.group||Number(/exposure/i.test(b.name))-Number(/exposure/i.test(a.name)));
const searchIndex=records.map(p=>[p.ru,p.en,p.name,p.type,types[p.type],...(p.description||[]),
 ...p.choices.flatMap(e=>[e.key,e.label]),...(/exposure/i.test(p.name)?['экспозиция','выдержка']:[]),
 ...(p.name==='user_sensor_exposureControl'?modes:[])].join(' ').toLowerCase());
function value(p,n,ru){
 if(n==null)return '—';
 const text=typeof n==='number'&&!Number.isInteger(n)?Number(n.toPrecision(7)):n;
 return String(text)+(p.units?' '+(ru?units[p.units]||p.units:p.units):'');
}
const languages={cpp:'C++',cs:'C#',python:'Python'};
function Example({p,ru,language,changeLanguage}){
 const [action,setAction]=useState('read');
 const actions={read:ru?'Чтение':'Read',change:ru?'Изменение':'Change',write:ru?'Запись':'Write'};
 const sample=parameterExample(p,language,action,ru);
 return <div className="pd-example">
  <div className="pd-example-bar">
   <div role="group" aria-label={ru?'Действие':'Action'}>
    {Object.entries(actions).map(([id,label])=>
     (id==='read'||(sample&&p.access==='write'))&&<button key={id} type="button"
      aria-pressed={id===(sample?action:'read')} onClick={()=>setAction(id)}>{label}</button>)}
   </div>
   <div className="pd-languages" role="group" aria-label={ru?'Язык примера':'Example language'}>
    {Object.entries(languages).map(([id,label])=><button key={id} type="button"
     aria-pressed={language===id} onClick={()=>changeLanguage(id)}>{label}</button>)}
   </div>
  </div>
  {sample?<div key={language+action} dangerouslySetInnerHTML={{__html:withCopyButtons(code(language,sample),ru)}}/>:
   <p>{ru?'Обёртка Python не поддерживает чтение этого типа: ':'The Python wrapper cannot read this type: '}{p.type}.</p>}
 </div>;
}
function Detail({p,lang,language,changeLanguage}){
 const ru=lang==='ru',t=(a,b)=>ru?a:b;
 const [status,setStatus]=useState('');
 useEffect(()=>{if(status){const id=setTimeout(()=>setStatus(''),1800);return ()=>clearTimeout(id)}},[status]);
 const copy=async()=>{try{await navigator.clipboard.writeText(p.name);setStatus(t('Скопировано','Copied'))}
  catch{setStatus(t('Не удалось скопировать','Copy failed'))}};
 const info=[[t('Тип','Type'),p.type],[t('Доступ','Access'),p.access],
  [t('По умолчанию','Default'),value(p,p.def,ru)],[t('Группа','Group'),p.origin]];
 if(p.min!=null&&p.max!=null)info.push([t('Диапазон','Range'),value({...p,units:null},p.min,ru)+' … '+value(p,p.max,ru)]);
 if(p.step>0)info.push([t('Шаг','Step'),value(p,p.step,ru)]);
 if(p.maxCount)info.push([t('Макс. элементов','Max elements'),p.maxCount]);
 if(p.maxLen)info.push(['maxLen',p.maxLen]);
 return <div className="pd-detail">
  <div className="pd-name"><b>{p.name}</b><small role="status">{status}</small>
   <button type="button" onClick={copy} aria-label={t('Скопировать имя','Copy name')}><Copy/></button></div>
  <div className="pd-caption">{p[lang]} · index {p.index}</div>
  {p.description&&<p>{t(...p.description)}</p>}
  <dl>{info.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  {!!p.choices.length&&<table><thead><tr><th>{p.valuesSet?t('Маска','Mask'):t('Код','Code')}</th>
  <th>{t('Ключ','Key')}</th><th>{t('Значение','Value')}</th></tr></thead><tbody>
   {p.choices.map(e=><tr key={e.key}><td>{e.value}</td><td className="pd-id">{e.key}</td>
   <td>{ru&&p.name==='user_sensor_exposureControl'?modes[e.value]:e.label}</td></tr>)}
  </tbody></table>}
  <Example p={p} ru={ru} language={language} changeLanguage={changeLanguage}/>
 </div>;
}
export default function Parameters({source}){
 const {lang}=source,ru=lang==='ru',t=(a,b)=>ru?a:b;
 const [language,setLanguage]=useState('cpp');
 useEffect(()=>{
  const saved=localStorage.getItem('rf-example-language');
  if(Object.hasOwn(languages,saved))setLanguage(saved);
 },[]);
 const changeLanguage=id=>{setLanguage(id);localStorage.setItem('rf-example-language',id)};
 const [table,setTable]=useState(false),[q,search]=useState(''),[group,selectGroup]=useState(-1);
 const [filters,setFilters]=useState({origin:'',access:'',type:''});
 const [key,select]=useState(records[0].name),[expanded,expand]=useState(true);
 useEffect(()=>{setTable(localStorage.getItem('rf-parameter-view')==='table')},[]);
 const matches=useMemo(()=>{
  const tokens=q.toLowerCase().trim().split(/\s+/);
  return records.filter((p,i)=>Object.entries(filters).every(([k,v])=>!v||v===p[k])&&tokens.every(w=>searchIndex[i].includes(w)));
 },[q,filters]);
 const filtered=matches.filter(p=>group<0||p.group===group);
 const current=filtered.find(p=>p.name===key)||filtered[0];
 const groups=[[t('Все разделы','All sections'),matches.length],...sections.map((s,i)=>[t(...s),matches.filter(p=>p.group===i).length])];
 const side=<div className="toc pd-groups"><strong>{t('Разделы параметров','Parameter groups')}</strong>
  {groups.map(([title,count],i)=><button key={title} aria-pressed={group===i-1}
   onClick={()=>{selectGroup(i-1);expand(true)}}>{title}<span>{count}</span></button>)}</div>;
 const changeView=v=>{setTable(v);expand(true);localStorage.setItem('rf-parameter-view',v?'table':'list')};
 const reset=()=>{search('');selectGroup(-1);setFilters({origin:'',access:'',type:''});select(records[0].name);expand(true)};
 const selectRow=p=>{expand(!table||current!==p||!expanded);select(p.name)};
 const detail=current&&<Detail key={current.name} p={current} lang={lang}
  language={language} changeLanguage={changeLanguage}/>;
 const listRef=React.useRef();
 useEffect(()=>{
  const list=listRef.current;
  const row=list?.querySelector('[aria-pressed=true]');
  if(!row)return;
  const r=row.getBoundingClientRect(),b=list.getBoundingClientRect();
  if(r.top<b.top||r.bottom>b.bottom)list.scrollTop+=r.top-b.top-45;
 },[table,current,group,q,filters]);
 return <Manual doc={source} sidePanel={side} titleInPath>
  <div className="pd-tools">
   <label><Search/><input type="search" value={q} onChange={e=>{search(e.target.value);expand(true)}}
    aria-label={t('Поиск параметра','Search parameters')} placeholder={t('Имя, описание или ключ','Name, description or key')}/></label>
  </div>
  <div className="pd-tools pd-filters">
   <div className="pd-toggle pd-views" role="group" aria-label={t('Вид','View')}>
    {[[Columns2,t('Список и описание','List and details')],[Table2,t('Таблица','Table')]].map(([Icon,title],i)=>
     <button key={title} type="button" title={title} aria-label={title} aria-pressed={table===Boolean(i)}
      onClick={()=>changeView(Boolean(i))}><Icon/></button>)}
   </div>
   <Picker className="pd-mobile" label={t('Раздел','Section')} value={group}
    onChange={v=>{selectGroup(v);expand(true)}} options={groups.map(([title],i)=>[i-1,title])}/>
   {Object.keys(filters).map((k,i)=>{
    const title=[t('Все группы','All groups'),t('Любой доступ','All access levels'),t('Все типы','All types')][i];
    const items=Array.from(new Set(records.map(p=>p[k])),v=>[v,k==='access'?t(...access[v]):v]);
    return <Picker key={k} label={title} value={filters[k]} options={[['',title],...items]}
     onChange={v=>{setFilters({...filters,[k]:v});expand(true)}}/>;
   })}
   <button type="button" className="pd-reset" onClick={reset}><RotateCcw/>{t('Сбросить','Reset')}</button>
  </div>
  {!current?<p>{t('Нет совпадений. Измените запрос или сбросьте фильтры.','No matches. Change the query or reset the filters.')}</p>:
  <div className={table?'pd-table':'pd-pair'}>
   <div ref={listRef} className="pd-list">
    {sections.map((section,i)=>{
     const items=filtered.filter(p=>p.group===i);
     if(!items.length)return null;
     return <Fragment key={i}><h2>{t(...section)} <small>{items.length}</small></h2>
      {table&&<div className="pd-row pd-label"><span>{t('Параметр','Parameter')}</span><span>{t('Тип','Type')}</span>
       <span>{t('Доступ','Access')}</span><span>{t('По умолчанию','Default')}</span></div>}
      {items.map(p=>{
       const active=p===current&&(!table||expanded);
       return <Fragment key={p.name}><button className="pd-row" onClick={()=>selectRow(p)}
        aria-expanded={table?active:undefined} aria-pressed={!table?active:undefined}>
        <span>{table&&<ChevronRight/>}<span>{p[lang]}<small className="pd-id">{p.name}</small></span></span>
        {table&&<><span className="pd-id">{p.type}</span><span>{t(...access[p.access])}</span><span>{value(p,p.def,ru)}</span></>}
       </button>{table&&active&&detail}</Fragment>
      })}</Fragment>
    })}
   </div>
   {!table&&detail}
  </div>}
 </Manual>;
}
