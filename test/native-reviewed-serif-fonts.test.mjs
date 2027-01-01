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
 const scope=resolveReviewedSerifScope(manifest,registry,H);assert.ok(scope);
 // The historical font assets have a fixed custody set, not a fixed limit
 // on how many current source-backed translation groups may be added.
 assert.equal(scope.active.length+scope.retired.length,manifest.records.length);
 for(const r of scope.active)assert.equal(reviewedSerifCurrentTargetRoute(scope,r),'reviewed-subset');
 for(const {previous,current} of scope.retired){assert.equal(reviewedSerifCurrentTargetRoute(scope,previous),null);assert.equal(reviewedSerifCurrentTargetRoute(scope,current),'generic-authored-rendering-required');}
 const currentUnreviewed=scope.unreviewed.map(r=>[r.sourceSHA,r.targetSHA]).sort();
 // Two new Fo27 complete operations have actual exact source members;
 // verify the semantic relation and generic route, never freeze a count.
 const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url)));
 const edition='9c0cd91bef50a834fa9d6a4d501840527ef10d81ce1041571d9ec88535e9c784',page=pack.find(r=>r.rawSHA===edition).nativeSkeleton[5];
 for(const members of [[5,6],[11,12]]){
  const source=members.map(i=>page.units[i].orig).join(' '),r=scope.unreviewed.find(r=>r.edition===edition&&r.page===6&&r.sourceSHA===H(source));
  assert.ok(r);assert.deepEqual(r.members,members);
  const g=registry.pages.find(p=>p.edition===edition&&p.page===6).groups.find(g=>g.sourceSHA===r.sourceSHA);
  assert.equal(H(g.target),r.targetSHA);
  if(members[0]===5){assert.match(source,/replace container with fresh DI water/);assert.match(g.target,/更換為新的去離子水/);}
  else{assert.match(source,/CRITICAL TO FOLLOW.*IN ITS ENTIRETY/);assert.match(g.target,/務必完整遵循/);assert.match(g.target,/機台復機效益/);}
  assert.equal(reviewedSerifCurrentTargetRoute(scope,r),'generic-authored-rendering-required');
 }
 const historicalUnreviewed=[
 ['db98199da8c2c3117e3ae156af27980001427025a3bfc19294775dede7a03ce6','f98107532e7d1d6465d3537cf1b918e2d2f8ae8968637bd760af178b55549cd9'],
 ['22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b','8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592'],
 ['be328782f6eca75621cc8e581e97ac4519f493ac39aeb9f3daa0e3338d225107','7072113a08291748617c1c60d1395afdaf1a374c320b67938766f2fdaaad4a26'],
 ['6ad1c5df23ae257c3e63f497b1cf43c4e4c290d3fe6a67e2815eb82f7eb459de','32ef18243095f3fae1677daf260db7ffe015eb740c4dd40f7e0e4783d9739e74']
 ].sort();assert.ok(historicalUnreviewed.every(r=>currentUnreviewed.some(q=>JSON.stringify(q)===JSON.stringify(r))));assert.ok(scope.unreviewed.every(r=>reviewedSerifCurrentTargetRoute(scope,r)==='generic-authored-rendering-required'));
 const {previous,current}=scope.retired.find(r=>r.previous.targetSHA==='f0327c852cbfa03d387d3238a6ff45fa237427ffd187974c3703f43cf57d415a');assert.equal(previous.sourceSHA,current.sourceSHA);assert.equal(previous.targetSHA,'f0327c852cbfa03d387d3238a6ff45fa237427ffd187974c3703f43cf57d415a');assert.equal(current.targetSHA,'931bfa4a1e6435f67b5b4e3d9e194ec14c48d53db16c67ae402f06c795985cf0');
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

test('hosted read-only Serif font probe is source-exact, isolated from paint graph and matches production binary witness',async()=>{
 const {buildHostedNativeFontProbe}=await import('./hosted-native-font-probe.mjs'),{runInNewContext}=await import('node:vm');
 const source=await buildHostedNativeFontProbe(),context={crypto,atob,btoa,Uint8Array,TextDecoder,TextEncoder};
 runInNewContext(source,context);const inspect=context.nativeLazyTestProbe.inspectNativeReviewedSerifAssets;
 assert.equal(typeof context.nativeLazyTestProbe.ensureHostedNativeAsset,'function');
 const {nodes,doc}=await fixture();const expected=await inspectNativeReviewedSerifAssets(doc);
 assert.ok(expected?.faces.length===2);assert.deepEqual(JSON.parse(JSON.stringify(await inspect(doc))),expected);
 const check=async()=>{assert.equal(await inspectNativeReviewedSerifAssets(doc),null);assert.equal(await inspect(doc),null);};
 const first=nodes[0],a=first.a;
 for(const [key,invalid] of [['data-native-serif-alias','foreign'],['data-native-serif-weight','700'],['data-native-serif-scope','0'.repeat(64)],['data-native-serif-sha','1'.repeat(64)],['data-native-serif-bytes','0']]){
  const prior=a[key];a[key]=invalid;await check();a[key]=prior;
 }
 const prior=first.firstChild.data;first.firstChild.data=prior.slice(0,100)+(prior[100]==='A'?'B':'A')+prior.slice(101);await check();first.firstChild.data=prior;
 nodes.push(first);await check();nodes.pop();
 assert.deepEqual(JSON.parse(JSON.stringify(await inspect(doc))),expected);
});
