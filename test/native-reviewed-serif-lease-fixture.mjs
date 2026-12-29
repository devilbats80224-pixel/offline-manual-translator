// Actual original group supplies the private branded emphasis; only browser
// plumbing is synthetic here. Hosted Chromium separately exercises real fonts.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import manifest from '../src/native-reviewed-serif-fonts.json' with {type:'json'};
import {acquireReviewedNativeSerifFonts} from '../src/native-reviewed-serif-fonts.mjs';
export async function verifyReviewedSerifLeaseLifecycle(emphasis,hostAcquire){
 const old={document:globalThis.document,FontFace:globalThis.FontFace,MutationObserver:globalThis.MutationObserver},nodes=[],fonts=new Set(),pending=[];
 let failBold=false,called=0;
 for(const role of ['Regular','Bold']){
  const r=manifest.faces[role],bytes=await readFile(new URL('../assets/native-reviewed-serif-'+role.toLowerCase()+'.otf',import.meta.url)),a={'type':'application/octet-stream','data-native-serif-font':role,'data-native-serif-version':manifest.schema,'data-native-serif-scope':manifest.scopeSHA,'data-native-serif-alias':r.alias,'data-native-serif-weight':r.weight,'data-native-serif-sha':r.sha,'data-native-serif-bytes':String(r.bytes)};
  const child={nodeType:3,data:bytes.toString('base64')},node={a,tagName:'SCRIPT',firstChild:child,childNodes:[child],get textContent(){return child.data;},getAttribute:k=>a[k]??null,hasAttribute:k=>Object.hasOwn(a,k),contains:n=>n===child};
  nodes.push(node);
 }
 const doc={documentElement:{},fonts,querySelectorAll:()=>nodes};
 const Face=class{constructor(family,bytes,{weight,style}){called++;this.family=family;this.weight=weight;this.style=style;this.status='unloaded';}async load(){if(failBold&&this.weight==='700')throw Error('injected face load failure');this.status='loaded';return this;}};
 let live=true;
 try{
  Object.assign(globalThis,{document:doc,FontFace:Face,MutationObserver:class{observe(){}disconnect(){}takeRecords(){return pending.splice(0);}}});
  const acquire=()=>hostAcquire(()=>live);
  assert.equal(await acquireReviewedNativeSerifFonts({emphases:[{}],current:()=>true}),null);assert.equal(called,0);
  const foreign={family:manifest.faces.Regular.alias};fonts.add(foreign);assert.equal(await acquire(),null);assert.equal(fonts.has(foreign),true);fonts.delete(foreign);assert.equal(called,0);
  failBold=true;assert.equal(await acquire(),null);assert.equal(fonts.size,0);failBold=false;
  const lease=await acquire();assert.ok(lease?.current());assert.equal(lease.paintAuthority,false);assert.equal(lease.fontAuthority,false);assert.equal(lease.alias('Regular'),manifest.faces.Regular.alias);assert.equal(lease.alias('Bold'),manifest.faces.Bold.alias);assert.equal(lease.alias('foreign'),null);
  assert.equal(await acquire(),null);assert.equal(fonts.size,2);
  // Restored attribute bytes still cannot revive an observed mutation.
  const key='data-native-serif-weight',node=nodes[0],prior=node.a[key];node.a[key]='700';node.a[key]=prior;pending.push({type:'attributes',target:node});
  assert.equal(lease.current(),false);assert.equal(fonts.size,0);assert.equal(lease.current(),false);
  const next=await acquire();assert.ok(next?.current());live=false;assert.equal(next.current(),false);live=true;assert.equal(next.current(),false);assert.equal(fonts.size,0);
  const last=await acquire();assert.ok(last?.current());assert.equal(last.release(),true);assert.equal(last.release(),true);assert.equal(fonts.size,0);assert.equal(last.alias('Regular'),null);
 }finally{Object.assign(globalThis,old);}
}
