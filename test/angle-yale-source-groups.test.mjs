import test from 'node:test';import assert from 'node:assert/strict';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
test('actual reticle angle is typed numeric degrees, not bilingual repeated prose or temperature',()=>{
 const p=packs.find(x=>x.id==='rit-asml');
 for(const [page,i] of [[5,10],[7,19]]){const b=p.body[page-1],s=b.lines[i],old=b.result[i],t=projectRequiredTerminology(s,old);assert.match(t,/以 45 度角移離步進式曝光機/u);assert.ok(printedNumericInvariant(s,t).exact);}
 const b=p.body[4],s=b.lines.slice(9,11).join(' '),old='6.2.2 將光罩盒垂直向上提起 2 cm，讓前端向上傾斜，以 45 degree 的角度移離步進式曝光機。務必托住光罩盒底部，避免光罩掉出。',t=projectRequiredTerminology(s,old);assert.equal(t,old.replace('45 degree 的角度','45 度角'));assert.ok(printedNumericInvariant(s,t).exact&&conditionScreen(s,t));
 const wrong='以 45 degree 的角度';assert.equal(projectRequiredTerminology('45 degrees C',wrong),wrong);assert.equal(projectRequiredTerminology('Use the 90 degree angle',wrong),wrong);
});
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {currentOrdinaryCompleteSupplementGroups,prepareOrdinaryCompleteSupplementSource} from '../src/ordinary-complete-supplement-source.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
const fixtures=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('actual Yale finishing instruction is one current native group with true original ownership; no invented target on final fragment',{skip:!fixtures},async()=>{
 const p=packs.find(x=>x.id==='yale-kla-p7'),old=p.body[6],source=new Uint8Array(await readFile(fixtures+'/yale-kla-p7.pdf')),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,p.rawSHA);
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);const open=(data,extra={})=>getDocument({data:new Uint8Array(data),useSystemFonts:true,disableFontFace:false,fontExtraProperties:true,...extra}),direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
 try{await direct.withDocument(async(pdf,lease)=>{
  const sections=Array.from({length:p.pages},(_,i)=>({p:i+1})),doc={fileDigest:edition,sections,renderComparison(){assert.fail('no source raster');}};
  const start=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:7,sections,OPS});assert.ok(start?.retained);sections[6]=start.extracted.section;
  const section=sections[6],pg=await pdf.getPage(7),token=createAdaptivePreviewSourceSession({doc,source,page:7,edition,open,OPS,directLease:lease,borrowedPage:pg,ordinaryVisual:true});assert.ok(token);
  try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:7,edition});assert.ok(a?.current());doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
   const terms=parseGlossary(glossarySeed),body={...old,lines:old.lines.slice(),result:old.result.slice(),unresolved:old.unresolved.slice()},ordinals=[29,30];
   for(const i of ordinals){body.unresolved[i]=false;section.units[i].put(body.result[i]);}
   const args={doc,section,body,terms,current:()=>true},g=currentOrdinaryCompleteSupplementGroups(args).find(x=>x.ordinals.join()==='29,30');
   assert.ok(g?.current());assert.equal(g.target,'1. 依需求儲存資料，再點選右上角的 X 按鈕離開分析畫面。');assert.ok(conditionScreen(g.source,g.target)&&printedNumericInvariant(g.source,g.target).exact);
   const proof=await prepareOrdinaryCompleteSupplementSource({...args,source,edition,sourceSession:token,OPS,ordinals,target:g.target});assert.ok(proof?.current());assert.ok(proof.selectedShows.length);assert.equal(proof.paintAuthority,false);
   assert.equal(currentOrdinaryCompleteSupplementGroups({...args,blocked:u=>u===section.units[30]}).some(x=>x.ordinals.includes(29)),false);section.units[30].put('foreign');assert.equal(proof.current(),false);
  }finally{await closeAdaptivePreviewSourceSession(token);}
 });}finally{await direct.close();}
});

import {readExactApprovedLocalDraftVector} from '../src/ordinary-complete-supplement-source.mjs';
import catalogue from '../src/public-local-native-group-reading.json' with {type:'json'};
import {readAcceptedPageAssociation} from '../src/reviewed-accepted-page-associations.mjs';
import {boundedSourceSHA256 as sourceSHA} from '../src/bounded-source-sha.mjs';
test('RIT p5 current archived exact split variant is eligible only to repair the complete independently accepted source group',()=>{
 const p=packs.find(x=>x.id==='rit-asml'),g=catalogue.groups.find(x=>x.id==='reticle-contiguous-numbered-step-9'),b=p.body[4],source=g.source.join(' '),targets=g.ordinals.map(n=>b.result[n]),approved=readAcceptedPageAssociation({edition:p.rawSHA,page:5,kind:'body-group',source});
 assert.equal(approved?.targetSHA,'5f4e9c94329f232b7a71d2ce6734d4ab93aa7556f1203ffcf5a62627241ec847');
 const args={edition:p.rawSHA,page:5,source,targets,terms:new Map()};
 assert.equal(targets.every((t,i)=>sourceSHA(t)===g.priorTargetSHA[i]||t===projectRequiredTerminology(g.source[i],g.priorTargets[i],args.terms)),false,'old current-local prior vector admission rejects the actual installed draft');
 const userTerms=new Map([['box','其他']]);userTerms.userKeys=new Set(['box']);assert.equal(readExactApprovedLocalDraftVector(g,{...args,terms:userTerms}),false);
 assert.ok(readExactApprovedLocalDraftVector(g,args),'current exact source split variant must admit approved whole repair');
 const projected=targets.map((t,i)=>projectRequiredTerminology(g.source[i],t,new Map()));assert.ok(readExactApprovedLocalDraftVector(g,{...args,targets:projected}));
 for(const bad of [{...args,edition:'f'.repeat(64)},{...args,page:6},{...args,source:source+' gently'},{...args,targets:['錯誤',targets[1]]},{...args,targets:[targets[0],g.priorTargets[1]+'無關']},{...args,targets:[g.priorTargets[0],targets[1]]}])assert.equal(readExactApprovedLocalDraftVector(g,bad),false);
 assert.equal(readExactApprovedLocalDraftVector({...g,currentDraftMemberTargetSHA:g.currentDraftMemberTargetSHA?.map((x,i)=>i?x:'f'.repeat(64))},args),false);
});

test('actual RIT whole approved native reading enters existing independent shared-neighbour pixel proof only while exact',async()=>{
 const p=packs.find(x=>x.id==='rit-asml'),g=catalogue.groups.find(x=>x.id==='reticle-contiguous-numbered-step-9'),b=p.body[4],source=g.source.join(' '),targets=g.ordinals.map(n=>b.result[n]),approved=readAcceptedPageAssociation({edition:p.rawSHA,page:5,kind:'body-group',source});
 const args={edition:p.rawSHA,page:5,source,targets,terms:new Map()};
 assert.ok(readExactApprovedLocalDraftVector(g,args));
 const code=await readFile(new URL('../src/ordinary-complete-supplement-source.mjs',import.meta.url),'utf8');
 const found=code.match(/approvedWholePixelTargetSHA:([^,]+),current:live/),final=code.match(/exactApprovedNativeVisual:([^\n]+?),distinctTargetLines/);
 assert.ok(found&&final,'selected native visual proof must carry only the independently accepted exact target');
 const prepare=new Function('exactCurrentDraft','sha','target','g','return '+found[1]);
 const physical=new Function('group','localProof','sha','target','compound','retainedSuffix','return '+final[1]);
 const issued=prepare(readExactApprovedLocalDraftVector(g,args),sourceSHA,approved.translation,g);
 assert.equal(issued,approved.targetSHA);assert.equal(prepare(false,sourceSHA,approved.translation,g),null);
 const proof={approvedWholePixelTargetSHA:issued,current:()=>true};
 assert.equal(physical([],proof,sourceSHA,approved.translation),true);
 assert.equal(physical([],{...proof,current:()=>false},sourceSHA,approved.translation),false);
 assert.equal(physical([],proof,sourceSHA,approved.translation+'錯'),false);
 assert.equal(physical([],null,sourceSHA,approved.translation),false);
 // No direct foreign-pixel bypass: existing exact independent selected ink
 // counterfactual still requires foreign-only backing white.
 const {exactApprovedNativeSharedPixel}=await import('../src/ordinary-selected-source-delta.mjs');
 const src=[225,225,225,255],white=[255,255,255,255],v={original:src,host:src.slice(),clean:white,foreignOnly:white.slice(),ink:[0,0,0]};
 assert.equal(exactApprovedNativeSharedPixel(v),true);assert.equal(exactApprovedNativeSharedPixel({...v,foreignOnly:src}),false);
});
