import test from 'node:test';
import assert from 'node:assert/strict';
import {boundedSourceSHA256 as sha} from '../src/bounded-source-sha.mjs';
import {searchPublicCatalog,applyCatalogFacts} from '../src/public-catalog.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {lateVerifiedKitDraftPlan,kitCatalogueCurrentForHistory} from '../src/late-catalogue-kit-draft.mjs';
import {changeLocalObservedDraft} from '../src/online-draft-memory.mjs';
const sku='HT4500-DM2',source=sku+' Maintenance Kit',ordinary='Part Number: '+sku,oldTarget=sku+' 維護套件',edition='a'.repeat(64),scope='fab:amat-p5000-pecvd',profile='fab',context='b'.repeat(64);
const url='https://www.foamtecintlwcc.com/product/ht4500-dm2/';
const product={id:3106,title:{rendered:sku},link:url,content:{protected:false,rendered:'<p>ScrubDISK® Maintenance Kit</p><p>(5) HT4528DC3 | 280 Diamond Grit ScrubDISK®<br />(10) HT4536DC3 | 360 Diamond Grit ScrubDISK®</p>'}};
const fetcher=async u=>new Response(JSON.stringify(new URL(u).pathname.endsWith('/search')?[{id:3106,title:sku,url,subtype:'product'}]:product),{headers:{'content-type':'application/json'}});
const sections=[{lines:['Foamtec International',source,ordinary,'Unrelated'],result:['豐美國際',oldTarget,'料號：'+sku,'其他'],unresolved:[false,false,false,false]}];
const row={kind:'local-observed-v1',key:sha(JSON.stringify(['local-observed-draft-slot-v1',context,scope,profile,'body',source])),context,scope,profile,area:'body',sourceOnly:true,status:'draft',source,target:oldTarget,sourceSHA:sha(source),targetSHA:sha(oldTarget),observedTargetSHA:sha(oldTarget),edition,occurrence:{page:1,ordinal:1,outputOrdinal:1},origin:'model',quality:'screen-clear'};
async function args(extra={}){const hit=await searchPublicCatalog({sku,approved:true},fetcher),after=applyCatalogFacts(new Map(),[{units:sections[0].lines.map(text=>({text}))}],[hit]);const terms=resolveScopedLexicalTerms({defaults:new Map(),current:new Map(),catalogue:after,reviewed:new Map()}).terms;return {sections,before:new Map(),after,terms,records:[row],edition,scope,profile,...extra};}
test('late verified kit repair targets one exact current unapproved local model row; durable draft keeps original observation',async()=>{
 const a=await args(),plan=await lateVerifiedKitDraftPlan(a);assert.equal(plan.length,1);assert.equal(plan[0].unit,1);assert.equal(plan[0].target,'研磨盤保養套組（'+sku+'）');
 const next=await changeLocalObservedDraft([row],{key:row.key,expectedTarget:oldTarget,action:'edit',target:plan[0].target,terms:a.terms});
 assert.equal(next[0].status,'draft');assert.equal(next[0].observedTargetSHA,row.observedTargetSHA);assert.equal(next[0].target,plan[0].target);
 const current=[{...sections[0],result:['豐美國際',plan[0].target,'料號：'+sku,'其他']}];
 assert(kitCatalogueCurrentForHistory({...a,sections:current,images:[]}));
 assert(!kitCatalogueCurrentForHistory({...a,sections,images:[]}));
 assert(!kitCatalogueCurrentForHistory({...a,sections:current,images:[{lines:[sku+' label']}]}));
});
test('late catalogue cannot overwrite user edit, changed source, foreign scope, false provenance, or already verified/resolved non-generic reading',async()=>{
 const a=await args();for(const patch of [{records:[]},{records:[{...row,origin:'edited'}]},{records:[{...row,edition:'f'.repeat(64)}]},{records:[{...row,scope:'fab:other'}]},{records:[{...row,targetSHA:'f'.repeat(64)}]},{blocked:()=>true},{sections:[{...sections[0],result:['豐美國際','人工核對 '+sku,'料號：'+sku,'其他']}]},{before:a.after}])assert.deepEqual(await lateVerifiedKitDraftPlan({...a,...patch}),[]);
});
