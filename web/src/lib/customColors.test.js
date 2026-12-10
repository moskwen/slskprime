import {readAppearance,saveAppearance} from './appearance';
import {sanitizeColors,contrastText,readableAccent} from './customColors';
afterEach(()=>{localStorage.clear();saveAppearance({theme:'jade',font:'inter',size:13});});
test('custom colors persist safely and theme reset removes inline overrides',()=>{
 saveAppearance({theme:'jade',font:'inter',size:13,colors:{accent:'#ff7700',background:'#101010',panel:'#202020'}});
 expect(readAppearance().colors.accent).toBe('#ff7700');expect(document.documentElement.style.getPropertyValue('--dc-83e6cb')).toBe('#ff7700');
 expect(contrastText('#ffffff')).toBe('#111111');expect(contrastText('#000000')).toBe('#f5f7fa');
 saveAppearance({theme:'paper',font:'inter',size:13});expect(document.documentElement.style.getPropertyValue('--dc-83e6cb')).toBe('');expect(document.documentElement.dataset.customColors).toBeUndefined();
});
test('CSS values and unknown fields cannot enter custom color preferences',()=>{expect(sanitizeColors({accent:'url(https://example.com)',background:'#fff',unknown:'#123456',panel:'#abcdef'})).toEqual({panel:'#abcdef'});});

test('light accent text is darkened on light panels for readability',()=>{expect(readableAccent('#ffff00','#ffffff')).not.toBe('#ffff00');});
