import React from 'react';
import ReactDOM from 'react-dom';
import {act,Simulate} from 'react-dom/test-utils';
import {MemoryRouter} from 'react-router-dom';
import Users from './Users';
import * as users from '../../lib/users';
import * as options from '../../lib/options';
jest.mock('../../lib/users');jest.mock('../../lib/options');
test('profile actions keep the queried username when backend replies omit it',async()=>{
 users.getInfo.mockResolvedValue({data:{description:'Profile text',hasFreeUploadSlot:false}});users.getStatus.mockResolvedValue({data:{presence:'Online'}});users.getEndpoint.mockResolvedValue({data:{address:'127.0.0.1',port:1}});options.getCurrent.mockResolvedValue({transfers:{groups:{blacklisted:{members:[]}}}});
 const root=document.createElement('div');document.body.appendChild(root);
 await act(async()=>ReactDOM.render(<MemoryRouter initialEntries={[{pathname:'/user-info',state:{user:'TestPeer'}}]}><Users/></MemoryRouter>,root));
 expect(root.querySelector('.users-user .header').textContent).toContain('TestPeer');expect(root.querySelector('.users-user .meta .red.close.icon')).toBeTruthy();
 await act(async()=>Simulate.contextMenu(root.querySelector('.users-user .item'),{clientX:10,clientY:10}));
 expect(root.querySelector('[aria-label="Block user"]').disabled).toBe(false);
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});

test('failed profile request preserves successful presence and keeps actions and retry available',async()=>{
 users.getInfo.mockRejectedValue(new Error('Peer timed out'));users.getStatus.mockResolvedValue({data:{presence:'Online'}});users.getEndpoint.mockResolvedValue({data:{address:'127.0.0.2',port:42}});options.getCurrent.mockResolvedValue({transfers:{groups:{blacklisted:{members:[]}}}});
 const root=document.createElement('div');document.body.appendChild(root);
 await act(async()=>ReactDOM.render(<MemoryRouter initialEntries={[{pathname:'/user-info',state:{user:'TimeoutPeer'}}]}><Users/></MemoryRouter>,root));
 expect(root.querySelector('.users-user').textContent).toContain('127.0.0.2');expect(root.querySelector('.users-user .meta .grey.question.icon')).toBeTruthy();expect(root.querySelector('[role="status"]')).toBeTruthy();
 await act(async()=>Simulate.contextMenu(root.querySelector('.users-user .item'),{clientX:10,clientY:10}));expect(root.querySelector('[aria-label="Block user"]').disabled).toBe(false);
 users.getInfo.mockResolvedValue({data:{description:'Recovered profile'}});
 await act(async()=>Simulate.click([...root.querySelectorAll('button')].find(b=>b.textContent==='Retry')));
 expect(root.querySelector('.users-user').textContent).toContain('Recovered profile');expect(root.querySelector('[role="status"]')).toBeNull();
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
test('user actions are present even while all peer requests are pending',async()=>{
 let finish;users.getInfo.mockImplementation(()=>new Promise(resolve=>{finish=resolve;}));users.getStatus.mockRejectedValue(new Error('Unavailable'));users.getEndpoint.mockRejectedValue(new Error('Unavailable'));
 const root=document.createElement('div');document.body.appendChild(root);
 await act(async()=>ReactDOM.render(<MemoryRouter initialEntries={[{pathname:'/user-info',state:{user:'PendingPeer'}}]}><Users/></MemoryRouter>,root));
 expect(root.querySelector('.users-user .header').textContent).toContain('PendingPeer');
 act(()=>ReactDOM.unmountComponentAtNode(root));await act(async()=>finish({data:{description:'Late reply'}}));root.remove();
});
