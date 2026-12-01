/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useEffect,useState} from 'react';
import {Button,Message,Modal} from 'semantic-ui-react';
import {t} from '../../lib/i18n';
import {getCurrent} from '../../lib/options';
import {isFavorite,toggleFavorite} from '../../lib/favorites';
import {isIgnoredUser,toggleIgnoredUser,setUserBlocked} from '../../lib/userModeration';
export default function useUserActions(username,open){
 const [blocked,setBlocked]=useState(null),[pending,setPending]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{let live=true;setBlocked(null);if(open&&username)getCurrent().then(data=>{if(live)setBlocked((data.transfers?.groups?.blacklisted?.members||[]).some(n=>n.toLowerCase()===username.toLowerCase()));}).catch(()=>{});return()=>{live=false;};},[username,open]);
 const request=(kind,value)=>{setError('');setPending({username,kind,value});};
 const items=username?[
  {label:t(isIgnoredUser(username)?'Unignore messages':'Ignore messages'),icon:'volume off',separatorBefore:true,action:()=>request('ignore',!isIgnoredUser(username))},
  {label:t(blocked?'Remove explicit block':'Block user'),icon:'ban',disabled:blocked===null,action:()=>request('block',!blocked)},
  {label:t('Remove from user list'),icon:'user times',disabled:!isFavorite(username),action:()=>request('remove',true)}
 ]:[];
 const save=async()=>{setBusy(true);setError('');try{if(pending.kind==='block')await setUserBlocked(pending.username,pending.value);else if(pending.kind==='ignore'){if(isIgnoredUser(pending.username)!==pending.value)toggleIgnoredUser(pending.username);}else if(isFavorite(pending.username))toggleFavorite(pending.username);setPending(null);}catch(e){setError(e.message||t('Request failed'));}finally{setBusy(false);}};
 const dialog=<Modal role="dialog" aria-modal="true" open={!!pending} size="small" onClose={()=>!busy&&setPending(null)} closeOnDimmerClick={!busy} closeOnEscape={!busy}><Modal.Header>{pending?.username}</Modal.Header><Modal.Content>
 <p>{t(pending?.kind==='block'?(pending.value?'Block this user on the server? New share access, uploads and messages will be blocked. Existing transfers must be cancelled separately.':'Remove this user from the explicit blacklist? Other blocking rules may still apply.'):pending?.kind==='ignore'?(pending.value?'Hide messages from this user in this browser? Message history is kept.':'Show messages from this user again?'):'Remove this user from your browser user list? Downloads and files are kept.')}</p>
 {error&&<Message negative role="alert">{error}</Message>}</Modal.Content><Modal.Actions><Button disabled={busy} onClick={()=>setPending(null)}>{t('Cancel')}</Button><Button color="green" loading={busy} disabled={busy} onClick={save}>{t('Confirm')}</Button></Modal.Actions></Modal>;
 return {items,dialog};
}
