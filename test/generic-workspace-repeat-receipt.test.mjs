import test from 'node:test';
import assert from 'node:assert/strict';
import {makeWorkspace,readWorkspace,readReceipt} from '../src/workspace.mjs';
import {packRepeat,inflateRepeat,readRepeatCache,writeRepeatCache,readRepeatStorage,commitRepeatStorage,repeatKey} from '../src/repeat-cache.mjs';

const body=[{label:'Synthetic page',lines:['Invented blue square'],result:['虛構藍色方塊']}];
const image={label:'Synthetic image',lines:['Imaginary sign'],result:['虛構標誌'],review:true,caution:false,imageAnchor:[3,5,11,17],verifiedWordmark:true};
const file=new File(['%PDF-SYNTHETIC-TEST-ONLY'],'invented.pdf',{type:'application/pdf'});
const job={file,sections:body,imageSections:[image]};
const sourceSections=[{label:body[0].label,units:[{text:body[0].lines[0]}]}];
const key=n=>n.repeat(64);
const memory=initial=>{const m=new Map(Object.entries(initial));return {get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};

test('generic live image reading exports without persisting transient paint permission',async()=>{
 const restored=(await readWorkspace(await makeWorkspace([job],'','fab'))).jobs[0];
 const wanted={...image};delete wanted.verifiedWordmark;
 assert.deepEqual(restored.imageSections,[wanted]);
 assert.equal(image.verifiedWordmark,true);
 const pack=packRepeat(body,[image]);assert.deepEqual(pack.images,[wanted]);
 assert.deepEqual(inflateRepeat(pack,sourceSections).images,[wanted]);
 assert.equal(Object.hasOwn(JSON.parse(JSON.stringify(pack)).images[0],'verifiedWordmark'),false);
 assert.throws(()=>readReceipt([image]),/翻譯段落/u);
 for(const bad of [{...image,verifiedWordmark:'true'},{...image,imageAnchor:undefined},{...image,imageAnchor:[3,5,NaN,17]},{...image,imageAnchor:[3,5,,17]},{...image,foreignPermission:true}]){
  await assert.rejects(makeWorkspace([{...job,imageSections:[bad]}],'','fab'));
  assert.throws(()=>packRepeat(body,[bad]));
 }
 const disabled={...image,verifiedWordmark:false};
 assert.equal(Object.hasOwn((await readWorkspace(await makeWorkspace([{...job,imageSections:[disabled]}],'','fab'))).jobs[0].imageSections[0],'verifiedWordmark'),false);
});

test('exact cache lookup never follows a visual alias; ordinary compatibility is preserved',()=>{
 const receipt=packRepeat(body,[]),strict=key('a'),alias=key('b');
 const raw=writeRepeatCache('',strict,receipt,{aliases:[alias]});
 assert.deepEqual(readRepeatCache(raw,alias),receipt);
 assert.equal(readRepeatCache(raw,alias,{exact:true}),null);
 assert.deepEqual(readRepeatCache(raw,strict,{exact:true}),receipt);
 assert.equal(readRepeatCache(raw,key('c'),{exact:true}),null);
 assert.equal(readRepeatCache(raw,'invalid',{exact:true}),null);
});

test('a bounded write that did not create an exact key cannot report success via an old alias',async()=>{
 const old=packRepeat(body,[]),strict=key('a'),alias=key('b');
 const raw=writeRepeatCache('',strict,old,{aliases:[alias]});
 const s=memory({[repeatKey]:raw}),before=readRepeatStorage(s);
 assert.equal(await commitRepeatStorage(s,before,alias,{oversized:'x'.repeat(1500001)},{locks:null}),false);
 assert.equal(s.getItem(repeatKey),raw);
 assert.deepEqual(readRepeatCache(raw,alias),old);
 assert.equal(await commitRepeatStorage(s,readRepeatStorage(s),alias,{body:[],images:[]},{locks:null}),true);
 assert.deepEqual(readRepeatCache(s.getItem(repeatKey),alias,{exact:true}),{body:[],images:[]});
});

test('a refused same-key replacement preserves the prior receipt and reports failure; identical requested content remains idempotent',async()=>{
 const prior={body:[],images:[]},strict=key('d');
 const raw=writeRepeatCache('',strict,prior),s=memory({[repeatKey]:raw});
 assert.equal(await commitRepeatStorage(s,readRepeatStorage(s),strict,{oversized:'q'.repeat(1500001)},{locks:null}),false);
 assert.equal(s.getItem(repeatKey),raw);
 assert.deepEqual(readRepeatCache(s.getItem(repeatKey),strict,{exact:true}),prior);
 assert.equal(await commitRepeatStorage(s,readRepeatStorage(s),strict,structuredClone(prior),{locks:null}),true);
 assert.equal(s.getItem(repeatKey),raw);
 const replacement={body:[{label:'Imaginary page',result:['虛構項目']}],images:[]};
 assert.equal(await commitRepeatStorage(s,readRepeatStorage(s),strict,replacement,{locks:null}),true);
 assert.deepEqual(readRepeatCache(s.getItem(repeatKey),strict,{exact:true}),replacement);
});
