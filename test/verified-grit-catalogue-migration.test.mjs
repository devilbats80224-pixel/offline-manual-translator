import exactSourceCatalogue from '../src/public-draft-result-pack.json' with {type:'json'};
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

test('active reviewed corpus relation list contains only Grit for all exact graded HT SKU descriptors, not alternate historical 號 entries',()=>{const rows=reviewedCorpusRelationRows(),grades=rows.filter(r=>/^ht\d[a-z0-9]*(?:-[a-z0-9]+)*$/u.test(r.source)&&/^(?:\d{2,4}) Grit /u.test(r.target));assert.equal(grades.length,26);assert.equal(rows.filter(r=>/^ht\d[a-z0-9]*(?:-[a-z0-9]+)*$/u.test(r.source)&&/^\d{2,4} 號/u.test(r.target)).length,0);assert.ok(grades.some(r=>r.source==='ht4528d'&&r.target==='280 Grit 鑽石研磨墊'));});
test('all active reviewed corpus rows have one reading per actual equipment scope; unresolved Export Graph alternatives do not enter lookup or relation list',()=>{
 const rows=reviewedCorpusRelationRows(),scopes=new Map();
 for(const row of rows){const k=row.context+':'+row.source.toLowerCase(),choices=scopes.get(k)??new Set();choices.add(row.target);scopes.set(k,choices);}
 assert.deepEqual([...scopes].filter(([,choices])=>choices.size>1).map(([k])=>k),[]);
 assert.equal(rows.some(r=>r.context==='kla p7'&&r.source==='export graph'),false);
 const sections=[{units:[{text:'KLA TENCOR P-7'}]}];assert.equal(reviewedCorpusTerms(sections).has('export graph'),false);assert.equal(reviewedCorpusTerms(sections).get('stylus'),'觸針');
});
test('only independently supported cross-equipment variants remain in active corpus relations; source-bound Etchers correction replaces generic cloth alias',()=>{
 const rows=reviewedCorpusRelationRows(),absent=[['lam 4520','ftpen-1'],['amat hdp','ht5790s-25'],['lam 9600','ht5790s-25'],['lam 9600 ptx','ht5790s-25'],['amat hdp','ht5790s'],['lam 4520','ht5790s'],['tel unity drm','ht4790-5'],['amat etchers','ht4580d-10'],['amat etchers','ht4536d-10'],['amat 5500 txz','ultrasolv sponge'],['lam 4520','ht4580d'],['lam 9600 ptx','ht4580d']];
 for(const [context,source] of absent)assert.ok(!rows.some(r=>r.context===context&&r.source===source),context+':'+source);
 assert.deepEqual(rows.filter(r=>r.context==='amat etchers'&&r.source==='ht4790-5').map(r=>r.target),['UltraSOLV® 無塵泡棉擦拭片']);
 assert.ok(rows.some(r=>r.context==='amat cmp tungsten oxide'&&r.source==='ultrasolv sponge'&&r.target==='UltraSOLV® 海綿'));
 assert.ok(rows.some(r=>r.context==='lam 9600 ptx'&&r.source==='ht5790s'&&r.target==='MiraWIPE® 高纖無塵布'));
 const eta=[{p:1,view:{rotation:0},units:[{text:'AMAT ETCHERS'}]}];assert.equal(reviewedCorpusTerms(eta).has('ht4790-5'),false);
});

test('exact AMAT Etchers Wipers owner proves the new foam-pad role and cannot admit the removed generic cloth alias',()=>{
 const d=exactSourceCatalogue.find(x=>x.rawSHA==='2c5cfee880bb2c691e77d03e55d062bce1391722c6c12be2965cd72047dc94d8'),sections=d.nativeSkeleton,current='UltraSOLV® 無塵泡棉擦拭片',key='ht4790-5';assert.equal(reviewedCorpusTerms(sections,d.rawSHA).get(key),current);
 assert.equal(verifiedReviewedCorpusLexicalOccurrence(sections,d.rawSHA,1,key,current),'amat-etchers');assert.equal(verifiedReviewedCorpusLexicalOccurrence(sections,d.rawSHA,1,key,'UltraSOLV® 無塵布'),null);assert.equal(reviewedCorpusTerms(sections,'a'.repeat(64)).has(key),false);
 const changed=structuredClone(sections);changed[0].units[22].boxes[0].x++;assert.equal(reviewedCorpusTerms(changed,d.rawSHA).has(key),false);
});
