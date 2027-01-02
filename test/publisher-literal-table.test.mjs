import test from 'node:test';import assert from 'node:assert/strict';
import {renderText,verifySavedProcedure} from '../src/core.mjs';
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';
const no=()=>assert.fail('literal native table tried model');
const equipment=['CNF Steppers','description','GCA 5X','GCA AS200','ASML /300C','Field Size','15 mm','15 mm','22 mm','Wavelength','436 nm','365 nm','248 nm','N.A.','Resolution','k1 = 0.8 k1 = 0.6','1.16 μm 0.87 μm','0.65 μm 0.49 μm','0.25 μm* 0.15 μm*','Depth of Focus ± 2.420 μm','± 0.870 μm','± 0.250 μm','Alignment','± 0.250 μm','± 0.120 μm','± 0.045 μm','*k1 values different for DUV photoresists'];
const matrix=['description','Below is an example Focus/Dose Matrix layout of 5 rows and 5 columns:','Dose','Focus','Example: for B2 the values are Focus = +5, Dose = 0.9','The numbers shown and the size of the matrix are not realistic, only an example of the procedure.','enough values selected by the operator to achieve.','A second test of exposure dose only using small steps in dose and fixed at the selected focus','+10 A1 A2 A3 A4 A5','+5 B1 B2 B3 B4 B5','0 C1 C2 C3 C4 C5','-5 D1 D2 D3 D4 D5','-10 E1 E2 E3 E4 E5'];
test('only exact whole source table model cells and numerical matrix coordinates remain literal',async()=>{
 for(const [rows,values] of [[equipment,equipment.filter((_,i)=>[2,3,4,15,16,17,18].includes(i))],[matrix,matrix.slice(-5)]]){
  const ctx={nativePageLines:rows};
  for(const source of values){const r=await renderText(source,new Map(),no,ctx);assert.equal(r.text,source);assert.equal(r.verifiedProcedure,true);assert.equal(await verifySavedProcedure(source,r.text,new Map(),ctx),true);}
  for(const source of [rows===equipment?'Field Size':'Focus',rows===equipment?'Wavelength':'Dose'])assert.notEqual(readApprovedDomainRelation(source,rows),source);
 }
});
test('missing column, corrupted unit or changed matrix sign never qualifies; unrelated prose does not gain a table role',()=>{
 assert.equal(readApprovedDomainRelation('GCA 5X',equipment.filter(x=>x!=='Resolution')),null);
 assert.equal(readApprovedDomainRelation('GCA 5X',equipment.map(x=>x==='0.65 μm 0.49 μm'?'0.65 mm 0.49 μm':x)),null);
 assert.equal(readApprovedDomainRelation('GCA 5X',[...equipment,'GCA 5X']),null);
 assert.equal(readApprovedDomainRelation('+10 A1 A2 A3 A4 A5',matrix.map(x=>x==='-5 D1 D2 D3 D4 D5'?'+5 D1 D2 D3 D4 D5':x)),null);
 assert.equal(readApprovedDomainRelation('+10 A1 A2 A3 A4 A5',[...matrix,'new unrelated prose']),'+10 A1 A2 A3 A4 A5');assert.equal(readApprovedDomainRelation('new unrelated prose',[...matrix,'new unrelated prose']),null);
});


test('only closed required-supplies count cells preserve printed ea unit, including duplicates with independent source neighbors',async()=>{
 const rows=['Required Supplies:','1 ea.','HT1234','UltraSOLV® ScrubPAD','5-10 ea.','HT4790','UltraSOLV® Wiper','5-10 ea.','HT1700 and HT1701','UltraSOLV® Swab'];
 const source='5-10 ea.',ctx={nativePageLines:rows},result=await renderText(source,new Map(),no,ctx);assert.equal(result.text,source);assert.equal(await verifySavedProcedure(source,result.text,new Map(),ctx),true);
 for(const invalid of [[source],rows.slice(1),[...rows,source],rows.map(v=>v==='HT1700 and HT1701'?'Employee benefits':v),rows.map(v=>v==='UltraSOLV® Wiper'?'arbitrary text':v)])assert.equal(readApprovedDomainRelation(source,invalid),null);
 const footer=['Required Supplies:','5 ea.','HT5790S','www.foamtecintlwcc.com','This Document For Reference Only','MiraWIPE® Wiper'];assert.equal(readApprovedDomainRelation('5 ea.',footer),'5 ea.');assert.equal(readApprovedDomainRelation('5 ea.',footer.map(v=>v==='This Document For Reference Only'?'unrelated note':v)),null);
 const reversed=rows.map(v=>v===source?'10-5 ea.':v);assert.equal(readApprovedDomainRelation('10-5 ea.',reversed),null);assert.equal(readApprovedDomainRelation('5-10 ea. approximately',rows),null);
});

test('actual Fo11 standalone SKU cells are verified literals only in the complete original supply row context',async()=>{
 const {readFile}=await import('node:fs/promises'),{printedLiteralPolicy}=await import('../src/printed-literal-policy.mjs');const pack=JSON.parse(await readFile(new URL('../src/public-draft-result-pack.json',import.meta.url),'utf8')).find(r=>r.rawSHA==='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39'),rows=pack.body[0].lines;
 for(const [i,source] of [[21,'HT4790'],[24,'HT5790S']]){
  assert.equal(rows[i],source);assert.equal(pack.body[0].unresolved[i],true,'immutable historical flag is not edited');
  assert.deepEqual(printedLiteralPolicy(source,{nativePageLines:rows}),{role:'verified-table-role',preserve:true,approved:true});
  const out=await renderText(source,new Map(),no,{nativePageLines:rows});assert.equal(out.text,source);assert.equal(out.untranslated??false,false);
  for(const bad of [[source],rows.filter(r=>r!=='Required Supplies:'),rows.map((r,k)=>k===i-1?'Approximate count':r),[...rows,source]])assert.equal(printedLiteralPolicy(source,{nativePageLines:bad}).approved,false);
 }
});

test('actual current source matrix keeps each coordinate literal when neighboring explanatory paragraphs join',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.id==='asml-cornell-stepper-training'),rows=p.nativeSkeleton[11].units.map(u=>u.orig);
 for(const source of matrix.slice(-5)){assert.equal(readApprovedDomainRelation(source,rows),source);const r=await renderText(source,new Map(),no,{nativePageLines:rows});assert.equal(r.text,source);}
 assert.equal(readApprovedDomainRelation(matrix.at(-1),rows.map(v=>v==='-5 D1 D2 D3 D4 D5'?'+5 D1 D2 D3 D4 D5':v)),null);
 assert.equal(readApprovedDomainRelation(matrix.at(-1),rows.filter(v=>!v.startsWith('The numbers shown and the size'))),null);
});

test('actual revision-record date is a printed revision identifier, not untranslated English',async()=>{
 const {default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.id==='rit-asml'),rows=p.nativeSkeleton[10].units.map(u=>u.orig),source='D-05/23/2022';
 assert.equal(readApprovedDomainRelation(source,rows),source);
 const r=await renderText(source,new Map(),no,{nativePageLines:rows});assert.equal(r.text,source);
 assert.equal(readApprovedDomainRelation(source,[source]),null);
 assert.equal(readApprovedDomainRelation(source,rows.filter(v=>v!=='REVISION RECORD')),null);
 assert.equal(readApprovedDomainRelation('D-05/23/2023',rows),null);
});

test('actual Fo11 compound SKU label preserves both printed identifiers but translates its conjunction',async()=>{
 const {default:pack}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),{printedLiteralPolicy,printedNumericInvariant}=await import('../src/printed-literal-policy.mjs');
 const {bundledReviewedPairSourcePins}=await import('../src/reviewed-pair-bundled.mjs'),{reproveContextBatchRelation}=await import('../src/reviewed-pair-app-bridge.mjs'),{parseGlossary}=await import('../src/core.mjs'),{defaultTerms}=await import('../src/glossary.mjs');
 const row=pack.find(x=>x.id==='foamtec-11'),source='HT1700 and HT1701',target='HT1700 及 HT1701',lines=row.nativeSkeleton[0].units.map(u=>u.orig);
 assert.equal(lines.filter(x=>x===source).length,1);const i=lines.indexOf(source);assert.equal(row.body[0].result[i],target);
 const context={nativePageLines:lines,maintenanceContext:true,documentDigest:row.rawSHA,sourcePage:1},terms=parseGlossary(defaultTerms('fab'));
 const pin=bundledReviewedPairSourcePins().find(r=>r.edition===row.rawSHA&&r.page===1&&r.ordinal===33&&r.role==='short-label');
 assert.equal(printedLiteralPolicy(source,context).approved,false);assert.equal(readApprovedDomainRelation(source,lines),target);
 const out=await renderText(source,terms,no,context);assert.equal(out.text,target);assert.equal(printedNumericInvariant(source,target).exact,true);
 const {readPositiveApprovedSense}=await import('../src/reviewed-accepted-page-associations.mjs');
 const approved=readPositiveApprovedSense(source,{edition:row.rawSHA,page:1,kind:'body'});assert.equal(approved?.translation,target);assert.equal(approved?.targetSHA,pin.targetSHA);assert.equal(out.sourceOnlyCandidate,true);assert.equal(out.verifiedProcedure,false);
 assert.equal(await reproveContextBatchRelation(source,pin.targetSHA,terms,context,pin),null,'a historical role reproof is not newly verified procedure authority');
 assert.equal(await reproveContextBatchRelation(source,'0'.repeat(64),terms,context,pin),null);
 assert.equal(await reproveContextBatchRelation('HT1700 and HT1702',pin.targetSHA,terms,context,pin),null);
 assert.equal(printedNumericInvariant(source,'HT1700 及 HT1702').exact,false);
});
