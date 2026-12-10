/* Copyright (c) 2026 slskprime contributors. AGPL-3.0-only with Additional Terms; see LICENSE. */
import React,{useState} from 'react';
import {Button,Icon,Menu,Modal} from 'semantic-ui-react';
import {readAppearance,saveAppearance} from '../lib/appearance';
import {t} from '../lib/i18n';
import {validHex} from '../lib/customColors';
const fallback={accent:'#83e6cb',background:'#0c0f13',panel:'#141c24'};
export default function ColorPicker(){
 const [open,setOpen]=useState(false),[colors,setColors]=useState(fallback),[drafts,setDrafts]=useState({});
 const change=(key,color)=>{const next={...colors,[key]:color};setColors(next);setDrafts(previous=>({...previous,[key]:color}));saveAppearance({...readAppearance(),colors:next});};
 const reset=()=>{const current=readAppearance();delete current.colors;saveAppearance(current);setOpen(false);};
 return <><Menu.Item as="button" className="color-picker-trigger" onClick={()=>{const value=readAppearance();const style=getComputedStyle(document.documentElement);setColors({accent:style.getPropertyValue('--dc-83e6cb').trim()||fallback.accent,background:style.getPropertyValue('--dc-0c0f13').trim()||fallback.background,panel:style.getPropertyValue('--dc-141c24').trim()||fallback.panel,...value.colors});setDrafts({});setOpen(true);}}><Icon name="tint"/>{t('Colors')}</Menu.Item>
 <Modal className="color-picker-modal" role="dialog" aria-modal="true" size="small" open={open} onClose={()=>setOpen(false)} closeIcon><Modal.Header>{t('Customize colors')}</Modal.Header><Modal.Content>
 <div className="color-picker-grid">{[['accent','Accent color'],['background','Background color'],['panel','Panel color']].map(([key,label])=><label key={key}><span>{t(label)}</span><input type="color" aria-label={t(label)} value={colors[key]||fallback[key]} onInput={event=>change(key,event.target.value)} onChange={event=>change(key,event.target.value)}/><input className="color-hex-input" type="text" spellCheck={false} maxLength={7} aria-label={t(label)+' HEX'} aria-invalid={!!drafts[key]&&!validHex(drafts[key])} value={drafts[key]??colors[key]??fallback[key]} onChange={event=>{const next=event.target.value;setDrafts(previous=>({...previous,[key]:next}));if(validHex(next))change(key,next);}}/></label>)}</div>
 <p className="studio-note">{t('Changes appear immediately and are saved in this browser. Text contrast adjusts automatically.')}</p>
 </Modal.Content><Modal.Actions><Button onClick={reset}>{t('Restore theme colors')}</Button><Button color="green" onClick={()=>setOpen(false)}>{t('Done')}</Button></Modal.Actions></Modal></>;
}
