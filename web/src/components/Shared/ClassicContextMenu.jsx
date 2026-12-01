/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import useUserActions from './UserActions';
import {Icon} from 'semantic-ui-react';
import {t} from '../../lib/i18n';
const category=label=>[t('Browse files'),t('Open folder'),t('Open containing folder'),t('User information'),t('Send Private Message'),t('Add user'),t('Personal note'),t('Remove from this browser list')].includes(label)?'user':[t('Copy filename'),t('Copy folder path')].includes(label)?'copy':'files';
const iconFor=label=>({[t('Download selection')]:'download',[t('Download folder')]:'folder open outline',[t('Browse files')]:'folder open outline',[t('Open containing folder')]:'folder outline',[t('Open folder')]:'folder open outline',[t('Send Private Message')]:'comment outline',[t('Add user')]:'user plus',[t('User information')]:'info circle',[t('Retry selected')]:'redo',[t('Cancel selected')]:'stop',[t('Clear selected')]:'eraser',[t('Personal note')]:'sticky note outline',[t('Copy filename')]:'copy outline',[t('Copy folder path')]:'copy outline'})[label]||'angle right';
export default function ClassicContextMenu({position,onClose,items,title,username}){
 const moderation=useUserActions(username,!!position);items=[...items,...moderation.items.filter(item=>!(item.label===t('Remove from user list')&&items.some(existing=>existing.label===t('Remove from this browser list'))))];
 const ref=useRef(),close=useRef(onClose);close.current=onClose;
 const [point,setPoint]=useState({x:0,y:0});
 useLayoutEffect(()=>{if(!position||!ref.current)return;const box=ref.current.getBoundingClientRect(),footer=document.querySelector('.ui.footer.menu'),bottom=Math.min(window.innerHeight,footer?.getBoundingClientRect().top??window.innerHeight);setPoint({x:Math.max(4,Math.min(position.x,window.innerWidth-box.width-4)),y:Math.max(4,Math.min(position.y,bottom-box.height-4))});},[position,items.length]);
 useEffect(()=>{
  if(!position)return;const previous=document.activeElement;
  const dismiss=e=>{if(!ref.current?.contains(e.target))close.current();};
  const key=e=>{if(e.key==='Escape'||e.key==='Tab'){if(e.key==='Escape')e.preventDefault();close.current();}};
  document.addEventListener('mousedown',dismiss);document.addEventListener('keydown',key);
  ref.current?.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  return()=>{document.removeEventListener('mousedown',dismiss);document.removeEventListener('keydown',key);if(previous?.isConnected)previous.focus?.({preventScroll:true});};
 },[position]);

 return <>{moderation.dialog}{position&&<div ref={ref} className="classic-context-menu" role="menu" aria-label={t('Actions')} style={{left:point.x,top:point.y}} onContextMenu={e=>e.preventDefault()} onKeyDown={e=>{
  if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const buttons=[...ref.current.querySelectorAll('button:not(:disabled)')];const i=buttons.indexOf(document.activeElement);buttons[e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length]?.focus({preventScroll:true});}
 }}>
  {title&&<div className="classic-context-title">{title}</div>}
  {items.map((item,index)=><React.Fragment key={item.label+index}>{index>0&&(item.separatorBefore||category(items[index-1].label)!==category(item.label))&&<div role="separator" className="classic-context-separator"/>}<button type="button" role="menuitem" aria-label={item.label} disabled={item.disabled} onClick={()=>{close.current();item.action();}}><Icon name={item.icon||iconFor(item.label)}/><span>{item.label}</span>{item.shortcut&&<kbd>{item.shortcut}</kbd>}</button></React.Fragment>)}
 </div>}</>;
}
