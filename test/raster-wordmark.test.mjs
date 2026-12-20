import test from 'node:test';
import assert from 'node:assert/strict';
import * as placement from '../src/reviewed-figure-scope.mjs';
import * as bounds from '../src/pdf-image-bounds.mjs';
const digest='2b19003ff9dfe50b12d2968c5751405816c29a8f94e807f15944e15768c2fcf6';
const asset={width:353,height:173,digest};
test('vendor artwork proof maps exactly three text strips and leaves the upper-left icon clear',()=>{
  const plan=placement.verifiedRasterWordmark?.({asset,anchor:[200,300,553,473],occupied:[]});
  assert.ok(plan,'identical verified artwork could safely replace text at a different PDF position');
  assert.deepEqual(plan.map(t=>t.box),[[304,366,553,473],[200,338,553,363],[200,300,553,336]]);
  assert.deepEqual(plan.map(t=>t.labels[0].text),['豐美泰克國際','Wilshire 污染控制部門','關鍵表面清潔']);
  assert.ok(plan.every(t=>!(t.box[0]<301&&t.box[3]>366)));
});
test('graphic substitution requires exact asset identity and rejects collision or distortion',()=>{
  const args={asset,anchor:[200,300,553,473],occupied:[]};
  const plan=placement.verifiedRasterWordmark;
  assert.equal(typeof plan,'function');
  assert.equal(plan({...args,asset:{...asset,digest:'0'.repeat(64)}}),null);
  assert.equal(plan({...args,anchor:[200,300,600,330]}),null);
  assert.equal(plan({...args,occupied:[[305,372,315,381]]}),null);
});
test('PDF placement maps an upright single named XObject without accepting a mirrored twin',()=>{
  const ops={save:10,restore:11,transform:12,paintImageXObject:85};
  const scan=bounds.namedUprightRasterPlacements;
  assert.equal(typeof scan,'function');
  assert.deepEqual(scan({fnArray:[10,12,85,11,10,12,85,11],argsArray:[[],[353,0,0,173,200,300],['x',353,173],[],[],[-353,0,0,173,553,300],['flip',353,173],[]]},ops),[
    {anchor:[200,300,553,473],name:'x',width:353,height:173,operatorIndex:2}
  ]);
});
test('paint authorization excludes nonwhite or transparent pixels behind the source image',()=>{
 const verify=placement.isWordmarkPaperBackdrop;
 assert.equal(typeof verify,'function');
 const ordinary=Uint8Array.from([255,255,255,255,255,255,255,255]);
 assert.equal(verify(ordinary),true);
 const added=ordinary.slice();added[1]=0;
 assert.equal(verify(added),false);
 const clear=ordinary.slice();clear[3]=0;
 assert.equal(verify(clear),false,'verified cover requires opaque backing');
});
const syntheticRecord={
 width:90,height:45,digest:'a'.repeat(64),source:'Synthetic brand · synthetic division · synthetic tagline',
 protected:[[0,0,18,19]],
 strips:[
   {role:'brand',region:[21,0,90,19],text:'品牌',ink:'#005e94',fraction:.7},
   {role:'division',region:[0,20,90,30],text:'部門',ink:'#141414',fraction:.7},
   {role:'tagline',region:[0,31,90,45],text:'標語',ink:'#005e94',fraction:.7},
 ],
};
test('a second reviewed artwork can be added as validated placement data without changing code',()=>{
 const catalog=[syntheticRecord];
 const syntheticAsset={width:90,height:45,digest:'a'.repeat(64)};
 assert.equal(placement.isRasterWordmarkSize(90,45,catalog),true);
 for(const anchor of [[10,20,190,110],[-23,601,247,736],[224,6400,359,6467.5]]){
   const out=placement.verifiedRasterWordmark({asset:syntheticAsset,anchor,catalog});
   assert.deepEqual(out.map(x=>x.labels[0].text),['品牌','部門','標語']);
   assert.ok(out[0].box[0]>anchor[0]+.20*(anchor[2]-anchor[0]));
 }
 assert.equal(placement.verifiedRasterWordmark({asset:syntheticAsset,anchor:[10,20,190,110],catalog:[...catalog,syntheticRecord]}),null);
 assert.equal(placement.verifiedRasterWordmark({asset:{...syntheticAsset,digest:'A'.repeat(64)},anchor:[10,20,190,110],catalog}),null);
 const touching={...syntheticRecord,protected:[[18,0,45,10]]};
 assert.equal(placement.verifiedRasterWordmark({asset:syntheticAsset,anchor:[10,20,190,110],catalog:[touching]}),null);
 const badRole={...syntheticRecord,strips:[...syntheticRecord.strips.slice(0,2),{...syntheticRecord.strips[2],role:'brand'}]};
 assert.equal(placement.verifiedRasterWordmark({asset:syntheticAsset,anchor:[10,20,190,110],catalog:[badRole]}),null);
});
test('every glyph must have measured ink within every strip before a single composite is committed',()=>{
 const plan=placement.verifiedRasterWordmark({asset,anchor:[20,200,373,373]});
 const fit=placement.fitRasterWordmark;
 assert.equal(typeof fit,'function');
 const measure=(t,s)=>({width:s*t.length*.6,left:s*t.length*.3,right:s*t.length*.3,ascent:s*.45,descent:s*.45});
 assert.equal(fit(plan,measure)?.length,3);
 assert.equal(fit(plan,(t,s)=>t==='關鍵表面清潔'?{...measure(t,s),descent:90}:measure(t,s)),null);
 assert.equal(fit(plan,(t,s)=>t.startsWith('Wilshire')?{...measure(t,s),right:650}:measure(t,s)),null);
 assert.equal(fit(plan,(t,s)=>t==='豐美泰克國際'?{width:20}:measure(t,s)),null,'missing metrics are not proof');
 assert.equal(fit(plan,(t,s)=>t==='豐美泰克國際'?{...measure(t,s),ascent:0,descent:0}:measure(t,s)),null,'empty glyphs are not proof');
});
test('all exact source strips must exist and have independently blank opaque backing',()=>{
 const plan=placement.verifiedRasterWordmark({asset,anchor:[0,0,353,173]});
 const clear=Uint8Array.from([255,255,255,255]), contaminated=Uint8Array.from([255,255,0,255]);
 const inspect=placement.verifyRasterWordmarkBacking;
 assert.equal(typeof inspect,'function');
 assert.equal(inspect(plan,()=>clear),true);
 assert.equal(inspect(plan,(_,i)=>i===1?contaminated:clear),false);
 assert.equal(inspect(plan,(_,i)=>i===2?null:clear),false);
 assert.equal(inspect(plan.slice(0,2),()=>clear),false);
});
test('the composite is published once, never partially after a fit or paint failure',async()=>{
 const run=placement.publishRasterWordmark;
 assert.equal(typeof run,'function');
 const plan=placement.verifiedRasterWordmark({asset,anchor:[0,0,353,173]});
 const good=()=>({width:22,left:11,right:11,ascent:5,descent:4});
 const history=[];
 const publish=async fitted=>{history.push(fitted.map(v=>v.text));return true;};
 assert.equal(await run(plan,()=>null,publish),null);
 assert.deepEqual(history,[]);
 assert.equal(await run(plan,good,async()=>false),null);
 assert.deepEqual(history,[]);
 assert.equal((await run(plan,good,publish))?.length,3);
 assert.deepEqual(history,[['豐美泰克國際','Wilshire 污染控制部門','關鍵表面清潔']]);
 const asymmetric=placement.fitRasterWordmark(plan,()=>({width:22,left:11,right:11,ascent:5,descent:2}));
 assert.ok(asymmetric);
 assert.ok(asymmetric.every(f=>f.y===(f.box[1]+f.box[3])/2-1.5),'center the ink, not the browser middle baseline');
});


test('only supported transforms authorize a named image crop',()=>{
 const ops={save:10,restore:11,transform:12,paintImageXObject:85,paintInlineImageXObject:86};
 const invalid=[
  [0,353,-173,0,100,200],[-353,0,0,-173,100,200],
  [353,.001,0,173,100,200],[353,0,.001,173,100,200],
  [0,0,0,173,100,200],[353,0,0,173,NaN,200],
 ];
 for(const m of invalid)assert.deepEqual(bounds.namedUprightRasterPlacements({fnArray:[12,85],argsArray:[m,['bad',353,173]]},ops),[]);
 assert.deepEqual(bounds.namedUprightRasterPlacements({fnArray:[12,86],argsArray:[[353,0,0,173,100,200],['inline',353,173]]},ops),[]);
});

test('display intent may renumber the image name but not its candidate source placement',()=>{
 const match=bounds.sameUprightRasterPlacement;
 assert.equal(typeof match,'function');
 const a={operatorIndex:28,anchor:[20,20,373,193],name:'analysis_1',width:353,height:173};
 assert.equal(match(a,{...a,name:'display_2'}),true,'decoder-local XObject IDs may differ across intent');
 assert.equal(match(a,{...a,operatorIndex:29}),false);
 assert.equal(match(a,{...a,width:352}),false);
 assert.equal(match(a,{...a,anchor:[20,21,373,194]}),false);
});
