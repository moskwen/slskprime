/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useEffect,useMemo,useState} from 'react';
import {Button,Checkbox,Input,Message,Modal,Table} from 'semantic-ui-react';
import {getDirectoryContents} from '../../lib/users';
import * as transfers from '../../lib/transfers';
import {formatBytes,getFileName,getDirectoryName} from '../../lib/util';
import {t} from '../../lib/i18n';
export default function DownloadFolderDialog({username,directory,files:known,fallbackFiles,onClose,onQueued}){
 const [files,setFiles]=useState([]),[selected,setSelected]=useState(new Set()),[loading,setLoading]=useState(true),[working,setWorking]=useState(false),[error,setError]=useState(''),[warning,setWarning]=useState(''),[filter,setFilter]=useState(''),[page,setPage]=useState(1);
 useEffect(()=>{let stopped=false;(async()=>{
  let list=known;
  if(!list){
   const normalize=v=>String(v||'').replace(/\\/g,'/').replace(/\/$/,'');
   const fallback=(fallbackFiles||[]).filter(file=>normalize(getDirectoryName(file.filename))===normalize(directory));
   let response;
   try{response=await getDirectoryContents({username,directory});}catch(error){if(!fallback.length)throw error;}
   const root=Array.isArray(response)?response.find(d=>normalize(d.name)===normalize(directory)):undefined;
   if(root?.files?.length){const separator=directory.includes('\\')?'\\':'/';list=root.files.map(f=>({...f,filename:directory+separator+getFileName(f.filename)}));}
   else if(fallback.length){list=fallback;if(!stopped)setWarning(t('The full folder listing is unavailable. These are the files found in your search.'));}
   else throw new Error(t('The requested folder was not returned by this user.'));
  }
  list=[...new Map(list.map(f=>[f.filename,f])).values()];
  if(!stopped){setFiles(list);setSelected(new Set(list.length<=5000?list.map(f=>f.filename):[]));}
 })().catch(e=>{if(!stopped)setError(e.message||t('Request failed'));}).finally(()=>{if(!stopped)setLoading(false);});return()=>{stopped=true;};},[username,directory,known,fallbackFiles]);
 const matching=useMemo(()=>files.filter(f=>f.filename.toLowerCase().includes(filter.toLowerCase())),[files,filter]);
 const pages=Math.max(1,Math.ceil(matching.length/100)),current=Math.min(page,pages),shown=matching.slice((current-1)*100,current*100);
 const chosen=files.filter(f=>selected.has(f.filename));
 const select=(names,checked)=>setSelected(old=>{const next=new Set(old);names.forEach(name=>checked?next.add(name):next.delete(name));return next;});
 const download=async()=>{if(working||!chosen.length||chosen.length>5000)return;setWorking(true);setError('');try{await transfers.download({username,files:chosen.map(({filename,size})=>({filename,size}))});onQueued?.(chosen.length);onClose();}catch(e){setError(typeof e.response?.data==='string'?e.response.data:e.message||t('Request failed'));}finally{setWorking(false);}};
 return <Modal open size="large" onClose={()=>!working&&onClose()} closeOnEscape={!working} closeOnDimmerClick={!working} className="classic-folder-dialog">
  <Modal.Header>{t('Download folder')}<small>{username} · {directory}</small></Modal.Header>
  <Modal.Content scrolling><p>{t('Review the folder contents, then choose which files to download.')}</p>{error&&<Message negative role="alert">{error}</Message>}{warning&&<Message warning role="status">{warning}</Message>}
   {files.length>5000&&<Message warning>{t('Maximum number of selected files is limited to {0}. Narrow your selection.',[5000])}</Message>}
   <Input fluid icon="filter" aria-label={t('Filter folder files')} placeholder={t('Filter')} value={filter} onChange={(_,d)=>{setFilter(d.value);setPage(1);}}/>
   {loading?<p role="status">{t('Loading results...')}</p>:<Table compact selectable unstackable><Table.Header><Table.Row><Table.HeaderCell collapsing><Checkbox aria-label={t('Select visible files')} checked={!!shown.length&&shown.every(f=>selected.has(f.filename))} disabled={working} onChange={(_,d)=>select(shown.map(f=>f.filename),d.checked)}/></Table.HeaderCell><Table.HeaderCell>{t('File')}</Table.HeaderCell><Table.HeaderCell>{t('Directory')}</Table.HeaderCell><Table.HeaderCell>{t('Size')}</Table.HeaderCell></Table.Row></Table.Header><Table.Body>{shown.map(f=><Table.Row key={f.filename} active={selected.has(f.filename)}><Table.Cell><Checkbox aria-label={`${t('Select')} ${getFileName(f.filename)}`} checked={selected.has(f.filename)} disabled={working} onChange={(_,d)=>select([f.filename],d.checked)}/></Table.Cell><Table.Cell>{getFileName(f.filename)}</Table.Cell><Table.Cell title={getDirectoryName(f.filename)}>{getDirectoryName(f.filename)}</Table.Cell><Table.Cell>{formatBytes(f.size||0)}</Table.Cell></Table.Row>)}</Table.Body></Table>}
   <div className="classic-transfer-footer"><span>{t('{0} selected',[chosen.length])} · {formatBytes(chosen.reduce((sum,f)=>sum+(f.size||0),0))}</span><div><Button icon="arrow left" aria-label={t('Previous')} disabled={current<=1} onClick={()=>setPage(current-1)}/>{current} / {pages}<Button icon="arrow right" aria-label={t('Next')} disabled={current>=pages} onClick={()=>setPage(current+1)}/></div></div>
  </Modal.Content><Modal.Actions><Button disabled={working} onClick={onClose}>{t('Cancel')}</Button><Button positive icon="download" content={t('Download selection')} loading={working} disabled={loading||working||!chosen.length||chosen.length>5000} onClick={download}/></Modal.Actions>
 </Modal>;
}
