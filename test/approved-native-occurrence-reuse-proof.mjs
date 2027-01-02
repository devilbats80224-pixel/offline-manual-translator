import assert from 'node:assert/strict';
import {localNativeActionIdentity,localNativeActionKey} from '../src/local-native-action-format.mjs';

// Independent browser readback oracle. Different original document bytes
// may add only newly proved native owner metadata to existing approved keys.
export function assertApprovedNativeOccurrenceReuse({before,after,priorEdition,edition,expected}){
 const oldRows=JSON.parse(before).rows,nextRows=JSON.parse(after).rows,delta=[];
 const semantic=({nativeActions,pendingNativeActions,...row})=>row;
 assert.deepEqual(nextRows.map(semantic),oldRows.map(semantic),'known meanings/keys must remain unchanged');
 for(const [i,row] of nextRows.entries()){
  const old=oldRows[i],prior=old.nativeActions??[],next=row.nativeActions??[];
  assert.deepEqual(row.pendingNativeActions??[],old.pendingNativeActions??[]);
  assert.ok(next.every(localNativeActionIdentity));assert.equal(new Set(next.map(localNativeActionKey)).size,next.length);
  assert.ok(prior.every(a=>next.some(b=>localNativeActionKey(a)===localNativeActionKey(b))),'existing native owner removed or rewritten');
  for(const action of next.filter(a=>!prior.some(b=>localNativeActionKey(a)===localNativeActionKey(b)))){
   const rule=expected.find(x=>row.key===x.key&&action.sourceSHA===x.sourceSHA&&action.profile===x.profile&&action.page===x.page&&action.role===x.role&&JSON.stringify(action.ordinals)===JSON.stringify(x.ordinals));
   assert.ok(rule&&action.edition===edition,'unrelated native owner was added to existing approved memory: '+JSON.stringify({actual:{key:row.key,sourceSHA:action.sourceSHA,ownerSHA:action.ownerSHA,termsSHA:action.termsSHA,page:action.page,profile:action.profile,role:action.role,ordinals:action.ordinals,editionMatches:action.edition===edition},expected:expected.filter(x=>x.key===row.key)}));
   const original=prior.filter(a=>a.edition===priorEdition&&a.sourceSHA===action.sourceSHA&&a.profile===action.profile&&a.page===action.page&&a.role===action.role&&JSON.stringify(a.ordinals)===JSON.stringify(action.ordinals));
   if(original.length){assert.equal(original.length,1);assert.equal(action.ownerSHA,original[0].ownerSHA);assert.equal(action.termsSHA,original[0].termsSHA);}
   assert.ok(!delta.some(d=>d.key===row.key&&JSON.stringify(d.action.ordinals)===JSON.stringify(action.ordinals)),'duplicate exact current owner');
   delta.push({key:row.key,action});
  }
  for(const rule of expected.filter(x=>x.key===row.key)){
   const original=prior.find(a=>a.edition===priorEdition&&a.sourceSHA===rule.sourceSHA&&a.profile===rule.profile&&a.page===rule.page&&a.role===rule.role&&JSON.stringify(a.ordinals)===JSON.stringify(rule.ordinals));
   if(original)assert.ok(next.some(a=>a.edition===edition&&a.sourceSHA===rule.sourceSHA&&a.profile===rule.profile&&a.page===rule.page&&a.role===rule.role&&JSON.stringify(a.ordinals)===JSON.stringify(rule.ordinals)&&a.ownerSHA===original.ownerSHA&&a.termsSHA===original.termsSHA),'independently matching prior owner not rebound to new exact source');
  }
 }
 return delta;
}
