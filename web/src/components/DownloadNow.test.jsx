import React from 'react';
import ReactDOM from 'react-dom';
import {act} from 'react-dom/test-utils';
import {MemoryRouter} from 'react-router-dom';
import DownloadNow,{activeDownloadSummary,downloadSnapshotEvent} from './DownloadNow';
import {getAll} from '../lib/transfers';
jest.mock('../lib/transfers');
const groups=[{username:'Alice',directories:[{directory:'Album',files:[{id:'1',filename:'Album/song.flac',state:'InProgress',size:1000,bytesTransferred:400,averageSpeed:250},{id:'2',filename:'Album/next.flac',state:'Queued, Remotely',size:1000},{id:'3',filename:'Album/done.flac',state:'Completed, Succeeded',size:1000}]}]}];
test('summary includes only active transfers in speed and weighted progress',()=>{const summary=activeDownloadSummary(groups);expect(summary.percent).toBe(40);expect(summary.speed).toBe(250);expect(summary.active).toHaveLength(1);expect(summary.queued).toHaveLength(1);});
test('Downloads page reuses list snapshots while keeping live metrics and current file visible',async()=>{
 const root=document.createElement('div');document.body.appendChild(root);
 await act(async()=>ReactDOM.render(<MemoryRouter initialEntries={['/downloads']}><DownloadNow connected metrics={{inProgress:{averageSpeed:512,files:1},queued:{files:1}}}/></MemoryRouter>,root));
 act(()=>window.dispatchEvent(new CustomEvent(downloadSnapshotEvent,{detail:{groups,error:false}})));
 expect(getAll).not.toHaveBeenCalled();expect(root.textContent).toContain('song.flac');expect(root.textContent).toContain('Alice');expect(root.textContent).toContain('512');expect(root.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('40');
 act(()=>window.dispatchEvent(new CustomEvent(downloadSnapshotEvent,{detail:{groups:[],error:true}})));expect(root.textContent).toContain('Download status could not be refreshed');
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
test('other tabs load current downloads without starting transfers',async()=>{
 getAll.mockResolvedValue(groups);const root=document.createElement('div');document.body.appendChild(root);
 await act(async()=>ReactDOM.render(<MemoryRouter initialEntries={['/searches']}><DownloadNow connected/></MemoryRouter>,root));expect(root.textContent).toContain('song.flac');expect(getAll).toHaveBeenCalledWith({direction:'download'});
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
