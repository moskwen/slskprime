/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
export function transferProgress(file){
 if(file.state==='Completed, Succeeded')return 100;
 const value=file.size?Number(file.bytesTransferred||0)/Number(file.size)*100:Number(file.percentComplete||0);
 return Math.max(0,Math.min(100,Math.round(Number(file.percentComplete)||value||0)));
}
export function formatEta(seconds){
 if(!Number.isFinite(seconds)||seconds<=0)return '—';
 const value=Math.ceil(seconds),hours=Math.floor(value/3600),minutes=Math.floor(value%3600/60);
 return hours?hours+'h '+minutes+'m':minutes?minutes+'m '+value%60+'s':value+'s';
}
export function transferEta(file){
 return file.state==='InProgress'&&file.averageSpeed>0?formatEta(Math.max(0,(file.size||0)-(file.bytesTransferred||0))/file.averageSpeed):'—';
}
export function transferReason(file){
 const error=file.exception;
 return String(typeof error==='string'?error:error?.message||error?.Message||'').split(/\r?\n/)[0].slice(0,350);
}
