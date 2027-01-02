import test from 'node:test';import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
const prefix='6.2.6 If your reticles do not have bar codes, use the Specify button to enter reticle IDs and then the Apply button to confirm. This will have to be done each time the reticles are loaded into the machine.';
const target='6.2.6 若光罩沒有條碼，使用指定（Specify）按鈕輸入光罩 ID，再按套用（Apply）按鈕確認。每次將光罩裝入機台時都必須執行此步驟。';
test('actual conditional absent barcode is not an operational prohibition; positive polarity and other action remain distinct',()=>{
 assert.ok(conditionScreen(prefix,target));
 assert.equal(conditionScreen(prefix,target.replace('沒有','具有')),false);
 assert.equal(conditionScreen(prefix,target.replace('沒有條碼','沒有料號')),false);
 assert.equal(conditionScreen(prefix,target.replace('使用指定','不要使用指定')),false);
 assert.equal(conditionScreen(prefix.replace('do not have','have'),target),false);
});
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {getDocument,OPS} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {pdfDirectSourceSession,beginPdfUploadIdentity} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {currentOrdinaryCompleteSupplementGroups,prepareOrdinaryCompleteSupplementSource} from '../src/ordinary-complete-supplement-source.mjs';
import {parseGlossary,glossarySeed} from '../src/core.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const fixtures=process.env.ORDINARY_CURRENT_FOOTER_FIXTURES;
test('actual reticle-step fragments need true complete current source groups; no render',{skip:!fixtures},async()=>{
 const p=packs.find(x=>x.id==='rit-asml'),old=p.body[4],source=new Uint8Array(await readFile(fixtures+'/rit-asml.pdf')),edition=createHash('sha256').update(source).digest('hex');assert.equal(edition,p.rawSHA);
 const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);const open=(data,extra={})=>getDocument({data:new Uint8Array(data),useSystemFonts:true,disableFontFace:false,fontExtraProperties:true,...extra}),direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
 try{await direct.withDocument(async(pdf,lease)=>{
  const sections=Array.from({length:p.pages},(_,i)=>({p:i+1})),doc={fileDigest:edition,sections,renderComparison(){assert.fail('no render');}};
  const start=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:5,sections,OPS});assert.ok(start?.retained);
  sections[4]=start.extracted.section;const section=sections[4],pg=await pdf.getPage(5),token=createAdaptivePreviewSourceSession({doc,source,page:5,edition,open,OPS,directLease:lease,borrowedPage:pg,ordinaryVisual:true});assert.ok(token);
  try{const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:5,edition});assert.ok(a?.current());doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
    const terms=parseGlossary(glossarySeed),body={...old,lines:old.lines.slice(),result:old.result.slice(),unresolved:old.unresolved.slice()};
    body.result[9]='6.2.2 將光罩盒垂直提高 2 cm，讓前端向上傾斜，再';const groups=[[9,10],[11,12],[15,16]];
    for(const i of groups.flat()){body.unresolved[i]=false;section.units[i].put(body.result[i]);}
    const args={doc,section,body,terms,current:()=>true},proof=currentOrdinaryCompleteSupplementGroups(args);assert.deepEqual(proof.map(q=>q.ordinals),groups);
    for(const g of proof){assert.ok(conditionScreen(g.source,g.target));const actual=await prepareOrdinaryCompleteSupplementSource({...args,source,edition,sourceSession:token,OPS,ordinals:g.ordinals,target:g.target});assert.ok(actual?.current(),g.ordinals.join());assert.equal(actual.saveAuthority,false);assert.ok(actual.selectedShows.length);assert.ok(Array.isArray(actual.stylePlan.styles));}
    assert.equal(currentOrdinaryCompleteSupplementGroups({...args,blocked:u=>u===section.units[9]}).some(g=>g.ordinals.includes(9)),false);
    section.units[9].put('foreign');assert.equal(proof[0].current(),false);
  }finally{await closeAdaptivePreviewSourceSession(token);}
 });}finally{await direct.close();}
});
import {translationIssues} from '../src/translation-quality.mjs';
test('matching absent barcode is quality-safe, yet separate genuine prohibitions cannot disappear',()=>{
 assert.deepEqual(translationIssues(prefix,target,true),[]);
 const other=prefix+' Do not touch the lens.';
 assert.ok(translationIssues(other,target+' 請碰觸鏡頭。',true).includes('missing-prohibition'));
 assert.equal(conditionScreen(other,target+' 請碰觸鏡頭。'),false);
});
