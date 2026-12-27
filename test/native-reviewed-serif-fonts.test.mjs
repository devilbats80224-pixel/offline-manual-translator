import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import manifest from '../src/native-reviewed-serif-fonts.json' with {type:'json'};
import {inspectNativeReviewedSerifAssets,acquireReviewedNativeSerifFonts} from '../src/native-reviewed-serif-fonts.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
async function fixture(){
 const nodes=[];
 for(const role of ['Regular','Bold']){
  const r=manifest.faces[role],bytes=await readFile(new URL('../assets/native-reviewed-serif-'+role.toLowerCase()+'.otf',import.meta.url));
  assert.equal(H(bytes),r.sha);assert.equal(bytes.length,r.bytes);
  const a={'type':'application/octet-stream','data-native-serif-font':role,'data-native-serif-version':manifest.schema,'data-native-serif-scope':manifest.scopeSHA,'data-native-serif-alias':r.alias,'data-native-serif-weight':r.weight,'data-native-serif-sha':r.sha,'data-native-serif-bytes':String(r.bytes)};
  const child={nodeType:3,data:bytes.toString('base64')};
  nodes.push({a,tagName:'SCRIPT',firstChild:child,childNodes:[child],get textContent(){return child.data;},getAttribute:k=>a[k]??null,hasAttribute:k=>Object.hasOwn(a,k)});
 }
 return {nodes,doc:{querySelectorAll:()=>nodes}};
}
test('exact reviewed Serif package is separately identified and actual binary custody holds',async()=>{
 const {nodes,doc}=await fixture(),proof=await inspectNativeReviewedSerifAssets(doc);assert.ok(proof);assert.equal(proof.paintAuthority,false);assert.equal(proof.faces.length,2);
 const r=nodes[0],key='data-native-serif-alias',old=r.a[key];r.a[key]='foreign';assert.equal(await inspectNativeReviewedSerifAssets(doc),null);r.a[key]=old;
 const weight='data-native-serif-weight';r.a[weight]='700';assert.equal(await inspectNativeReviewedSerifAssets(doc),null);r.a[weight]='400';
 const role='data-native-serif-font';r.a[role]='Bold';assert.equal(await inspectNativeReviewedSerifAssets(doc),null);r.a[role]='Regular';
 r.a['data-resource']='foreign';assert.equal(await inspectNativeReviewedSerifAssets(doc),null);delete r.a['data-resource'];
 const orig=r.firstChild.data;r.firstChild.data=orig.slice(0,100)+(orig[100]==='A'?'B':'A')+orig.slice(101);assert.equal(await inspectNativeReviewedSerifAssets(doc),null);r.firstChild.data=orig;
 nodes.push(r);assert.equal(await inspectNativeReviewedSerifAssets(doc),null);nodes.pop();assert.ok(await inspectNativeReviewedSerifAssets(doc));
 assert.equal(await acquireReviewedNativeSerifFonts({emphases:[Object.freeze(manifest.records[0])],current:()=>true}),null,'unbranded source cannot load fonts');
});
