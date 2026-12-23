import {createHash} from 'node:crypto';
const hex=/^[a-f0-9]{64}$/u, ident=/^[a-z0-9-]{1,80}$/u;
const hosts=new Set(['www.foamtecintlwcc.com','foamtecintlwcc.com','nano-fab.git-pages.rit.edu','www.cnfusers.cornell.edu','web.mit.edu','research.yale.edu','ncf.uic.edu','wp.optics.arizona.edu','www.nanofab.utah.edu','mfc.arizona.edu','nfc.arizona.edu']);
export const sha=b=>createHash('sha256').update(b).digest('hex');
const need=(ok)=>{if(!ok)throw Error('public corpus proof guard');};
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const exactKeys=(x,keys)=>object(x)&&Object.keys(x).sort().join(',')===[...keys].sort().join(',');
export function validateRegistry(registry,{documents=51,pages=384}={}){
 need(exactKeys(registry,['schema','rows'])&&registry.schema===1&&Array.isArray(registry.rows)&&registry.rows.length===documents);
 let total=0;const ids=new Set(),digests=new Set(),urls=new Set();
 for(const r of registry.rows){
  need(exactKeys(r,['id','sourceUrl','sha256','pages'])&&ident.test(r.id)&&hex.test(r.sha256)&&Number.isInteger(r.pages)&&r.pages>0&&r.pages<=120);
  const u=new URL(r.sourceUrl);
  need(u.protocol==='https:'&&hosts.has(u.hostname)&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname!=='/'&&u.href===r.sourceUrl);
  need(!ids.has(r.id)&&!digests.has(r.sha256)&&!urls.has(r.sourceUrl));
  ids.add(r.id);digests.add(r.sha256);urls.add(r.sourceUrl);total+=r.pages;
 }
 need(total===pages);return registry.rows;
}
export function packageIdentity({commit,full, lite, nativeSession,modelPins,producerSha}){
 need(/^[a-f0-9]{40}$/u.test(commit)&&[full,lite,nativeSession,modelPins,producerSha].every(x=>hex.test(x)));
 return sha(JSON.stringify([commit,full,lite,nativeSession,modelPins,producerSha]));
}
// Exact current package identity only. No cross-build reuse without separately
// proven dependency-equivalent stage identities; historical units are not proof.
export function proofState(row,packageSha,receipt){
 need(hex.test(packageSha));
 if(!receipt)return {id:row.id,pages:row.pages,status:'missing'};
 if(!exactKeys(receipt,['schema','id','sourceSha','packageSha','pages','stage','observations'])||receipt.schema!==1||
    receipt.id!==row.id||receipt.sourceSha!==row.sha256||receipt.packageSha!==packageSha||receipt.pages!==row.pages)
  return {id:row.id,pages:row.pages,status:'identity-mismatch'};
 const a=receipt.observations;
 // Inventory can never stand in for translation or visible/native acceptance.
 if(receipt.stage!=='current-native-inventory'||!exactKeys(a,['nativeItems','nativePages','imageOrEmptyPages','pageIdentitySha','pageRows'])||
    !Number.isInteger(a.nativeItems)||a.nativeItems<0||!Number.isInteger(a.nativePages)||a.nativePages<0||
    !Number.isInteger(a.imageOrEmptyPages)||a.imageOrEmptyPages<0||a.nativePages+a.imageOrEmptyPages!==row.pages||!hex.test(a.pageIdentitySha)||!Array.isArray(a.pageRows)||a.pageRows.length!==row.pages||
    !a.pageRows.every((p,i)=>exactKeys(p,['page','nativeItems','pageSha','rotation','nativeState','visibleCoverage'])&&p.page===i+1&&Number.isInteger(p.nativeItems)&&p.nativeItems>=0&&hex.test(p.pageSha)&&[0,90,180,270].includes(p.rotation)&&p.nativeState===(p.nativeItems?'native-items':'native-empty-visual-unknown')&&p.visibleCoverage==='unverified')||
    a.pageRows.reduce((n,p)=>n+p.nativeItems,0)!==a.nativeItems||a.pageRows.filter(p=>p.nativeItems>0).length!==a.nativePages||sha(JSON.stringify(a.pageRows.map(p=>p.pageSha)))!==a.pageIdentitySha)
  return {id:row.id,pages:row.pages,status:'invalid-inventory'};
 return {id:row.id,pages:row.pages,status:'inventory-exact',visibleAcceptance:'unverified'};
}
export function makeBatch(registry,packageSha,receipts=[],limits={}){
 const rows=validateRegistry(registry,limits);need(hex.test(packageSha)&&Array.isArray(receipts)&&receipts.length<=rows.length);
 const found=new Map();for(const r of receipts){need(object(r)&&rows.some(x=>x.id===r.id)&&!found.has(r.id));found.set(r.id,r);}
 const states=rows.map(r=>proofState(r,packageSha,found.get(r.id)));
 const pending=states.filter(x=>x.status!=='inventory-exact').map(x=>x.id);
 // 51 receipts remain independently keyed, scheduler can shard by batch.
 return {documents:rows.length,pages:rows.reduce((n,r)=>n+r.pages,0),exactInventory:states.length-pending.length,visibleAcceptance:0,pending,states};
}
class PublicSourceFailure extends Error{
 constructor(reason,httpStatus,networkCode){super('exact public source rejected');this.reason=reason;if(networkCode)this.networkCode=networkCode;if(Number.isInteger(httpStatus)&&httpStatus>=100&&httpStatus<=599)this.httpStatus=httpStatus;}
}
export function publicSourceFailure(e){return e instanceof PublicSourceFailure?{reason:e.reason,...(e.httpStatus?{httpStatus:e.httpStatus}:{}),...(e.networkCode?{networkCode:e.networkCode}:{})}:{reason:'source-observation-error'};}
export async function fetchExactPublicPdf(row,{fetcher=fetch,maxBytes=24*1024*1024}={}){
 validateRegistry({schema:1,rows:[row]},{documents:1,pages:row.pages});
 let response;
 try{response=await fetcher(row.sourceUrl,{method:'GET',redirect:'manual',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)});}
 catch(e){const known=new Set(['ENOTFOUND','EAI_AGAIN','ECONNRESET','ECONNREFUSED','ETIMEDOUT','UND_ERR_CONNECT_TIMEOUT','UND_ERR_HEADERS_TIMEOUT','UND_ERR_SOCKET','CERT_HAS_EXPIRED','UNABLE_TO_VERIFY_LEAF_SIGNATURE','ERR_TLS_CERT_ALTNAME_INVALID']);const code=e?.cause?.code;throw new PublicSourceFailure(e?.name==='TimeoutError'||e?.name==='AbortError'?'timeout':'network',undefined,known.has(code)?code:'unclassified');}
 const reject=async reason=>{await response.body?.cancel().catch(()=>{});throw new PublicSourceFailure(reason,response.status);};
 if(response.url!==row.sourceUrl)return reject('response-origin');
 if([301,302,303,307,308].includes(response.status))return reject('redirect-not-followed');
 const action=response.headers.get('x-amzn-waf-action')?.trim().toLowerCase();
 if(action==='challenge'||action==='captcha'||response.status===202)return reject('publisher-access-check');
 if(response.status===429)return reject('rate-limit');
 if(response.status!==200)return reject('http-status');
 if(!/^application\/pdf(?:;|$)/iu.test(response.headers.get('content-type')??''))return reject('non-pdf-content-type');
 const reader=response.body?.getReader();if(!reader)throw new PublicSourceFailure('missing-body',response.status);
 const chunks=[];let size=0;
 try{for(;;){let r;try{r=await reader.read();}catch(e){throw new PublicSourceFailure(e?.name==='TimeoutError'||e?.name==='AbortError'?'body-timeout':'body-read',response.status);}if(r.done)break;size+=r.value.byteLength;if(size>maxBytes)throw new PublicSourceFailure('source-size-bound',response.status);chunks.push(r.value);}}
 finally{await reader.cancel().catch(()=>{});}
 const bytes=Buffer.concat(chunks);
 if(bytes.subarray(0,5).toString()!=='%PDF-')throw new PublicSourceFailure('non-pdf-magic',response.status);
 if(sha(bytes)!==row.sha256)throw new PublicSourceFailure('source-sha-mismatch',response.status);
 return bytes;
}

// Explicit independently observed canonical routes for the final four only;
// original registry identity and byte SHA never change. No redirect follow.
export function finalSourceRoute(row,route){
 need(object(route)&&route.id===row.id&&route.original===row.sourceUrl);
 const exact={
  'foamtec-20':['https://foamtecintlwcc.com/wp-content/uploads/2023/02/implant-quantum-x.pdf','https://www.foamtecintlwcc.com/wp-content/uploads/2023/02/implant-quantum-x.pdf','ubuntu-24.04'],
  'kla-arizona-p15':['https://mfc.arizona.edu/sites/default/files/2025-09/Tencor-Profilometer-SOP-MFC.pdf','https://nfc.arizona.edu/sites/default/files/2025-09/Tencor-Profilometer-SOP-MFC.pdf','ubuntu-24.04'],
  'rit-asml':['https://nano-fab.git-pages.rit.edu/lab-user-information/Manuals/ASML_PAS_5500_Operations_Manual.pdf','https://nano-fab.git-pages.rit.edu/lab-user-information/Manuals/ASML_PAS_5500_Operations_Manual.pdf','windows-latest'],
  'amat-p5000-rit-teos':['https://nano-fab.git-pages.rit.edu/lab-user-information/Manuals/P5000_Chamber_A_TEOS.pdf','https://nano-fab.git-pages.rit.edu/lab-user-information/Manuals/P5000_Chamber_A_TEOS.pdf','windows-latest'],
 }[row.id];
 need(exact&&exact[0]===route.original&&exact[1]===route.direct&&exact[2]===route.runner);
 return {...row,sourceUrl:route.direct};
}
