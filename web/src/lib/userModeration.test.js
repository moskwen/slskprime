import YAML from 'yaml';
import {patchBlacklist,setUserBlocked,isIgnoredUser,toggleIgnoredUser} from './userModeration';
import * as options from './options';
jest.mock('./options');
beforeEach(()=>{localStorage.clear();jest.resetAllMocks();});
test('changes only explicit blacklist members, preserving unrelated configuration and comments',()=>{
 const raw='# keep me\ndirectories:\n  downloads: /downloads\ntransfers:\n  groups:\n    blacklisted:\n      patterns: [bot.*]\n      members: [Alice, Bob]\n';
 const result=patchBlacklist(raw,'alice',false);expect(result).toContain('# keep me');expect(YAML.parse(result)).toEqual({directories:{downloads:'/downloads'},transfers:{groups:{blacklisted:{patterns:['bot.*'],members:['Bob']}}}});
 expect(YAML.parse(patchBlacklist(result,'Charlie',true)).transfers.groups.blacklisted.members).toEqual(['Bob','Charlie']);
});
test('creates missing sections and avoids duplicate usernames',()=>{const first=patchBlacklist('', 'Alice',true);expect(YAML.parse(patchBlacklist(first,'ALICE',true)).transfers.groups.blacklisted.members).toEqual(['ALICE']);});
test('refuses a concurrent configuration update',async()=>{options.getYaml.mockResolvedValueOnce('groups: {}').mockResolvedValueOnce('groups: {} # changed');options.validateYaml.mockResolvedValue(null);await expect(setUserBlocked('Alice',true)).rejects.toThrow('Configuration changed');expect(options.updateYaml).not.toHaveBeenCalled();});
test('validates before writing and preserves download paths',async()=>{options.getYaml.mockResolvedValue('directories: {downloads: /downloads}');options.validateYaml.mockResolvedValue(null);await setUserBlocked('Alice',true);expect(YAML.parse(options.updateYaml.mock.calls[0][0].yaml).directories.downloads).toBe('/downloads');});
test('ignoring messages is case insensitive and reversible without deleting history',()=>{localStorage.setItem('history','kept');toggleIgnoredUser('Alice');expect(isIgnoredUser('ALICE')).toBe(true);toggleIgnoredUser('alice');expect(isIgnoredUser('Alice')).toBe(false);expect(localStorage.getItem('history')).toBe('kept');});
