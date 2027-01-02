import test from 'node:test';import assert from 'node:assert/strict';
import {renderablePublicRows,mergeVerifiedCatalog,applyCatalogFacts,verifiedCatalogReadingRecords} from '../src/public-catalog.mjs';
import {readTypedCatalogueProduct,typedCatalogueProductCurrent} from '../src/public-catalog-product-types.mjs';
import {boundedSourceSHA256} from '../src/bounded-source-sha.mjs';
import {reviewedCorpusTerms,verifiedReviewedCorpusLexicalOccurrence,reviewedCorpusRelationRows} from '../src/verified-corpus-terms.mjs';
const origin='https://www.foamtecintlwcc.com',link=sku=>origin+'/product/'+sku.toLowerCase()+'/';
const pad={sku:'HT4580D',grit:800,material:'diamond',zh:'800 號鑽石研磨墊',source:link('HT4580D')};
const tip={sku:'HT179080',grit:800,material:'silicon carbide',zh:'800 號碳化矽研磨頭',source:link('HT179080'),kind:'TIP'};
const sku='HT4513PDC3',source=link(sku),sourceEvidence='<p>1350 Diamond Grit ScrubDISK®</p>',sourceSHA=boundedSourceSHA256(sourceEvidence),productId=992;
const disk={sku,source,kind:'DISK',scope:'abrasive-disc',grit:1350,material:'diamond',zh:'1350 號鑽石研磨盤',sourceSHA,sourceEvidence,productId,sourceRecordSHA:boundedSourceSHA256(JSON.stringify([sku,source,productId,sourceSHA]))};
test('exact historical catalogue rows migrate presentation only after full identity and evidence checks',()=>{
 const original=structuredClone([pad,tip,disk]),current=renderablePublicRows(original);
 assert.deepEqual(current,[{...pad,zh:'800 Grit 鑽石研磨墊'},{...tip,zh:'800 Grit 碳化矽研磨頭'},{...disk,zh:'1350 Grit 鑽石研磨盤'}]);
 assert.deepEqual(original,[pad,tip,disk]);assert.deepEqual(renderablePublicRows(current),current);
 assert.deepEqual(mergeVerifiedCatalog(original,current[2]),current);
 assert.equal(readTypedCatalogueProduct(sourceEvidence).zh,'1350 Grit 鑽石研磨盤');
 assert.equal(typedCatalogueProductCurrent(disk).zh,'1350 Grit 鑽石研磨盤');
 for(const row of [{...pad,zh:'801 號鑽石研磨墊'},{...pad,zh:'800 號碳化矽研磨墊'},{...tip,zh:'800 號鑽石研磨頭'},{...disk,zh:'1350 號鑽石研磨墊'},{...disk,sourceSHA:'f'.repeat(64)},{...disk,productId:993},{...disk,sourceEvidence:sourceEvidence.replace('Diamond','Silicon Carbide')},{...disk,kind:'PAD',zh:'1350 號鑽石研磨墊'}])assert.deepEqual(renderablePublicRows([row]),[]);
 assert.throws(()=>mergeVerifiedCatalog([pad],{...pad,grit:360,zh:'360 號鑽石研磨墊'}),/conflict/u);
 const sections=[{units:['Foamtec International','HT4580D 800 Grit Diamond ScrubPAD'].map(text=>({text}))}];
 const scoped=applyCatalogFacts(new Map(),sections,[pad]);assert.equal(scoped.get('ht4580d'),'800 Grit 鑽石研磨墊（HT4580D）');assert.equal(verifiedCatalogReadingRecords(scoped).get('ht4580d').grit,800);
});
test('verified corpus displays exact graded SKU with Grit without contaminating part IDs, ordinary number labels or unrelated documents',()=>{
 const doc=(...units)=>[{units:units.map(text=>({text}))}];
 const amat=reviewedCorpusTerms(doc('AMAT P5000 CVD CHAMBER'));
 assert.equal(amat.get('ht4540s-10'),'400 Grit 開槽式碳化矽研磨墊');
 assert.equal(reviewedCorpusTerms(doc('Maintenance Cleaning Procedure for AMAT PVD TxZ Chamber')).get('ht4580dc3-1'),'800 Grit 鑽石研磨盤');
 assert.equal(reviewedCorpusTerms(doc('TEL OXS ETCH')).get('ht4580dw-1'),'800 Grit 鑽石研磨帶');
 assert.equal(reviewedCorpusTerms(doc('Related equipment only: AMAT PVD TxZ')).size,0);
 assert.notEqual(amat.get('ht4536d-10'),amat.get('ht4536ds-10'));
});

test('exact current edition lexical occurrence admits only approved Grit spelling, not obsolete grade/page/SKU',()=>{
 const sections=[{units:[{text:'AMAT P5000 CVD CHAMBER'}]}],edition='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39',key='ht4540s-10';
 assert.equal(verifiedReviewedCorpusLexicalOccurrence(sections,edition,1,key,'400 Grit 開槽式碳化矽研磨墊'),'amat-p5000-cvd');
 assert.equal(verifiedReviewedCorpusLexicalOccurrence(sections,edition,1,key,'400 號開槽式碳化矽研磨墊'),null);
 assert.equal(verifiedReviewedCorpusLexicalOccurrence(sections,edition,1,key,'360 Grit 開槽式碳化矽研磨墊'),null);
 assert.equal(verifiedReviewedCorpusLexicalOccurrence(sections,edition,2,key,'400 Grit 開槽式碳化矽研磨墊'),null);
 assert.equal(verifiedReviewedCorpusLexicalOccurrence(sections,edition,1,'ht4536d-10','400 Grit 開槽式碳化矽研磨墊'),null);
});

test('active reviewed corpus relation list contains only Grit for all exact graded HT SKU descriptors, not alternate historical 號 entries',()=>{const rows=reviewedCorpusRelationRows(),grades=rows.filter(r=>/^ht\d[a-z0-9]*(?:-[a-z0-9]+)*$/u.test(r.source)&&/^(?:\d{2,4}) Grit /u.test(r.target));assert.ok(grades.length>=30);assert.equal(rows.filter(r=>/^ht\d[a-z0-9]*(?:-[a-z0-9]+)*$/u.test(r.source)&&/^\d{2,4} 號/u.test(r.target)).length,0);assert.ok(grades.some(r=>r.source==='ht4528d'&&r.target==='280 Grit 鑽石研磨墊'));});
test('all active reviewed corpus rows have one reading per actual equipment scope; unresolved Export Graph alternatives do not enter lookup or relation list',()=>{
 const rows=reviewedCorpusRelationRows(),scopes=new Map();
 for(const row of rows){const k=row.context+':'+row.source.toLowerCase(),choices=scopes.get(k)??new Set();choices.add(row.target);scopes.set(k,choices);}
 assert.deepEqual([...scopes].filter(([,choices])=>choices.size>1).map(([k])=>k),[]);
 assert.equal(rows.some(r=>r.context==='kla p7'&&r.source==='export graph'),false);
 const sections=[{units:[{text:'KLA TENCOR P-7'}]}];assert.equal(reviewedCorpusTerms(sections).has('export graph'),false);assert.equal(reviewedCorpusTerms(sections).get('stylus'),'觸針');
});
