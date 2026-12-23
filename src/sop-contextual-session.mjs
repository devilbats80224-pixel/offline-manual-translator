// One explicitly reviewed local pack belongs to the authenticated SOP parent
// session only. A child receives just its exact document (or focused page),
// never the parent's entire pack, mutable memory, or other-document text.
import {contextualPackSchema,contextualReviewPack,admitContextualReviewPack} from './private-contextual-reviewed-batch.mjs';
export const sopContextualProtocol='session-document-pack-v1';
const approvals=new WeakMap(),sig=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x),id=x=>typeof x==='string'&&/^[a-f0-9]{32}$/u.test(x);
const keys=['version','edition','nonce','id','mode','page','batchSha','count','digest'];
const digest=async x=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(x)))),b=>b.toString(16).padStart(2,'0')).join('');
const bound=x=>sig(x?.edition)&&id(x.nonce)&&id(x.id)&&['full','page-focus'].includes(x.mode)&&Number.isSafeInteger(x.page)&&x.page>0&&x.page<=400;
const fields=x=>[1,x.edition,x.nonce,x.id,x.mode,x.page,x.batchSha,x.count];
const scopeRows=(pack,request)=>pack.entries.filter(e=>e.association.edition===request.edition&&(request.mode==='full'||e.association.page===request.page));
async function parse(raw){
 if(typeof raw!=='string'||raw.length>2_000_000)return null;
 try{const value=JSON.parse(raw);if(Object.keys(value).sort().join()!=='batchSha,entries,schema'||value.schema!==contextualPackSchema||!sig(value.batchSha))return null;const p=await contextualReviewPack(value.entries);return p?.batchSha===value.batchSha?p:null;}catch{return null;}
}
// Parent-side explicit one-batch consent. A self-written JSON field cannot
// issue this in-memory capability; an unrelated or canceled caller gets none.
export async function approveSopContextualPack(raw,confirm){
 const pack=await parse(raw);if(!pack||typeof confirm!=='function')return null;
 const summary=Object.freeze({batchSha:pack.batchSha,count:pack.entries.length,documents:new Set(pack.entries.map(e=>e.association.edition)).size});
 if(await confirm(summary)!==true)return null;
 const token=Object.freeze({});approvals.set(token,pack);return token;
}
export function releaseSopContextualPack(token){approvals.delete(token);}
export function hasSopContextualDocument(token,{edition,mode,page}={}){
 const pack=approvals.get(token);return !!pack&&sig(edition)&&['full','page-focus'].includes(mode)&&Number.isSafeInteger(page)&&page>0&&page<=400&&scopeRows(pack,{edition,mode,page}).length>0;
}
export async function scopeSopContextualPack(token,request){
 const approved=approvals.get(token);if(!approved||!bound(request))return null;
 const entries=scopeRows(approved,request);if(!entries.length)return null;
 const scoped=await contextualReviewPack(entries);if(!scoped||approvals.get(token)!==approved)return null;
 const raw=JSON.stringify(scoped);if(new TextEncoder().encode(raw).length>524288)return null;
 const consent={version:1,edition:request.edition,nonce:request.nonce,id:request.id,mode:request.mode,page:request.page,batchSha:scoped.batchSha,count:entries.length,digest:''};
 consent.digest=await digest(fields(consent));
 if(approvals.get(token)!==approved)return null;
 return {raw,consent:Object.freeze(consent)};
}
// Child-side integrity and exact request authority. This function is only
// called by the existing authenticated same-origin, one-use envelope gate;
// hashes are integrity bindings to a trusted parent, not an external signature.
export async function admitSopContextualSession({raw,consent,request}={}){
 if(!bound(request)||!consent||Object.keys(consent).length!==keys.length||!keys.every(k=>Object.hasOwn(consent,k))||consent.version!==1||!sig(consent.batchSha)||!sig(consent.digest)||!Number.isSafeInteger(consent.count)||consent.count<1||consent.count>500||
  ['edition','nonce','id','mode','page'].some(k=>consent[k]!==request[k])||typeof raw!=='string'||new TextEncoder().encode(raw).length>524288)return null;
 const pack=await parse(raw);if(!pack||pack.batchSha!==consent.batchSha||pack.entries.length!==consent.count||scopeRows(pack,request).length!==pack.entries.length||await digest(fields(consent))!==consent.digest)return null;
 return admitContextualReviewPack({raw,existing:[],confirm:info=>info.batchSha===consent.batchSha&&info.count===consent.count&&info.documents===1});
}
