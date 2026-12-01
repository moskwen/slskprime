/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {useHistory} from 'react-router-dom';
import {Button,Message} from 'semantic-ui-react';
import {t} from '../../lib/i18n';
import {urlBase} from '../../config';
import * as transfers from '../../lib/transfers';
import {getDirectoryName,getFileName} from '../../lib/util';
import {readView,writeView} from '../../lib/viewState';
import {isFavorite,toggleFavorite} from '../StudioFavorites';
import FileBrowser from './FileBrowser';
import ClassicContextMenu from '../Shared/ClassicContextMenu';
import DownloadFolderDialog from '../Shared/DownloadFolderDialog';
import PrivateMessageComposer from '../Shared/PrivateMessageComposer';
export function folderFiles(node,separator){const files=[],stack=[node];while(stack.length){const current=stack.pop();if(current.locked)continue;for(const file of current.files||[])files.push({...file,filename:current.name+separator+getFileName(file.filename)});for(let i=(current.children||[]).length-1;i>=0;i--)stack.push(current.children[i]);}return files;}
export default function Selection({username,node,separator='\\',locked,defaultSelectedFiles=[],onStateChange,onDirectoryNavigate}){
 const history=useHistory(),scroll=useRef();
 const [selected,setSelected]=useState(()=>new Set(defaultSelectedFiles)),[working,setWorking]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[menu,setMenu]=useState(null),[folder,setFolder]=useState(null),[messageUser,setMessageUser]=useState(null);
 const key=`browse-files:${username}:${node.name}`;
 useEffect(()=>{setSelected(new Set(defaultSelectedFiles));setError('');setNotice('');const saved=readView(key+':scroll',{});if(scroll.current){scroll.current.scrollTop=saved.y||0;scroll.current.scrollLeft=saved.x||0;}},[key]);
 // Only the current directory is flattened. Descendants are collected on explicit folder download.
 const files=useMemo(()=>(node.files||[]).map(file=>({...file,filename:node.name+separator+getFileName(file.filename),selected:selected.has(node.name+separator+getFileName(file.filename))})),[node,separator,selected]);
 const choose=names=>{if(names.length>5000){setError(t('Maximum number of selected files is limited to {0}. Narrow your selection.',[5000]));return;}setSelected(new Set(names));onStateChange?.({files:names,subdirectory:null});};
 const download=async targets=>{if(working||locked||!targets.length)return;if(targets.length>5000){setError(t('Maximum number of selected files is limited to {0}. Narrow your selection.',[5000]));return;}setWorking(true);setError('');try{await transfers.download({username,files:targets.map(({filename,size})=>({filename,size}))});setNotice(t('{0} file(s) added to downloads',[targets.length]));choose([]);}catch(e){setError(typeof e.response?.data==='string'?e.response.data:e.message||t('Request failed'));}finally{setWorking(false);}};
 const preview=directory=>setFolder({directory:directory.name,files:folderFiles(directory,separator)});
 const openMenu=(event,entry)=>{const box=event.currentTarget.getBoundingClientRect();setMenu({...entry,x:event.clientX||box.left+20,y:event.clientY||box.bottom});};
 const targetDirectory=menu?.directory||node;
 const targets=menu?.files||files.filter(f=>f.selected);
 return <section className="classic-browse-selection">
  <div className="classic-browser-toolbar"><Button size="mini" color="green" icon="download" content={t('Download selection')} disabled={working||locked||!files.some(f=>f.selected)} onClick={()=>download(files.filter(f=>f.selected))}/><Button size="mini" icon="folder open outline" content={t('Download folder')} disabled={working||locked} onClick={()=>preview(node)}/><span className="classic-interaction-hint">{t('Right-click for file and user actions')}</span></div>
  {error&&<Message negative role="alert">{error}</Message>}{notice&&<Message positive role="status">{notice}</Message>}
  <div className="browse-selection-content" ref={scroll} onScroll={e=>writeView(key+':scroll',{x:e.currentTarget.scrollLeft,y:e.currentTarget.scrollTop})}><FileBrowser viewKey={key} username={username} files={files} rootDirectory={node} separator={separator} disabled={working} locked={locked} onSelectionChange={choose} onDownload={download} onOpenDirectory={onDirectoryNavigate} onContextMenu={openMenu}/></div>
  <ClassicContextMenu username={username} title={menu?.file?getFileName(menu.file.filename):getFileName(menu?.directory?.name||node.name)} position={menu} onClose={()=>setMenu(null)} items={menu?[
   {label:t('Download selection'),disabled:working||locked||!targets.length,shortcut:'Enter',action:()=>download(targets)},
   {label:t('Download folder'),disabled:working||targetDirectory.locked,action:()=>preview(targetDirectory)},
   {label:t(menu.file?'Open containing folder':'Open folder'),action:()=>onDirectoryNavigate?.(menu.file?getDirectoryName(menu.file.filename):targetDirectory.name)},
   {label:t('Browse files'),action:()=>history.push({pathname:`${urlBase}/browse`,state:{user:username}})},
   {label:t('Send Private Message'),action:()=>setMessageUser(username)},
   {label:t('Add user'),disabled:isFavorite(username),action:()=>{if(!isFavorite(username))toggleFavorite(username);setNotice(t('User added'));}},
   {label:t('User information'),action:()=>history.push({pathname:`${urlBase}/user-info`,state:{user:username}})}
  ]:[]}/>
  {folder&&<DownloadFolderDialog username={username} directory={folder.directory} files={folder.files} onClose={()=>setFolder(null)} onQueued={count=>{setNotice(t('{0} file(s) added to downloads',[count]));choose([]);}}/>}
  {messageUser&&<PrivateMessageComposer username={messageUser} onClose={()=>setMessageUser(null)}/>}
 </section>;
}
