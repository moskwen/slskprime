import React from 'react';import ReactDOM from 'react-dom';import {act,Simulate} from 'react-dom/test-utils';import {MemoryRouter} from 'react-router-dom';
import SearchList from './SearchList';
test('large history mounts 50 rows and remains filterable without deleting records',()=>{
 sessionStorage.clear();const searches=Object.fromEntries(Array.from({length:1400},(_,i)=>['id'+i,{id:'id'+i,searchText:'Album '+i,startedAt:new Date(2026,0,1,0,i).toISOString(),isComplete:true,state:'Completed',fileCount:0}]));
 const root=document.createElement('div');document.body.appendChild(root);act(()=>ReactDOM.render(<MemoryRouter><SearchList searches={searches}/></MemoryRouter>,root));
 expect(root.querySelectorAll('tbody tr')).toHaveLength(50);
 act(()=>Simulate.change(root.querySelector('[aria-label="Filter search history"]'),{target:{value:'Album 1399'}}));expect(root.querySelectorAll('tbody tr')).toHaveLength(1);expect(Object.keys(searches)).toHaveLength(1400);
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();sessionStorage.clear();
});
