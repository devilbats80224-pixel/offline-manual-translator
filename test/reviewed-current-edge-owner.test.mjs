import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const source=readFileSync(new URL('../src/public-reconstructed-body-reading.mjs',import.meta.url),'utf8');
const H=s=>createHash('sha256').update(s).digest('hex');
const own=(x,k)=>{const d=x&&Object.getOwnPropertyDescriptor(x,k);return !!d&&Object.hasOwn(d,'value')};
function dense(a,m){return Array.isArray(a)&&a.length<=m&&Reflect.ownKeys(a).length===a.length+1&&a.every((_,i)=>own(a,String(i)))}
const finite=x=>Number.isFinite(x),equalRefs=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
const fixtures=new WeakMap(),nativeItemOwnershipForPage=x=>fixtures.get(x);
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i);return source.slice(i,j)};
const boundary=new Function('boundedSourceSHA256','own','dense','finite','equalRefs','nativeItemOwnershipForPage',take('function reviewedAdjacentBoundary(','export function captureReviewedAdjacentNativeBoundary(')+';return reviewedAdjacentBoundary;')(H,own,dense,finite,equalRefs,nativeItemOwnershipForPage);
function mk(text,indices=[0],lines=['abcd']){
 const prior={p:7},u={text,orig:text,boxes:[{x:1,y:2,w:3,h:4}]},section={p:8,view:{rotation:0},units:[u]},row={ordinal:0,sourceSHA:H(text),geometrySHA:H('geometry'),indices,role:'native-extraction-source-items-only',lineItemSHAs:lines};
 fixtures.set(section,{rows:[row]});const sections=[];sections[6]=prior;sections[7]=section;
 const pin={page:8,firstSourceSHA:H(text),firstOwnerSHA:H(JSON.stringify([0,row.sourceSHA,row.geometrySHA,row.indices,row.role,[1]])),nativeSHA:H(JSON.stringify([8,0,[[text,text,[[1,2,3,4,false]]]]])),ownerProof:'single-native-line-v2',stop:'separate-page-header-v1'};
 return {pin,s:{p:7,section:prior},sections,section,row};
}
test('existing reviewed page edge accepts exact independently bound single-line header, not continuation, and preserves older owner proof',()=>{
 let f=mk('www.example.test');
 const bound=boundary(f.pin,f.s,f.sections,1);assert.equal(bound(),true);
 f.section.units[0].text='foreign';assert.equal(bound(),false);
 f.section.units[0].text='www.example.test';assert.equal(bound(),false);
 f=mk('continued action');assert.equal(boundary(f.pin,f.s,f.sections,1)(),false);
 f=mk('www.example.test',[0,1],['a','b']);assert.equal(boundary(f.pin,f.s,f.sections,1)(),false);
 f=mk('www.example.test');delete f.pin.ownerProof;f.pin.firstOwnerSHA=H(JSON.stringify([0,f.row.sourceSHA,f.row.geometrySHA,f.row.indices,f.row.role]));assert.equal(boundary(f.pin,f.s,f.sections,1),null);
 f=mk('www.example.test');f.pin.firstOwnerSHA=H('foreign-owner');assert.equal(boundary(f.pin,f.s,f.sections,1)(),false);
 f=mk('www.example.test');delete f.pin.ownerProof;delete f.pin.stop;f.pin.firstOwnerSHA=H(JSON.stringify([0,f.row.sourceSHA,f.row.geometrySHA,f.row.indices,f.row.role]));
 assert.equal(boundary(f.pin,f.s,f.sections,1)(),true);
});
test('only exact reviewed complete edge with same source document scope receives existing semantic-complete role',()=>{
 const role=new Function('own','dense',take('function reviewedCompleteEdgeSemanticScope(','function reviewedDocumentTerminalBoundary(')+';return reviewedCompleteEdgeSemanticScope;')(own,dense);
 const edition='a'.repeat(64),q={edgeCompleteRole:{kind:'reviewed-complete-imperative-v1',scope:'fab:document-'+edition},rows:[{},{}],nextBoundary:{stop:'separate-page-header-v1',ownerProof:'single-native-line-v2'}};
 assert.equal(role(q,edition),'fab:document-'+edition);
 assert.equal(role(q,'b'.repeat(64)),null);assert.equal(role({...q,nextBoundary:{stop:'continuation'}},edition),null);assert.equal(role({...q,nextBoundary:{stop:'separate-page-header-v1'}},edition),null);
 assert.equal(role({...q,atomicSemanticRole:{}},edition),null);assert.equal(role({...q,beforeProvider:{}},edition),null);
 assert.equal(role({...q,rows:[{}]},edition),null);
 assert.match(source,/atomic\|\|edgeScope\|\|captionScope\?\{atomicSemanticScope:atomic\?q\.atomicSemanticRole\.scope:edgeScope\?\?captionScope\}/u);
});

test('reviewed document terminal is the actual last source page, not a missing or foreign following page',()=>{
 const boundary=new Function('own','dense',take('function reviewedDocumentTerminalBoundary(','function reviewedTypedCaptionScope(')+';return reviewedDocumentTerminalBoundary;')(own,dense);
 const edition='a'.repeat(64),section={p:3},s={p:3,section},g={edition,page:3,pageCount:3},sections=[{p:1},{p:2},section];
 const q={documentTerminalRole:{kind:'reviewed-complete-document-terminal-v1',scope:'fab:document-'+edition},nextSHA:null,rows:[{}],singleMemberMainRole:'numbered-complete-v1'};
 let guard=boundary(q,g,s,sections);assert.equal(guard(),true);
 sections.push({p:4});assert.equal(guard(),false);sections.pop();assert.equal(guard(),false);
 assert.equal(boundary(q,{...g,pageCount:4},s,sections),null);assert.equal(boundary(q,g,s,[{p:1},{p:2},{p:3}]),null);
 assert.equal(boundary({...q,nextBoundary:{}},g,s,sections),null);assert.equal(boundary({...q,nextSHA:'foreign'},g,s,sections),null);
 assert.equal(boundary({...q,documentTerminalRole:{...q.documentTerminalRole,scope:'fab:document-foreign'}},g,s,sections),null);
 assert.equal(boundary({...q,edgeCompleteRole:{}},g,s,sections),null);
 assert.equal(boundary({...q,singleMemberMainRole:undefined},g,s,sections),null);assert.equal(boundary({...q,singletonBeforeProvider:{}},g,s,sections),null);assert.equal(boundary({...q,rows:[{},{}]},g,s,sections),null);
});
