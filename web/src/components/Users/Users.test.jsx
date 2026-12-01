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
