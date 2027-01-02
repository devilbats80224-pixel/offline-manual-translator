import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {fileURLToPath,pathToFileURL} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {beginPdfUploadIdentity,pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage} from '../src/adaptive-preview-source-session.mjs';
import {preparePublicReconstructedBodyReading,readPublicReconstructedBodyReading,sealPublicReconstructedBodyDocument,readPublicReconstructedPrimaryGroups} from '../src/public-reconstructed-body-reading.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {preparePublicTechnicalPhrasePage,publicTechnicalPhraseReading,commitPublicPrimaryBodyReadings,readPublicPrimaryBodyReading} from '../src/public-technical-phrases.mjs';
import {captureCurrentLocalMultilineReadings} from '../src/pdf-local-multiline-preview.mjs';
import * as label from '../src/ordinary-selected-label-group-preview.mjs';
export async function prepareFo11PrimaryLabelReadings({source,edition,doc,section,raw,list}){
 const sections=doc.sections;assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
  const reconstructed=await preparePublicReconstructedBodyReading({source,edition,pageCount:1,raw,section,sections,operatorList:list,OPS});assert.ok(reconstructed);assert.equal(sealPublicReconstructedBodyDocument(reconstructed,sections),true);
  const proof=readPublicReconstructedBodyReading(reconstructed),primary=readPublicReconstructedPrimaryGroups(proof,{edition,section,sections});
  assert.deepEqual(primary.map(g=>g.rows.map(r=>r.index)),[[14,15,16],[17,18,19]]);
  doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);doc.publicReconstructedBodyReadingAt=p=>p===1?proof:null;const token=await preparePublicTechnicalPhrasePage(doc,section);assert.ok(token);
  const entries=section.units.flatMap((u,i)=>{const r=publicTechnicalPhraseReading(token,u);return r?.primaryOnly?[{u,reading:r,i}]:[]});
  assert.deepEqual(entries.map(r=>r.i),[14,15,16,17,18,19]);
  const p=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(q=>q.rawSHA===edition).body[0],body={lines:p.lines.slice(),result:p.result.slice(),unresolved:p.unresolved.slice()};
  for(const [i,u] of section.units.entries()){const technical=publicTechnicalPhraseReading(token,u);if(technical){body.result[i]=technical.text;body.unresolved[i]=false;}if(!technical?.primaryOnly&&!body.unresolved[i]&&body.result[i]!==u.orig)u.put(body.result[i]);}
  assert.ok(commitPublicPrimaryBodyReadings(token,entries));const ordinals=[16,19,22,27,30],rows=captureCurrentLocalMultilineReadings({section,body,current:()=>true,readPrimary:readPublicPrimaryBodyReading});
  const chosen=rows.filter(x=>ordinals.includes(x.ordinal));assert.deepEqual(chosen.map(r=>r.ordinal),ordinals);
  assert.deepEqual(chosen.map(r=>r.primaryReading?.primaryOnly===true),[true,true,false,false,false]);assert.equal(section.units[16].tr,null);assert.equal(section.units[19].tr,null);
  assert.deepEqual(label.ordinaryAdjacentSelectedLabelCohorts(rows).map(g=>g.map(r=>r.ordinal)),[ordinals],'actual mixed authenticated primary and ordinary label lane must stay together');
 return {section,ordinals,readings:chosen,body};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const source=new Uint8Array(await readFile(process.argv[2])),identity=beginPdfUploadIdentity(source),edition=await identity.digest;
assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
let opens=0,raws=0,ops=0,renders=0;
const open=(data,extra={})=>{opens++;const t=getDocument({data:new Uint8Array(data),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});return {promise:t.promise.then(pdf=>{const get=pdf.getPage.bind(pdf),seen=new WeakSet();pdf.getPage=async n=>{const p=await get(n);if(!seen.has(p)){seen.add(p);for(const [method,count] of [['getTextContent',()=>raws++],['getOperatorList',()=>ops++],['render',()=>renders++]]){const f=p[method].bind(p);p[method]=(...a)=>{count();return f(...a);};}}return p;};return pdf;}),destroy:()=>t.destroy()};};
const d=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
try{
 await d.withDocument(async(pdf,lease)=>{
  const sections=[{p:1}],a=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});
  assert.ok(a?.retained);const section=sections[0]=a.extracted.section,{raw,list}=a,doc={fileDigest:edition,sections};
  const {ordinals,readings:chosen,body}=await prepareFo11PrimaryLabelReadings({source,edition,doc,section,raw,list});
  const accepted=label.readOrdinarySelectedLabelTargets({section,ordinals,readings:chosen});assert.deepEqual(accepted.targets,ordinals.map(n=>body.result[n]));assert.ok(accepted.current());
  const forged={...chosen[0]};assert.equal(label.readOrdinarySelectedLabelTargets({section,ordinals,readings:[forged,...chosen.slice(1)]}),null);
  assert.equal(label.readOrdinarySelectedLabelTargets({section,ordinals,readings:[chosen[1],chosen[0],...chosen.slice(2)]}),null);
  assert.equal(label.readOrdinarySelectedLabelTargets({section,ordinals}),null,'no caller-provided target promotes a primary source');
  assert.equal(label.readOrdinarySelectedLabelTargets({section,ordinals:[15,16],readings:[{ordinal:15,unit:section.units[15],source:section.units[15].orig,target:'假料號',current:()=>true},chosen[0]]}),null);
  const old=body.result[16];body.result[16]='其他譯文';assert.equal(accepted.current(),false);body.result[16]=old;assert.equal(accepted.current(),false,'observed stale receipt cannot revive');
  assert.equal(section.units[16].tr,null);assert.equal(section.units[19].tr,null);
 });
 assert.deepEqual({opens,raws,ops,renders},{opens:1,raws:1,ops:1,renders:0});console.log(JSON.stringify({edition,primary:[14,15,16,17,18,19],cohort:[16,19,22,27,30],opens,raws,ops,renders}));
}finally{await d.close();}

}
