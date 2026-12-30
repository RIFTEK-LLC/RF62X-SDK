import React,{useState} from 'react';
import {Info} from 'lucide-react';
import Picker from './Picker';
import Manual from './Manual';
import './appendix.css';

function header(v,f,t){
 const rows=[];
 const row=(offset,type,key,ru,en)=>rows.push([offset,type,key,t(ru,en)]);
 const reserved=(offset,n)=>row(offset,'UINT8 × '+n,'reserved','Резерв','Reserved');
 row(0,'UINT8','data_type',f,f);
 row(1,'UINT8','flags',v===4?'Бит 0: яркость. Бит 1: интерполяция. Биты 2–3: канал.':'Бит 0: яркость.'+(v===2?' Бит 1: интерполяция.':''),
  v===4?'Bit 0: intensity. Bit 1: interpolation. Bits 2–3: channel.':'Bit 0: intensity.'+(v===2?' Bit 1: interpolation.':''));
 row('2–3','UINT16','device_type','Код модели сканера','Scanner model code');
 row('4–7','UINT32','serial_number','Серийный номер','Serial number');
 row('8–15','UINT64','system_time','Начало экспозиции по часам сканера, нс','Exposure start on the scanner clock, ns');
 row(16,'UINT8','proto_version_major','Старшая версия: 1','Major version: 1');
 row(17,'UINT8','proto_version_minor','Младшая версия: '+v,'Minor version: '+v);
 row(18,'UINT8','hardware_params_offset','Начало параметров измерения','Measurement settings offset');
 row(19,'UINT8','data_offset','Начало данных: 64 байта','Data offset: 64 bytes');
 row('20–23','UINT32','packet_count','Номер пакета','Packet sequence number');
 row('24–27','UINT32','measure_count','Номер измерения','Measurement number');
 row('28–29','UINT16','zmr','Диапазон измерения по Z','Z measuring range');
 row('30–31','UINT16','xemr','Ширина по X в конце диапазона','X span at the far end of the range');
 const poly=f==='0x20';
 if(poly)row('32–35','FLOAT32','scaling_factor','Масштаб для пересчёта в мм','Scale factor for conversion to mm');
 else if(v===3)row('32–35','UINT32','pixels_divider','Делитель координат','Coordinate divisor');
 else{
  row('32–33','UINT16','discrete_value','Делитель координат','Coordinate divisor');
  reserved('34–35',2);
 }
 if(v===4||v===2||(v===3&&!poly))
  row('36–37','UINT16',poly?'second_sensor_offset':'alignment_with_sensor','Смещение второго сенсора'+(v===2&&poly?' (SDK 2.30.0 не читает это поле)':''),'Second sensor offset'+(v===2&&poly?' (not read by SDK 2.30.0)':''));
 else reserved('36–37',2);
 if(v===2||v===4){
  row(38,'UINT8','combining_mode','Объединение сенсоров: 0 — вместе, 1 или 2 — один сенсор, 3 — последовательно.'+(v===2?' SDK 2.30.0 считает этот байт резервным.':''),
   'Sensor combination: 0 merges both, 1 or 2 selects one, 3 concatenates both.'+(v===2?' SDK 2.30.0 treats this byte as reserved.':''));
  if(v===4){
   reserved(39,1);
   row('40–43','UINT32','step_count_2','Второй счётчик, IN2','Second counter, IN2');
  }else reserved('39–43',5);
 }else reserved('38–43',6);
 row('44–47','UINT32','license_hash','Контрольное значение лицензии','License check value');
 row('48–51','UINT32','exposure_time','Экспозиция матрицы, нс','Sensor exposure time, ns');
 row('52–55','UINT32','laser_value','Мощность лазера','Laser power level');
 row('56–59','UINT32','step_count','Шаги STEP/DIR или энкодер IN1','STEP/DIR count or IN1 encoder reading');
 row(60,'UINT8','dir','Направление STEP/DIR','STEP/DIR direction');
 row('61–62','UINT16','payload_size','Длина данных без заголовка и яркости, байт','Data size excluding header and intensity, bytes');
 row(63,'UINT8','bytes_per_point','Размер одного элемента, байт','Bytes per sample');
 return rows;
}
const formats={'0x10':'RAW','0x11':'PROFILE','0x12':'RAW · INTRP','0x13':'PROFILE · INTRP','0x20':'PROFILE POLY'};
function choices(v){
 return v===0?['0x10','0x11','0x12','0x13']:v===4?['0x10','0x20']:['0x10','0x11','0x20'];
}
function WireTable({label,t,children}){
 return <div className="wire-grid" tabIndex={0} role="region" aria-label={label}>
  <table aria-label={label}>
   <thead><tr>{[t('Байты','Bytes'),t('Тип','Type'),t('Поле','Field'),t('Описание','Description'),t('Группа','Group')].map(title=>
    <th key={title} scope="col">{title}</th>)}</tr></thead>
   {children}
  </table>
 </div>;
}
function Note({children}){
 return <div className="wire-note" role="note"><Info size={18} aria-hidden="true"/><div>{children}</div></div>;
}
function Fields({rows,color,label}){
 return <tbody className={'wire-'+color}>{rows.map(([offset,type,name,desc],i)=>
  <tr key={i}>
   <td>{offset}</td><td>{type}</td><td>{name}</td><td>{desc}</td>
   {!i&&<th scope="rowgroup" rowSpan={rows.length}>{label}</th>}
  </tr>)}</tbody>;
}
function HeaderRows({rows,t}){
 const groups=[
  [2,'flags',t('Тип и флаги','Type and flags')],[8,'device',t('Устройство','Device')],
  [16,'clock',t('Время','Timing')],[18,'version',t('Версия','Version')],
  [20,'offsets',t('Смещения','Offsets')],[28,'counters',t('Счётчики','Counters')],
  [32,'range',t('Диапазон','Range')],[38,'calibration',t('Калибровка','Calibration')],
  [40,'sensors',t('Сенсоры','Sensors')],[44,'counters',t('Счётчики','Counters')],
  [48,'reserved',t('Служебные поля','Internal')],[64,'settings',t('Параметры измерения','Measurement settings')]
 ];
 // Reserved bytes can split a group differently for each protocol and format.
 const blocks=[];
 for(const row of rows){
  const [,color,label]=row[2]==='reserved'?[null,'reserved',t('Резерв','Reserved')]:
   groups.find(([end])=>parseInt(row[0],10)<end);
  const previous=blocks[blocks.length-1];
  if(previous?.label===label)previous.rows.push(row);
  else blocks.push({color,label,rows:[row]});
 }
 return blocks.map(block=><Fields key={block.rows[0][0]} {...block}/>);
}
const ellipsis=['…','…','…','…'];
function samples(raw,b,t){
 const rows=[];
 for(const [i,n] of [[0,1],[1,2],['N − 1','N']]){
  const last=n==='N';
  if(last)rows.push(ellipsis);
  if(raw)rows.push([last?'S − '+b:64+i*b,b===2?'UINT16':'UINT32','Z['+i+']',t('Отсчёт для пикселя ','Z value for pixel ')+n]);
  else for(const x of [true,false]){
   const axis=x?'X':'Z';
   rows.push([last?(x?'S − 4':'S − 2'):64+i*4+(x?0:2),x?'INT16':'UINT16',axis+'['+i+']',
    t('Координата '+axis+' точки ',axis+' coordinate of point ')+n]);
  }
 }
 return rows;
}
const versions=[0,1,2,3,4];
export default function ProfileFormat({source}){
 const t=(r,e)=>source.lang==='ru'?r:e;
 const [v,version]=useState(Math.max(...versions)),[f,format]=useState('');

 const divisor=v===3?'pixels_divider':'discrete_value';
 const sections=[['header',t('Заголовок','Header')],['data',t('Данные профиля','Profile data')],
  ['intensity',t('Яркость','Intensity')],['conversion',t('Пересчёт координат','Coordinate conversion')]];
 const toc=sections.map(([id,label])=>[id,label,'h2']);
 const rawFormats=choices(v).filter(k=>k==='0x10'||k==='0x12');
 const formatsToShow=choices(v).filter(k=>!f||k===f);
 const modes=[];
 for(const raw of [true,false]){
  const keys=formatsToShow.filter(k=>rawFormats.includes(k)===raw);
  if(keys.length)for(const b of raw?(v>=3?[2,4]:[2]):[4])modes.push({raw,keys,b});
 }
 const heading=(i,caption)=><div className="wire-band">
  <h2 id={sections[i][0]}>{sections[i][1]}{i===0?t(' · 64 байта',' · 64 bytes'):''}</h2>
  {caption&&<span>{caption}</span>}
 </div>;
 const modeLabel=({keys,b})=>keys.map(k=>formats[k]+' ('+k+')').join(', ')+' · bytes_per_point = '+b;
 const normal=formatsToShow.find(k=>k!=='0x20');
 const poly=formatsToShow.includes('0x20');
 const rows=header(v,normal||'0x20',t);
 rows[0][3]=formatsToShow.map(k=>formats[k]+' ('+k+')').join(', ');
 const segment=(list,from,to)=>list.filter(([offset])=>parseInt(offset,10)>=from&&parseInt(offset,10)<to);
 const calibration=(k,label)=><>
  <tbody><tr><th colSpan={5} className="wire-format">{label}</th></tr></tbody>
  <HeaderRows rows={segment(header(v,k,t),32,38)} t={t}/>
 </>;
 return <Manual doc={{...source,toc}} titleInPath>
  <div className="pd-tools wire-tools">
   <span>{t('Версия','Version')}</span>
   <div className="pd-toggle">{versions.map(n=><button key={n} aria-pressed={v===n} onClick={()=>{
    version(n);if(!choices(n).includes(f))format('');
   }}>1.{n}</button>)}</div>
   <Picker label={t('Формат','Format')} value={f} onChange={format}
    options={[['',t('Все форматы','All formats')],...choices(v).map(k=>[k,k+' · '+formats[k]])]}/>
  </div>
  {heading(0,'1.'+v+' · '+(f?rows[0][3]:t('Все форматы','All formats')))}
  <WireTable label={sections[0][1]+' 1.'+v} t={t}>
   <HeaderRows rows={segment(rows,0,32)} t={t}/>
   {normal&&poly?<>{calibration(normal,formatsToShow.filter(k=>k!=='0x20').map(k=>formats[k]+' ('+k+')').join(', '))}
    {calibration('0x20','PROFILE POLY (0x20)')}</>:<HeaderRows rows={segment(rows,32,38)} t={t}/>}
   <HeaderRows rows={segment(rows,38,64)} t={t}/>
  </WireTable>
  {heading(1,modes.length===1?modeLabel(modes[0]):null)}
  <Note>
   <code>S = 64 + payload_size</code> — {t('смещение первого байта после данных профиля','offset immediately after the profile data')}<br/>
   <code>N = payload_size / bytes_per_point</code> — {t('число пикселей или точек','number of pixels or points')}
  </Note>
  {modes.map(mode=><React.Fragment key={modeLabel(mode)}>
   {modes.length>1&&<div className="wire-format">{modeLabel(mode)}</div>}
   <WireTable label={sections[1][1]+' · '+modeLabel(mode)} t={t}>
    <Fields color={mode.raw?'pixels':'points'} label={mode.raw?t('Пиксели','Pixels'):t('Точки','Points')} rows={samples(mode.raw,mode.b,t)}/>
   </WireTable>
  </React.Fragment>)}
  {heading(2,'N × UINT8')}
  <Note>{t('Если бит 0 поля flags равен 1, за данными профиля следуют N байт яркости. Иначе пакет заканчивается на байте S − 1.',
   'If bit 0 of flags is set, N intensity bytes follow the profile data. Otherwise the packet ends at byte S − 1.')}</Note>
  <WireTable label={sections[2][1]} t={t}>
   <Fields color="intensity" label={sections[2][1]} rows={[
    ['S','UINT8','I[0]',t('Яркость первого элемента','Intensity of the first sample')],
    ['S + 1','UINT8','I[1]',t('Яркость второго элемента','Intensity of the second sample')],ellipsis,
    ['S + N − 1','UINT8','I[N − 1]',t('Яркость последнего элемента','Intensity of the last sample')]
   ]}/>
  </WireTable>
  {heading(3)}
  {modes.some(m=>m.raw)&&<p>{t('RAW содержит отсчёты матрицы, а не метрические координаты X и Z.','RAW contains sensor samples, not metric X and Z coordinates.')}</p>}
  {formatsToShow.some(k=>!rawFormats.includes(k)&&k!=='0x20')&&<p>PROFILE: <code>x = X × xemr / {divisor}</code> · <code>z = Z × zmr / {divisor}</code></p>}
  {poly&&<p>PROFILE POLY: <code>x = X × scaling_factor</code> · <code>z = Z × scaling_factor</code></p>}
  {modes.some(m=>!m.raw)&&<p>{t('SDK уже пересчитал точки профиля. Не применяйте формулы повторно.','The SDK has already converted the profile points. Do not apply the formulas again.')}</p>}
 </Manual>;
}
