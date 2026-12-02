import {parseAlbumCsv,folderMatches,albumCandidates,albumDirectoryFiles} from './albumCsv';
test('quoted CSV, BOM, aliases and deduplication',()=>{expect(parseAlbumCsv('artist,album\n"AC, DC",Back in Black\n"AC, DC",Back in Black')).toHaveLength(1);expect(parseAlbumCsv('artista;album\nBanda;Disco')[0].artist).toBe('Banda');});
test('matching requires both names in the folder, not another artist or album',()=>{const row={artist:'Pink Floyd',album:'The Wall'};expect(folderMatches(row,'Music/Pink Floyd/The Wall')).toBe(true);expect(folderMatches(row,'Other/The Wall')).toBe(false);expect(albumCandidates(row,[{username:'peer',files:[{filename:'Music/Pink Floyd/The Wall/01.flac',size:10}]}],'lossless')).toHaveLength(1);});
test('only a full matching folder can be downloaded',()=>{const candidate={username:'peer',directory:'Artist/Album'};expect(()=>albumDirectoryFiles(candidate,[{name:'Wrong',files:[{filename:'a.flac',size:10}]}],'lossless')).toThrow();expect(albumDirectoryFiles(candidate,[{name:'Artist/Album',files:[{filename:'01.flac',size:10},{filename:'cover.jpg',size:5}]}],'lossless')).toEqual([{filename:'Artist/Album/01.flac',size:10}]);});
test('Windows folder paths and accented Portuguese headers work',()=>{
 expect(parseAlbumCsv('\uFEFFArtista;Álbum\r\nJoão;Canções')[0]).toEqual({artist:'João',album:'Canções'});
 expect(folderMatches({artist:'João',album:'Canções'},'Music\\Joao\\Cancoes')).toBe(true);
 expect(albumDirectoryFiles({directory:'Music\\Joao\\Cancoes'},[{name:'Music\\Joao\\Cancoes',files:[{filename:'01.flac',size:10}]}],'lossless')[0].filename).toBe('Music\\Joao\\Cancoes\\01.flac');
});
