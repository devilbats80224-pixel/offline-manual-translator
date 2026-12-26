import test from 'node:test';
import assert from 'node:assert/strict';
import {recoverInterleavedDurationReading} from '../src/native-interleaved-duration-reading.mjs';
const raw=(str,x,y,width)=>({str,dir:'ltr',fontName:'InventedFont',transform:[10,0,0,10,x,y],width,height:10});
const items=[raw('Ne',12,100,10),raw('33 minute',120,100,50),raw('ew Proced',17,100,50),raw('es using A',165,100,50),raw('ure:',67,100,20),raw('Atlas L',210,100,35),raw('Lab’s products w',240,100,80),raw('with',315,100,20),raw('DI water',120,88,40)];
const w=(char,x,i)=>({char,x,y:100,font:'InventedFont',size:10,width:5,operatorIndices:[i,i+1000]});
const witnesses=[w('e',17,1),w('e',165,2),w('A',210,3),w('L',240,4),w('w',315,5)];
test('invented interleaved table has unique duplicated source glyph receipts and exact liquid continuation',()=>{
 const r=recoverInterleavedDurationReading(items,witnesses);assert.equal(r?.source,'33 minutes using Atlas Lab’s products with DI water');assert.equal(r.target,'耗時 33 分鐘，使用 Atlas Lab 的產品搭配去離子水。');assert.equal(r.sourceDuration,'33 minutes');assert.equal(r.paintAuthority,false);assert.equal(r.automaticStore,false);
 for(const bad of [witnesses.slice(1),[...witnesses,w('w',315,9)],witnesses.map((a,i)=>i===2?{...a,width:1}:a)])assert.equal(recoverInterleavedDurationReading(items,bad),null);
 for(const bad of [items.slice(0,-1),[...items,raw('Foreign',135,88,20)],items.map((a,i)=>i===8?{...a,str:'IPA'}:a),items.map((a,i)=>i===7?{...a,transform:[10,0,0,10,317,100]}:a),[...items,{...raw('Foreign',150,100,20),fontName:'OtherFont'}],[...items,{...raw('Foreign',180,100,20),dir:'rtl'}],[...items,{...raw('Foreign',180,100,20),transform:[0,10,-10,0,180,100]}],[...items,raw('Foreign',180,101,20)]])assert.equal(recoverInterleavedDurationReading(bad,witnesses),null);
});

test('source metric geometry separates a distinct nearby row without ignoring foreign overlap',()=>{
 const styles={InventedFont:{ascent:1,descent:-.20,vertical:false}};
 const adjacent=raw('Separate row',120,75.8,40);
 assert.equal(recoverInterleavedDurationReading([...items,adjacent],witnesses),null,'unknown metrics conservatively hold');
 assert.ok(recoverInterleavedDurationReading([...items,adjacent],witnesses,styles),'actual 12.2pt pitch greater than 12pt source metric envelope');
 for(const foreign of [{...raw('Foreign',180,100,20),dir:'rtl'},{...raw('Foreign',180,100,20),transform:[0,10,-10,0,180,100]},raw('Foreign',180,101,20),raw('Foreign',120,76.1,20),{...raw('Foreign',180,100,20),width:NaN}]){
  assert.equal(recoverInterleavedDurationReading([...items,foreign],witnesses,styles),null);
 }
});

test('actual source-only catalogue adapter attaches independent complete duration without changing native or old card',async()=>{
 const {compileReconstructedFixture}=await import('./source-extraction-closure.mjs');
 const {nativeLineSourceProjection,recordNativeItemOwnership}=await import('../src/native-item-ownership.mjs');
 const {createHash}=await import('node:crypto');
 const hash=x=>createHash('sha256').update(x).digest('hex'),source=new Uint8Array([61,62,63]),edition=hash(source);
 const raw={items:[...items,{...rawItem('Existing notice',20,40,60)}].map(r=>({...r,hasEOL:true})),styles:{InventedFont:{ascent:1,descent:-.20,vertical:false}}};
 function rawItem(str,x,y,width){return {str,dir:'ltr',fontName:'InventedFont',transform:[10,0,0,10,x,y],width,height:10};}
 const view={width:450,height:150,rotation:0,viewBox:[0,0,450,150],transform:[1,0,0,-1,0,150]},bindings=new Map();
 const section={p:1,view,units:raw.items.map((r,i)=>{const b={...nativeLineSourceProjection([r]),noOverlay:false},u={text:b.text,orig:b.text,boxes:[b]};bindings.set(b,[i]);return u;})};
 recordNativeItemOwnership(raw,section,bindings);
 const last=raw.items.length-1,existing={index:last,sourceSHA:hash(raw.items[last].str)},target='既有通知';
 const nativeRows=section.units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,false])]);
 const base={edition,page:1,pageCount:1,rotation:0,rawCount:raw.items.length,rawSHA:hash(JSON.stringify(raw.items.map(r=>[r.str,r.dir,r.transform,r.width,r.height,r.hasEOL]))),nativeSHA:hash(JSON.stringify([1,0,nativeRows])),affected:[existing],members:[{...existing,target,targetSHA:hash(target)}]};
 const compile=await compileReconstructedFixture(),api=compile([base]);
 const OPS={setFont:1,setTextMatrix:2,showText:3},operatorList={fnArray:[1],argsArray:[['InventedFont',10]]};
 for(const w of witnesses)for(let k=0;k<2;k++){operatorList.fnArray.push(2,3);operatorList.argsArray.push([[1,0,0,1,w.x,w.y]],[[{unicode:w.char,width:500}]]);}
 const args={source,edition,pageCount:1,raw,section,sections:[section]};
 const old=api.readPublicReconstructedBodyReading(await api.preparePublicReconstructedBodyReading(args));
 assert.equal(old.readings.length,1);assert.equal(old.durationReadings,undefined);
 const token=await api.preparePublicReconstructedBodyReading({...args,operatorList,OPS}),after=api.readPublicReconstructedBodyReading(token);
 assert.deepEqual(after.readings,old.readings);assert.deepEqual(after.affectedRows,old.affectedRows);
 assert.equal(after.durationReadings?.length,1);assert.equal(after.durationReadings[0].target,'耗時 33 分鐘，使用 Atlas Lab 的產品搭配去離子水。');
 assert.deepEqual(after.durationReadings[0].indices,[1,3,5,6,7,8]);assert.equal(after.durationReadings[0].paintAuthority,false);
 const competing={index:1,sourceSHA:hash(raw.items[1].str)},overlap=compile([{...base,affected:[...base.affected,competing]}]);
 assert.equal(overlap.readPublicReconstructedBodyReading(await overlap.preparePublicReconstructedBodyReading({...args,operatorList,OPS})).durationReadings,undefined);
 const metricToken=await api.preparePublicReconstructedBodyReading({...args,operatorList,OPS});
 raw.styles.InventedFont.descent=-.21;assert.equal(api.readPublicReconstructedBodyReading(metricToken).durationReadings,undefined);raw.styles.InventedFont.descent=-.20;assert.equal(api.readPublicReconstructedBodyReading(metricToken).durationReadings,undefined);
 raw.items[1].fontName='Foreign';assert.equal(api.readPublicReconstructedBodyReading(token).durationReadings,undefined);
 assert.deepEqual(api.readPublicReconstructedBodyReading(token).readings,old.readings);
 raw.items[1].fontName='InventedFont';assert.equal(api.readPublicReconstructedBodyReading(token).durationReadings,undefined,'observed foreign font permanently revokes only supplement');
});
