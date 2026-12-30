import test from 'node:test';import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {currentOrdinaryCompleteSupplementGroups,prepareOrdinaryCompleteSupplementSource} from '../src/ordinary-complete-supplement-source.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const fixtures=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
const c=[['foamtec-26',[14,15],324,'6 小時、三名技術員，使用 ScotchBrite® 研磨布、去離子水、150 片以上擦拭布及異丙醇（IPA）。'],['foamtec-22',[13,14],273,'使用 Scotch-Brite™ 與去離子水，作業時間 > 4 hours（小時）。問題：無法及時清除製程副產物，而且使用 Scotch-Brite™ 會造成微粒問題。']];
test('real old-procedure title and shared colon SHOW belong to genuine source pair, not either singleton',{skip:!fixtures},async()=>{
 for(const [id,ids,show,text] of c){
  const p=packs.find(x=>x.id===id),old=p.body[0],bytes=await readFile(fixtures+'/'+id+'.pdf'),edition=createHash('sha256').update(bytes).digest('hex');assert.equal(edition,p.rawSHA);
  const source=new Uint8Array(bytes),identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
  const open=(data,extra={})=>getDocument({data:new Uint8Array(data),useSystemFonts:true,disableFontFace:false,fontExtraProperties:true,...extra});
  const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
  try{await direct.withDocument(async(pdf,lease)=>{
   const sections=Array.from({length:p.pages},(_,i)=>({p:i+1})),doc={fileDigest:edition,sections,renderComparison(){assert.fail('no render');}};
   const start=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(start?.retained);
   sections[0]=start.extracted.section;const section=sections[0],pg=await pdf.getPage(1),token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:pg,ordinaryVisual:true});assert.ok(token);
   try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(a?.current());const list=a.list;
   assert.equal(list.fnArray[show],OPS.showText);const glyphs=list.argsArray[show][0].map(g=>typeof g==='object'?g.unicode:'').join('');assert.match(glyphs,/^:\s+(?:6 HOURS|> 4 hours)/u);
   doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);const terms=parseGlossary(glossarySeed),body={...old,lines:old.lines.slice(),result:old.result.slice(),unresolved:old.unresolved.slice()};
   body.result[ids[1]]=text;for(const i of ids){body.unresolved[i]=false;section.units[i].put(body.result[i]);}
   const args={doc,section,body,terms,current:()=>true},g=currentOrdinaryCompleteSupplementGroups(args).find(q=>q.ordinals.join()===ids.join());
   assert.ok(g?.current(),id);assert.equal(g.source,ids.map(n=>body.lines[n]).join(' '));assert.match(g.target,/^舊版流程：/u);
   assert.equal(currentOrdinaryCompleteSupplementGroups({...args,blocked:u=>u===section.units[ids[0]]}).some(q=>q.ordinals.join()===ids.join()),false);
   const actual=await prepareOrdinaryCompleteSupplementSource({...args,source,edition,sourceSession:token,OPS,ordinals:ids,target:g.target});assert.ok(actual?.current(),id+' physical source proof');assert.ok(actual.selectedShows.includes(show));assert.ok(Array.isArray(actual.stylePlan.styles));
   section.units[ids[0]].put('foreign correction');assert.equal(g.current(),false);assert.equal(actual.current(),false);
   }finally{await closeAdaptivePreviewSourceSession(token);}
  });}finally{await direct.close();}
 }
});
