import test from 'node:test';import assert from 'node:assert/strict';
import {nativeAuthoredOutlinePrefixes} from '../src/native-outline-prefix.mjs';
const run=(str,x,y,width,fontName='bold',hasEOL=false)=>({str,dir:'ltr',width,height:12,fontName,hasEOL,transform:[12,0,0,12,x,y]});
const items=[run('8.2',86,548,15),run(' ',101,548,21),run('FEM (Focus/ Exposure Matrix)',122,548,161),run('',122,520,0,'regular',true),run('8.2.1',122,520,24,'regular'),run(' ',146,520,12,'regular'),run('The FEM',158,520,45,'regular')];
test('separated numeric subsection is kept with same-baseline heading when real indented .1 child follows',()=>{
 assert.deepEqual([...nativeAuthoredOutlinePrefixes(items)],[[2,0]]);
 for(const alter of [r=>r[4].str='8.6.1',r=>r[4].transform[4]=86,r=>r[4].transform[5]=548,r=>r[2].fontName='foreign',r=>r[1].width=10,r=>r[4].fontName='bold']){const r=structuredClone(items);alter(r);assert.equal(nativeAuthoredOutlinePrefixes(r).size,0);}
});
test('adjacent numbered scope constraints share an actual authored chapter, unrelated numbered cells do not',()=>{
 const rows=[run('7',50,560,8),run(' ',58,560,19),run('APPROPRIATE USES OF THE TOOL',77,560,230),run('',86,530,0,'bold',true),run('7.1',86,530,15),run(' ',101,530,21),run('No backside coated wafers',122,530,150),run('',86,502,0,'bold',true),run('7.2',86,502,15),run(' ',101,502,21),run('No polyimide may be processed',122,502,170)];
 assert.deepEqual([...nativeAuthoredOutlinePrefixes(rows)],[[6,4],[10,8]]);
 for(const change of [r=>r[0].str='8',r=>r[8].str='7.3',r=>r[2].str='TABLE CELL',r=>r[8].transform[4]=120]){let r=structuredClone(rows);change(r);assert.equal(nativeAuthoredOutlinePrefixes(r).size,0);}
});
test('exact corpus thirteen RIT/TEOS page variants cover 25 original outline members and preserve old source on foreign input',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{default:pins}=await import('../src/exact-authored-rit-outline-source-pins.json',{with:{type:'json'}}),{readExactAuthoredTailVariant}=await import('../src/exact-authored-tail-variant.mjs');
 assert.equal(pins.length,13);assert.equal(pins.reduce((n,x)=>n+x.members.length,0),25);for(const pin of pins){const p=packs.find(x=>x.rawSHA===pin.edition);const v=readExactAuthoredTailVariant(p,pin.page);assert.ok(v);assert.equal(v.section.units.length,p.nativeSkeleton[pin.page-1].units.length);for(const m of pin.members){assert.equal(v.body.lines[m.ordinal],m.source);assert.equal(v.body.result[m.ordinal],m.target);}const changed=structuredClone(p);changed.nativeSkeleton[pin.page-1].units[0].orig+=' changed';assert.equal(readExactAuthoredTailVariant(changed,pin.page),null);}
});

test('previously reviewed vector-only pages retain the independently recovered native outline owner proof',async()=>{
 const {default:records}=await import('../src/current-zero-raster-vector-reading.json',{with:{type:'json'}}),{default:pins}=await import('../src/exact-authored-rit-outline-source-pins.json',{with:{type:'json'}}),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{boundedSourceSHA256:hash}=await import('../src/bounded-source-sha.mjs'),{readExactAuthoredTailVariant,captureCurrentAuthoredOutlineSource}=await import('../src/exact-authored-tail-variant.mjs');
 const pages=[];
 for(const pin of pins){
  const e=records.entries.find(e=>e.edition===pin.edition&&e.page===pin.page&&e.disposition==='native-underline-rule-frame-clip-only');if(!e)continue;
  const p=packs.find(x=>x.rawSHA===pin.edition),variant=readExactAuthoredTailVariant(p,pin.page);
  assert.equal(e.nativeSourceRowsSHA,pin.oldSource);
  assert.equal(hash(JSON.stringify(variant.section.units.map(u=>u.orig))),pin.currentSource);
  assert.equal(e.recoveredOutlineSourceSHA,pin.currentSource,e.id+':'+e.page+' actual recovered outline source must not trigger stale graphic hold');
  assert.equal(captureCurrentAuthoredOutlineSource({edition:e.edition,page:e.page,section:variant.section}),null,'historical source strings alone are not a private live source proof');
  pages.push(e.id+':'+e.page);
 }
 assert.deepEqual(pages,['rit-asml:3','rit-asml:6','rit-asml:7','rit-asml:8','rit-asml:9','rit-asml:10','amat-p5000-rit-teos:1','amat-p5000-rit-teos:5','amat-p5000-rit-teos:6']);
});
