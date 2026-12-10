/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {Icon} from 'semantic-ui-react';
import {getAll} from '../lib/transfers';
import {transferRows} from '../lib/studio';
import {formatBytes,getFileName} from '../lib/util';
import {formatEta} from '../lib/transferPresentation';
import {urlBase} from '../config';
import {t} from '../lib/i18n';
export const downloadSnapshotEvent='slskprime-download-snapshot';
export function activeDownloadSummary(groups){
 const rows=transferRows(groups||[]),active=rows.filter(r=>r.file.state==='InProgress'),queued=rows.filter(r=>/Queued|Requested/.test(r.file.state||''));
 const total=active.reduce((sum,r)=>sum+(r.file.size||0),0),received=active.reduce((sum,r)=>sum+Math.min(r.file.size||0,r.file.bytesTransferred??(r.file.size||0)*(r.file.percentComplete||0)/100),0);
 return {active,queued,total,received,percent:total?Math.min(100,Math.round(received/total*100)):0,speed:active.reduce((sum,r)=>sum+(r.file.averageSpeed||0),0)};
}
export default function DownloadNow({metrics={},connected}){
 const {pathname}=useLocation();const [groups,setGroups]=useState([]),[stale,setStale]=useState(false),[ready,setReady]=useState(false);
 useEffect(()=>{const receive=event=>{if(event.detail.error){setStale(true);return;}setGroups(event.detail.groups);setStale(false);setReady(true);};window.addEventListener(downloadSnapshotEvent,receive);return()=>window.removeEventListener(downloadSnapshotEvent,receive);},[]);
 useEffect(()=>{
  if(pathname===`${urlBase}/downloads`)return;
  let stopped=false,timer;
  const poll=async()=>{if(document.hidden){timer=setTimeout(poll,5000);return;}try{const data=await getAll({direction:'download'});if(!Array.isArray(data))throw new Error('Unavailable');if(!stopped){setGroups(data);setStale(false);setReady(true);}}catch{if(!stopped)setStale(true);}if(!stopped)timer=setTimeout(poll,5000);};
  poll();return()=>{stopped=true;clearTimeout(timer);};
 },[pathname]);
 const summary=activeDownloadSummary(groups),speed=metrics.inProgress?.averageSpeed??summary.speed,count=metrics.inProgress?.files??summary.active.length,queue=metrics.queued?.files??summary.queued.length;
 const current=summary.active[0],label=stale?t('Download status could not be refreshed'):!connected?t('Disconnected'):current?getFileName(current.file.filename):count?t('In Progress'):ready?t('No active downloads'):t('Loading…');
 return <section className="download-now" aria-label={t('Current downloads')}>
  <Link className="download-now-label" to={`${urlBase}/downloads`}><Icon name="download"/>{t('Downloads')}<strong>{formatBytes(connected?speed:0)}/s</strong></Link>
  <div className="download-now-file" title={current?`${current.username} · ${current.file.filename}`:label}><span>{label}</span>{current&&!stale&&<small>{current.username}{summary.active.length>1?` +${summary.active.length-1}`:''}</small>}</div>
  <div className="download-now-progress" role="progressbar" aria-label={t('Active download progress')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={summary.percent}><span style={{width:`${summary.percent}%`}}/><b>{summary.active.length&&!stale?formatBytes(summary.received)+' / '+formatBytes(summary.total)+(speed>0?' · '+t('{0} left',[formatEta((summary.total-summary.received)/speed)]):''):label}</b></div>
  <span className="download-now-percent">{summary.active.length&&!stale?`${summary.percent}%`:'—'}</span><span className="download-now-count">{t('{0} active · {1} queued',[count,queue])}</span>
 </section>;
}
