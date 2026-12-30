import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {searchPublicCatalog,applyCatalogFacts,renderablePublicRows,mergeVerifiedCatalog} from '../src/public-catalog.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
import {publicLearnedDTO} from '../src/public-portable-learning.mjs';
import {lateVerifiedTermPlan} from '../src/late-verified-term-plan.mjs';
import {reconstructedPrintedRoleScreen} from '../src/reconstructed-printed-role.mjs';
const host='https://www.foamtecintlwcc.com',sku='HT4500-DM2',link=host+'/product/ht4500-dm2/';
const header='ScrubDISK® Maintenance Kit';
// Public publisher page shows this exact identity and these actual components;
// this fixture controls response formatting, not a claim of live HTTP success.
const content='<p>'+header+'</p><p>(5) HT4528DC3 | 280 Diamond Grit ScrubDISK®<br />(10) HT4536DC3 | 360 Diamond Grit ScrubDISK®<br />(10) HT4513PDC3 | 1350 Diamond Grit ScrubDISK®<br />(5) HT4520PDC3 | 2000 Diamond Grit ScrubDISK®<br />(5) HT4515DC3 | 1500 Silicon Carbide Grit ScrubDISK®<br />(1) FT951 | Firm Handle ErgoSCRUB®<br />(10) HT4754 | UltraSOLV® Sponge<br />(5) HT5790S-25 | MiraWIPE® Wiper (125 Wipers)</p><p>Material: Vacuum Chamber Cleaning Kit</p>';
const product={id:991,title:{rendered:sku},link,content:{protected:false,rendered:content}};
const fetcher=(row=product)=>async url=>new Response(JSON.stringify(new URL(url).pathname.endsWith('/search')?[{id:991,title:sku,subtype:'product',url:link}]:row),{headers:{'content-type':'application/json'}});
const sections=(...text)=>[{units:text.map(text=>({text}))}];
function scoped(lines,records){const defaults=parseGlossary(defaultTerms('fab'));const catalogue=applyCatalogFacts(new Map(),sections(...lines),records);return {catalogue,terms:resolveScopedLexicalTerms({defaults,current:new Map(defaults),catalogue,reviewed:new Map()}).terms};}
test('official typed maintenance kit scope, source provenance and portable catalog persist exact identity without inventing grit',async()=>{
 const hit=await searchPublicCatalog({sku,approved:true},fetcher());assert.ok(hit);assert.equal(hit.kind,'KIT');assert.equal(hit.scope,'vacuum-chamber-cleaning');assert.equal(hit.source,link);assert.equal(hit.sourceSHA,createHash('sha256').update(content).digest('hex'));assert.match(hit.zh,/清潔.*套組/u);assert.equal(hit.grit,undefined);
 assert.deepEqual(publicLearnedDTO({catalog:[hit]}).catalog,[hit]);
 const {terms,catalogue}=scoped(['Foamtec International','HT4500-DM2 ScrubDISK Maintenance Kit'],[hit]);
 assert.equal(catalogue.get(sku.toLowerCase()),hit.zh+'（'+sku+'）');
 const source='HT4500-DM2 ScrubDISK Maintenance Kit';assert.deepEqual(lateVerifiedTermPlan([{lines:[source,source,'HT4500-DM2-X ScrubDISK Maintenance Kit'],unresolved:[true,false,true]}],new Map(),catalogue),[{section:0,unit:0,source}]);
 const draft=await renderText('HT4500-DM2 ScrubDISK Maintenance Kit',terms,()=>assert.fail('no provider'));assert.match(draft.text,/清潔.*套組/u);assert.match(draft.text,/HT4500-DM2/u);
 for(const lines of [[sku+' ScrubDISK Maintenance Kit'],['Foamtec International',sku+' ScrubPAD'],['Foamtec International',sku+'-X ScrubDISK Maintenance Kit']])assert.equal(scoped(lines,[hit]).catalogue.has(sku.toLowerCase()),false);
 assert.equal(renderablePublicRows([{...hit,sourceSHA:'0'.repeat(64)}]).length,0);
 assert.equal(renderablePublicRows([{...hit,source:'https://example.invalid/'}]).length,0);
 assert.equal(renderablePublicRows([{...hit,sku:'HT4500-DM2-X',source:host+'/product/ht4500-dm2-x/'}]).length,0);
 const noMaterial=await searchPublicCatalog({sku,approved:true},fetcher({...product,content:{protected:false,rendered:content.replace('<p>Material: Vacuum Chamber Cleaning Kit</p>','')}}));
 assert.equal(noMaterial.scope,'scrubdisk-maintenance');assert.doesNotMatch(noMaterial.zh,/真空腔室/u);
 assert.equal(await searchPublicCatalog({sku,approved:true},fetcher({...product,content:{protected:false,rendered:'<p>'+header+'</p>'}})),null,'unsupported kit without explicit components');
 assert.equal(await searchPublicCatalog({sku,approved:true},fetcher({...product,content:{protected:false,rendered:content+'<script>bad()</script>'}})),null);
});
test('printed Part Number field becomes Chinese with unchanged exact supplier ID, no provider or false usage',async()=>{
 const terms=parseGlossary(defaultTerms('fab'));const a=await renderText('Part Number: HT4500-DM2',terms,()=>assert.fail('no model needed'),{bodyPrintedRole:true});
 assert.equal(a.text,'料號：HT4500-DM2');assert.equal(a.untranslated,undefined);
 assert.equal(reconstructedPrintedRoleScreen('Part Number: HT4500-DM2','料號：HT4500-DM3').accepted,false);
 assert.equal(reconstructedPrintedRoleScreen('Serial Number: HT4500-DM2','料號：HT4500-DM2'),null);
});

test('explicit disk type rejects conflicting printed family and provenance, does not infer from SKU suffix',async()=>{
 const dsku='HT4513PDC3',source=host+'/product/'+dsku.toLowerCase()+'/',desc='<p>1350 Diamond Grit ScrubDISK®</p>';
 const row={id:992,link:source,title:{rendered:dsku},content:{protected:false,rendered:desc}};
 const request=async url=>new Response(JSON.stringify(new URL(url).pathname.endsWith('/search')?[{id:992,title:dsku,subtype:'product',url:source}]:row),{headers:{'content-type':'application/json'}});
 const hit=await searchPublicCatalog({sku:dsku,approved:true},request);assert.equal(hit.kind,'DISK');assert.equal(hit.zh,'1350 Grit 鑽石研磨盤');
 const {terms}=scoped(['Foamtec International',dsku+' ScrubDISK®'],[hit]);assert.match((await renderText(dsku+' ScrubDISK®',terms,()=>assert.fail('no provider'))).text,/研磨盤/u);
 assert.equal(scoped(['Foamtec International',dsku+' ScrubDISK®',dsku+' ScrubPAD'],[hit]).catalogue.has(dsku.toLowerCase()),false);
 assert.equal(renderablePublicRows([{...hit,kind:'PAD'}]).length,0); // typed evidence cannot be silently retagged
});

test('late accepted supplier result wakes exact current source once; previously verified rows and wrong source are not retried',async(t)=>{
 const {initPublicCatalog}=await import('../src/public-catalog-ui.mjs');
 const memory=new Map(),elements=new Map(),learned=[],requests=[];
 const el=()=>({checked:false,textContent:'',addEventListener(){},replaceChildren(){},append(){}});
 const $=id=>elements.get(id)??(elements.set(id,el()),elements.get(id));
 const globals=['document','localStorage','fetch'],descriptors=new Map(globals.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 t.after(()=>{for(const [k,d] of descriptors){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:el,createTextNode:()=>({})}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}});
 const pending=Promise.withResolvers(),returned=Promise.withResolvers();
 Object.defineProperty(globalThis,'fetch',{configurable:true,value:async url=>{requests.push(String(url));if(new URL(url).pathname.endsWith('/product/991')){pending.resolve();await returned.promise;}
 return fetcher()(url);}});
 const catalog=initPublicCatalog($,{onLearned:(digest,source)=>learned.push([digest,source])});
 const source=sections('Foamtec International','HT4500-DM2 ScrubDISK Maintenance Kit'),digest='a'.repeat(64);
 catalog.startFor(source,{skus:[sku],models:[],documentDigest:digest});
 await pending.promise;assert.equal(learned.length,0);returned.resolve();
 for(let i=0;i<100&&$('public-lookup').disabled;i++)await new Promise(r=>setTimeout(r,5));
 assert.deepEqual(learned,[[digest,source]]);assert.equal(catalog.apply(new Map(),source,digest).get(sku.toLowerCase()),'真空腔室清潔研磨盤保養套組（HT4500-DM2）');
 catalog.startFor(source,{skus:[sku],models:[],documentDigest:digest});await new Promise(r=>setTimeout(r,20));assert.equal(requests.length,2);assert.equal(learned.length,1);
});

test('late official response cannot wake a replaced source unit or a foreign source binding',async(t)=>{
 const {initPublicCatalog}=await import('../src/public-catalog-ui.mjs'),memory=new Map(),elements=new Map(),learned=[];
 const el=()=>({checked:false,textContent:'',addEventListener(){},replaceChildren(){},append(){}});
 const $=id=>elements.get(id)??(elements.set(id,el()),elements.get(id));
 const globals=['document','localStorage','fetch'],descriptors=new Map(globals.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 t.after(()=>{for(const [k,d] of descriptors){if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];}});
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:el,createTextNode:()=>({})}});
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)}});
 const pending=Promise.withResolvers(),returned=Promise.withResolvers();
 Object.defineProperty(globalThis,'fetch',{configurable:true,value:async url=>{if(new URL(url).pathname.endsWith('/product/991')){pending.resolve();await returned.promise;}return fetcher()(url);}});
 const catalog=initPublicCatalog($,{onLearned:(digest,source)=>learned.push([digest,source])});
 const source=sections('Foamtec International','HT4500-DM2 ScrubDISK Maintenance Kit'),digest='b'.repeat(64);
 catalog.startFor(source,{skus:[sku],models:[],documentDigest:digest});
 await pending.promise;source[0].units[1]={text:'HT4500-DM2-X ScrubDISK Maintenance Kit'};returned.resolve();
 for(let i=0;i<100&&$('public-lookup').disabled;i++)await new Promise(r=>setTimeout(r,5));
 assert.equal(learned.length,0);assert.equal(catalog.apply(new Map(),source,digest).has(sku.toLowerCase()),false);
});

test('manufacturer category corroborates separate PAD and DISK maintenance kits; exact family is chosen from description, never ID suffix',async()=>{
 const padSku='HT4500-DM1',url=host+'/product/'+padSku.toLowerCase()+'/';
 const desc='<p>ScrubPAD® Maintenance Kit</p><p>(5) HT4528D | 280 Diamond Grit ScrubPAD®<br />(10) HT4536D | 360 Diamond Grit ScrubPAD®<br />(10) HT45613PD | 1350 Diamond Grit ScrubPAD®<br />(5) HT4520PD | 2000 Diamond Grit ScrubPAD®<br />(5) HT4515P | 1500 Silicon Carbide Grit ScrubPAD®<br />(10) HT4754 | UltraSOLV® Sponge<br />(5) HT5790S-25 | MiraWIPE® Wiper (125 Wipers)</p>';
 const controlled={id:993,title:{rendered:padSku},link:url,content:{protected:false,rendered:desc}};
 const request=async u=>new Response(JSON.stringify(new URL(u).pathname.endsWith('/search')?[{id:993,title:padSku,subtype:'product',url}]:controlled),{headers:{'content-type':'application/json'}});
 const pad=await searchPublicCatalog({sku:padSku,approved:true},request),disc=await searchPublicCatalog({sku,approved:true},fetcher());
 assert.equal(pad?.kind,'KIT');assert.equal(pad.family,'PAD');assert.equal(disc.family,'DISK');
 assert.match(pad.zh,/研磨墊保養套組/u);assert.match(disc.zh,/研磨盤保養套組/u);
 assert.equal(scoped(['Foamtec International',padSku+' ScrubPAD Maintenance Kit'],[pad,disc]).catalogue.get(padSku.toLowerCase()),pad.zh+'（'+padSku+'）');
 assert.equal(scoped(['Foamtec International',padSku+' ScrubDISK Maintenance Kit'],[pad,disc]).catalogue.has(padSku.toLowerCase()),false);
 assert.equal(scoped(['Foamtec International',sku+' ScrubPAD Maintenance Kit'],[pad,disc]).catalogue.has(sku.toLowerCase()),false);
 assert.equal(await searchPublicCatalog({sku:padSku,approved:true},async u=>new URL(u).pathname.endsWith('/search')?request(u):new Response(JSON.stringify({...controlled,content:{protected:false,rendered:desc.replace('1350 Diamond Grit ScrubPAD®','1350 Diamond Grit ScrubDISK®')}}),{headers:{'content-type':'application/json'}})),null);
});

test('unknown generic kit source gets family only from exact official SKU evidence in current supplier context',async()=>{
 const hit=await searchPublicCatalog({sku,approved:true},fetcher());
 const source=sku+' Maintenance Kit';
 const {catalogue,terms}=scoped(['Foamtec International',source],[hit]);
 assert.equal(catalogue.get(sku.toLowerCase()),hit.zh+'（'+sku+'）');
 const result=await renderText(source,terms,()=>assert.fail('no model or suffix guess'));
 assert.equal(result.text,hit.zh+'（'+sku+'）');
 for(const lines of [[source],['Foamtec International',source,sku+' ScrubPAD Maintenance Kit'],['Foamtec International',source,sku+' ScrubDISK'],['Foamtec International',sku+'-X Maintenance Kit']])assert.equal(scoped(lines,[hit]).catalogue.has(sku.toLowerCase()),false);
 assert.equal(scoped(['Foamtec International',source],[]).catalogue.has(sku.toLowerCase()),false);
 const {ordinaryEquipmentPlan}=await import('../src/ordinary-equipment-lookup.mjs');
 assert(ordinaryEquipmentPlan({file:{name:'public-fixture.pdf'},doc:{sections:sections('Foamtec International',source)}}).some(x=>x.kind==='catalog-part'&&x.query===sku));
});

test('known restored supplier identity translates printed Part Number field without expanding its value into a product description',async()=>{
 const hit=await searchPublicCatalog({sku,approved:true},fetcher());
 const source='Part Number: '+sku;
 const {terms}=scoped(['Foamtec International',sku+' Maintenance Kit',source],[hit]);
 assert.equal(terms.get(sku.toLowerCase()),hit.zh+'（'+sku+'）');
 const r=await renderText(source,terms,()=>assert.fail('closed field requires no provider'),{bodyPrintedRole:true});
 assert.equal(r.text,'料號：'+sku);assert.equal(r.untranslated,undefined);
 assert.equal(reconstructedPrintedRoleScreen(source,r.text).accepted,true);
 const altered=new Map(terms);altered.set('part number','不同欄名');
 const held=await renderText(source,altered,()=>assert.fail('must honor changed field requirement'),{bodyPrintedRole:true});assert.equal(held.untranslated,true);
});

test('actual conflict route keeps contradictory official family independently held but translates the exact printed part-number heading',async()=>{
 const hit=await searchPublicCatalog({sku,approved:true},fetcher());
 const wrong=sku+' ScrubPAD Maintenance Kit',literal='Part Number: '+sku;
 const {catalogue,terms}=scoped(['Foamtec International',wrong,literal],[hit]);
 const {catalogConflict}=await import('../src/document-consumables.mjs'),{resolveSourceConflictDraft}=await import('../src/source-conflict-reading.mjs');
 assert.equal(catalogConflict(wrong,catalogue),sku);assert.equal(catalogConflict(literal,catalogue),sku);
 const draft=await resolveSourceConflictDraft(literal,terms,catalogue.conflicts,()=>assert.fail('pure printed ID requires no provider'));
 assert.equal(draft.text,'料號：'+sku);assert.equal(draft.untranslated,false);assert.equal(draft.sourceConflict,true);assert.equal(draft.review,true);assert.notEqual(draft.verifiedProcedure,true);
 assert.equal(catalogConflict(wrong,catalogue),sku,'do not erase independently real family contradiction');
 const privateTerms=new Map(terms);Object.defineProperty(privateTerms,'userKeys',{value:new Set([sku.toLowerCase()])});privateTerms.set(sku.toLowerCase(),'私人不同料號');
 const privateDraft=await resolveSourceConflictDraft(literal,privateTerms,catalogue.conflicts,()=>assert.fail('private override must not fall through'));
 assert.equal(privateDraft.untranslated,true);assert.equal(privateDraft.text,literal);
 const manual=await resolveSourceConflictDraft(literal,terms,catalogue.conflicts,()=>assert.fail('private row must not fall through'),{partNumberOverride:true});
 assert.equal(manual.untranslated,true);assert.equal(manual.text,literal);
});
