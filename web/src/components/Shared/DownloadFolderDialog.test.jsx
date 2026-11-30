import React from 'react';import ReactDOM from 'react-dom';import {act} from 'react-dom/test-utils';import Dialog from './DownloadFolderDialog';import * as users from '../../lib/users';import * as transfers from '../../lib/transfers';
jest.mock('../../lib/users',()=>({getDirectoryContents:jest.fn()}));jest.mock('../../lib/transfers',()=>({download:jest.fn()}));
test('a mismatched remote folder is rejected rather than silently downloading another directory',async()=>{
 const root=document.createElement('div');document.body.appendChild(root);users.getDirectoryContents.mockResolvedValue([{name:'Wrong/Folder',files:[{filename:'wrong.flac',size:1}]}]);
 await act(async()=>ReactDOM.render(<Dialog username="peer" directory="Music/Album" onClose={()=>{}}/>,root));
 expect(document.querySelector('[role="alert"]').textContent).toContain('requested folder was not returned');expect(transfers.download).not.toHaveBeenCalled();
 act(()=>ReactDOM.unmountComponentAtNode(root));root.remove();
});
