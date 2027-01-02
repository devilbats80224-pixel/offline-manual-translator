import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {nativeAuthoredOutlinePrefixes} from '../src/native-outline-prefix.mjs';
import {extractNativePdfPageText,readNativePreOutlineOwnerMap} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {readExactAuthoredTailVariant,verifyCurrentAuthoredTailVariant} from '../src/exact-authored-tail-variant.mjs';
import {readEarlyBundledDraft,readBundledNativeSkeleton} from '../src/reviewed-results-pack.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import p from '../src/public-draft-result-pack.json' with {type:'json'};
import pin from '../src/exact-authored-outline-source-pin.json' with {type:'json'};
const pack=p.find(x=>x.rawSHA===pin.edition),sha=x=>createHash('sha256').update(x).digest('hex'),fixtures=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('effective outline reading changes only independently pinned source and four actual current target roles; old pack untouched',async()=>{
 const old=JSON.stringify(pack),q=readExactAuthoredTailVariant(pack,8);assert.ok(q);assert.equal(q.body.lines.length,27);for(const m of pin.members){assert.equal(q.body.lines[m.ordinal],m.source);assert.equal(q.body.result[m.ordinal],m.target);assert.ok(printedNumericInvariant(m.source,m.target).exact&&conditionScreen(m.source,m.target));assert.equal(readApprovedDomainRelation(m.source,q.body.lines),m.target);}
 for(const a of pin.amendments){assert.equal(q.body.lines[a.ordinal],a.source);assert.equal(q.body.result[a.ordinal],a.target);}
 assert.equal(projectRequiredTerminology(pack.body[7].lines[11],pack.body[7].result[11]),q.body.result[11]);
 assert.equal(readApprovedDomainRelation(q.body.lines[19],[q.body.lines[19]]),null);
 const args={sha:pack.rawSHA,bytes:pack.rawBytes,recipe:pack.recipe},early=readEarlyBundledDraft(args),skeleton=await readBundledNativeSkeleton(early.lazySource,args);assert.deepEqual(skeleton.sections[7],q.section);assert.deepEqual(early.body[7].lines,q.body.lines);assert.equal(early.body[7].result[20],pin.members[1].target);assert.equal(JSON.stringify(pack),old);
 assert.equal(verifyCurrentAuthoredTailVariant({edition:pack.rawSHA,page:8,raw:{items:[]},section:q.section}),false);
 const altered=structuredClone(pack);altered.body[7].result[19]+='wrong';assert.equal(readExactAuthoredTailVariant(altered,8),null);
});
test('actual native source recovers exact parent and child number raw owners, only old changed members cannot map',{skip:!fixtures},async()=>{
 const source=new Uint8Array(await readFile(fixtures+'/amat-p5000-rit-teos.pdf'));assert.equal(sha(source),pin.edition);const task=getDocument({data:new Uint8Array(source),disableFontFace:false,useSystemFonts:true,fontExtraProperties:true});
 try{const pg=await(await task.promise).getPage(8),raw=await pg.getTextContent(),view=pg.getViewport({scale:1}),{section}=await extractNativePdfPageText({pg,raw,view,p:8,OPS}),old=readNativePreOutlineOwnerMap(raw,section),owners=nativeItemOwnershipForPage(section);
  assert.ok(old?.current());assert.equal(section.units.length,27);assert.deepEqual([...nativeAuthoredOutlinePrefixes(raw.items)],[[114,112],[118,116]]);
  for(const q of pin.members){assert.equal(section.units[q.ordinal].orig,q.source);assert.deepEqual(owners.rows[q.ordinal].indices,q.owner);assert.equal(old.map([q.ordinal]),null);}
  assert.ok(verifyCurrentAuthoredTailVariant({edition:pack.rawSHA,page:8,raw,section}));assert.deepEqual(old.map([18]),[18]);assert.deepEqual(old.map([21]),[21]);
  for(const mut of [r=>r[116].str='8.1',r=>r[113].width+=10,r=>r[118].fontName='foreign',r=>r[108].str='4.13.2']){const a=structuredClone(raw.items);mut(a);assert.equal(nativeAuthoredOutlinePrefixes(a).size,0);}
  const changed=structuredClone(raw);changed.items[112].str='8';assert.equal(verifyCurrentAuthoredTailVariant({edition:pack.rawSHA,page:8,raw:changed,section}),false);
  assert.equal(verifyCurrentAuthoredTailVariant({edition:pack.rawSHA,page:8,raw,section:JSON.parse(JSON.stringify(section))}),false);
 }finally{await task.destroy();}
});
