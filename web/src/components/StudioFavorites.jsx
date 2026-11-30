import { t } from '../lib/i18n';
/*
 * Copyright (c) 2026 slskprime contributors.
 * Modified: independent branding, English UI, compact design and browser-local discovery tools.
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 * This program is distributed WITHOUT ANY WARRANTY; without even the implied
 * warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
 * See the GNU Affero General Public License for more details.
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see https://www.gnu.org/licenses/.
 * This program is distributed with Additional Terms pursuant to Section 7
 * of the AGPLv3. See the LICENSE file for the complete terms and conditions.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Link,useHistory } from 'react-router-dom';
import { urlBase } from '../config';
import * as users from '../lib/users';
import { Button, Input, Modal, TextArea } from 'semantic-ui-react';
import { getInstallationContacts } from '../lib/installationContacts';
import ClassicContextMenu from './Shared/ClassicContextMenu';
import PrivateMessageComposer from './Shared/PrivateMessageComposer';
import {useViewState,useViewScroll} from '../lib/viewState';
const key = 'slskd-studio-favorites-v1';
export function getFavorites() { try { const list=JSON.parse(localStorage.getItem(key)); return Array.isArray(list)?list:getInstallationContacts(); } catch { return getInstallationContacts(); } }
export function isFavorite(name) { return getFavorites().some(n=>n.toLowerCase()===name.toLowerCase()); }
export function toggleFavorite(name) { const list=getFavorites();const found=isFavorite(name);localStorage.setItem(key,JSON.stringify(found?list.filter(n=>n.toLowerCase()!==name.toLowerCase()):[...list,name]));return !found; }
const presenceCache=new Map();
const recentPresence=()=>Object.fromEntries([...presenceCache].filter(([,entry])=>Date.now()-entry.at<60000).map(([name,entry])=>[name,entry.presence]));
const labels={Online:t("Online"),Away:t("Away"),Offline:t("Offline"),Unknown:t("No response")};
export default function StudioFavorites() {
 const history=useHistory(),scrollRef=useViewScroll('contacts');
 const [menu,setMenu]=useState(null),[messageUser,setMessageUser]=useState(null);
 const [noteUser,setNoteUser]=useState(null),[note,setNote]=useState('');
 const editNote=name=>{setNoteUser(name);let notes={};try{notes=JSON.parse(localStorage.getItem('soulspool-user-notes-v1'))||{};}catch{}setNote(notes[name]||'');};
 const saveNote=()=>{let notes={};try{notes=JSON.parse(localStorage.getItem('soulspool-user-notes-v1'))||{};}catch{}if(note.trim())notes[noteUser]=note.trim();else delete notes[noteUser];localStorage.setItem('soulspool-user-notes-v1',JSON.stringify(notes));setNoteUser(null);};
 const [page,setPage]=useViewState('contacts:page',1);
 const [list,setList]=useState(getFavorites); const [query,setQuery]=useViewState('contacts:filter','');
 const [status,setStatus]=useState(recentPresence); const [refreshing,setRefreshing]=useState(false);
 const [onlyOnline,setOnlyOnline]=useViewState('contacts:online',false);const [checked,setChecked]=useState(0);
 const cancelled=useRef(false);const refreshingRef=useRef(false);
 const refresh=async(force=true)=>{
  if(refreshingRef.current)return;refreshingRef.current=true;setRefreshing(true);setChecked(0);
  const candidates=force?getFavorites():getFavorites().filter(n=>n.toLowerCase().includes(query.toLowerCase())).slice((page-1)*50,page*50);
  const names=candidates.filter(name=>force||!presenceCache.has(name)||Date.now()-presenceCache.get(name).at>=60000);let next=0;let finished=0;let pending={};
  await Promise.all(Array.from({length:4},async()=>{
   while(next<names.length&&!cancelled.current){
    const name=names[next++];let presence='Unknown';
    try{const response=await users.getStatus({username:name});presence=response.data.presence||'Unknown';presenceCache.set(name,{presence,at:Date.now()});}catch{}
    if(!cancelled.current){pending[name]=presence;finished++;if(finished%8===0||finished===names.length){const batch=pending;pending={};setStatus(old=>({...old,...batch}));setChecked(finished);}}
   }
  }));
  refreshingRef.current=false;if(!cancelled.current)setRefreshing(false);
 };
 useEffect(()=>{cancelled.current=false;refresh(false);return()=>{cancelled.current=true;};},[]);
 const download=()=>{const a=document.createElement('a');const url=URL.createObjectURL(new Blob([list.join('\n')],{type:'text/plain;charset=utf-8'}));a.href=url;a.download='slskprime-users.txt';a.click();URL.revokeObjectURL(url);};
 const add=()=>{const name=query.trim();if(name&&!isFavorite(name)){toggleFavorite(name);setList(getFavorites());}};
 const online=list.filter(n=>['Online','Away'].includes(status[n])).length;
 const matches=list.filter(n=>n.toLowerCase().includes(query.toLowerCase())).filter(n=>!onlyOnline||['Online','Away'].includes(status[n])).sort((a,b)=>a.localeCompare(b));
 const pages=Math.max(1,Math.ceil(matches.length/50)),currentPage=Math.min(page,pages),visible=matches.slice((currentPage-1)*50,currentPage*50);
 return <div className="studio-users view" ref={scrollRef}>
  {messageUser&&<PrivateMessageComposer key={messageUser} username={messageUser} onClose={()=>setMessageUser(null)}/>}
  <ClassicContextMenu position={menu} onClose={()=>setMenu(null)} items={menu?[
   {label:t('Browse files'),action:()=>history.push({pathname:`${urlBase}/browse`,state:{user:menu.name}})},
   {label:t('Send Private Message'),action:()=>setMessageUser(menu.name)},
   {label:t('User information'),action:()=>history.push({pathname:`${urlBase}/user-info`,state:{user:menu.name}})},
   {label:t('Personal note'),action:()=>editNote(menu.name)},
   {label:t('Remove from this browser list'),action:()=>{if(isFavorite(menu.name))toggleFavorite(menu.name);setList(getFavorites());}}
  ]:[]}/><Modal size="tiny" open={Boolean(noteUser)} onClose={()=>setNoteUser(null)} closeIcon><Modal.Header>{t("Note · {0}", [noteUser])}</Modal.Header><Modal.Content><TextArea aria-label={t("Personal note")} style={{width:'100%',minHeight:130}} maxLength={4000} value={note} onChange={(_,d)=>setNote(d.value)}/><p className="studio-note">{t("Private, saved in this browser.")}</p></Modal.Content><Modal.Actions><Button onClick={()=>setNoteUser(null)}>{t("Cancel")}</Button><Button color="green" onClick={saveNote}>{t("Save")}</Button></Modal.Actions></Modal>
  <div className="studio-user-toolbar"><div><strong>{t("{0} users", [list.length])}</strong><span>{t("{0} online or away{1}", [online, refreshing?" " + t("· checking {0}/{1}", [checked, list.length]):''])}</span></div><div><Button size="small" icon="refresh" content={t("Refresh presence")} loading={refreshing} disabled={refreshing} onClick={refresh}/><Button size="small" icon="download" content={t("Export list")} onClick={download}/><Button as={Link} to={`${urlBase}/user-info`} size="small" icon="user" content={t("Look up another user")}/></div></div>
  <div className="studio-user-filters"><Input fluid icon="search" placeholder={t("Filter your user list…")} value={query} onChange={(_,d)=>{setQuery(d.value);setPage(1);}}/><Button basic={onlyOnline} color={!onlyOnline?'green':undefined} content={t("All")} onClick={()=>setOnlyOnline(false)}/><Button basic={!onlyOnline} color={onlyOnline?'green':undefined} content={t("Online")} onClick={()=>setOnlyOnline(true)}/>{query.trim()&&!isFavorite(query.trim())&&<Button icon="plus" content={t("Add user")} onClick={add}/>}</div>
  <div className="studio-user-list"><div className="studio-user-columns"><span>{t("User")}</span><span>{t("Presence")}</span><span>{t('Actions')}</span></div>
   {visible.map(name=><div className="studio-user-row" key={name} tabIndex={0} onContextMenu={event=>{event.preventDefault();setMenu({x:event.clientX,y:event.clientY,name});}} onKeyDown={event=>{if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10')){event.preventDefault();const box=event.currentTarget.getBoundingClientRect();setMenu({x:box.left+40,y:box.top,name});}}}><Link className="studio-user-name" to={{pathname:`${urlBase}/browse`,state:{user:name}}}><span className={'studio-presence '+(status[name]||'Unchecked').toLowerCase()}/>{name}</Link><span className="studio-user-status">{status[name]?labels[status[name]]||status[name]:t('Not checked')}</span><div className="studio-user-actions"><Button as={Link} to={{pathname:`${urlBase}/browse`,state:{user:name}}} size="mini" icon="folder open outline" content={t('Browse files')}/><Button size="mini" icon="ellipsis vertical" aria-label={`${t('Actions')}: ${name}`} onClick={event=>{const box=event.currentTarget.getBoundingClientRect();setMenu({x:box.right,y:box.bottom,name});}}/></div></div>)}
   {!visible.length&&<p className="studio-note">{t("No users match your filter.")}</p>}
  </div><div className="classic-transfer-footer"><span>{t('{0} users',[matches.length])}</span><div><Button size="mini" icon="arrow left" aria-label={t('Previous')} disabled={currentPage<=1} onClick={()=>setPage(currentPage-1)}/>{currentPage} / {pages}<Button size="mini" icon="arrow right" aria-label={t('Next')} disabled={currentPage>=pages} onClick={()=>setPage(currentPage+1)}/></div></div>
 </div>;
}
