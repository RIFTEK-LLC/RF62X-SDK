import React,{useEffect,useId,useRef,useState} from 'react';
import {Check,ChevronDown} from 'lucide-react';

export default function Picker({label,value,options,onChange,className=''}) {
 const id=useId(),root=useRef(null),menu=useRef(null);
 const selected=options.findIndex(([v])=>v===value);
 const [cursor,highlight]=useState(null);
 const open=cursor!==null;
 useEffect(()=>{
  if(!open)return;
  const outside=e=>{if(!root.current.contains(e.target))highlight(null)};
  document.addEventListener('pointerdown',outside);
  return ()=>document.removeEventListener('pointerdown',outside);
 },[open]);
 useEffect(()=>{
  if(open)menu.current.children[cursor]?.scrollIntoView({block:'nearest'});
 },[cursor,open]);
 function choose(index){
  onChange(options[index][0]);
  highlight(null);
 }
 function keydown(e){
  const i=cursor??selected;
  switch(e.key){
   case 'ArrowDown': highlight(open?Math.min(i+1,options.length-1):selected);break;
   case 'ArrowUp': highlight(open?Math.max(i-1,0):selected);break;
   case 'Home': highlight(0);break;
   case 'End': highlight(options.length-1);break;
   case 'Escape': if(!open)return;highlight(null);break;
   case 'Enter': case ' ': if(open)choose(cursor);else highlight(selected);break;
   default:return;
  }
  e.preventDefault();
 }
 return <div ref={root} className={'pd-picker '+className}>
  <button type="button" role="combobox" aria-label={label} aria-expanded={open} aria-controls={id}
   aria-activedescendant={open?id+'-'+cursor:undefined} onKeyDown={keydown}
   onBlur={()=>highlight(null)} onClick={()=>highlight(open?null:selected)}>
   <span>{options[selected][1]}</span><ChevronDown/>
  </button>
  <ul id={id} role="listbox" ref={menu} hidden={!open} aria-label={label} onMouseDown={e=>e.preventDefault()}>
   {options.map(([v,text],i)=><li key={v} role="option" id={id+'-'+i} aria-selected={i===selected}
    className={cursor===i?'pd-active':''} onMouseMove={()=>highlight(i)} onClick={()=>choose(i)}>
    {text}{i===selected&&<Check/>}
   </li>)}
  </ul>
 </div>;
}
