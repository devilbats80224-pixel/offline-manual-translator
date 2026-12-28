import test from 'node:test';
import assert from 'node:assert/strict';
import {alignOfficeLiteralRuns,officeOwnerText,createOfficeSourceAdapter,readOfficeSourceUnit,prepareOfficeStyledTarget} from '../src/office-source.mjs';
const runs=(...pairs)=>pairs.map(([text,style])=>({text,style}));
test('complete same-style source flows without proportional text slicing',()=>{
 assert.deepEqual(alignOfficeLiteralRuns(runs(['Inspect ','normal'],['the Coil.','normal']),'檢查線圈。'),['檢查線圈。','']);
});
test('exact unique ordered protected literal keeps its authored style',()=>{
 const r=runs(['Inspect ','normal'],['PVD','bold'],[' chamber.','normal']);
 assert.deepEqual(alignOfficeLiteralRuns(r,'檢查PVD Chamber。'),['檢查','PVD',' Chamber。']);
 for(const t of ['檢查腔室。','PVD檢查腔室。','檢查PVD PVD Chamber。','檢查腔室PVD'])assert.equal(alignOfficeLiteralRuns(r,t),null);
 assert.equal(alignOfficeLiteralRuns(runs(['Inspect ','normal'],['frequently','bold'],[' chamber.','normal']),'經常檢查 Chamber。'),null);
});

test('owner text grouping keeps authored breaks and not formatting tab stops or nested separate paragraphs',()=>{
 const n=(localName,textContent='',children=[])=>({localName,textContent,children});
 const first=n('t','Inspect '),last=n('t','the Coil.'),foreign=n('t','Nested'),hidden=n('t','Deleted');
 const owner=n('p','',[n('pPr','',[n('tabs','',[n('tab')])]),n('r','',[first,n('br'),last]),n('del','',[hidden]),n('p','',[foreign])]);
 assert.equal(officeOwnerText(owner,[first,last]),'Inspect \nthe Coil.');
});

// Controlled DOM boundary for source custody, not Office renderer proof.
function sourceFixture(values=[['Inspect','']]){
 class Element{
  constructor(localName,value='',children=[]){this.localName=localName;this.namespaceURI='office';this.value=value;this.children=children;this.attrs={};for(const c of children)c.parentElement=this;}
  get textContent(){return this.value+this.children.map(c=>c.textContent).join('');}
  set textContent(v){this.value=v;this.children=[];}
  contains(n){return n===this||this.children.some(c=>c.contains(n));}
  cloneNode(){const copy=new Element(this.localName,this.value,this.children.map(c=>c.cloneNode(true)));copy.attrs={...this.attrs};return copy;}
  getElementsByTagNameNS(_ns,n){return this.children.flatMap(c=>[...(c.localName===n?[c]:[]),...c.getElementsByTagNameNS(_ns,n)]);}
  replaceChildren(){this.children=[];this.value='';}
  getAttributeNS(_ns,k){return this.attrs[k]??null;}
  setAttributeNS(_ns,k,v){this.attrs[k.split(':').at(-1)]=v;}
  removeAttributeNS(_ns,k){delete this.attrs[k];}
 }
 const old=globalThis.XMLSerializer;globalThis.XMLSerializer=class{serializeToString(n){return JSON.stringify([n.localName,n.value,n.attrs,n.children.map(c=>this.serializeToString(c))]);}};
 const ts=values.map(([text])=>new Element('t',text)),p=new Element('p','',ts.map(t=>new Element('r','',[t]))),root=new Element('document','',[p]),doc={documentElement:root};
 for(const n of [root,p,...p.children,...ts])n.ownerDocument=doc;
 const adapter=createOfficeSourceAdapter('docx'),unit=adapter.register('word/document.xml',p,ts,{replaceable:true,styleKey:t=>values[ts.indexOf(t)][1]});
 return {t:ts[0],ts,p,adapter,unit,restore:()=>{globalThis.XMLSerializer=old;}};
}
test('viewer notify failure preserves actual source-bound native commit and closes only preview',()=>{
 const f=sourceFixture();try{
  let closed=0;f.adapter.attachPreview({track:()=>true,notify:()=>{throw Error('viewer');},close:()=>closed++,renderOfficeComparison:()=>({fake:true}),receipt:()=>({fake:true})});
  assert.equal(f.unit.put('檢查'),true);assert.equal(f.t.textContent,'檢查');assert.equal(readOfficeSourceUnit(f.unit).target,'檢查');assert.equal(closed,1);assert.equal(f.adapter.renderOfficeComparison({}),null);assert.equal(f.adapter.officePreviewReceipt(),null);
 }finally{f.restore();}
});
test('viewer track cannot silently mutate an original source',()=>{
 const f=sourceFixture();try{let closed=0;assert.throws(()=>f.adapter.attachPreview({track:()=>{f.t.textContent='Changed';return true;},notify:()=>true,close:()=>closed++}),/來源/u);assert.equal(closed,1);assert.equal(readOfficeSourceUnit(f.unit),null);assert.throws(()=>f.unit.put('檢查'),/變更/u);}finally{f.restore();}
});

const mixed=()=>sourceFixture([['This is ','regular'],['important','bold'],[' test.','regular']]);
const complete='這是重要的測試。',variant=wire=>{
 const ids=wire.match(/QZXMNAB[0-9]{4}CDXZQ/gu);
 assert.equal(ids.length,2);return '這是'+ids[0]+'重要的'+ids[1]+'測試。';
};
test('genuine controlled Office owner maps full accepted reading in one local variant, original style runs and complete target unchanged',async()=>{
 const f=mixed();try{
  let calls=0;assert.equal(await prepareOfficeStyledTarget(f.unit,{target:complete,terms:new Map(),current:()=>true,translate:async wire=>{calls++;return variant(wire);}}),true);
  assert.equal(calls,1);assert.equal(f.unit.put(complete),true);assert.deepEqual(f.ts.map(t=>t.textContent),['這是','重要的','測試。']);
  assert.equal(readOfficeSourceUnit(f.unit).target,complete);assert.equal(f.unit.text,'This is important test.');
 }finally{f.restore();}
});
test('stale term/source proof, changed or refused local variant keeps the complete draft and original Office XML',async()=>{
 for(const mode of ['stale','term','changed','throw']){const f=mixed();try{
  let current=true,calls=0;const terms=new Map();
  assert.equal(await prepareOfficeStyledTarget(f.unit,{target:complete,terms,current:()=>current,translate:async wire=>{calls++;if(mode==='stale')current=false;if(mode==='term')terms.set('important','重要');if(mode==='throw')throw Error('local model');return mode==='changed'?variant(wire).replace('重要的','不同的'):variant(wire);}}),false);
  current=true;terms.clear();
  assert.equal(await prepareOfficeStyledTarget(f.unit,{target:complete,terms,current:()=>current,translate:async wire=>{calls++;return variant(wire);}}),false);
  assert.equal(calls,1);assert.equal(f.unit.put(complete),false);assert.deepEqual(f.ts.map(t=>t.textContent),['This is ','important',' test.']);assert.equal(readOfficeSourceUnit(f.unit).target,complete);
 }finally{f.restore();}}
});
test('successful style proof cannot survive a current scope change at native commit',async()=>{
 const f=mixed();try{let current=true;assert.equal(await prepareOfficeStyledTarget(f.unit,{target:complete,terms:new Map(),current:()=>current,translate:async wire=>variant(wire)}),true);current=false;assert.equal(f.unit.put(complete),false);current=true;assert.equal(f.unit.put(complete),false);assert.deepEqual(f.ts.map(t=>t.textContent),['This is ','important',' test.']);}finally{f.restore();}
});

test('a current callback that mutates native XML during put cannot be overwritten or blessed',async()=>{
 const f=mixed();try{
  let mutate=false;const current=()=>{if(mutate)f.ts[0].textContent='Foreign';return true;};
  assert.equal(await prepareOfficeStyledTarget(f.unit,{target:complete,terms:new Map(),current,translate:async wire=>variant(wire)}),true);
  mutate=true;assert.throws(()=>f.unit.put(complete),/變更/u);
  assert.equal(f.ts[0].textContent,'Foreign');assert.equal(f.unit.officeTarget,null);assert.equal(readOfficeSourceUnit(f.unit),null);
 }finally{f.restore();}
});
test('current mutation of glossary or exact user-key set before first callback is refused before inference',async()=>{
 for(const mode of ['entries','userKeys','replaceKeys']){const f=mixed();try{
  const terms=new Map();terms.userKeys=new Set();let calls=0,first=true;
  const current=()=>{if(first){first=false;if(mode==='entries')terms.set('important','重要');if(mode==='userKeys')terms.userKeys.add('important');if(mode==='replaceKeys')terms.userKeys=new Set();}return true;};
  assert.equal(await prepareOfficeStyledTarget(f.unit,{target:complete,terms,current,translate:async wire=>{calls++;return variant(wire);}}),false);assert.equal(calls,0);assert.equal(f.unit.officeTarget,null);
 }finally{f.restore();}}
});
test('consumed style proof cannot be replayed to rewrite the native owner',async()=>{
 const f=mixed();try{const terms=new Map();assert.equal(await prepareOfficeStyledTarget(f.unit,{target:complete,terms,current:()=>true,translate:async wire=>variant(wire)}),true);assert.equal(f.unit.put(complete),true);assert.equal(f.unit.put(null),false);assert.equal(f.unit.put(complete),false);assert.deepEqual(f.ts.map(t=>t.textContent),['This is ','important',' test.']);}finally{f.restore();}
});
