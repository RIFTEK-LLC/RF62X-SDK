import React,{useState} from 'react';
import {useLocation} from '@docusaurus/router';
import {ArrowRight,Search,RotateCcw} from 'lucide-react';
import Manual from './Manual';
import Picker from './Picker';
import data from './manual/device-reference.json';
import './appendix.css';

const groups = {
 info:['Сведения об устройстве','Device information'],
 settings:['Параметры','Parameters'],
 measurement:['Профили и кадры','Profiles and frames'],
 calibration:['Калибровка','Calibration'],
 sensor:['Матрица','Image sensor'],
 io:['Периферия','Peripherals'],
 smart:['Smart · графы обработки','Smart · processing graphs'],
 blocks:['Smart · блоки и редакторы','Smart · blocks and editors'],
 license:['Smart · лицензия','Smart · license'],
 auth:['Авторизация','Authorization'],
 webgui:['Веб-интерфейс','Web interface'],
 files:['Файловая система','File system'],
 device:['Диагностика и перезагрузка','Diagnostics and restart'],
 flash:['Память и прошивка','Flash and firmware'],
 status:['Результат и состояние','Result and status'],
 access:['Доступ и запись','Access and writing'],
 values:['Типы и значения','Types and values'],
 request:['Проверка команды','Command validation'],
 support:['Совместимость','Compatibility'],
 fault:['Ошибки устройства и связи','Device and connection errors']
};

const relatedPages={
 GET_PARAMS_DESCRIPTION:{href:'../parameters/',ru:'Параметры устройства',en:'Device parameters'},
 GET_RETURN_CODES_DESCRIPTION:{href:'../return-codes/',ru:'Коды возврата',en:'Return codes'},
 GET_PROFILE:{href:'../profile-format/',ru:'Формат профиля',en:'Profile format'}
};

function CommandResources({item,lang}){
 const page=relatedPages[item.name];
 if(!item.uri&&!page)return null;
 return <div className="ref-resources">
  {item.uri&&<span className="ref-uri">Web API <code>{item.uri}</code></span>}
  {page&&<a href={page.href}>{page[lang]}<ArrowRight aria-hidden="true"/></a>}
 </div>;
}

function Reference({source}){
 const {hash}=useLocation();
 const {lang}=source;
 const t=(ru,en)=>lang==='ru'?ru:en;
 const codes=source.key==='src/return-codes';
 const entries=codes?data.codes:data.commands;
 const [query,search]=useState('');
 const [access,setAccess]=useState('');
 const [withUri,setWithUri]=useState(false);
 const terms=query.toLowerCase().trim().split(/\s+/);
 const sections=[];
 for(const [id,label] of Object.entries(groups)){
  const title=t(...label);
  const items=entries.filter(item=>{
   if(item.group!==id || (access && item.access!==access) || (withUri && !item.uri))return false;
   const text=[title,item.name,item.uri,item[lang],item.access].join(' ').toLowerCase();
   return terms.every(term=>text.includes(term));
  });
  if(items.length)sections.push({id,title,items});
 }
 const toc=sections.map(({id,title})=>[id,title,'h2']);
 const placeholder=codes?t('Код или описание','Code or description'):t('Команда, URI или описание','Command, URI or description');
 return <Manual doc={{...source,toc}} titleInPath>
  <div className="pd-tools ref-tools">
   <label><Search aria-hidden="true"/><input type="search" aria-label={placeholder} placeholder={placeholder}
    value={query} onChange={e=>search(e.target.value)}/></label>
   {!codes&&<label className="ref-uri-filter">
    <input type="checkbox" checked={withUri} onChange={e=>setWithUri(e.target.checked)}/>
    {t('Только с URI','With URI only')}
   </label>}
   {!codes&&<Picker label={t('Доступ','Access')} value={access} onChange={setAccess}
    options={[['',t('Любой доступ','All access states')],['unlocked',t('Доступные','Unlocked')],['locked',t('Заблокированные','Locked')]]}/>}
   <button className="pd-reset" onClick={()=>{search('');setAccess('');setWithUri(false)}}><RotateCcw/>{t('Сбросить','Reset')}</button>
  </div>
  {!sections.length&&<p role="status">{t('Ничего не найдено. Измените запрос или сбросьте фильтры.','No matches. Change your search or reset the filters.')}</p>}
  {sections.map(({id,title,items})=><section className="ref-group" id={id} key={id}>
   <h2>{title}</h2>
   {items.map(item=><div className="ref-entry" key={item.name} id={item.name}
     aria-current={hash==='#'+item.name?'location':undefined}>
    <h3>{item.name}</h3>
    {item.access&&<span className="ref-access">{item.access}</span>}
    <div>{item[lang]}</div>
    {!codes&&<CommandResources item={item} lang={lang}/>}
   </div>)}
  </section>)}
 </Manual>;
}

export default function DeviceReference({source}){
 return <Reference key={source.route} source={source}/>;
}
