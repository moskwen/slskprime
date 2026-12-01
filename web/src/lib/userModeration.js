/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import YAML from 'yaml';
import * as options from './options';
const key='slskprime-ignored-messages-v1';
export const ignoredUsers=()=>{try{const list=JSON.parse(localStorage.getItem(key));return Array.isArray(list)?list.filter(n=>typeof n==='string'):[];}catch{return [];}};
export const isIgnoredUser=name=>ignoredUsers().some(n=>n.toLowerCase()===String(name).toLowerCase());
export function toggleIgnoredUser(name){const list=ignoredUsers();localStorage.setItem(key,JSON.stringify(isIgnoredUser(name)?list.filter(n=>n.toLowerCase()!==name.toLowerCase()):[...list,name]));window.dispatchEvent(new Event('studio-preferences'));}
export function patchBlacklist(raw,name,blocked){
 const doc=YAML.parseDocument(raw);if(doc.errors.length)throw new Error('Invalid configuration');
 if(!doc.contents)doc.contents=YAML.createNode({});
 for(const path of [['transfers'],['transfers','groups'],['transfers','groups','blacklisted']])if(doc.getIn(path)==null)doc.setIn(path,YAML.createNode({}));
 const path=['transfers','groups','blacklisted','members'],current=doc.toJSON()?.transfers?.groups?.blacklisted?.members||[];
 if(!Array.isArray(current))throw new Error('Invalid blacklist');
 const next=current.filter(n=>String(n).toLowerCase()!==name.toLowerCase());if(blocked)next.push(name);
 doc.setIn(path,next);return String(doc);
}
export async function setUserBlocked(name,blocked){
 const raw=await options.getYaml(),yaml=patchBlacklist(raw,name,blocked);
 const result=await options.validateYaml({yaml});if(result&&(!Array.isArray(result)||result.length))throw new Error('Configuration validation failed');
 if(await options.getYaml()!==raw)throw new Error('Configuration changed. Please try again.');
 await options.updateYaml({yaml});
}
