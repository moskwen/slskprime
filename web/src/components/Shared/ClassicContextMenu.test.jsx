import React from 'react';import ReactDOM from 'react-dom';import {act,Simulate} from 'react-dom/test-utils';import Menu from './ClassicContextMenu';
test('a background rerender keeps keyboard focus on the chosen menu item',()=>{
 const root=document.createElement('div');document.body.appendChild(root);const point={x:20,y:20};const items=[{label:'First',action:jest.fn()},{label:'Second',action:jest.fn()}];
 act(()=>ReactDOM.render(<Menu position={point} items={items} onClose={()=>{}}/>,root));const buttons=root.querySelectorAll('button');act(()=>Simulate.keyDown(root.querySelector('[role="menu"]'),{key:'ArrowDown'}));expect(document.activeElement).toBe(buttons[1]);
 act(()=>ReactDOM.render(<Menu position={point} items={items} onClose={()=>{}}/>,root));expect(document.activeElement).toBe(buttons[1]);
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
