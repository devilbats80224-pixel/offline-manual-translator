import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import manifest from '../src/native-reviewed-serif-fonts.json' with {type:'json'};
import registry from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
import {resolveReviewedSerifScope,reviewedSerifCurrentTargetRoute} from '../src/native-reviewed-serif-scope.mjs';
import {verifiedPackagerSerifIdentity,packagerFixtureRead} from './packager-serif-identity-fixture.mjs';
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

test('historical subset stays immutable; exact current approved target changes retire old route without blocking packager',async()=>{
 const scope=resolveReviewedSerifScope(manifest,registry,H);assert.ok(scope);assert.equal(scope.active.length,41);assert.equal(scope.retired.length,1);assert.equal(scope.unreviewed.length,2);
 const {previous,current}=scope.retired[0];assert.equal(previous.sourceSHA,current.sourceSHA);assert.equal(previous.targetSHA,'f0327c852cbfa03d387d3238a6ff45fa237427ffd187974c3703f43cf57d415a');assert.equal(current.targetSHA,'931bfa4a1e6435f67b5b4e3d9e194ec14c48d53db16c67ae402f06c795985cf0');
 assert.equal(reviewedSerifCurrentTargetRoute(scope,previous),null);assert.equal(reviewedSerifCurrentTargetRoute(scope,current),'generic-authored-rendering-required');assert.equal(reviewedSerifCurrentTargetRoute(scope,scope.active[0]),'reviewed-subset');
 const altered=structuredClone(registry),g=altered.pages.flatMap(p=>p.groups).find(g=>g.sourceSHA===current.sourceSHA);g.target+='錯';assert.equal(resolveReviewedSerifScope(manifest,altered,H),null);
 const packager=await readFile(new URL('../build.mjs',import.meta.url),'utf8');const pkg=await verifiedPackagerSerifIdentity(packager,packagerFixtureRead({}));assert.equal(pkg.scopeSHA,manifest.scopeSHA);assert.equal(pkg.records.length,42);
 // Actual pinned subset cmap format4: requested new target's 註 has no
 // glyph in either historical face. Never let browser fallback masquerade
 // as the independently signed subset; current generic route stays held.
 const hasGlyph=(font,code)=>{const n=font.readUInt16BE(4);let cmap=0;for(let i=0;i<n;i++){const a=12+16*i;if(font.toString('ascii',a,a+4)==='cmap')cmap=font.readUInt32BE(a+8);}if(!cmap)return false;
 for(let i=0;i<font.readUInt16BE(cmap+2);i++){const p=cmap+4+8*i,o=cmap+font.readUInt32BE(p+4);if(font.readUInt16BE(o)!==4)continue;const seg=font.readUInt16BE(o+6)/2,end=o+14,start=end+2*seg+2,delta=start+2*seg,range=delta+2*seg;
 for(let j=0;j<seg;j++){const a=font.readUInt16BE(start+j*2),z=font.readUInt16BE(end+j*2);if(code<a||code>z)continue;const r=font.readUInt16BE(range+j*2),d=font.readUInt16BE(delta+j*2);if(!r){if((code+d)&65535)return true;}else{const v=font.readUInt16BE(range+j*2+r+2*(code-a));if(v&&((v+d)&65535))return true;}}}return false;};
 for(const role of ['Regular','Bold']){const font=await readFile(new URL('../assets/native-reviewed-serif-'+role.toLowerCase()+'.otf',import.meta.url));assert.equal(H(font),manifest.faces[role].sha);assert.equal(hasGlyph(font,'備'.codePointAt(0)),true);assert.equal(hasGlyph(font,'註'.codePointAt(0)),false);}
});
