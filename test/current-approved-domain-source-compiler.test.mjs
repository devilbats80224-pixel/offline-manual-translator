import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import docs from '../src/public-draft-result-pack.json' with {type:'json'};
import pack from '../src/reviewed-accepted-page-associations.json' with {type:'json'};
import positive from '../src/positive-approved-semantic-reference-index.json' with {type:'json'};
import {readAcceptedPageAssociation,readPositiveApprovedSense,compileCurrentApprovedDomainSource} from '../src/reviewed-accepted-page-associations.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),bits=Buffer.from(positive.eligibleBits,'base64'),eligible=i=>!!(bits[i>>3]&(1<<(i%8))),dBy=new Map(docs.map(d=>[d.rawSHA,d])),cache=new Map();
function sourceRows(d,page,kind){const k=[d.rawSHA,page,kind].join(':');if(cache.has(k))return cache.get(k);const native=d.nativeSkeleton?.[page-1]?.units?.map(u=>u.orig)??[],body=d.body?.[page-1]?.lines??[],image=d.images?.[page-1]?.lines??[];let hits=kind==='image'?image:kind==='body'?[...native,...body]:[];if(kind==='body-group')for(let i=0;i<native.length;i++)for(let j=i+1;j<native.length;j++)hits.push(native.slice(i,j+1).join(' '));const r=new Map(hits.filter(s=>typeof s==='string').map(s=>[H(s),s]));cache.set(k,r);return r;}
test('every available exact current approved source scope has its one canonical relation before any legacy grammar, from actual installed approved origins',()=>{
 let count=0;const mismatched=[];
 for(const [i,pair] of pack.pairs.entries()){if(!eligible(i))continue;for(const o of pair.origins){const d=dBy.get(o.edition);if(!d)continue;const source=sourceRows(d,o.page,o.kind).get(pair.sourceSHA);if(!source)continue;const a=readAcceptedPageAssociation({...o,source}),b=readPositiveApprovedSense(source,o);count++;if(!a||b?.targetSHA!==a.targetSHA){mismatched.push({pairOrdinal:i,edition:o.edition,page:o.page,sourceSHA:pair.sourceSHA,reason:'current-approved-source-missing'});continue;}
 const lines=o.kind==='image'?(d.images[o.page-1]?.lines??[]):d.nativeSkeleton[o.page-1].units.map(u=>u.orig),ctx={documentDigest:o.edition,sourcePage:o.page,sourceKind:o.kind};
 if(readApprovedDomainRelation(source,lines,ctx)!==a.translation)mismatched.push({pairOrdinal:i,edition:o.edition,page:o.page,sourceSHA:pair.sourceSHA});
 }}
 assert.ok(count>0);assert.deepEqual(mismatched,[]);
});
test('current exact source authority never rebinds to a foreign page/edition or overrides explicit local custom terms',()=>{
 const p=pack.pairs[815],o=p.origins[0],d=dBy.get(o.edition),source=d.nativeSkeleton[o.page-1].units[5].orig,lines=d.nativeSkeleton[o.page-1].units.map(u=>u.orig),ctx={documentDigest:o.edition,sourcePage:o.page,sourceKind:o.kind};const current=readAcceptedPageAssociation({...o,source});assert.ok(current);
 assert.equal(readApprovedDomainRelation(source,lines,ctx),current.translation);
 assert.equal(readApprovedDomainRelation(source,lines,{...ctx,activeSourceUserOverride:true}),null);
 // No authoritative origin can be fabricated by a changed page or original.
 const foreign=readAcceptedPageAssociation({edition:'f'.repeat(64),page:o.page,kind:o.kind,source});assert.equal(foreign,null);assert.equal(compileCurrentApprovedDomainSource(source,{edition:'f'.repeat(64),page:o.page,kind:o.kind}),null);
});

test('direct publisher vocabulary no longer emits retired short Foamtec branding, while full legal company name remains distinct',()=>{
 const phrases=['Fig 1: Foamtec International products staged for source chamber clean','Fig 2: Foamtec International UltraSOLV® Sponge pre-wiping decel column.'];
 for(const source of phrases){const target=readApprovedDomainRelation(source,[source]);assert.ok(target?.includes('豐美國際'),source);assert.ok(!target.includes('豐美泰克國際'));}
 const p=pack.pairs[121],o=p.origins[0],d=dBy.get(o.edition),source=sourceRows(d,o.page,o.kind).get(p.sourceSHA),lines=d.nativeSkeleton[o.page-1].units.map(u=>u.orig),target=readApprovedDomainRelation(source,lines);assert.ok(target?.includes('豐美國際'));assert.ok(!target.includes('豐美泰克國際'));
});
