import test from 'node:test';
import assert from 'node:assert/strict';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {recoverNativeRunInCelsiusSourceRows,nativeRunInCelsiusSourceGroups} from '../src/native-run-in-celsius-source.mjs';
function specimen(extraWrap=false){
 const items=[];
 const run=(str,x,y,width,height=12,hasEOL=false,fontName='body',size=height||12)=>{const r={str,dir:'ltr',fontName,transform:[size,0,0,size,x,y],width,height,hasEOL};items.push(r);return r;};
 const top=100,h=12,rise=5.5,raised=8,left=10;
 const heading=run('Purpose:',left,top,48,h,false,'heading'),headingSpace=run(' ',58,top,5,0,false,'heading');
 run('A synthetic example uses a brand',63,top,100);run('®',163,top+rise,6,raised);run(' ',169,top+rise,4,0,false,'body',raised);run('for the printed multi-',173,top,72,h,true);
 let y=top-14;
 if(extraWrap){run('line example has additional text',left,y,120,h,true);y-=14;}
 const endFirst=run(extraWrap?'and completes this original sentence.':'line example completes this original sentence.',left,y,120);
 run(' ',130,y,6,0);const temperature=run('Record the example temperature at 65',136,y,108);
 const degree=run('o',244,y+rise,4.4,raised),suffix=run('C,',248.4,y,10,h,true);
 y-=14;
 if(extraWrap){run('and review the existing text',left,y,139,h,true);y-=14;}
 const endSecond=run(extraWrap?'and complete the other original sentence.':'and complete the other original sentence.',left,y,145,h,true);
 run('Unrelated source row.',left,y-14,97,h,true,'other');
 return {items,heading,headingSpace,endFirst,temperature,degree,suffix,endSecond};
}
const first=extraWrap=>'A synthetic example uses a brand® for the printed multi-'+(extraWrap?'line example has additional text and completes this original sentence.':'line example completes this original sentence.');
const second=extraWrap=>'Record the example temperature at 65°C, '+(extraWrap?'and review the existing text ':'')+'and complete the other original sentence.';
const view={rotation:0,width:300,height:150,viewBox:[0,0,300,150],transform:[1,0,0,-1,0,150]};
const extract=items=>extractNativePdfPageText({pg:{rotate:0},raw:{items},view,p:3,OPS:{}});
test('actual generic native extraction recovers two complete run-in sentences with true typography and variable wrapped lines',async()=>{
 for(const extraWrap of [false,true]){
  const f=specimen(extraWrap),n=await extract(f.items),units=n.section.units;
  const a=units.find(u=>u.text===first(extraWrap)),b=units.find(u=>u.text===second(extraWrap));assert.ok(a&&b);
  assert.equal(units.indexOf(b),units.indexOf(a)+1);assert.ok(a.boxes[0].noOverlay&&b.boxes[0].noOverlay);
  assert.equal(a.boxes[0].recoveredRunInCelsiusSource,true);assert.equal(b.boxes[0].recoveredRunInCelsiusSource,true);
  assert.ok(units.some(u=>u.text==='Purpose:'));assert.ok(units.some(u=>u.text==='Unrelated source row.'));
  assert.equal(units.some(u=>u.text==='o'||u.text==='C,'),false);
  const proof=nativeRunInCelsiusSourceGroups(n.section);assert.equal(proof.length,1);assert.equal(proof[0].paintAuthority,false);assert.equal(proof[0].sourceOnly,true);
  assert.deepEqual(proof[0].memberOrdinals,[units.indexOf(a),units.indexOf(b)]);assert.deepEqual(proof[0].rawOrdinals,[a.boxes[0].proof.sourceItemIndices,b.boxes[0].proof.sourceItemIndices]);
  // A later user translation is not a source mutation. Raw geometry drift
  // and restoration invalidate the genuine owner evidence permanently.
  b.put('測試譯文');assert.equal(nativeRunInCelsiusSourceGroups(n.section).length,1);
  f.degree.transform[4]+=1;assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);f.degree.transform[4]-=1;assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);
 }
});
test('native run-in recovery holds foreign typography, ambiguous paint, detached columns, missing sentence or source geometry',async()=>{
 const wrong=[
  f=>f.heading.str='Purpose',f=>f.heading.fontName='body',f=>f.headingSpace.width=20,
  f=>f.degree.str='0',f=>f.degree.fontName='foreign',f=>f.degree.transform[4]+=2,
  f=>f.degree.transform[5]=f.temperature.transform[5],f=>f.suffix.str='F,',
  f=>f.temperature.str='Record the example number 65',f=>f.endFirst.str='An incomplete original sentence',
  f=>f.endSecond.str='and incomplete text',f=>f.endSecond.transform[4]+=40,
  f=>f.endSecond.str='2) Separate instruction.',f=>f.items.push({...f.degree,transform:f.degree.transform.slice()}),
  f=>{const at=f.items.indexOf(f.endFirst);f.items.splice(at,0,{str:'Foreign logo',dir:'ltr',fontName:'foreign',transform:[12,0,0,12,90,86],width:30,height:12,hasEOL:false});}
 ];
 for(const change of wrong){const f=specimen();change(f);assert.deepEqual(recoverNativeRunInCelsiusSourceRows(f.items),[]);const n=await extract(f.items);assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);}
 const f=specimen();assert.deepEqual(recoverNativeRunInCelsiusSourceRows(f.items,{rotation:90}),[]);
 const n=await extract(f.items);const proof=nativeRunInCelsiusSourceGroups(n.section);assert.equal(proof.length,1);const box=n.section.units[proof[0].memberOrdinals[0]].boxes[0];box.x+=1;assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);box.x-=1;assert.deepEqual(nativeRunInCelsiusSourceGroups(n.section),[]);
 const alias=specimen(),a=await extract(alias.items),group=nativeRunInCelsiusSourceGroups(a.section)[0],actual=a.section.units[group.memberOrdinals[0]].boxes[0];let getterCalls=0;
 Object.defineProperty(actual.proof,'toJSON',{configurable:true,get(){getterCalls++;actual.x+=1;return ()=>({});}});
 assert.deepEqual(nativeRunInCelsiusSourceGroups(a.section),[]);delete actual.proof.toJSON;assert.equal(getterCalls,0);assert.deepEqual(nativeRunInCelsiusSourceGroups(a.section),[]);
});
