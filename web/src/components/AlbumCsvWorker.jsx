/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import {useEffect} from 'react';
import {v4 as uuid} from 'uuid';
import * as searches from '../lib/searches';
import * as users from '../lib/users';
import * as transfers from '../lib/transfers';
import {isSourceBlocked} from '../lib/studio';
import {albumQueueTick} from '../lib/albumQueue';
export default function AlbumCsvWorker({connected}){
 useEffect(()=>{
  if(!connected)return;
  let stopped=false,busy=false;const key='slskprime-album-csv-lease',owner=uuid();
  const lease=()=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}};
  const run=async()=>{if(stopped||busy)return;busy=true;try{
   const tick=active=>albumQueueTick({searches,users,transfers,makeId:uuid,blocked:isSourceBlocked,active});
   if(navigator.locks)await navigator.locks.request('slskprime-album-csv',{ifAvailable:true},async lock=>{if(lock)await tick(()=>!stopped);});
   else if(!(lease()?.expires>Date.now())){
    const claim=owner+':'+uuid();localStorage.setItem(key,JSON.stringify({claim,expires:Date.now()+180000}));
    await new Promise(resolve=>setTimeout(resolve,300));
    const active=()=>!stopped&&lease()?.claim===claim&&lease()?.expires>Date.now();
    const heartbeat=setInterval(()=>{if(active())localStorage.setItem(key,JSON.stringify({claim,expires:Date.now()+180000}));},20000);
    try{if(active())await tick(active);}finally{clearInterval(heartbeat);if(lease()?.claim===claim)localStorage.removeItem(key);}
   }
  }catch(e){console.debug('Album CSV worker:',e.message);}finally{busy=false;}};
  run();const timer=setInterval(run,3000);return()=>{stopped=true;clearInterval(timer);};
 },[connected]);return null;
}
