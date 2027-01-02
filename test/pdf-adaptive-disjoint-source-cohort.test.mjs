import test from 'node:test';import assert from 'node:assert/strict';
import {prepareAdaptiveDisjointSourceCohort} from '../src/pdf-adaptive-disjoint-source-cohort.mjs';
const point=(x,y)=>[x,y],w=16,h=8;
const frame=pixels=>({w,h,pixels,point});
function specimen(){
 const a=new Uint8ClampedArray(w*h*4).fill(255),b=new Uint8ClampedArray(a),d=new Uint8ClampedArray(a),scopes=[[1,1,5,4],[7,1,11,4],[1,5,5,8]],groups=[[1],[3],[5]],decorations=[[],[],[6]],support=scopes.map(q=>[q.slice()]);
 for(const [idx,[l,t,r,bot]] of scopes.entries())for(let y=t;y<bot;y++)for(let x=l;x<r;x++){const k=(y*w+x)*4;a[k]=a[k+1]=a[k+2]=0;if(idx===2)d[k]=d[k+1]=d[k+2]=0;}
 const original={...frame(a),sourcePaintSupport:support},clean=frame(b),joint=frame(d);let active=true;
 return {args:{original,clean,scopes,protectedScopes:[],groups,decorations,operatorCount:10,current:()=>active},joint,stop:()=>{active=false;}};
}
test('independent recorded disjoint support admits actual joint alpha-only frame, decorated row stays isolated',()=>{
 const s=specimen(),q=prepareAdaptiveDisjointSourceCohort(s.args);assert.deepEqual(q.indices,[0,1]);assert.deepEqual(q.groups,[[1],[3]]);assert.equal(q.admit(s.joint),true);
 for(const i of [0,1]){const r=q.read(i);assert.ok(r);assert.notEqual(r.pixels.buffer,s.args.original.pixels.buffer);const again=q.read(i);assert.notEqual(r.pixels.buffer,again.pixels.buffer);for(let c=0;c<w*h;c++){const [l,t,rr,bb]=s.args.scopes[i],inside=c%w>=l&&c%w<rr&&Math.floor(c/w)>=t&&Math.floor(c/w)<bb;assert.equal(r.pixels[c*4],inside?255:s.args.original.pixels[c*4]);}}
 assert.equal(q.read(2),null);s.stop();assert.equal(q.read(0),null);assert.equal(q.current(),false);
});
test('joint never infers disjoint support from its output: overlaps, foreign pixel and mismatched actual clean held',()=>{
 let s=specimen();s.args.original.sourcePaintSupport[0]=[[1,1,8,4]];assert.equal(prepareAdaptiveDisjointSourceCohort(s.args),null);
 s=specimen();s.args.scopes[0]=[1,1,7.2,4];assert.equal(prepareAdaptiveDisjointSourceCohort(s.args),null);
 s=specimen();s.args.groups[1]=[1];assert.equal(prepareAdaptiveDisjointSourceCohort(s.args),null);
 s=specimen();let q=prepareAdaptiveDisjointSourceCohort(s.args);s.joint.pixels[0]=0;assert.equal(q.admit(s.joint),false);
 s=specimen();q=prepareAdaptiveDisjointSourceCohort(s.args);s.joint.pixels[(1*w+1)*4]=0;assert.equal(q.admit(s.joint),false);
 s=specimen();q=prepareAdaptiveDisjointSourceCohort(s.args);s.args.original.sourcePaintSupport[0][0][0]=0;assert.equal(q.current(),false);s.args.original.sourcePaintSupport[0][0][0]=1;assert.equal(q.current(),false);assert.equal(q.admit(s.joint),false);
 s=specimen();q=prepareAdaptiveDisjointSourceCohort(s.args);s.args.scopes[0]=s.args.scopes[0].slice();assert.equal(q.current(),false);
 s=specimen();let invoked=0;Object.defineProperty(s.args.original.sourcePaintSupport[0][0],'0',{get(){invoked++;return 1;}});assert.equal(prepareAdaptiveDisjointSourceCohort(s.args),null);assert.equal(invoked,0);
});

test('ineligible actual support cohort skips viewport callbacks and pixel custody, eligible proof is unchanged',()=>{
 const run=(kind)=>{const s=specimen(),reasons=[];let calls=0,live=0;const p=(x,y)=>{calls++;return [x,y];},matrix=[1,0,0,1,0,0];
  s.args.original.point=p;s.args.clean.point=p;s.args.original.viewportTransform=matrix;s.args.clean.viewportTransform=matrix.slice();
  s.args.sourceGeometry={transform:matrix,current:()=>true};s.args.cleanGeometry={transform:s.args.clean.viewportTransform,current:()=>true};
  s.args.current=()=>{live++;return true;};s.args.onRefusal=r=>reasons.push(r);
  if(kind==='decoration')s.args.decorations[1]=[7];
  if(kind==='geometry')s.args.scopes[0]=[1,1,7.2,4];
  const q=prepareAdaptiveDisjointSourceCohort(s.args);
  return {q,calls,live,reasons,s};
 };
 for(const reason of ['decoration','geometry']){const r=run(reason);assert.equal(r.q,null);assert.deepEqual(r.reasons,[reason]);assert.equal(r.calls,0);assert.equal(r.live,0);}
 const r=run('eligible');assert.ok(r.q);assert.deepEqual(r.q.indices,[0,1]);assert.ok(r.calls>0&&r.live>0);assert.equal(r.q.admit(r.s.joint),true);assert.ok(r.q.read(0));
});

test('grouped actual operator callback executes all native operations and restores alpha, duplicate/wrong op denied',async()=>{
 const {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter}=await import('../src/pdf-native-display-replacement.mjs'),ctx={globalAlpha:1},list={fnArray:[1,42,1,42,1]},groups=[[1],[3]],f=bindAdaptiveGroupedAlphaPaintFilter(groups,5,42,ctx);assert.ok(f);
 for(let i=0;i<5;i++){assert.equal(f.filter(i,list),true);assert.equal(ctx.globalAlpha,[1,3].includes(i)?0:1);}assert.equal(f.complete(),true);assert.equal(ctx.globalAlpha,1);
 assert.equal(bindAdaptiveGroupedAlphaPaintFilter([[1],[1]],5,42,ctx),null);
 const bad=bindAdaptiveGroupedAlphaPaintFilter(groups,5,42,ctx);assert.equal(bad.filter(1,{fnArray:[1,1,1,42,1]}),false);assert.equal(bad.complete(),false);
 const large=bindAdaptiveAlphaPaintFilter(Array.from({length:25},(_,i)=>i),30,42,ctx);assert.ok(large);const all={fnArray:Array(30).fill(42)};for(let i=0;i<30;i++)assert.equal(large.filter(i,all),true);assert.equal(large.complete(),true);assert.equal(bindAdaptiveAlphaPaintFilter([30],30,42,ctx),null);
});

test('actual tiny PDF.js recorded source, joint alpha suppression equals every independently rendered line',async()=>{
 const {PDFDocument,StandardFonts}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas');
 const {bindAdaptiveGroupedAlphaPaintFilter,bindAdaptiveAlphaPaintFilter}=await import('../src/pdf-native-display-replacement.mjs');
 const make=async(write)=>{const d=await PDFDocument.create(),p=d.addPage([160,200]);if(write){const f=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<4;i++)p.drawText('Native row '+i,{x:12,y:30+i*40,size:10,font:f});}return d.save();};
 const open=data=>getDocument({data:new Uint8Array(data),disableFontFace:true,fontExtraProperties:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS});
 const source=open(await make(true)),cleanTask=open(await make(false));
 try{
  const page=await (await source.promise).getPage(1),cleanPage=await (await cleanTask.promise).getPage(1),vp=page.getViewport({scale:1.25}),ww=Math.ceil(vp.width),hh=Math.ceil(vp.height),point=(x,y)=>vp.convertToViewportPoint(x,y);
  const list=await page.getOperatorList(),groups=list.fnArray.flatMap((k,i)=>k===OPS.showText?[[i]]:[]);assert.equal(groups.length,4);
  const render=async(p,filterFactory=null,recordOperations=false)=>{const canvas=createCanvas(ww,hh),g=canvas.getContext('2d'),f=filterFactory?.(g);try{if(filterFactory)assert.ok(f);await p.render({canvas,canvasContext:g,viewport:vp,background:'white',recordOperations,...(f?{operationsFilter:f.filter}:{})}).promise;if(f)assert.equal(f.complete(),true);return {w:ww,h:hh,pixels:new Uint8ClampedArray(g.getImageData(0,0,ww,hh).data),point};}finally{canvas.width=canvas.height=1;}};
  const original=await render(page,null,true),clean=await render(cleanPage),record=page.recordedBBoxes;assert.ok(record);
  original.sourcePaintSupport=groups.map(g=>g.map(i=>{assert.equal(record.isEmpty(i),false);const q=[record.minX(i),record.minY(i),record.maxX(i),record.maxY(i)],a=vp.convertToPdfPoint(Math.floor(q[0]*ww),Math.floor(q[1]*hh)),b=vp.convertToPdfPoint(Math.ceil(q[2]*ww),Math.ceil(q[3]*hh));return [Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];}));
  const scopes=original.sourcePaintSupport.map(g=>{const q=g[0];return [Math.max(0,q[0]-1),Math.max(0,q[1]-1),Math.min(160,q[2]+1),Math.min(200,q[3]+1)];});
  const cohort=prepareAdaptiveDisjointSourceCohort({original,clean,scopes,groups,decorations:groups.map(()=>[]),operatorCount:list.fnArray.length,current:()=>true});assert.ok(cohort);
  const oldStart=performance.now(),individual=[];for(const i of cohort.indices)individual.push(await render(page,g=>bindAdaptiveAlphaPaintFilter(groups[i],list.fnArray.length,OPS.showText,g)));const oldMs=performance.now()-oldStart;
  const newStart=performance.now(),joint=await render(page,g=>bindAdaptiveGroupedAlphaPaintFilter(cohort.groups,list.fnArray.length,OPS.showText,g));assert.equal(cohort.admit(joint),true);
  for(const [n,i] of cohort.indices.entries())assert.deepEqual(cohort.read(i).pixels,individual[n].pixels);const newMs=performance.now()-newStart;
  console.log(JSON.stringify({syntheticActualPdfjsSourceCohortRows:cohort.indices.length,oldFullRenders:individual.length,newFullRenders:1,oldMs:Math.round(oldMs*100)/100,newMs:Math.round(newMs*100)/100}));
 }finally{await source.destroy();await cleanTask.destroy();}
});

test('actual bounded complex source page reuses independent recorded 120 shows and 12 isolated row deltas',async()=>{
 const {PDFDocument,StandardFonts}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas'),{createHash}=await import('node:crypto');
 const {readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,prepareAdaptiveAuthoredSourceFilterSession}=await import('../src/pdf-native-display-replacement.mjs');
 const {reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs');
 const bg=createCanvas(300,420),g=bg.getContext('2d');g.fillStyle='#ffffff';g.fillRect(0,0,300,420);for(let i=0;i<60;i++){g.fillStyle=i%2?'#999999':'#bbbbbb';g.fillRect(270,7*i,30,4);}const png=bg.toBuffer('image/png');bg.width=bg.height=1;
 const make=async(write)=>{const d=await PDFDocument.create(),p=d.addPage([300,420]),image=await d.embedPng(png);p.drawImage(image,{x:0,y:0,width:300,height:420});if(write){const f=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<12;i++)for(let j=0;j<10;j++)p.drawText('Aa',{x:12+j*24,y:22+i*32,size:9,font:f});}return d.save();};
 const open=data=>getDocument({data:new Uint8Array(data),disableFontFace:true,fontExtraProperties:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS});
 const sourceBytes=new Uint8Array(await make(true)),cleanBytes=new Uint8Array(await make(false)),source=open(sourceBytes);
 try{
  const page=await (await source.promise).getPage(1),list=await page.getOperatorList(),shows=list.fnArray.flatMap((k,i)=>k===OPS.showText?[i]:[]);assert.equal(shows.length,120);const groups=Array.from({length:12},(_,i)=>shows.slice(i*10,i*10+10)),H=p=>createHash('sha256').update(p).digest('hex'),current=()=>true,scale=1.5;
  const sourceShowHashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups);assert.ok(sourceShowHashes);
  const proof={sourceSha:H(sourceBytes),sourceShowGroups:groups,sourceShowHashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,sourceUnderlineGroups:groups.map(()=>[]),protectedScopes:[[270,0,300,420]]};
  let textReads=0,operatorReads=0;
  const countedOpen=data=>{const task=open(data);return {promise:task.promise.then(d=>({numPages:d.numPages,getPage:async n=>{const pg=await d.getPage(n),text=pg.getTextContent.bind(pg),ops=pg.getOperatorList.bind(pg);pg.getTextContent=(...a)=>{textReads++;return text(...a);};pg.getOperatorList=(...a)=>{operatorReads++;return ops(...a);};return pg;}})),destroy:()=>task.destroy()};};
  const prepare=()=>readRetainedAdaptiveAuthoredSourcePageAtScale(countedOpen,sourceBytes,1,createCanvas,null,scale,proof,current);
  const first=await prepare();assert.ok(first);
  const scopes=first.renders[0].sourcePaintSupport.map(g=>[Math.max(0,Math.min(...g.map(q=>q[0]))-1),Math.max(0,Math.min(...g.map(q=>q[1]))-1),Math.min(300,Math.max(...g.map(q=>q[2]))+1),Math.min(420,Math.max(...g.map(q=>q[3]))+1)]);
  const clean=await readReviewedVisiblePreviewPageAtScale(open,cleanBytes,1,createCanvas,null,scale);assert.ok(clean);
  const args={open:countedOpen,source:sourceBytes,pageNumber:1,createCanvas,signal:null,scale,proof,sourceScopes:scopes,current};
  const beforeNative=[textReads,operatorReads],oldStages=[],oldStart=performance.now(),old=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:first,onStage:x=>oldStages.push(x)});assert.ok(old);assert.deepEqual([textReads,operatorReads],beforeNative,'actual same-task retained source metadata must need no second text/operator query');
  const individual=[];try{for(let i=0;i<groups.length;i++){const f=await old.read(i);assert.ok(f);individual.push(H(f.pixels));}}finally{await old.close();}
  const oldMs=performance.now()-oldStart,second=await prepare();assert.ok(second);assert.deepEqual(second.renders[0].sourcePaintSupport,first.renders[0].sourcePaintSupport);
  const secondNative=[textReads,operatorReads],newStages=[],newStart=performance.now(),now=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:second,expectedClean:clean.renders[0],onStage:x=>newStages.push(x)});assert.ok(now);assert.deepEqual([textReads,operatorReads],secondNative);
  try{for(let i=0;i<groups.length;i++){const f=await now.read(i);assert.ok(f);assert.equal(H(f.pixels),individual[i]);}}finally{await now.close();}
  const newMs=performance.now()-newStart;
  assert.equal(oldStages.filter(x=>x==='filtered-source-render').length,12);assert.equal(newStages.filter(x=>x==='filtered-source-cohort-render').length,1);assert.equal(newStages.includes('filtered-source-cohort-current'),true);assert.equal(newStages.filter(x=>x==='filtered-source-render').length,0);
  console.log(JSON.stringify({syntheticComplexActualPdfjsSourceRows:groups.length,nativeShows:shows.length,oldFullRenders:12,newFullRenders:1,oldMs:Math.round(oldMs*100)/100,newMs:Math.round(newMs*100)/100}));
 }finally{await source.destroy();}
});

test('whole owner independent joint raw frame only attributes unique actual show and owned decoration pixels',()=>{
 const make=()=>{const s=specimen(),a=s.args.original,b=s.args.clean,actual={...frame(new Uint8ClampedArray(b.pixels))};
  // Actual recorded row supports are disjoint; declared row rectangles
  // overlap in blank space. The third row has one owned decoration.
  s.args.scopes[0]=[1,1,7,4];s.args.scopes[1]=[6,1,11,4];
  a.sourceDecorationPaintSupport=[[],[],[[1,5,5,8]]];
  return {s,actual,args:{...s.args,wholeOwner:true}};
 };
 let {s,actual,args}=make();assert.equal(prepareAdaptiveDisjointSourceCohort(s.args),null,'old optional cohort cannot combine decorated/overlapping owner');
 let q=prepareAdaptiveDisjointSourceCohort(args);assert.ok(q?.wholeOwner);assert.deepEqual(q.indices,[0,1,2]);assert.ok(q.admit(actual));
 for(const i of q.indices){const row=q.read(i);assert.ok(row);const [l,t,r,b]=s.args.original.sourcePaintSupport[i][0];for(let c=0;c<w*h;c++){const x=c%w,y=Math.floor(c/w),inside=x>=l&&x<r&&y>=t&&y<b;assert.equal(row.pixels[c*4],inside?255:s.args.original.pixels[c*4]);}}
 ({s,actual,args}=make());args.original.sourceDecorationPaintSupport=null;assert.equal(prepareAdaptiveDisjointSourceCohort(args),null,'foreign or unknown decoration unavailable');
 ({s,actual,args}=make());args.original.sourcePaintSupport[1][0]=[4,1,11,4];assert.equal(prepareAdaptiveDisjointSourceCohort(args),null,'actual changed pixel has two recorded owners');
 ({s,actual,args}=make());args.protectedScopes=[[1,1,2,2]];assert.equal(prepareAdaptiveDisjointSourceCohort(args),null,'protected changed pixel never assigned');
 ({s,actual,args}=make());q=prepareAdaptiveDisjointSourceCohort(args);assert.ok(q);actual.pixels[(1*w+1)*4]=0;assert.equal(q.admit(actual),false,'actual joint must match independently rendered full clean bytes');
 ({s,actual,args}=make());q=prepareAdaptiveDisjointSourceCohort(args);assert.ok(q);args.original.sourceDecorationPaintSupport[2][0][0]=0;assert.equal(q.current(),false);args.original.sourceDecorationPaintSupport[2][0][0]=1;assert.equal(q.current(),false,'observed decoration scope ABA held');
});

test('actual same-owner overlapping source rows with owned decoration use one independent joint render',async()=>{
 const {PDFDocument,StandardFonts,rgb}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas'),{createHash}=await import('node:crypto');
 const {readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,prepareAdaptiveAuthoredSourceFilterSession}=await import('../src/pdf-native-display-replacement.mjs'),{reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs');
 const make=async(write)=>{const d=await PDFDocument.create(),p=d.addPage([160,160]);p.drawRectangle({x:135,y:10,width:12,height:12,color:rgb(0,0,0)});if(write){const f=await d.embedFont(StandardFonts.Helvetica);p.drawText('Native upper row',{x:12,y:110,font:f,size:10});p.drawText('Native lower row',{x:12,y:50,font:f,size:10});p.drawLine({start:{x:12,y:107},end:{x:85,y:107},thickness:1,color:rgb(0,0,0)});}return new Uint8Array(await d.save());};
 const sourceBytes=await make(true),cleanBytes=await make(false),open=data=>getDocument({data:new Uint8Array(data),disableFontFace:true,fontExtraProperties:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS}),task=open(sourceBytes),H=v=>createHash('sha256').update(v).digest('hex'),current=()=>true,scale=1.5;
 try{
  const page=await (await task.promise).getPage(1),list=await page.getOperatorList(),shows=list.fnArray.flatMap((k,i)=>k===OPS.showText?[i]:[]),paths=list.fnArray.flatMap((k,i)=>k===OPS.constructPath?[i]:[]);
  assert.equal(shows.length,2);assert.ok(paths.length>=2);const groups=shows.map(i=>[i]),decorations=[[paths.at(-1)],[]];assert.ok(decorations[0][0]>shows[1]);
  const showHashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups),decorationHashes=decorations.map(g=>g.length?reviewedSingletonSelectedRawSHAs(list,{showText:OPS.constructPath},[g])?.[0]:[]);
  assert.ok(showHashes&&decorationHashes[0]);const proof={sourceSha:H(sourceBytes),sourceRowSha:H('synthetic native owner'),sourceOnly:true,paintAuthority:false,sourceShowGroups:groups,sourceShowHashes:showHashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,sourceUnderlineGroups:decorations,sourceUnderlineHashes:decorationHashes,sourceUnderlineOpCode:OPS.constructPath,protectedScopes:[[133,8,149,24]]};
  const prepare=()=>readRetainedAdaptiveAuthoredSourcePageAtScale(open,sourceBytes,1,createCanvas,null,scale,proof,current);
  const first=await prepare();assert.ok(first);assert.equal(first.renders[0].sourceDecorationPaintSupport?.[0]?.length,1,'actual owned decoration recorded (no synthetic bounds)');
  const all=first.renders[0].sourcePaintSupport.map((g,i)=>[...g,...first.renders[0].sourceDecorationPaintSupport[i]]),scopes=all.map(g=>[Math.max(0,Math.min(...g.map(q=>q[0]))-1),Math.max(0,Math.min(...g.map(q=>q[1]))-1),Math.min(160,Math.max(...g.map(q=>q[2]))+1),Math.min(160,Math.max(...g.map(q=>q[3]))+1)]);
  const midpoint=(scopes[0][1]+scopes[1][3])/2;assert.ok(scopes[0][1]>scopes[1][3]);scopes[0][1]=midpoint-1;scopes[1][3]=midpoint+1;
  const clean=await readReviewedVisiblePreviewPageAtScale(open,cleanBytes,1,createCanvas,null,scale);assert.ok(clean);
  const args={open,source:sourceBytes,pageNumber:1,createCanvas,signal:null,scale,proof,sourceScopes:scopes,current},oldStages=[],old=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:first,onStage:x=>oldStages.push(x)});assert.ok(old);
  const oldHashes=[];try{for(let i=0;i<2;i++){const row=await old.read(i);assert.ok(row);oldHashes.push(H(row.pixels));}}finally{await old.close();}
  const second=await prepare();assert.ok(second);const newStages=[],fast=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:second,expectedClean:clean.renders[0],onStage:x=>newStages.push(x)});assert.ok(fast);
  try{for(let i=0;i<2;i++){const row=await fast.read(i);assert.ok(row);assert.equal(H(row.pixels),oldHashes[i]);}}finally{await fast.close();}
  assert.equal(oldStages.filter(x=>x==='filtered-source-render').length,2);assert.equal(newStages.filter(x=>x==='filtered-source-whole-owner-render').length,1);assert.ok(newStages.includes('filtered-source-whole-owner-current'));assert.equal(newStages.filter(x=>x==='filtered-source-render').length,0);
  // Concrete later failure after the genuine joint operation was claimed
  // must never replay the per-row renderer on the consumed source session.
  const third=await prepare();assert.ok(third);const cleanPixels=clean.renders[0].pixels,origPixels=third.renders[0].pixels,changed=cleanPixels.findIndex((v,i)=>i%4===0&&v===255&&origPixels[i]<128);
  assert.ok(changed>=0);cleanPixels[changed]=254;const heldStages=[];
  try{
   const held=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:third,expectedClean:clean.renders[0],onStage:x=>heldStages.push(x)});assert.ok(held);
   try{assert.equal(await held.read(0),null);assert.equal(await held.read(1),null);}finally{await held.close();}
   assert.equal(heldStages.filter(x=>x==='filtered-source-whole-owner-render').length,1);assert.ok(heldStages.includes('filtered-source-whole-owner-render-held'));assert.equal(heldStages.filter(x=>x==='filtered-source-render').length,0);
  }finally{cleanPixels[changed]=255;}
 }finally{await task.destroy();}
});


test('partial exact actual support excludes ambiguous or protected rows, retains full independent exterior',()=>{
 const make=()=>{const s=specimen(),a=s.args.original;s.args.scopes[0]=[1,1,7,4];s.args.scopes[1]=[6,1,11,4];a.sourceDecorationPaintSupport=[[],[],[[1,5,5,8]]];s.args.protectedScopes=[[1,5,2,6]];return s;};
 let s=make(),refused=[];assert.equal(prepareAdaptiveDisjointSourceCohort({...s.args,wholeOwner:true,onRefusal:(r,d)=>refused.push([r,d])}),null);assert.deepEqual(refused,[['geometry','protected']]);
 let q=prepareAdaptiveDisjointSourceCohort({...s.args,wholeOwner:true,partialOwner:true});assert.deepEqual(q?.indices,[0,1]);assert.equal(q.partialOwner,true);assert.ok(q.admit(s.joint));assert.ok(q.read(0));assert.ok(q.read(1));assert.equal(q.read(2),null);
 s=make();q=prepareAdaptiveDisjointSourceCohort({...s.args,wholeOwner:true,partialOwner:true});s.joint.pixels[(5*w+1)*4]=255;assert.equal(q.admit(s.joint),false,'unselected full frame drift held');
 s=make();s.args.original.sourcePaintSupport[1][0]=[4,1,11,4];assert.equal(prepareAdaptiveDisjointSourceCohort({...s.args,wholeOwner:true,partialOwner:true}),null,'recorded support overlap cannot be inferred from clean pixels');
 s=make();s.args.clean.pixels[0]=0;assert.equal(prepareAdaptiveDisjointSourceCohort({...s.args,wholeOwner:true,partialOwner:true}),null,'unknown raw clean delta held');
 s=make();q=prepareAdaptiveDisjointSourceCohort({...s.args,wholeOwner:true,partialOwner:true});assert.ok(q);s.args.original.sourceDecorationPaintSupport[2][0][0]=0;assert.equal(q.current(),false);s.args.original.sourceDecorationPaintSupport[2][0][0]=1;assert.equal(q.current(),false);
});

test('actual partial source cohort two exact rows and one independently excluded row use two renders not three',async()=>{
 const {PDFDocument,StandardFonts,rgb}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas'),{createHash}=await import('node:crypto');
 const {readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,prepareAdaptiveAuthoredSourceFilterSession}=await import('../src/pdf-native-display-replacement.mjs'),{reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs');
 const make=async(write)=>{const d=await PDFDocument.create(),p=d.addPage([160,160]);p.drawRectangle({x:135,y:10,width:12,height:12,color:rgb(0,0,0)});if(write){const f=await d.embedFont(StandardFonts.Helvetica);p.drawText('Native upper row',{x:12,y:110,font:f,size:10});p.drawText('Native lower row',{x:12,y:50,font:f,size:10});p.drawText('Native third row',{x:12,y:18,font:f,size:10});p.drawLine({start:{x:12,y:107},end:{x:85,y:107},thickness:1,color:rgb(0,0,0)});}return new Uint8Array(await d.save());};
 const sourceBytes=await make(true),cleanBytes=await make(false),open=data=>getDocument({data:new Uint8Array(data),disableFontFace:true,fontExtraProperties:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS}),task=open(sourceBytes),H=v=>createHash('sha256').update(v).digest('hex'),current=()=>true,scale=1.5;
 try{
  const page=await (await task.promise).getPage(1),list=await page.getOperatorList(),shows=list.fnArray.flatMap((k,i)=>k===OPS.showText?[i]:[]),paths=list.fnArray.flatMap((k,i)=>k===OPS.constructPath?[i]:[]);
  assert.equal(shows.length,3);assert.ok(paths.length>=2);const groups=shows.map(i=>[i]),decorations=[[paths.at(-1)],[],[]];assert.ok(decorations[0][0]>shows[1]);
  const showHashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups),decorationHashes=decorations.map(g=>g.length?reviewedSingletonSelectedRawSHAs(list,{showText:OPS.constructPath},[g])?.[0]:[]);
  assert.ok(showHashes&&decorationHashes[0]);const proof={sourceSha:H(sourceBytes),sourceRowSha:H('synthetic native owner'),sourceOnly:true,paintAuthority:false,sourceShowGroups:groups,sourceShowHashes:showHashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,sourceUnderlineGroups:decorations,sourceUnderlineHashes:decorationHashes,sourceUnderlineOpCode:OPS.constructPath,protectedScopes:[[133,8,149,24],[10,16,96,30]]};
  const prepare=()=>readRetainedAdaptiveAuthoredSourcePageAtScale(open,sourceBytes,1,createCanvas,null,scale,proof,current);
  const first=await prepare();assert.ok(first);assert.equal(first.renders[0].sourceDecorationPaintSupport?.[0]?.length,1,'actual owned decoration recorded (no synthetic bounds)');
  const all=first.renders[0].sourcePaintSupport.map((g,i)=>[...g,...first.renders[0].sourceDecorationPaintSupport[i]]),scopes=all.map(g=>[Math.max(0,Math.min(...g.map(q=>q[0]))-1),Math.max(0,Math.min(...g.map(q=>q[1]))-1),Math.min(160,Math.max(...g.map(q=>q[2]))+1),Math.min(160,Math.max(...g.map(q=>q[3]))+1)]);
  const midpoint=(scopes[0][1]+scopes[1][3])/2;assert.ok(scopes[0][1]>scopes[1][3]);scopes[0][1]=midpoint-1;scopes[1][3]=midpoint+1;
  const clean=await readReviewedVisiblePreviewPageAtScale(open,cleanBytes,1,createCanvas,null,scale);assert.ok(clean);
  const args={open,source:sourceBytes,pageNumber:1,createCanvas,signal:null,scale,proof,sourceScopes:scopes,current},oldStages=[],old=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:first,onStage:x=>oldStages.push(x)});assert.ok(old);
  const oldHashes=[];try{for(let i=0;i<3;i++){const row=await old.read(i);assert.ok(row);oldHashes.push(H(row.pixels));}}finally{await old.close();}
  const second=await prepare();assert.ok(second);const newStages=[],fast=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:second,expectedClean:clean.renders[0],onStage:x=>newStages.push(x)});assert.ok(fast);
  try{for(let i=0;i<3;i++){const row=await fast.read(i);assert.ok(row);assert.equal(H(row.pixels),oldHashes[i]);}}finally{await fast.close();}
  assert.equal(oldStages.filter(x=>x==='filtered-source-render').length,3);assert.equal(newStages.filter(x=>x==='filtered-source-partial-owner-render').length,1);assert.ok(newStages.includes('filtered-source-whole-owner-protected-held'));assert.ok(newStages.includes('filtered-source-partial-owner-current'));assert.equal(newStages.filter(x=>x==='filtered-source-render').length,1);
  const third=await prepare();assert.ok(third);const cleanPixels=clean.renders[0].pixels,origPixels=third.renders[0].pixels,changed=cleanPixels.findIndex((v,i)=>i%4===0&&v===255&&origPixels[i]<128&&Math.floor(i/4/third.renders[0].w)<third.renders[0].h/2);
  assert.ok(changed>=0);cleanPixels[changed]=254;const heldStages=[];
  try{const held=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:third,expectedClean:clean.renders[0],onStage:x=>heldStages.push(x)});assert.ok(held);try{assert.equal(await held.read(0),null);assert.equal(await held.read(2),null);}finally{await held.close();}assert.equal(heldStages.filter(x=>x==='filtered-source-partial-owner-render').length,1);assert.equal(heldStages.filter(x=>x==='filtered-source-render').length,0);}finally{cleanPixels[changed]=255;}
 }finally{await task.destroy();}
});

test('actual same recovered display list jointly isolates disjoint rows including fragmented native shows',async()=>{
 const {PDFDocument,StandardFonts}=await import('pdf-lib'),{getDocument,OPS,VerbosityLevel}=await import('pdfjs-dist/legacy/build/pdf.mjs'),{createCanvas}=await import('@napi-rs/canvas'),{createHash}=await import('node:crypto');
 const {readRetainedAdaptiveAuthoredSourcePageAtScale,readReviewedVisiblePreviewPageAtScale,prepareAdaptiveAuthoredSourceFilterSession}=await import('../src/pdf-native-display-replacement.mjs');
 const {reviewedSingletonSelectedRawSHAs}=await import('../src/pdf-native-scoped-omission.mjs');
 const counts=[28,3,3],H=p=>createHash('sha256').update(p).digest('hex');
 const make=async(write)=>{const d=await PDFDocument.create(),p=d.addPage([340,120]);p.drawRectangle({x:315,y:10,width:10,height:100});if(write){const font=await d.embedFont(StandardFonts.Helvetica);for(let i=0;i<counts.length;i++)for(let k=0;k<counts[i];k++)p.drawText('Aa',{x:6+k*10,y:20+i*34,size:7,font});}return d.save({useObjectStreams:false});};
 const source=new Uint8Array(await make(true)),cleanBytes=new Uint8Array(await make(false)),open=data=>getDocument({data:new Uint8Array(data),disableFontFace:true,fontExtraProperties:true,useSystemFonts:true,verbosity:VerbosityLevel.ERRORS}),session=open(source);
 try{
  const pg=await (await session.promise).getPage(1),list=await pg.getOperatorList(),all=list.fnArray.flatMap((n,i)=>n===OPS.showText?[i]:[]);assert.equal(all.length,34);
  let at=0;const groups=counts.map(n=>{const g=all.slice(at,at+n);at+=n;return g;}),hashes=reviewedSingletonSelectedRawSHAs(list,OPS,groups),current=()=>true,scale=1;
  const proof={ownerRole:'native-run-in-celsius-complete-source',sourceSha:H(source),sourceShowGroups:groups,sourceShowHashes:hashes,sourceOperatorCount:list.fnArray.length,sourceShowOpCode:OPS.showText,sourceDisplayDependencyOpCode:OPS.dependency,sourceRasterOps:OPS,sourceUnderlineGroups:groups.map(()=>[]),protectedScopes:[[315,10,325,110]]};
  const prepare=()=>readRetainedAdaptiveAuthoredSourcePageAtScale(open,source,1,createCanvas,null,scale,proof,current);
  const first=await prepare();assert.ok(first);const scopes=first.renders[0].sourcePaintSupport.map(g=>[Math.min(...g.map(q=>q[0]))-1,Math.min(...g.map(q=>q[1]))-1,Math.max(...g.map(q=>q[2]))+1,Math.max(...g.map(q=>q[3]))+1]);
  const clean=await readReviewedVisiblePreviewPageAtScale(open,cleanBytes,1,createCanvas,null,scale);assert.ok(clean);
  const args={open,source,pageNumber:1,createCanvas,signal:null,scale,proof,sourceScopes:scopes,current},oldStages=[],old=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:first,onStage:x=>oldStages.push(x)});assert.ok(old);
  const isolated=[];try{for(let i=0;i<groups.length;i++){const f=await old.read(i);assert.ok(f);isolated.push(H(f.pixels));}}finally{await old.close();}
  const second=await prepare();assert.ok(second);const stages=[],joint=await prepareAdaptiveAuthoredSourceFilterSession({...args,expected:second,expectedClean:clean.renders[0],onStage:x=>stages.push(x)});assert.ok(joint);
  try{for(let i=0;i<groups.length;i++){const f=await joint.read(i);assert.ok(f);assert.equal(H(f.pixels),isolated[i]);}}finally{await joint.close();}
  assert.equal(oldStages.filter(x=>x==='filtered-source-render').length,groups.length);
  assert.equal(stages.filter(x=>x==='filtered-source-cohort-render').length,1);assert.equal(stages.filter(x=>x==='filtered-source-render').length,0);
  console.log(JSON.stringify({actualRecoveredRows:groups.length,selectedShows:all.length,individualRenders:groups.length,jointRenders:1,exactIsolatedPixels:groups.length}));
 }finally{await session.destroy();}
});
