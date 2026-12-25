import test from 'node:test';import assert from 'node:assert/strict';
import {fitMixedNativeMember} from '../src/pdf-native-mixed-member-fit.mjs';
const metric=(text,{bold},size)=>({width:size*(/[A-Za-z]/u.test(text)?bold?.63:.48:.8),left:0,right:size*.65,ascent:size*.7,descent:size*.1});
const target='選取「Menu A」再按「Control B」完成設定。',spans=[{start:3,end:9,bold:true,italic:false},{start:13,end:22,bold:true,italic:false}];
const input={target,spans,scopes:[[20,60,160,74],[20,44,160,58]],placements:[{x:20,y:63,size:12},{x:20,y:47,size:12}],measure:metric};
test('typed mixed member preserves every ordered target character and bold occurrence within exact two scopes',()=>{
 const r=fitMixedNativeMember(input);assert.ok(r);assert.equal(r.lines.length,2);assert.equal(r.lines.map(x=>x.localized).join(''),target);
 assert.deepEqual(r.lines.map(x=>x.box),input.scopes);assert.ok(r.size>=8&&r.size<=12);assert.equal(r.paintAuthority,false);
 const flags=r.lines.flatMap(q=>q.glyphs.map(g=>[g.text,g.bold]));assert.deepEqual(flags,[...target].map((c,i)=>[c,spans.some(s=>i>=s.start&&i<s.end)]));
 assert.ok(r.lines.every(q=>q.glyphs.every(g=>g.x>=q.box[0]&&g.x+g.advance*r.size/1000<=q.box[2])));
 assert.ok(r.lines.every(q=>!q.localized.includes('Menu')||q.localized.includes('Menu A')));
 assert.ok(r.lines.every(q=>!q.localized.includes('Control')||q.localized.includes('Control B')));
});
test('protected literal spans and complete target cannot be fitted by scope expansion, row swap, or subfloor',()=>{
 for(const patch of [{scopes:[[20,60,30,74],[20,44,30,58]]},{spans:[{start:9,end:3,bold:true,italic:false}]},{scopes:input.scopes.toReversed(),placements:input.placements.toReversed()},{placements:input.placements.map(p=>({...p,size:7.9}))},{measure:()=>({width:100,left:0,right:100,ascent:10,descent:5})},{target:'選取😀'}])assert.equal(fitMixedNativeMember({...input,...patch}),null);
});
