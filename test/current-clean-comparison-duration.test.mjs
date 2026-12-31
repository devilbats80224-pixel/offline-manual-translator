import test from 'node:test';import assert from 'node:assert/strict';import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';import {readPrintedScotchDuration} from '../src/native-typed-role-source.mjs';
const body=(id,p)=>packs.find(x=>x.id===id).body[p-1];
test('actual Fo20 process residue field has complete bounded source context, old wrong writing is replaced and unknown fields untouched',()=>{
 const b=body('foamtec-20',1),i=11,s=b.lines[i],old=b.result[i],target='製程產生的殘留物';assert.equal(readApprovedDomainRelation(s,b.lines),target);assert.equal(projectRequiredTerminology(s,old,null,{nativePageLines:b.lines}),target);
 assert.equal(projectRequiredTerminology(s,old,{userKeys:new Set(['residue'])},{nativePageLines:b.lines}),old);assert.notEqual(readApprovedDomainRelation(s,['Other:',s,'Other:']),target);
});
test('actual paired cleaning-photo labels distinguish clean vs generic temporal word, not malformed source or unrelated photo pair',()=>{
 const rows=[['foamtec-05',4,6],['foamtec-13',4,15],['foamtec-13',4,16],['foamtec-20',1,26],['foamtec-21',1,30],['foamtec-22',5,8],['foamtec-22',5,9],['tel-lithius-pm',17,10]];
 for(const [id,page,i] of rows){const b=body(id,page),s=b.lines[i],target=/before/iu.test(s)?'清潔前':'清潔後';assert.equal(readApprovedDomainRelation(s,b.lines),target,id+':'+page+':'+i);assert.equal(projectRequiredTerminology(s,b.result[i],null,{nativePageLines:b.lines}),target);}
 for(const lines of [['BEFORE','AFTER'],['Installation:', 'BEFORE','AFTER'],['Clean the fixture','BEFORE','A�er'],['Clean the fixture','BEFORE','AFTER','BEFORE','AFTER']])assert.notEqual(readApprovedDomainRelation('BEFORE',lines),'清潔前');
 const b=body('foamtec-20',1);assert.equal(projectRequiredTerminology('BEFORE','之前',{userKeys:new Set(['before'])},{nativePageLines:b.lines}),'之前');
});
test('printed ScotchBrite cleaning duration role can retain the already faithful current source target without model, lower bound and mark unchanged',()=>{
 const b=body('foamtec-24',1),i=17,s=b.lines[i],target=b.result[i];assert.equal(readPrintedScotchDuration(s),target);assert.equal(readApprovedDomainRelation(s,b.lines),target);assert.ok(printedNumericInvariant(s,target).exact);assert.notEqual(readApprovedDomainRelation(s.replace('DI water','tap water'),b.lines),target);assert.notEqual(readApprovedDomainRelation(s.replace('1+','1'),b.lines),target);
});

test('actual TxZ ESC clean comparison before/after captions use original publisher context despite damaged After ligature',()=>{
 const b=body('foamtec-14',8),i=b.lines.indexOf('Before');assert.equal(i,17);assert.equal(b.lines[i+1],'A�er');
 assert.equal(readApprovedDomainRelation('Before',b.lines),'清潔前');assert.equal(projectRequiredTerminology('Before','之前',null,{nativePageLines:b.lines}),'清潔前');
 assert.equal(projectRequiredTerminology('Before','之前',null,{nativePageLines:['Before','A�er','Current Method','Foamtec HPM Method']}),'之前');
 assert.equal(projectRequiredTerminology('Before','之前',null,{nativePageLines:b.lines.filter(x=>!x.includes('ESC Cleaning'))}),'之前');
});
