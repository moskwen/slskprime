import {groupSearchFolders} from './searchFolders';
test('folder grouping preserves source boundaries, deduplicates files and counts locked results',()=>{
 const response={hasFreeUploadSlot:true},row=(username,filename,size,locked=false)=>({username,file:{filename,size},locked,response});
 const groups=groupSearchFolders([row('a','Music/Album/1.flac',10),row('a','Music/Album/1.flac',10),row('a','Music/Album/2.flac',20,true),row('b','Music/Album/1.flac',10)]);
 expect(groups).toHaveLength(2);expect(groups[0].rows).toHaveLength(2);expect(groups[0].total).toBe(30);expect(groups[0].locked).toBe(1);expect(groups[0].formats).toBe('FLAC');expect(groups[1].username).toBe('b');
});
