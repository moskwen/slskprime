/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import {readAlbumQueue,updateAlbumRow,albumCandidates,albumDirectoryFiles,folderMatches} from './albumCsv';
import {transferRows} from './studio';
import {getFileName} from './util';
export async function albumQueueTick({searches,users,transfers,makeId,blocked=()=>false,active=()=>true,now=()=>Date.now()}){
 const allowed=()=>active()&&readAlbumQueue().enabled;
 if(!allowed())return;
 const queue=readAlbumQueue();
 const queued=queue.rows.filter(r=>['queued','enqueuing'].includes(r.state)).sort((a,b)=>(a.checked||0)-(b.checked||0))[0];
 if(queued){
  updateAlbumRow(queued.id,{checked:now()});
  try{const batch=await transfers.getBatch({id:queued.batchId}),files=batch.transfers||[];
   if(!files.length){updateAlbumRow(queued.id,{state:'review',note:'Batch has no accepted files. Check Downloads before retrying.'});return;}
   const done=files.every(f=>(f.state||'').startsWith('Completed'));
   updateAlbumRow(queued.id,{state:done?(files.every(f=>f.state==='Completed, Succeeded')&&!queued.partial?'completed':'review'):'queued',note:done?'Check Downloads for the final transfer results.':'Sent to Downloads.'});
  }catch(e){if(e.response?.status===404)updateAlbumRow(queued.id,{state:'review',note:'Batch could not be confirmed. Check Downloads; it will not be submitted again automatically.'});}
 }
 if(!allowed())return;
 const fresh=readAlbumQueue();
 if(fresh.rows.filter(r=>['queued','enqueuing'].includes(r.state)).length>=fresh.limit)return;
 const row=fresh.rows.find(r=>r.state==='searching')||fresh.rows.find(r=>r.state==='pending'||(r.state==='waiting'&&r.nextAt<=now()));
 if(!row)return;
 try{
  if(row.state!=='searching'){
   const searchId=makeId();updateAlbumRow(row.id,{state:'searching',searchId,startedAt:now(),attempts:(row.attempts||0)+1,note:'Searching for artist and album.'});
   await searches.create({id:searchId,searchText:row.artist+' '+row.album,timeout:20000});return;
  }
  const status=await searches.getStatus({id:row.searchId,timeout:20000});
  if(!status.isComplete&&now()-row.startedAt<45000)return;
  if(!status.isComplete)await searches.stop({id:row.searchId});
  const responses=await searches.getResponses({id:row.searchId}),candidates=albumCandidates(row,responses,fresh.quality,blocked);
  if(!candidates.length){updateAlbumRow(row.id,{state:row.attempts>=3?'review':'waiting',nextAt:now()+30*60000,note:'No matching folder. Searches repeat every 30 minutes, up to 3 attempts.'});return;}
  let chosen,files;
  for(const candidate of candidates.slice(0,3)){if(!allowed())return;try{files=albumDirectoryFiles(candidate,await users.getDirectoryContents({username:candidate.username,directory:candidate.directory}),fresh.quality);chosen=candidate;break;}catch{}}
  if(!chosen){updateAlbumRow(row.id,{state:'review',note:'Could not verify a full album folder. No files were submitted.'});return;}
  const existing=await transfers.getAll({direction:'download'});
  if(!Array.isArray(existing))throw new Error('Could not check existing downloads.');
  const known=transferRows(existing).filter(r=>folderMatches(row,r.directory)&&(!r.file.state?.startsWith('Completed')||r.file.state==='Completed, Succeeded'));
  if(files.every(f=>known.some(r=>getFileName(r.file.filename)===getFileName(f.filename)&&r.file.size===f.size))){updateAlbumRow(row.id,{state:'review',note:'These files are already present in the download list. No duplicate batch was created.'});return;}
  if(!allowed())return;
  const batchId=makeId();
  updateAlbumRow(row.id,{state:'enqueuing',batchId,username:chosen.username,directory:chosen.directory,count:files.length,note:'Submitting album. Do not retry until its batch is confirmed.'});
  try{
   const result=await transfers.enqueueBatch({id:batchId,searchId:row.searchId,username:chosen.username,files});
   const failures=result.data?.failures||[];
   updateAlbumRow(row.id,{state:'queued',partial:failures.length>0,note:failures.length?'Some files were not accepted. Check Downloads; no automatic resubmission.':'Sent to Downloads.'});
  }catch{updateAlbumRow(row.id,{note:'Submission response unavailable. The batch will be checked before any further action.'});}
 }catch(e){updateAlbumRow(row.id,{state:'review',note:e.message||'Request failed. No automatic retry.'});}
}
