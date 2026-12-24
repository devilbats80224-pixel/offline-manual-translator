import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {bytes,edition,examples} from './contextual-pack-synthetic-fixture.mjs';
import {contextualSemanticPageDigest,createSemanticContextualReviewEntry,semanticContextualReviewPack,contextualUnitNeighbors} from '../src/semantic-contextual-review-contract.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {fileCorrectionScope} from '../src/translation-memory.mjs';
const hook=registerHooks({load(url,ctx,next){if(!url.endsWith('.wasm'))return next(url,ctx);return {format:'module',source:'export default Uint8Array.from(atob('+JSON.stringify(readFileSync(new URL(url)).toString('base64'))+'),c=>c.charCodeAt(0))',shortCircuit:true};}});const {openLayout}=await import('../src/layout.mjs');hook.deregister();
const doc=await openLayout(new File([bytes],'invented-public-fixture.pdf'),undefined,{identify:true}),scope=fileCorrectionScope(detectDocumentProfile(doc.sections),edition);
let draft;
try{
 const p=doc.sections[0],pageSha=await contextualSemanticPageDigest(p),entries=[];
 for(const [source,translation] of examples){const i=p.units.findIndex(u=>u.text===source),u=p.units[i];assert(u);const row=await createSemanticContextualReviewEntry({scope,source,translation,association:{edition,page:1,rotation:0,pageSha,boxes:u.boxes.map(b=>[b.x,b.y,b.w,b.h]),neighbors:await contextualUnitNeighbors(doc,p,i),sourceReviewSha:'c'.repeat(64),group:null}});assert(row);entries.push(row);}
 draft=await semanticContextualReviewPack(entries);assert(draft);
}finally{await doc.closeComparison();}
const sha=x=>createHash('sha256').update(x).digest('hex');
export const config=Object.freeze({kind:'public-invented-semantic-pair-v1',edition,scope,raw:JSON.stringify(draft),rawSHA:sha(JSON.stringify(draft)),batchSHA:draft.batchSha});
export {bytes,edition,examples,draft};
