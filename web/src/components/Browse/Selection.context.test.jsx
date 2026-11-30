import React from 'react';import ReactDOM from 'react-dom';import {act,Simulate} from 'react-dom/test-utils';import {MemoryRouter} from 'react-router-dom';
import Selection from './Selection';import * as transfers from '../../lib/transfers';
jest.mock('../../lib/transfers',()=>({download:jest.fn()}));
let root;beforeEach(()=>{sessionStorage.clear();localStorage.clear();jest.clearAllMocks();root=document.createElement('div');document.body.appendChild(root);transfers.download.mockResolvedValue({});});afterEach(()=>{act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();});
const node={name:'Music/Album',files:[{filename:'one.flac',size:100},{filename:'two.flac',size:200}],children:[{name:'Music/Album/CD2',files:[{filename:'three.flac',size:300}],children:[]}]};
const render=async(custom=node)=>act(async()=>ReactDOM.render(<MemoryRouter><Selection username="peer" node={custom} separator="/"/></MemoryRouter>,root));
test('right-click file download keeps the exact peer, original remote path and configured backend destination',async()=>{
 await render();const file=root.querySelector('.classic-browser-file');act(()=>Simulate.contextMenu(file,{clientX:10,clientY:10}));
 expect(root.querySelector('[role="menu"]').textContent).toContain('Send Private Message');
 await act(async()=>Simulate.click([...root.querySelectorAll('[role="menuitem"]')].find(b=>b.querySelector('span')?.textContent==='Download selection')));
 expect(transfers.download).toHaveBeenCalledWith({username:'peer',files:[{filename:'Music/Album/one.flac',size:100}]});
});
test('right-click folder previews all its files and queues nothing before confirmation',async()=>{
 await render();act(()=>Simulate.contextMenu(root.querySelector('.classic-browser-directory'),{clientX:10,clientY:10}));
 await act(async()=>Simulate.click([...root.querySelectorAll('[role="menuitem"]')].find(b=>b.textContent==='Download folder')));
 const dialog=document.querySelector('.classic-folder-dialog');expect(dialog.textContent).toContain('three.flac');expect(transfers.download).not.toHaveBeenCalled();
 await act(async()=>Simulate.click([...dialog.querySelectorAll('button')].find(b=>b.textContent==='Download selection')));
 expect(transfers.download).toHaveBeenCalledWith({username:'peer',files:[{filename:'Music/Album/CD2/three.flac',size:300}]});
});
test('opening a directory does not walk its descendants or render thousands of nested files',async()=>{
 const child={name:'Music/Child',children:[]};Object.defineProperty(child,'files',{get(){throw new Error('Descendants eagerly flattened');}});
 await render({name:'Music',files:[{filename:'root.flac',size:1}],children:[child]});expect(root.querySelectorAll('.classic-browser-file')).toHaveLength(1);expect(root.querySelectorAll('.classic-browser-directory')).toHaveLength(1);
});

test('Ctrl selection survives a right click on an already selected file',async()=>{
 await render();let rows=root.querySelectorAll('.classic-browser-file');act(()=>Simulate.click(rows[0]));act(()=>Simulate.click(rows[1],{ctrlKey:true}));
 act(()=>Simulate.contextMenu(root.querySelector('.classic-browser-file'),{clientX:10,clientY:10}));
 await act(async()=>Simulate.click([...root.querySelectorAll('[role="menuitem"]')].find(b=>b.querySelector('span')?.textContent==='Download selection')));
 expect(transfers.download).toHaveBeenCalledWith({username:'peer',files:[{filename:'Music/Album/one.flac',size:100},{filename:'Music/Album/two.flac',size:200}]});
});
