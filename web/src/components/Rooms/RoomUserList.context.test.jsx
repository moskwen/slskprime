import React from 'react';import ReactDOM from 'react-dom';import {act,Simulate} from 'react-dom/test-utils';import {MemoryRouter,Route,Switch} from 'react-router-dom';import RoomUserList from './RoomUserList';
test('room users expose peer actions and Browse opens the selected username',()=>{
 localStorage.clear();const root=document.createElement('div');document.body.appendChild(root);
 act(()=>ReactDOM.render(<MemoryRouter initialEntries={['/rooms']}><Switch><Route path="/rooms" render={()=><RoomUserList users={[{username:'room-peer',status:'Online'}]}/>}/><Route path="/browse" render={({location})=><p data-testid="peer">{location.state.user}</p>}/></Switch></MemoryRouter>,root));
 act(()=>Simulate.contextMenu(root.querySelector('.list .item'),{clientX:10,clientY:10}));expect(root.querySelector('[role="menu"]').textContent).toContain('Send Private Message');
 act(()=>Simulate.click([...root.querySelectorAll('[role="menuitem"]')].find(b=>b.textContent==='Browse files')));expect(root.querySelector('[data-testid="peer"]').textContent).toBe('room-peer');
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
