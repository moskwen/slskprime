/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useEffect,useState} from 'react';
import {Button,Dropdown,Message,Table} from 'semantic-ui-react';
import {v4 as uuid} from 'uuid';
import {t} from '../lib/i18n';
import {Link} from 'react-router-dom';
import {urlBase} from '../config';
import {parseAlbumCsv,readAlbumQueue,writeAlbumQueue,albumIdentity,albumQueueEvent,updateAlbumRow} from '../lib/albumCsv';
const states={pending:'Pending',searching:'Searching',waiting:'Waiting for a match',enqueuing:'Confirming submission',queued:'Sent to Downloads',completed:'Completed',review:'Needs review'};
export default function AlbumCsvPanel(){
 const [queue,setQueue]=useState(readAlbumQueue),[preview,setPreview]=useState([]),[error,setError]=useState(''),[page,setPage]=useState(1);
 useEffect(()=>{const update=()=>setQueue(readAlbumQueue());window.addEventListener(albumQueueEvent,update);window.addEventListener('storage',update);return()=>{window.removeEventListener(albumQueueEvent,update);window.removeEventListener('storage',update);};},[]);
 const change=patch=>writeAlbumQueue({...readAlbumQueue(),...patch});
 const load=async event=>{const file=event.target.files?.[0];event.target.value='';if(!file)return;setError('');try{if(file.size>1024*1024)throw new Error('CSV is too large (maximum 1 MB).');setPreview(parseAlbumCsv(await file.text()));}catch(e){setPreview([]);setError(e.message);}};
 const add=()=>{try{const current=readAlbumQueue(),known=new Set(current.rows.map(albumIdentity)),rows=preview.filter(row=>!known.has(albumIdentity(row))).map(row=>({...row,id:uuid(),state:'pending'}));if(current.rows.length+rows.length>1000)throw new Error('Maximum 1000 albums in the queue.');writeAlbumQueue({...current,rows:[...current.rows,...rows]});setPreview([]);}catch(e){setError(e.message);}};
 const sample=()=>{const blob=new Blob(['artist,album\nPink Floyd,The Wall\n'],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='album-import-example.csv';a.click();URL.revokeObjectURL(url);};
 const shown=queue.rows.slice((page-1)*25,page*25),pages=Math.max(1,Math.ceil(queue.rows.length/25));
 return <details className="album-csv-panel"><summary>{t('Import albums from CSV')} <small>{queue.rows.length?queue.rows.length+' · '+t(queue.enabled?'Running':'Paused'):''}</small></summary>
  <div className="album-csv-content"><p>{t('CSV columns: artist,album. Automation runs while this app is open in this browser. Downloads already submitted keep running on the server.')}</p>
  <div className="album-csv-toolbar"><label className="album-csv-file">{t('Choose CSV')}<input type="file" accept=".csv,text/csv" onChange={load} aria-label={t('Choose CSV')}/></label><Button size="small" onClick={sample}>{t('Example CSV')}</Button>
   <Dropdown selection compact aria-label={t('Audio quality')} disabled={queue.enabled} value={queue.quality} options={[{key:'lossless',value:'lossless',text:t('Lossless only')},{key:'any',value:'any',text:t('Any audio format')}]} onChange={(_,d)=>change({quality:d.value})}/>
   <Dropdown selection compact aria-label={t('Concurrent albums')} disabled={queue.enabled} value={queue.limit} options={[1,2,3].map(n=>({key:n,value:n,text:n+' '+t('album jobs at once')}))} onChange={(_,d)=>change({limit:d.value})}/>
   <Button size="small" color={queue.enabled?undefined:'green'} icon={queue.enabled?'pause':'play'} disabled={!queue.rows.length} onClick={()=>change({enabled:!queue.enabled})}>{t(queue.enabled?'Pause automation':'Start automatic downloads')}</Button>
  </div>
  <p className="studio-note">{t('Exact artist and album names must appear in the folder path. Full audio folders only; uncertain matches need review. Pause stops new submissions, not existing downloads.')}</p>
  {error&&<Message negative role="alert">{t(error)}</Message>}
  {!!preview.length&&<div className="album-csv-preview"><strong>{t('{0} albums ready to import',[preview.length])}</strong><ul>{preview.slice(0,8).map(row=><li key={albumIdentity(row)}>{row.artist} — {row.album}</li>)}</ul><Button size="small" color="green" onClick={add}>{t('Add to import queue')}</Button><Button size="small" onClick={()=>setPreview([])}>{t('Cancel')}</Button></div>}
  {!!queue.rows.length&&<><div className="album-csv-table"><Table compact unstackable><Table.Header><Table.Row>{['Artist','Album','Status','Details'].map(label=><Table.HeaderCell key={label}>{t(label)}</Table.HeaderCell>)}</Table.Row></Table.Header><Table.Body>{shown.map(row=><Table.Row key={row.id}><Table.Cell>{row.artist}</Table.Cell><Table.Cell>{row.album}</Table.Cell><Table.Cell>{t(states[row.state]||'Needs review')}</Table.Cell><Table.Cell>{row.username&&row.username+' · '}{row.count&&row.count+' files · '}{t(row.note||'')} {row.searchId&&<Link to={urlBase+'/searches/'+row.searchId}>{t('View results')}</Link>} {row.state==='review'&&!row.batchId&&!queue.enabled&&<Button size="mini" onClick={()=>updateAlbumRow(row.id,{state:'pending',attempts:0,searchId:null,note:''})}>{t('Retry search')}</Button>}{row.state==='waiting'&&row.nextAt&&<small> {new Date(row.nextAt).toLocaleTimeString()}</small>}</Table.Cell></Table.Row>)}</Table.Body></Table></div><div className="classic-transfer-footer"><span>{t('The import history prevents the same CSV album from being submitted twice.')}</span><div><Button size="mini" icon="arrow left" disabled={page<=1} onClick={()=>setPage(n=>n-1)}/>{page}/{pages}<Button size="mini" icon="arrow right" disabled={page>=pages} onClick={()=>setPage(n=>n+1)}/></div></div></>}
  </div></details>;
}
