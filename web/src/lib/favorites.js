import { getInstallationContacts } from './installationContacts';
const key = 'slskd-studio-favorites-v1';
export function getFavorites() { try { const list=JSON.parse(localStorage.getItem(key)); return Array.isArray(list)?list:getInstallationContacts(); } catch { return getInstallationContacts(); } }
export function isFavorite(name) { return getFavorites().some(n=>n.toLowerCase()===name.toLowerCase()); }
export function toggleFavorite(name) { const list=getFavorites();const found=isFavorite(name);localStorage.setItem(key,JSON.stringify(found?list.filter(n=>n.toLowerCase()!==name.toLowerCase()):[...list,name]));window.dispatchEvent(new Event('studio-preferences'));return !found; }
