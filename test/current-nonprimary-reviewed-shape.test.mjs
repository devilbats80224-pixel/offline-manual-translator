import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {compileSourceExtraction} from './source-extraction-closure.mjs';
import {recordNativeItemOwnership,nativeLineSourceProjection,nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
test('independent exact reviewed current shape coexists with old nonprimary native catalogue, never mixes owners',async()=>{
 const sourceURL=new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),code=await readFile(sourceURL,'utf8');
 const compile=await compileSourceExtraction({sourceURL,source:code,body:code.replace(/^import .*;$/gmu,'').replace(/^export /gmu,''),mockImports:['catalog','reviewedComplete'],
 suffix:'return {snapshot,reviewedFontNames,fontPartitionSHA,reviewedOwnerSHA,preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading};'});
 const source=Uint8Array.of(43,51,9,72),edition=H(source),texts=['Header row','Clean the component.','Inspect the component.','Later','note.'];
 const raw={items:texts.map((str,i)=>({str,dir:'ltr',transform:[10,0,0,10,20,100-i*16],width:60,height:10,hasEOL:true,fontName:'f'}))};
 const view={width:220,height:140,rotation:0,transform:[1,0,0,-1,0,140],viewBox:[0,0,220,140],convertToPdfPoint:(x,y)=>[x,140-y]};
 function section(group){const boxes=raw.items.map(r=>({...nativeLineSourceProjection([r]),noOverlay:false}));const units=group.map(ids=>{const selected=ids.map(i=>boxes[i]),text=selected.map(b=>b.text).join(' ');return {text,orig:text,boxes:selected,tr:null};});const s={p:1,label:'PDF 第 1 頁',view:{...view},units};recordNativeItemOwnership(raw,s,new Map(boxes.map((b,i)=>[b,[i]])));return s;}
 const oldSection=section([[0],[1],[2],[3],[4]]),currentSection=section([[0],[1],[2],[3,4]]),basis=compile({catalog:[],reviewedComplete:{ownerProofVersion:2,pages:[]}});
 function pin(s,indices,target){const snap=basis.snapshot(raw,s),names=basis.reviewedFontNames(snap),owner=nativeItemOwnershipForPage(s);assert.ok(owner);const rows=indices.map(index=>({index,sourceSHA:H(s.units[index].text),ownerSHA:basis.reviewedOwnerSHA(owner.rows[index],snap,names)}));assert.ok(rows.every(x=>x.ownerSHA));return {edition,page:1,pageCount:1,rotation:0,rawCount:raw.items.length,rawSHA:H(snap.rawShape),nativeSHA:H(snap.nativeShape),fontPartitionSHA:basis.fontPartitionSHA(names),groups:[{rows,sourceSHA:H(indices.map(i=>s.units[i].text).join(' ')),targetSHA:H(target),target,previousSHA:H(s.units[indices[0]-1].text),nextSHA:H(s.units[indices.at(-1)+1].text)}]};}
 const p=pin(oldSection,[1],'清潔零組件。'),current=pin(currentSection,[1,2],'清潔零組件。檢查零組件。');
 assert.equal(p.rawSHA,current.rawSHA);assert.notEqual(p.nativeSHA,current.nativeSHA);
 const base={edition,page:1,pageCount:1,rotation:0,rawCount:p.rawCount,rawSHA:p.rawSHA,nativeSHA:p.nativeSHA,nativeGroups:true,affected:[{index:1,sourceSHA:p.groups[0].sourceSHA}],members:[{index:1,sourceSHA:p.groups[0].sourceSHA,targetSHA:p.groups[0].targetSHA,target:p.groups[0].target}]};
 const run=(pages,old=base,variants=[])=>compile({catalog:[structuredClone(old)],reviewedComplete:{ownerProofVersion:2,pages:structuredClone(pages),sourceShapeVariants:structuredClone(variants)}});
 const input=s=>({source,edition,pageCount:1,raw,section:s,sections:[s]});
 const api=run([current]),old=await api.preparePublicReconstructedBodyReading(input(oldSection));assert.ok(old);assert.deepEqual(api.readPublicReconstructedBodyReading(old).readings.map(x=>x.target),['清潔零組件。']);
 const tok=await api.preparePublicReconstructedBodyReading(input(currentSection));assert.ok(tok);const result=api.readPublicReconstructedBodyReading(tok);assert.deepEqual(result.readings.map(x=>x.target),['清潔零組件。檢查零組件。']);assert.equal(result.paintAuthority,false);assert.equal(result.ownerApproved,false);assert.equal(result.automaticStore,false);
 for(const key of ['rawSHA','nativeSHA','fontPartitionSHA','edition','rotation','pageCount','rawCount']){const changed={...current,[key]:typeof current[key]==='number'?current[key]+1:'0'.repeat(64)};const bad=run([changed]);assert.equal(await bad.preparePublicReconstructedBodyReading(input(currentSection)),null,key);}
 const badOwner=structuredClone(current);badOwner.groups[0].rows[0].ownerSHA='0'.repeat(64);assert.equal(await run([badOwner]).preparePublicReconstructedBodyReading(input(currentSection)),null);
 const badTarget=structuredClone(current);badTarget.groups[0].targetSHA='0'.repeat(64);assert.equal(await run([badTarget]).preparePublicReconstructedBodyReading(input(currentSection)),null);
 assert.equal(await run([current,current]).preparePublicReconstructedBodyReading(input(currentSection)),null);
 assert.equal(await run([current],base,[current]).preparePublicReconstructedBodyReading(input(currentSection)),null);
 assert.equal(await run([current],{...base,primaryGroups:[]}).preparePublicReconstructedBodyReading(input(currentSection)),null);
 assert.equal(await api.preparePublicReconstructedBodyReading({...input(currentSection),source:Uint8Array.of(9)}),null);
 const b=currentSection.units[1].boxes[0],x=b.x;b.x++;assert.equal(api.readPublicReconstructedBodyReading(tok),null);b.x=x;assert.equal(api.readPublicReconstructedBodyReading(tok),null,'observed owner drift cannot resurrect');
});
