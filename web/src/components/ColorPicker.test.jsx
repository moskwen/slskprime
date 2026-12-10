import React from 'react';import ReactDOM from 'react-dom';import {act,Simulate} from 'react-dom/test-utils';
import ColorPicker from './ColorPicker';import {readAppearance,saveAppearance} from '../lib/appearance';
test('HEX edits apply and persist colors while invalid partial edits do not change the theme',()=>{
 localStorage.clear();saveAppearance({theme:'jade',font:'inter',size:13});const root=document.createElement('div');document.body.appendChild(root);
 act(()=>ReactDOM.render(<ColorPicker/>,root));act(()=>Simulate.click(root.querySelector('button')));
 const field=document.querySelector('[aria-label="Accent color HEX"]');
 act(()=>Simulate.change(field,{target:{value:'#b490ff'}}));expect(readAppearance().colors.accent).toBe('#b490ff');
 act(()=>Simulate.change(field,{target:{value:'#no'}}));expect(readAppearance().colors.accent).toBe('#b490ff');
 act(()=>Simulate.click([...document.querySelectorAll('.color-picker-modal button')].find(b=>b.textContent==='Restore theme colors')));expect(readAppearance().colors).toBeUndefined();
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
