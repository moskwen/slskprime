import {albumQueueTick} from './albumQueue';
import {readAlbumQueue,writeAlbumQueue,updateAlbumRow} from './albumCsv';
const item={id:'row',artist:'Artist',album:'Album',state:'pending'};
let api,counter;
beforeEach(()=>{localStorage.clear();counter=0;writeAlbumQueue({enabled:true,quality:'lossless',limit:1,rows:[item]});api={searches:{create:jest.fn().mockResolvedValue({}),getStatus:jest.fn().mockResolvedValue({isComplete:true}),stop:jest.fn(),getResponses:jest.fn().mockResolvedValue([{username:'peer',files:[{filename:'Artist/Album/01.flac',size:100}]}])},users:{getDirectoryContents:jest.fn().mockResolvedValue([{name:'Artist/Album',files:[{filename:'01.flac',size:100}]}])},transfers:{getAll:jest.fn().mockResolvedValue([]),enqueueBatch:jest.fn().mockResolvedValue({data:{failures:[]}}),getBatch:jest.fn().mockResolvedValue({transfers:[{state:'InProgress'}]})},makeId:()=>''+(++counter),now:()=>100000};});
test('start search, verify full directory and enqueue one durable batch without changing destination',async()=>{
 await albumQueueTick(api);expect(api.searches.create).toHaveBeenCalled();expect(api.transfers.enqueueBatch).not.toHaveBeenCalled();
 await albumQueueTick(api);const row=readAlbumQueue().rows[0];expect(row.state).toBe('queued');expect(row.batchId).toBeTruthy();expect(api.transfers.enqueueBatch.mock.calls[0][0]).not.toHaveProperty('options');
 await albumQueueTick(api);expect(api.transfers.enqueueBatch).toHaveBeenCalledTimes(1);
});
test('pause after directory lookup prevents enqueue',async()=>{await albumQueueTick(api);api.users.getDirectoryContents.mockImplementation(async()=>{const q=readAlbumQueue();writeAlbumQueue({...q,enabled:false});return [{name:'Artist/Album',files:[{filename:'01.flac',size:100}]}];});await albumQueueTick(api);expect(api.transfers.enqueueBatch).not.toHaveBeenCalled();});
test('uncertain submission is reconciled, never blindly resent',async()=>{await albumQueueTick(api);api.transfers.enqueueBatch.mockRejectedValue(new Error('Network timeout'));await albumQueueTick(api);expect(readAlbumQueue().rows[0].state).toBe('enqueuing');await albumQueueTick(api);expect(api.transfers.getBatch).toHaveBeenCalled();expect(api.transfers.enqueueBatch).toHaveBeenCalledTimes(1);});
test('wrong or missing full folders do not enqueue search-only files',async()=>{await albumQueueTick(api);api.users.getDirectoryContents.mockResolvedValue([]);await albumQueueTick(api);expect(readAlbumQueue().rows[0].state).toBe('review');expect(api.transfers.enqueueBatch).not.toHaveBeenCalled();});
test('concurrency limit and hidden sources are respected',async()=>{updateAlbumRow('row',{state:'queued',batchId:'old'});const q=readAlbumQueue();writeAlbumQueue({...q,rows:[...q.rows,{...item,id:'second'}]});await albumQueueTick(api);expect(api.searches.create).not.toHaveBeenCalled();});
test('no results wait 30 minutes instead of looping searches',async()=>{await albumQueueTick(api);api.searches.getResponses.mockResolvedValue([]);await albumQueueTick(api);expect(readAlbumQueue().rows[0].state).toBe('waiting');await albumQueueTick(api);expect(api.searches.create).toHaveBeenCalledTimes(1);});
test('hidden sources and already queued files are never submitted twice',async()=>{
 await albumQueueTick(api);await albumQueueTick({...api,blocked:()=>true});expect(api.transfers.enqueueBatch).not.toHaveBeenCalled();expect(readAlbumQueue().rows[0].state).toBe('waiting');
 updateAlbumRow('row',{state:'searching'});
 api.transfers.getAll.mockResolvedValue([{username:'other-peer',directories:[{directory:'Artist/Album',files:[{filename:'Artist/Album/01.flac',size:100,state:'InProgress'}]}]}]);
 await albumQueueTick(api);expect(api.transfers.enqueueBatch).not.toHaveBeenCalled();expect(readAlbumQueue().rows[0].state).toBe('review');
});
