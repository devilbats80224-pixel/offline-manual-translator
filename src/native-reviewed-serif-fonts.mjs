import {hasHostedSharedRuntime,ensureHostedNativeAsset} from './hosted-shared-runtime.mjs';
import manifest from './native-reviewed-serif-fonts.json' with {type:'json'};
import registry from './reviewed-complete-native-source-groups.json' with {type:'json'};
import {resolveReviewedSerifScope,reviewedSerifCurrentTargetRoute} from './native-reviewed-serif-scope.mjs';
import {reviewedCompleteGroupEmphasisCurrent} from './native-paragraph-physical-source.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
const roles=Object.freeze(['Regular','Bold']),schema='reviewed-native-serif-v1';
const selector='script[data-native-serif-font]',sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const activeScope=resolveReviewedSerifScope(manifest,registry,boundedSourceSHA256),scopeValid=!!activeScope;
export function reviewedNativeSerifRoute(emphasis){return reviewedCompleteGroupEmphasisCurrent(emphasis)&&scopeValid?reviewedSerifCurrentTargetRoute(activeScope,emphasis):null;}
const approved=e=>reviewedNativeSerifRoute(e)==='reviewed-subset';
function projectNodes(doc){
 const nodes=Array.from(doc.querySelectorAll(selector));if(nodes.length!==2)return null;
 const out=[];
 for(let i=0;i<roles.length;i++){
  const role=roles[i],pin=manifest.faces[role],node=nodes[i];
  if(node.tagName!=='SCRIPT'||node.getAttribute('type')!=='application/octet-stream'||node.getAttribute('data-native-serif-font')!==role||node.getAttribute('data-native-serif-version')!==schema||node.getAttribute('data-native-serif-scope')!==manifest.scopeSHA||node.getAttribute('data-native-serif-alias')!==pin.alias||node.getAttribute('data-native-serif-weight')!==pin.weight||node.getAttribute('data-native-serif-sha')!==pin.sha||node.getAttribute('data-native-serif-bytes')!==String(pin.bytes)||node.hasAttribute('data-resource')||node.hasAttribute('data-ocr')||node.hasAttribute('src'))return null;
  const text=node.textContent;if(typeof text!=='string'||text.length!==Math.ceil(pin.bytes/3)*4||!(/^[A-Za-z0-9+/]+={0,2}$/u.test(text)))return null;
  const textNode=node.firstChild;if(!textNode||node.childNodes.length!==1||textNode.nodeType!==3||textNode.data!==text)return null;
  out.push({node,text,textNode,role,pin});
 }
 return out;
}
function nodesCurrent(doc,projected){
 const now=Array.from(doc.querySelectorAll(selector));return now.length===projected.length&&projected.every(({node,text,textNode,role,pin},i)=>now[i]===node&&node.firstChild===textNode&&node.childNodes.length===1&&textNode.data===text&&node.getAttribute('type')==='application/octet-stream'&&node.getAttribute('data-native-serif-font')===role&&node.getAttribute('data-native-serif-version')===schema&&node.getAttribute('data-native-serif-scope')===manifest.scopeSHA&&node.getAttribute('data-native-serif-alias')===pin.alias&&node.getAttribute('data-native-serif-weight')===pin.weight&&node.getAttribute('data-native-serif-sha')===pin.sha&&node.getAttribute('data-native-serif-bytes')===String(pin.bytes)&&!node.hasAttribute('data-resource')&&!node.hasAttribute('data-ocr')&&!node.hasAttribute('src'));
}
async function decoded(assets,current){
 const result=[];
 for(const {role,pin,text} of assets){
  if(!current())return null;
  const bytes=Uint8Array.from(atob(text),c=>c.charCodeAt(0));
  if(bytes.length!==pin.bytes||bytes[0]!==79||bytes[1]!==84||bytes[2]!==84||bytes[3]!==79||await sha(bytes)!==pin.sha||!current())return null;
  result.push({role,pin,bytes});
 }
 return result;
}
// Read-only package witness. It never installs a font or grants source,
// physical, semantic or Save authority.
export async function inspectNativeReviewedSerifAssets(doc=globalThis.document){
 try{if(!scopeValid)return null;const assets=projectNodes(doc);if(!assets)return null;const value=await decoded(assets,()=>nodesCurrent(doc,assets));return value?Object.freeze({schema,scopeSHA:manifest.scopeSHA,activeScopeSHA:activeScope.activeScopeSHA,activeRecords:activeScope.active.length,retiredRecords:activeScope.retired.length,faces:Object.freeze(value.map(({role,pin})=>Object.freeze({role,alias:pin.alias,weight:pin.weight,sha:pin.sha,bytes:pin.bytes,originalSHA:pin.originalSHA}))),sourceOnly:true,paintAuthority:false}):null;}catch{return null;}
}
const reserved=new WeakSet();
export async function acquireReviewedNativeSerifFonts({emphases,current,signal}={}){
 const doc=globalThis.document;let assets,observer,valid=true,released=false,owned=[],holding=false,releaseError=null;
 const release=()=>{
  if(released){if(releaseError)throw releaseError;return true;}released=true;valid=false;let first=null;try{observer?.disconnect();}catch(e){first=e;}
  for(const {face} of owned){try{if(doc.fonts.has(face)&&!doc.fonts.delete(face))throw Error('native Serif release held');}catch(e){first??=e;}}
  owned=[];if(holding)reserved.delete(doc);if(first){releaseError=first;throw first;}return true;
 };
 const intersects=(n,a)=>n===a||n?.contains?.(a)||a?.contains?.(n);
 const changed=records=>records.some(m=>assets.some(({node})=>intersects(m.target,node)&&m.type!=='childList'||m.type==='childList'&&(node.contains(m.target)||[...m.addedNodes,...m.removedNodes].some(n=>intersects(n,node)))));
 const live=()=>{
  if(!valid||released)return false;
  try{
   if(signal?.aborted||current()!==true||!emphases.every(approved)||changed(observer.takeRecords())||!nodesCurrent(doc,assets))return valid=false;
   // The current callback and source checks may perform observable DOM
   // changes; check exact ownership again before returning an alias.
   for(const role of roles){const pin=manifest.faces[role],matches=[...doc.fonts].filter(f=>f.family===pin.alias),ours=owned.find(r=>r.role===role);
    if(ours?matches.length!==1||matches[0]!==ours.face||!doc.fonts.has(ours.face)||ours.face.status!=='loaded'||ours.face.weight!==pin.weight||ours.face.style!=='normal':matches.length!==0)return valid=false;}
   return valid=!changed(observer.takeRecords())&&nodesCurrent(doc,assets)&&!signal?.aborted;
  }catch{return valid=false;}
 };
 try{
  if(!scopeValid||!doc?.fonts||!Array.isArray(emphases)||!emphases.length||emphases.length>4||typeof current!=='function'||signal?.aborted||reserved.has(doc))return null;
  emphases=Object.freeze(emphases.slice());if(new Set(emphases).size!==emphases.length||!emphases.every(approved))return null;
  if(hasHostedSharedRuntime()&&!doc.querySelectorAll(selector).length){
   if(!await ensureHostedNativeAsset('native-fonts')||signal?.aborted||current()!==true||reserved.has(doc))return null;
  }
  assets=projectNodes(doc);if(!assets)return null;
  reserved.add(doc);holding=true;observer=new MutationObserver(records=>{if(changed(records))valid=false;});
  observer.observe(doc.documentElement,{subtree:true,childList:true,characterData:true,attributes:true});
  if(!live())return release()&&null;
  const values=await decoded(assets,live);if(!values||!live())return release()&&null;
  for(const {role,pin,bytes} of values){
   if(!live())return release()&&null;
   const face=new FontFace(pin.alias,bytes.buffer,{weight:pin.weight,style:'normal'});await face.load();
   if(!live()||face.family!==pin.alias||face.status!=='loaded'||face.weight!==pin.weight||face.style!=='normal')return release()&&null;
   owned.push({role,face});doc.fonts.add(face);
   if(!live())return release()&&null;
  }
  const leaseCurrent=()=>{if(live())return true;release();return false;};
  return Object.freeze({schema,scopeSHA:manifest.scopeSHA,sourceOnly:true,paintAuthority:false,physicalAcceptance:'held',fontAuthority:false,current:leaseCurrent,
   alias(role){return roles.includes(role)&&leaseCurrent()?manifest.faces[role].alias:null;},release});
 }catch(e){release();return null;}
}
