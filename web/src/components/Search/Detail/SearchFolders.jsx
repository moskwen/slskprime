/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useEffect,useMemo,useState} from 'react';
import {useHistory} from 'react-router-dom';
import {Button,Table} from 'semantic-ui-react';
import {groupSearchFolders} from '../../../lib/searchFolders';
import {formatBytes,getFileName} from '../../../lib/util';
import {t} from '../../../lib/i18n';
import {urlBase} from '../../../config';
import ClassicContextMenu from '../../Shared/ClassicContextMenu';
import PrivateMessageComposer from '../../Shared/PrivateMessageComposer';
export default function SearchFolders({rows,disabled,onOpenFolder}){
 const folders=useMemo(()=>groupSearchFolders(rows),[rows]),[page,setPage]=useState(1),[menu,setMenu]=useState(null),[messageUser,setMessageUser]=useState(null),history=useHistory();
 useEffect(()=>setPage(1),[rows]);
 const pages=Math.max(1,Math.ceil(folders.length/50)),current=Math.min(page,pages),shown=folders.slice((current-1)*50,current*50);
 const browse=folder=>history.push({pathname:urlBase+'/browse',state:{user:folder.username,directory:folder.directory}});
 const open=(event,folder)=>{event.preventDefault();const box=event.currentTarget.getBoundingClientRect();setMenu({x:event.clientX||box.left+20,y:event.clientY||box.bottom,folder});};
 return <div className="search-folders">
  {messageUser&&<PrivateMessageComposer username={messageUser} onClose={()=>setMessageUser(null)}/>}
  <ClassicContextMenu position={menu} username={menu?.folder.username} title={menu?.folder.directory} onClose={()=>setMenu(null)} items={menu?[
   {label:t('Download folder'),disabled:disabled||menu.folder.locked===menu.folder.rows.length,action:()=>onOpenFolder(menu.folder)},
   {label:t('Browse files'),action:()=>browse(menu.folder)},
   {label:t('Send Private Message'),action:()=>setMessageUser(menu.folder.username)},
   {label:t('User information'),action:()=>history.push({pathname:urlBase+'/user-info',state:{user:menu.folder.username}})}
  ]:[]}/>
  <div className="classic-transfer-table" data-scroll-region="folders"><Table compact selectable unstackable><Table.Header><Table.Row>{['Folder','User','Matching files','Format','Size','Speed','Queue','Actions'].map(label=><Table.HeaderCell key={label} title={t(label)}>{t(label)}</Table.HeaderCell>)}</Table.Row></Table.Header><Table.Body>
  {shown.map(folder=><Table.Row key={folder.id} tabIndex={0} onDoubleClick={()=>!disabled&&folder.locked!==folder.rows.length&&onOpenFolder(folder)} onContextMenu={event=>open(event,folder)} onKeyDown={event=>{if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10'))open(event,folder);}}>
   <Table.Cell className="folder-result-name" title={folder.directory}><strong>{getFileName(folder.directory)||folder.directory}</strong><small>{folder.directory}</small></Table.Cell>
   <Table.Cell><button className="folder-user-link" title={folder.username} onClick={()=>browse(folder)}>{folder.username}</button></Table.Cell>
   <Table.Cell>{folder.rows.length}{folder.locked>0&&<small className="folder-locked-note"> · {t('{0} locked',[folder.locked])}</small>}</Table.Cell><Table.Cell title={folder.formats}>{folder.formats}</Table.Cell><Table.Cell>{formatBytes(folder.total)}</Table.Cell>
   <Table.Cell>{formatBytes(folder.response.uploadSpeed||0)}/s</Table.Cell><Table.Cell>{folder.locked===folder.rows.length?t('Locked'):folder.response.hasFreeUploadSlot?t('Available now'):folder.response.queueLength??'—'}</Table.Cell>
   <Table.Cell><Button size="mini" color="green" icon="folder open outline" content={t('Download folder')} disabled={disabled||folder.locked===folder.rows.length} onClick={()=>onOpenFolder(folder)}/></Table.Cell>
  </Table.Row>)}
  {!shown.length&&<Table.Row><Table.Cell colSpan={8} className="classic-empty">{t('No folders match these filters')}</Table.Cell></Table.Row>}
  </Table.Body></Table></div>
  <div className="classic-transfer-footer"><span>{t('{0} folders',[folders.length])}</span><div><Button size="mini" aria-label={t('Previous')} icon="arrow left" disabled={current<=1} onClick={()=>setPage(current-1)}/>{current} / {pages}<Button size="mini" aria-label={t('Next')} icon="arrow right" disabled={current>=pages} onClick={()=>setPage(current+1)}/></div></div>
 </div>;
}
