/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
export const validHex=value=>typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value);
export function sanitizeColors(value){if(!value||typeof value!=='object'||Array.isArray(value))return {};return Object.fromEntries(['accent','background','panel'].filter(key=>validHex(value[key])).map(key=>[key,value[key]]));}
export function contrastText(hex){const rgb=hex.match(/[a-f\d]{2}/gi).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4),lum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];return (lum+.05)/.05>1.05/(lum+.05)?'#111111':'#f5f7fa';}
export function readableAccent(accent,panel){
 const luminance=hex=>{const rgb=hex.match(/[a-f\d]{2}/gi).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];};
 const ratio=color=>{const a=luminance(color),b=luminance(panel);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
 const target=contrastText(panel)==='#111111'?0:255,rgb=accent.match(/[a-f\d]{2}/gi).map(v=>parseInt(v,16));
 for(let step=0;step<=10;step++){const color='#'+rgb.map(v=>Math.round(v+(target-v)*step/10).toString(16).padStart(2,'0')).join('');if(ratio(color)>=4.5||step===10)return color;}
}
const bg=['0c0f13','10141a','10151b','11151b','11161d','11171d','111820','12161c'];
const panels=['141920','141c23','141c24','151b23','151d25','171d25','171e26','1b242d','1c242d'];
const accents=['83e6cb','a2f0d7','75d8b7','8fe9ce','87dfc5'];
const all=[...bg,...panels,...accents,'172320','20372f','112a23','12271f','28313d','30433f','d9dfe8','a9b4c2','9ca9b8','b9c7d9','cbd5e1'];
export function applyCustomColors(raw){
 const root=document.documentElement;all.forEach(key=>root.style.removeProperty('--dc-'+key));
 for(const key of ['--custom-panel','--custom-panel-text','--custom-background-text','--custom-accent-text','--custom-link'])root.style.removeProperty(key);
 delete root.dataset.customColors;
 const colors=sanitizeColors(raw);if(!Object.keys(colors).length)return;
 const background=colors.background||'#0c0f13',panel=colors.panel||'#141c24',accent=colors.accent||'#83e6cb',foreground=contrastText(background),panelText=contrastText(panel);
 root.dataset.customColors='true';
 bg.forEach(key=>root.style.setProperty('--dc-'+key,background));panels.forEach(key=>root.style.setProperty('--dc-'+key,panel));accents.forEach(key=>root.style.setProperty('--dc-'+key,accent));
 for(const key of ['172320','20372f','112a23','12271f'])root.style.setProperty('--dc-'+key,panel);
 for(const key of ['d9dfe8','a9b4c2','9ca9b8','b9c7d9','cbd5e1'])root.style.setProperty('--dc-'+key,foreground);
 root.style.setProperty('--dc-28313d',panelText+'35');root.style.setProperty('--dc-30433f',panelText+'45');
 root.style.setProperty('--custom-link',readableAccent(accent,panel));root.style.setProperty('--custom-accent-text',contrastText(accent));root.style.setProperty('--custom-panel',panel);root.style.setProperty('--custom-panel-text',panelText);root.style.setProperty('--custom-background-text',foreground);
}
