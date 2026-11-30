/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useMemo,useState} from 'react';
import {Button,Checkbox,Icon,Input,Table} from 'semantic-ui-react';
import {t} from '../../lib/i18n';
import {formatAttributes,formatBytes,formatSeconds,getDirectoryName,getFileName} from '../../lib/util';
import {useViewState} from '../../lib/viewState';
import ClassicColumn,{useClassicColumns,compareValues} from '../Shared/ClassicColumns';
const rowKeyboard=(event,open,context)=>{
 if(event.target!==event.currentTarget)return;
 if(event.key==='Enter'){event.preventDefault();open();}
 if(event.key==='ContextMenu'||(event.shiftKey&&event.key==='F10')){event.preventDefault();context(event);}
 if(['ArrowUp','ArrowDown'].includes(event.key)){event.preventDefault();const rows=[...event.currentTarget.parentElement.querySelectorAll('tr[tabindex]')];rows[rows.indexOf(event.currentTarget)+(event.key==='ArrowDown'?1:-1)]?.focus({preventScroll:false});}
};
export default React.memo(function FileBrowser({viewKey='browse-files',disabled,files=[],locked,onSelectionChange,onOpenDirectory,onContextMenu,onDownload,rootDirectory,separator='\\'}){
 const columns=useClassicColumns('slskprime-browse-columns-v1');
 const [sort,setSort]=useViewState(viewKey+':sort',{key:'File',desc:false}),[filter,setFilter]=useViewState(viewKey+':filter',''),[page,setPage]=useViewState(viewKey+':page',1);
 const [anchor,setAnchor]=useState(null),[activeFolder,setActiveFolder]=useState(null);
 const name=rootDirectory?.name||'',parent=getDirectoryName(name),busy=disabled||locked;
 const value=(file)=>sort.key==='Size'?file.size||0:sort.key==='Length'?file.length||0:sort.key==='Attributes'?file.bitRate||file.bitDepth||0:file.filename;
 const direct=useMemo(()=>files.filter(f=>getDirectoryName(f.filename)===name&&getFileName(f.filename).toLowerCase().includes(filter.toLowerCase())).slice().sort((a,b)=>(sort.desc?-1:1)*compareValues(value(a),value(b))),[files,name,filter,sort]);
 const folders=useMemo(()=>(rootDirectory?.children||[]).filter(d=>getFileName(d.name).toLowerCase().includes(filter.toLowerCase())).slice().sort((a,b)=>getFileName(a.name).localeCompare(getFileName(b.name),undefined,{numeric:true})),[rootDirectory,filter]);
 const entries=[...folders.map(directory=>({directory})),...direct.map(file=>({file}))],pages=Math.max(1,Math.ceil(entries.length/100)),current=Math.min(page,pages),shown=entries.slice((current-1)*100,current*100);
 const selected=files.filter(f=>f.selected),visibleFiles=shown.filter(e=>e.file).map(e=>e.file);
 const toggle=(list,checked)=>{const names=new Set(selected.map(f=>f.filename));list.forEach(f=>checked?names.add(f.filename):names.delete(f.filename));onSelectionChange?.([...names]);setActiveFolder(null);};
 const choose=(file,event)=>{if(busy||!onSelectionChange)return;setActiveFolder(null);let names;
  if(event.shiftKey&&anchor){const a=direct.findIndex(f=>f.filename===anchor),b=direct.findIndex(f=>f.filename===file.filename);names=new Set(event.ctrlKey||event.metaKey?selected.map(f=>f.filename):[]);direct.slice(Math.max(0,Math.min(a,b)),Math.max(a,b)+1).forEach(f=>names.add(f.filename));}
  else if(event.ctrlKey||event.metaKey){names=new Set(selected.map(f=>f.filename));names.has(file.filename)?names.delete(file.filename):names.add(file.filename);}else names=new Set([file.filename]);
  if(!event.shiftKey)setAnchor(file.filename);onSelectionChange([...names]);
 };
 const menu=(event,entry)=>{event.preventDefault();event.stopPropagation();let targets=[];
  if(entry.file){targets=entry.file.selected?selected:[entry.file];if(!busy)onSelectionChange?.(targets.map(f=>f.filename));setActiveFolder(null);}else{setActiveFolder(entry.directory.name);onSelectionChange?.([]);}
  onContextMenu?.(event,{...entry,files:targets});
 };
 return <div className="classic-browser-files">
  <div className="classic-browser-path"><Button size="mini" basic icon="level up alternate" aria-label={t('Parent folder')} disabled={!parent||!onOpenDirectory} onClick={()=>onOpenDirectory(parent)}/><Icon name={locked?'lock':'folder open outline'}/><span title={name}>{name}</span><Button size="mini" basic icon="ellipsis vertical" aria-label={t('Folder actions')} onClick={event=>menu(event,{directory:rootDirectory})}/></div>
  <div className="classic-browser-filter"><Input size="small" fluid icon="filter" aria-label={t('Filter folder files')} placeholder={t('Filter')} value={filter} onChange={(_,d)=>{setFilter(d.value);setPage(1);}}/><span>{t('{0} selected',[selected.length])}</span></div>
  <Table compact selectable unstackable className="classic-resizable-table classic-browser-table"><Table.Header><Table.Row><Table.HeaderCell collapsing><Checkbox aria-label={t('Select visible files')} checked={!!visibleFiles.length&&visibleFiles.every(f=>f.selected)} disabled={busy||!onSelectionChange} onChange={(_,d)=>toggle(visibleFiles,d.checked)}/></Table.HeaderCell>{['File','Size','Attributes','Length'].map(label=><ClassicColumn key={label} name={label} columns={columns} sort={sort} onSort={key=>{setSort(old=>({key,desc:old.key===key?!old.desc:false}));setPage(1);}}/>)}</Table.Row></Table.Header>
  <Table.Body>{shown.map(entry=>{const {file,directory}=entry;const open=()=>directory?onOpenDirectory?.(directory.name):!busy&&onDownload?.(file.selected?selected:[file]);return <Table.Row key={directory?.name||file.filename} active={directory?activeFolder===directory.name:file.selected} tabIndex={0} className={directory?'classic-browser-directory':'classic-browser-file'} onContextMenu={event=>menu(event,entry)} onDoubleClick={open} onKeyDown={event=>rowKeyboard(event,open,e=>menu(e,entry))} onClick={event=>{if(event.target.closest?.('input,label,button,.checkbox'))return;if(directory){setActiveFolder(directory.name);onSelectionChange?.([]);}else choose(file,event);}}>
   <Table.Cell>{file&&<Checkbox aria-label={`${t('Select')} ${getFileName(file.filename)}`} checked={!!file.selected} disabled={busy} onChange={(_,d)=>toggle([file],d.checked)}/>}</Table.Cell>
   <Table.Cell className="filelist-filename" title={directory?.name||file.filename}><Icon name={directory?'folder':locked?'lock':'file outline'}/>{getFileName(directory?.name||file.filename)}</Table.Cell><Table.Cell>{file?formatBytes(file.size||0):t('Folder')}</Table.Cell><Table.Cell>{file?formatAttributes(file):''}</Table.Cell><Table.Cell>{file?formatSeconds(file.length):''}</Table.Cell>
  </Table.Row>;})}{!shown.length&&<Table.Row><Table.Cell colSpan={5}>{t('No files match this filter')}</Table.Cell></Table.Row>}</Table.Body></Table>
  <div className="classic-transfer-footer"><span>{t('{0} matching files',[direct.length])}</span><div><Button size="mini" icon="arrow left" aria-label={t('Previous')} disabled={current<=1} onClick={()=>setPage(current-1)}/>{current} / {pages}<Button size="mini" icon="arrow right" aria-label={t('Next')} disabled={current>=pages} onClick={()=>setPage(current+1)}/></div></div>
 </div>;
});
