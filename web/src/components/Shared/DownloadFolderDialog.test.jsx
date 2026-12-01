import React from 'react';import ReactDOM from 'react-dom';import {act,Simulate} from 'react-dom/test-utils';import Dialog from './DownloadFolderDialog';import * as users from '../../lib/users';import * as transfers from '../../lib/transfers';
jest.mock('../../lib/users',()=>({getDirectoryContents:jest.fn()}));jest.mock('../../lib/transfers',()=>({download:jest.fn()}));
test('a mismatched remote folder is rejected rather than silently downloading another directory',async()=>{
 const root=document.createElement('div');document.body.appendChild(root);users.getDirectoryContents.mockResolvedValue([{name:'Wrong/Folder',files:[{filename:'wrong.flac',size:1}]}]);
 await act(async()=>ReactDOM.render(<Dialog username="peer" directory="Music/Album" onClose={()=>{}}/>,root));
 expect(document.querySelector('[role="alert"]').textContent).toContain('requested folder was not returned');expect(transfers.download).not.toHaveBeenCalled();
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
test('an empty peer listing offers only the matching search files and still requires confirmation',async()=>{
 jest.clearAllMocks();const root=document.createElement('div');document.body.appendChild(root);users.getDirectoryContents.mockResolvedValue([]);transfers.download.mockResolvedValue({});
 const fallback=[{filename:'Music/Album/one.flac',size:100},{filename:'Other/Album/wrong.flac',size:200}];
 await act(async()=>ReactDOM.render(<Dialog username="peer" directory="Music/Album" fallbackFiles={fallback} onClose={()=>{}}/>,root));
 const dialog=document.querySelector('.classic-folder-dialog');expect(dialog.textContent).toContain('one.flac');expect(dialog.textContent).not.toContain('wrong.flac');expect(dialog.textContent).toContain('files found in your search');expect(transfers.download).not.toHaveBeenCalled();
 await act(async()=>Simulate.click([...dialog.querySelectorAll('button')].find(b=>b.textContent==='Download selection')));
 expect(transfers.download).toHaveBeenCalledWith({username:'peer',files:[{filename:'Music/Album/one.flac',size:100}]});
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
test('a directory request failure also keeps known search files downloadable',async()=>{
 jest.clearAllMocks();const root=document.createElement('div');document.body.appendChild(root);users.getDirectoryContents.mockRejectedValue(new Error('Peer timeout'));
 await act(async()=>ReactDOM.render(<Dialog username="peer" directory="Music/Album" fallbackFiles={[{filename:'Music/Album/one.flac',size:100}]} onClose={()=>{}}/>,root));
 expect(document.querySelector('.classic-folder-dialog').textContent).toContain('one.flac');expect(document.querySelector('[role="alert"]')).toBeNull();expect(transfers.download).not.toHaveBeenCalled();
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
