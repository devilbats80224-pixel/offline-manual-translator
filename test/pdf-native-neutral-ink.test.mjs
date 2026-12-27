import test from 'node:test';import assert from 'node:assert/strict';
import {planNeutralNativeInk,recoverNeutralNativeInk} from '../src/pdf-native-neutral-ink.mjs';
import {pdfInk} from '../src/pdf-style.mjs';
const ops={showText:1,setFont:2,setFillRGBColor:3,save:4,restore:5};
const fixture=()=>{
 const width=10,height=10,probe=[2,2,6,6],source='Source',box={x:2,y:4,w:6,h:4},items=[{str:source,dir:'ltr',transform:[1,0,0,1,2,4],width:6,height:4}],list={fnArray:[2,1],argsArray:[['font',4],[[...source].map(unicode=>({unicode}))]]},viewport={convertToViewportPoint:(x,y)=>[x,10-y]};
 const bytes=()=>new Uint8ClampedArray(width*height*4).fill(255),alphaOriginal=bytes(),alphaFree=bytes(),alphaSelected=bytes(),defaultOriginal=new Uint8ClampedArray(6*6*4).fill(255),defaultFree=defaultOriginal.slice();
 for(let n=0;n<24;n++){const x=2+n%6,y=2+Math.floor(n/6);const k=(y*width+x)*4;alphaOriginal.fill(0,k,k+3);defaultOriginal.set(n<12?[0,0,0,255]:[200,0,0,255],n*4);}
 const cfg={source,box,items,list,ops,viewport,probe,top:2,bottom:8,width,height};return {cfg,width,height,probe,alphaOriginal,alphaFree,alphaSelected,defaultOriginal,defaultFree};
};
function proof(x){const plan=planNeutralNativeInk(x.cfg);assert.ok(plan);assert.equal(plan.font,'font');assert.equal(plan.filter(1,x.cfg.list),false);return {plan,...x};}
test('opaque mixed hue remains RED; independent exact selected omission/alpha and same backdrop recover only neutral source ink',()=>{const x=fixture();assert.equal(pdfInk(x.defaultOriginal,x.defaultFree),null);assert.equal(recoverNeutralNativeInk(proof(x)),'rgb(0, 0, 0)');});
test('ambiguous native identity, wrong geometry, nonblack authored source, native neighbor and changed selected operation held',()=>{for(const modify of [x=>x.cfg.items.push({...x.cfg.items[0]}),x=>x.cfg.box.x=3,x=>x.cfg.list={fnArray:[3,2,1],argsArray:[['#ff0000'],...x.cfg.list.argsArray]},x=>x.cfg.items.push({str:'neighbor',dir:'ltr',transform:[1,0,0,1,3,4],width:1,height:2}),x=>x.cfg.list.fnArray.push(1)]){const x=fixture();modify(x);assert.equal(planNeutralNativeInk(x.cfg),null);}const x=fixture(),plan=planNeutralNativeInk(x.cfg),altered=structuredClone(x.cfg.list);altered.argsArray[1][0][0].unicode='X';assert.equal(plan.filter(1,altered),true);assert.equal(plan.selected(),false);assert.equal(recoverNeutralNativeInk({...x,plan}),null);});
test('outside delta, all-text mismatch, background delta, alpha drift, insufficient removal and colored actual ink held',()=>{for(const modify of [x=>x.alphaSelected[0]=0,x=>x.alphaFree[(2*10+2)*4]=0,x=>x.defaultFree[0]=254,x=>x.alphaSelected[3]=0,x=>x.alphaOriginal.fill(255),x=>{for(let i=0;i<x.alphaOriginal.length;i+=4)if(x.alphaOriginal[i]===0)x.alphaOriginal[i]=200;}]){const x=proof(fixture());modify(x);assert.equal(recoverNeutralNativeInk(x),null);}const forged=proof(fixture());assert.equal(recoverNeutralNativeInk({...forged,plan:{...forged.plan}}),null);const x=proof(fixture());x.plan.filter(1,x.cfg.list);assert.equal(recoverNeutralNativeInk(x),null);});
test('host only acquires selected alpha ink when existing style path refuses mixed hue, preserves default backdrop and fit gates',async()=>{const {readFile}=await import('node:fs/promises'),s=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8');assert.match(s,/!ink&&defaultReason==='mixed-hue'&&!emphasis&&traits\)ink=await neutralInkForMixedHue/);assert.match(s,/unit\.boxes\.map\(b=>b\.text\)\.join\(' '\)!==unit\.orig/);assert.match(s,/unit\.boxes\.some\(b=>b\.noOverlay\|\|b\.styleRuns\?\.length!==1/);assert.match(s,/graph.every\(\(g,i\)=>boxes\[i\]===g.b&&g.b.styleRuns===g.runs/);assert.match(s,/alphaInkAttempts\.set\(box,\{work,live\}\)/);assert.match(s,/procedureGuards\.push\(live\)/);assert.match(s,/defaultFree:p\.clean\.context\.getImageData\(\.\.\.probe\)\.data/);assert.match(s,/return \{ink,left,top,width:right-left,height:bottom-top,background:p\.clean\.canvas,\.\.\.traits\}/);});
test('positive-origin neighbor extents are finite width/height; far neighbor clear, true overlap and invalid projection held',()=>{const x=fixture().cfg;x.width=200;x.height=200;x.probe=[40,40,6,6];x.top=40;x.bottom=46;x.box={x:40,y:154,w:6,h:4};x.items=[{str:x.source,dir:'ltr',transform:[1,0,0,1,40,154],width:6,height:4}];x.viewport={convertToViewportPoint:(a,b)=>[a,200-b]};const near={str:'other',dir:'ltr',transform:[1,0,0,1,70,154],width:30,height:4};x.items.push(near);assert.ok(planNeutralNativeInk(x));near.transform[4]=43;assert.equal(planNeutralNativeInk(x),null);near.transform[4]=70;const valid=x.viewport.convertToViewportPoint;x.viewport={convertToViewportPoint:(a,b)=>a>=70?[NaN,200-b]:valid(a,b)};assert.equal(planNeutralNativeInk(x),null);x.viewport={convertToViewportPoint:valid};near.width=0;assert.equal(planNeutralNativeInk(x),null);});
test('one native item with two exact reset shows admits only complete independently observed neutral ink',()=>{
 const x=fixture();Object.assign(x.cfg.ops,{setTextMatrix:6,setCharSpacing:7,setWordSpacing:8,clip:9});
 const a=x.cfg.list.argsArray[1][0];x.cfg.list={fnArray:[2,1,7,8,6,1],argsArray:[['font',4],[a.slice(0,3)],[0],[0],[[1,0,0,1,5,4]],[a.slice(3)]]};
 const plan=planNeutralNativeInk(x.cfg);assert.ok(plan);assert.equal(plan.filter(1,x.cfg.list),false);assert.equal(plan.selected(),false);assert.equal(plan.filter(5,x.cfg.list),false);assert.equal(plan.selected(),true);
 assert.equal(recoverNeutralNativeInk({...x,plan}),'rgb(0, 0, 0)');assert.equal(recoverNeutralNativeInk({...x,plan}),null);
 for(const mutate of [l=>{l.fnArray[4]=9;},l=>{l.fnArray[4]=7;l.argsArray[4]=[0];},l=>{l.argsArray[4][0][1]=1;},l=>{l.fnArray.splice(4,0,3);l.argsArray.splice(4,0,['#ff0000']);},l=>{l.fnArray.push(1,9,1);l.argsArray.push([a.slice(0,3)],null,[a.slice(3)]);}]){
  const prior=x.cfg.list,foreign=structuredClone(prior);mutate(foreign);assert.equal(planNeutralNativeInk({...x.cfg,list:foreign}),null);
 }
 for(const mutate of [l=>{l.argsArray[4][0][4]++;},l=>{l.argsArray[1][0][0].unicode='X';},l=>{l.argsArray[0][0]='foreign';}]){
  const p=planNeutralNativeInk(x.cfg),foreign=structuredClone(x.cfg.list);mutate(foreign);assert.equal(p.filter(1,x.cfg.list),false);assert.equal(p.filter(5,foreign),true);assert.equal(p.selected(),false);assert.equal(recoverNeutralNativeInk({...x,plan:p}),null);
 }
 const p=planNeutralNativeInk(x.cfg);assert.equal(p.filter(5,x.cfg.list),true);assert.equal(p.filter(1,x.cfg.list),false);assert.equal(p.selected(),false);
});
test('exact terminal ASCII space and independent relative cursor resets permit only selected source ink',()=>{
 const create=()=>{
  const x=fixture();Object.assign(x.cfg.ops,{moveText:6,setCharSpacing:7,setWordSpacing:8,clip:9,setLeadingMoveText:10,endText:11});
  const glyph=s=>[[...s].map(unicode=>unicode===' '?{unicode,fontChar:' ',isSpace:true,isInFont:false,accent:null,isRotated:false,width:226}:{unicode})];
  x.font={loadedName:'font',missingFile:false,isInvalidPDFjsFont:false,isType3Font:false,vertical:false};
  x.cfg.resolveFont=()=>x.font;x.cfg.rendererVersion='6.5.438';
  x.cfg.list={fnArray:[2,6,1,7,8,6,1,8,10,1],argsArray:[['font',4],[-2,-1],glyph('Sou'),[0],[0],[3,0],glyph('rce '),[0],[0,-1],glyph('Foreign')]};
  return x;
 };
 const x=create(),p=planNeutralNativeInk(x.cfg);assert.ok(p);assert.equal(p.filter(2,x.cfg.list),false);assert.equal(p.filter(6,x.cfg.list),false);assert.equal(p.filter(9,x.cfg.list),true);assert.ok(p.selected());
 assert.equal(recoverNeutralNativeInk({...x,plan:p}),'rgb(0, 0, 0)');
 for(const mutate of [
  l=>{l.argsArray[6][0].push({unicode:' '});},l=>{l.argsArray[2][0].push({unicode:' '});},l=>{l.argsArray[6][0].at(-1).unicode='\u00a0';},
  l=>{l.argsArray[6][0].at(-1).fontChar='X';},l=>{l.argsArray[6][0].at(-1).isInFont=true;},l=>{l.argsArray[6][0].at(-1).isSpace=false;},
  l=>{l.argsArray[6][0].at(-1).accent={fontChar:'x'};},l=>{l.argsArray[6][0].at(-1).isRotated=true;},l=>{l.argsArray[6][0].at(-1).vmetric=[1,1,1];},l=>{l.argsArray[6][0].at(-1).width=NaN;},
  l=>{l.argsArray[5]=[3,1];},l=>{l.argsArray[5]=[-3,0];},l=>{l.fnArray[5]=9;},l=>{l.fnArray[8]=9;},l=>{l.fnArray[1]=9;},
  l=>{l.fnArray[8]=7;l.argsArray[8]=[0];},l=>{l.fnArray.splice(5,0,3);l.argsArray.splice(5,0,['#ff0000']);},
  l=>{l.fnArray.push(6,1);l.argsArray.push([1,0],[[...'Source '].map(unicode=>({unicode}))]);}
 ]){const f=create();mutate(f.cfg.list);assert.equal(planNeutralNativeInk(f.cfg),null);}
 for(const change of [x=>delete x.cfg.resolveFont,x=>x.cfg.rendererVersion='6.5.439',x=>x.font=null,x=>delete x.font.missingFile,
  x=>x.font.missingFile=true,x=>x.font.isInvalidPDFjsFont=true,x=>x.font.isType3Font=true,x=>x.font.vertical=true,x=>x.font.loadedName='foreign',
  x=>Object.defineProperty(x.font,'missingFile',{get:()=>false})]){
  const f=create();change(f);assert.equal(planNeutralNativeInk(f.cfg),null);
 }
 for(const change of [x=>x.font={...x.font},x=>x.font.missingFile=true]){
  const f=create(),p=planNeutralNativeInk(f.cfg);assert.ok(p);assert.equal(p.filter(2,f.cfg.list),false);change(f);
  assert.equal(p.filter(6,f.cfg.list),true);assert.equal(p.selected(),false);assert.equal(recoverNeutralNativeInk({...f,plan:p}),null);
 }
 const after=create(),sealed=planNeutralNativeInk(after.cfg);assert.equal(sealed.filter(2,after.cfg.list),false);assert.equal(sealed.filter(6,after.cfg.list),false);
 after.font.missingFile=true;assert.equal(sealed.selected(),false);after.font.missingFile=false;assert.equal(sealed.selected(),false);
 const stale=create(),seal=planNeutralNativeInk(stale.cfg),changed=structuredClone(stale.cfg.list);changed.argsArray[5][0]++;
 assert.equal(seal.filter(2,stale.cfg.list),false);assert.equal(seal.filter(6,changed),true);assert.equal(seal.selected(),false);assert.equal(recoverNeutralNativeInk({...stale,plan:seal}),null);
});
