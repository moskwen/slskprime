/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import {getDirectoryName} from './util';
export function groupSearchFolders(rows){
 const folders=new Map();
 for(const row of rows){
  const directory=getDirectoryName(row.file.filename),id=JSON.stringify([row.username,directory]);
  if(!folders.has(id))folders.set(id,{id,username:row.username,directory,response:row.response,files:new Map(),locked:0,total:0,formats:new Set()});
  const folder=folders.get(id);if(folder.files.has(row.file.filename))continue;
  folder.files.set(row.file.filename,row);folder.locked+=Number(row.locked);folder.total+=row.file.size||0;
  const extension=row.file.filename.split('.').pop().toUpperCase();if(extension.length<6)folder.formats.add(extension);
 }
 return [...folders.values()].map(folder=>({...folder,rows:[...folder.files.values()],formats:[...folder.formats].join(' · ')})).sort((a,b)=>Number(a.locked===a.rows.length)-Number(b.locked===b.rows.length)||Number(!!b.response.hasFreeUploadSlot)-Number(!!a.response.hasFreeUploadSlot)||(a.response.queueLength||0)-(b.response.queueLength||0)||(b.response.uploadSpeed||0)-(a.response.uploadSpeed||0));
}
