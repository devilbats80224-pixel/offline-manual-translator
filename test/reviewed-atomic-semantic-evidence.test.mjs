import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {reviewedAtomicSemanticEvidenceCurrent} from '../src/public-reconstructed-body-reading.mjs';
import {createSemanticContextualReviewEntry,contextualSemanticPageDigest} from '../src/semantic-contextual-review-contract.mjs';
import pins from '../src/reviewed-complete-native-source-groups.json' with {type:'json'};
const H=s=>createHash('sha256').update(s).digest('hex'), edition='a'.repeat(64),scope='fab:document-'+edition;
async function genuine(){
 const lines=['Prior step.','Check the alignment','and record the reading','Next step.'],targets=['檢查對準狀態','並記錄讀值'];
 const units=lines.map((text,i)=>({text,orig:text,boxes:[{x:10,y:100-i*12,w:100,h:10}]})),section={p:1,view:{rotation:0},units};
 const pageSha=await contextualSemanticPageDigest(section),sourceReviewSha='b'.repeat(64),group=targets.map((t,i)=>[H(lines[i+1]),H(t)]);
 const entries=await Promise.all(targets.map((translation,k)=>{const i=k+1;return createSemanticContextualReviewEntry({scope,source:lines[i],translation,association:{edition,page:1,rotation:0,pageSha,boxes:[[10,100-i*12,100,10]],neighbors:[H(lines[i-1]),H(lines[i+1])],sourceReviewSha,group}});}));
 assert.ok(entries.every(Boolean));
 const role={kind:'reviewed-v3-atomic-complete-v1',scope,pageSha,sourceReviewSha,members:entries.map(e=>({target:e.translation,targetSha:e.association.targetSha,reviewSha:e.association.reviewSha}))};
 return {role,edition,page:1,rotation:0,nativeRows:units.map(u=>[u.text,u.orig,u.boxes.map(b=>[b.x,b.y,b.w,b.h,false])]),rows:group.map((m,i)=>({index:i+1,sourceSHA:m[0]})),target:targets.join(' ')};
}
test('explicit whole atomic evidence binds current member wording, V3 geometry, both neighbors and exact target parts without requiring printed punctuation',async()=>{
 const x=await genuine();assert.equal(reviewedAtomicSemanticEvidenceCurrent(x),true);
 for(const tweak of [v=>v.role.members.pop(),v=>v.role.members[0].target+='。',v=>v.role.scope='fab:document-'+'c'.repeat(64),v=>v.nativeRows[0][0]='Changed prior',v=>v.nativeRows[2][2][0][0]+=.01,v=>v.target+='。',v=>v.rows.reverse(),v=>v.role.members[1].reviewSha='f'.repeat(64)]){
  const v=structuredClone(x);tweak(v);assert.equal(reviewedAtomicSemanticEvidenceCurrent(v),false);
 }
});
test('only independently current-reproved V3 complete groups have explicit typed source custody',()=>{
 const rows=pins.pages.flatMap(p=>p.groups.filter(g=>g.atomicSemanticRole).map(g=>({p,g})));
 assert.deepEqual(rows.map(({p,g})=>[p.edition.slice(0,12),p.page,g.rows.length]),[['1e08aa896827',8,3],['d91b449cd105',6,2],['0aa5585ccffa',2,2],['0aa5585ccffa',4,2],['1fc24e00b119',5,3],['3b4c5d049ec5',4,2]]);
 for(const {g} of rows){assert.equal(H(g.atomicSemanticRole.members.map(m=>m.target).join(' ')),g.targetSHA);assert.ok(g.atomicSemanticRole.members.every(m=>H(m.target)===m.targetSha));}
});
