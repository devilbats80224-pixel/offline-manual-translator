import test from 'node:test';
import assert from 'node:assert/strict';
import {fitPdfRows,pdfWrapAtoms} from '../src/layout-report.mjs';
import {planAdaptivePdfParagraph,exactAdaptiveParagraphVacancy,prepareAdaptiveParagraphVacancy,proveAdaptiveParagraphFrames,proveAdaptiveParagraphFramesStreaming,deriveAdaptiveParagraphBackdrop,clipAdaptivePreviewFrame,deriveAdaptiveRecordedSourceScopes,proveAdaptiveSourceLineReceipt,aggregateAdaptiveSourceLineReceipts,proveAdaptiveTargetLineReceipt,aggregateAdaptiveTargetLineReceipts} from '../src/pdf-paragraph-reflow.mjs';
const target='完整翻譯必須保留原句數字 12 nm 並且適當換行不省略';
const baseStyle={bold:false,italic:false,ink:'#000000'};
const measure=(text,size,style)=>{const width=Array.from(text).reduce((n,c)=>n+(/[^\x00-\x7f]/u.test(c)?size:size*.5),0)*(style.bold?1.01:1);return {width,left:0,right:width,ascent:size*.8,descent:size*.15}};
const args={target,sourceScopes:[[10,31,80,43],[10,11,80,23]],page:[0,0,100,100],area:[10,2,80,43],nominalSize:10,measure,baseStyle,current:()=>true};
test('fixed original row count fails; exact whole target fits dynamically at readable size',()=>{
 const rows=args.sourceScopes.map(q=>({x:q[0],y:q[1],w:q[2]-q[0],h:q[3]-q[1]}));
 assert.equal(fitPdfRows({boxes:rows,glyphs:pdfWrapAtoms(target),scale:1,measureFor:(b,size)=>t=>measure(t,size,baseStyle).width}),null);
 const p=planAdaptivePdfParagraph({...args,isVacant:()=>true});
 assert.ok(p);assert.ok(p.targetLineCount>p.sourceLineCount);assert.equal(p.lines.map(x=>x.text).join(''),target);assert.ok(p.size>=8);assert.equal(p.lines.filter(x=>x.text.includes('12 nm')).length,1);assert.equal(p.paintAuthority,false);
});
test('unproven vacancy and protected graphics never become target space',()=>{
 assert.equal(planAdaptivePdfParagraph(args),null);
 assert.equal(planAdaptivePdfParagraph({...args,isVacant:()=>true,protectedScopes:[[9,23,81,31]]}),null);
 assert.equal(planAdaptivePdfParagraph({...args,isVacant:()=>true,current:()=>false}),null);
});
test('authored bold span retains exact text, color, style and single run',()=>{
 const pos=target.indexOf('12 nm');
 const p=planAdaptivePdfParagraph({...args,isVacant:()=>true,styles:[{start:pos,end:pos+5,bold:true,italic:false,ink:'#003300'}]});
 assert.ok(p);const r=p.lines.flatMap(l=>l.runs).filter(r=>r.bold);assert.equal(r.length,1);assert.equal(r[0].text,'12 nm');assert.equal(r[0].ink,'#003300');
});
test('every added pixel must be independently white at every scale',()=>{
 const a={w:100,h:100,pixels:new Uint8ClampedArray(40000).fill(255),point:(x,y)=>[x,100-y]},b={...a,pixels:a.pixels.slice()};
 const q=[10,10,12,12];assert.equal(exactAdaptiveParagraphVacancy([{before:a,clean:b}],q),true);
 assert.equal(exactAdaptiveParagraphVacancy([{before:a,clean:a}],q),false);
 b.pixels[(89*100+11)*4]=254;assert.equal(exactAdaptiveParagraphVacancy([{before:a,clean:b}],q),false);
 b.pixels[(89*100+11)*4]=255;
 assert.equal(exactAdaptiveParagraphVacancy([{before:a,clean:b},{before:a,clean:b}],q),false);
});
test('independent physical source and reflowed target masks can have different row counts',async()=>{
 const W=60,H=60,point=(x,y)=>[x,y],sourceScopes=[[10,10,20,20],[10,30,20,40]],targetScopes=[[10,10,20,20],[10,20,20,30],[10,30,20,40]];
 const frame=()=>({w:W,h:H,point,pixels:new Uint8ClampedArray(W*H*4).fill(255)});
 const black=(f,q)=>{for(let y=q[1]+1;y<q[1]+6;y++)for(let x=q[0]+1;x<q[0]+6;x++){const k=(y*W+x)*4;f.pixels[k]=f.pixels[k+1]=f.pixels[k+2]=0;}};
 const original=frame();sourceScopes.forEach(q=>black(original,q));
 const clean=frame(),isolatedClean=sourceScopes.map((_,i)=>{let f=frame();sourceScopes.filter((_,j)=>j!==i).forEach(q=>black(f,q));return f;});
 const isolatedVisible=targetScopes.map(q=>{let f=frame();black(f,q);return f;}),visible=frame(),final=frame();
 targetScopes.forEach(q=>{black(visible,q);black(final,q);});
 const plan={complete:true,paintAuthority:false,sourceScopes,targetScopes,lines:targetScopes.map(()=>({runs:[{ink:'#000000'}]}))};
 const p={plan,original,isolatedClean,clean,isolatedVisible,visible,final,current:()=>true};
 const receipt=await proveAdaptiveParagraphFrames(p);assert.equal(receipt.sourceLineCount,2);assert.equal(receipt.targetLineCount,3);
 assert.equal(await proveAdaptiveParagraphFrames({...p,protectedScopes:[[10,20,20,30]]}),null);
 assert.equal(await proveAdaptiveParagraphFrames({...p,final:visible}),null);
 final.pixels[0]=254;assert.equal(await proveAdaptiveParagraphFrames(p),null);
});
test('small authored original font is not rejected only because it is below 8pt',()=>{
 const p=planAdaptivePdfParagraph({target:'原始小字',sourceScopes:[[10,10,50,25]],page:[0,0,100,100],nominalSize:7,measure,baseStyle,isVacant:()=>true,current:()=>true});
 assert.ok(p);assert.equal(p.size,7);
});
test('exact uniform authored shaded original and clean may provide vacant space, not approximate color',()=>{
 const a={w:10,h:10,point:(x,y)=>[x,y],pixels:new Uint8ClampedArray(400)},rgb=[224,233,241,255];
 for(let i=0;i<a.pixels.length;i+=4)a.pixels.set(rgb,i);
 const b={...a,pixels:a.pixels.slice()};
 assert.equal(exactAdaptiveParagraphVacancy([{before:a,clean:b}],[1,1,3,3]),false);
 assert.equal(exactAdaptiveParagraphVacancy([{before:a,clean:b}],[1,1,3,3],rgb),true);
 b.pixels[(2*10+2)*4]=223;
 assert.equal(exactAdaptiveParagraphVacancy([{before:a,clean:b}],[1,1,3,3],rgb),false);
});
test('shaded authored physical neutral ink can be proven at exact captured uniform backdrop',async()=>{
 const W=60,H=60,point=(x,y)=>[x,y],q=[10,10,20,20],t=[10,20,20,30],rgb=[220,231,241,255];
 const frame=()=>{const f={w:W,h:H,point,pixels:new Uint8ClampedArray(W*H*4)};for(let k=0;k<f.pixels.length;k+=4)f.pixels.set(rgb,k);return f;};
 const black=(f,r)=>{for(let y=r[1]+1;y<r[1]+6;y++)for(let x=r[0]+1;x<r[0]+6;x++)f.pixels.set([0,0,0,255],(y*W+x)*4);};
 const original=frame(),clean=frame(),a=frame(),b=frame(),visible=frame(),final=frame();
 black(original,q);[b,visible,final].forEach(f=>black(f,t));
 const plan={complete:true,paintAuthority:false,sourceScopes:[q],targetScopes:[t],lines:[{runs:[{ink:'#000000'}]}]};
 const p={plan,original,isolatedClean:[a],clean,isolatedVisible:[b],visible,final,current:()=>true};
 assert.equal(await proveAdaptiveParagraphFrames(p),null);
 assert.ok(await proveAdaptiveParagraphFrames({...p,authoredBackground:rgb}));
 assert.equal(await proveAdaptiveParagraphFrames({...p,authoredBackground:[221,231,241,255]}),null);
});
test('streaming independent proof equals full-page proof with different line counts, refuses aliased frames',async()=>{
 const W=60,H=60,point=(x,y)=>[x,y],sourceScopes=[[10,10,20,20],[10,30,20,40]],targetScopes=[[10,10,20,20],[10,20,20,30],[10,30,20,40]],frame=()=>({w:W,h:H,point,pixels:new Uint8ClampedArray(W*H*4).fill(255)});
 const black=(f,q)=>{for(let y=q[1]+1;y<q[1]+6;y++)for(let x=q[0]+1;x<q[0]+6;x++)f.pixels.set([0,0,0,255],(y*W+x)*4);};
 const original=frame(),clean=frame(),visible=frame(),final=frame();
 sourceScopes.forEach(q=>black(original,q));targetScopes.forEach(q=>{black(visible,q);black(final,q);});
 const isolatedClean=sourceScopes.map((_,i)=>{let f=frame();sourceScopes.filter((_,j)=>j!==i).forEach(q=>black(f,q));return f;});
 const isolatedVisible=targetScopes.map(q=>{let f=frame();black(f,q);return f;});
 const plan={complete:true,paintAuthority:false,sourceScopes,targetScopes,lines:targetScopes.map(()=>({runs:[{ink:'#000000'}]}))};
 const p={plan,original,clean,visible,readIsolatedClean:async i=>isolatedClean[i],readIsolatedVisible:async i=>isolatedVisible[i],readFinal:async()=>final,current:()=>true};
 assert.deepEqual(await proveAdaptiveParagraphFramesStreaming(p),await proveAdaptiveParagraphFrames({plan,original,isolatedClean,clean,isolatedVisible,visible,final,current:()=>true}));
 assert.equal(await proveAdaptiveParagraphFramesStreaming({...p,readIsolatedVisible:async()=>isolatedVisible[0]}),null);
});
test('streaming proof rejects later callback mutating previously proved original or visible pixels',async()=>{
 function fixture(){
  const W=60,H=60,point=(x,y)=>[x,y],q=[10,10,20,20],t=[10,20,20,30],frame=()=>({w:W,h:H,point,pixels:new Uint8ClampedArray(W*H*4).fill(255)});
  const black=(f,r)=>{for(let y=r[1]+1;y<r[1]+6;y++)for(let x=r[0]+1;x<r[0]+6;x++)f.pixels.set([0,0,0,255],(y*W+x)*4);};
  const original=frame(),clean=frame(),visible=frame(),final=frame(),soloClean=frame(),soloVisible=frame();
  black(original,q);[visible,final,soloVisible].forEach(f=>black(f,t));
  const plan={complete:true,paintAuthority:false,sourceScopes:[q],targetScopes:[t],lines:[{runs:[{ink:'#000000'}]}]};
  return {p:{plan,original,clean,visible,readIsolatedClean:async()=>soloClean,readIsolatedVisible:async()=>soloVisible,readFinal:async()=>final,current:()=>true},original,visible,final,soloVisible};
 }
 let f=fixture();
 assert.equal(await proveAdaptiveParagraphFramesStreaming({...f.p,readFinal:async()=>{f.visible.pixels[0]=0;f.final.pixels[0]=0;return f.final;}}),null);
 f=fixture();
 assert.equal(await proveAdaptiveParagraphFramesStreaming({...f.p,readIsolatedVisible:async()=>{f.original.pixels[0]=0;return f.soloVisible;}}),null);
 f=fixture();const fake={...f.p.visible};Object.defineProperty(fake,'pixels',{get:()=>f.visible.pixels});
 assert.equal(await proveAdaptiveParagraphFramesStreaming({...f.p,visible:fake}),null);
});
test('typed pixel custody rejects own byteLength zero and own getter without dispatch',async()=>{
 const W=60,H=60,point=(x,y)=>[x,y],q=[10,10,20,20],t=[10,20,20,30],frame=()=>({w:W,h:H,point,pixels:new Uint8ClampedArray(W*H*4).fill(255)});
 const original=frame(),clean=frame(),visible=frame();
 const plan={complete:true,paintAuthority:false,sourceScopes:[q],targetScopes:[t],lines:[{runs:[{ink:'#000000'}]}]};
 let calls=0,reads=0;const getter=()=>{calls++;return 0;};
 Object.defineProperty(original.pixels,'byteLength',{value:0});
 const p={plan,original,clean,visible,readIsolatedClean:async()=>{reads++;return frame();},readIsolatedVisible:async()=>frame(),readFinal:async()=>frame(),current:()=>true};
 assert.equal(await proveAdaptiveParagraphFramesStreaming(p),null);assert.equal(reads,0);
 const bad=frame();Object.defineProperty(bad.pixels,'buffer',{get:getter});
 assert.equal(await proveAdaptiveParagraphFramesStreaming({...p,original:bad}),null);assert.equal(calls,0);assert.equal(reads,0);
 assert.equal(exactAdaptiveParagraphVacancy([{before:bad,clean}],[1,1,2,2]),false);assert.equal(calls,0);
});
test('derive slight writing-direction expansion from actual neighbor geometry, never fixed full-page box',()=>{
 const target='一二三四五六七八九十十一十二十三十四十五',sourceScopes=[[10,30,60,42],[10,16,60,28]],page=[0,0,120,100];
 const options={target,sourceScopes,page,nominalSize:10,measure,baseStyle,current:()=>true,isVacant:()=>true};
 const p=planAdaptivePdfParagraph(options);assert.ok(p);assert.ok(p.size>=9.5&&p.size<=10);assert.equal(p.lines.map(l=>l.text).join(''),target);assert.ok(p.targetScopes.some(q=>q[1]<16||q[2]>60));assert.ok(p.targetScopes.every(q=>q[0]>=10&&q[3]<=42));
 const blocker=[61,10,100,50],guarded=planAdaptivePdfParagraph({...options,protectedScopes:[blocker]});
 if(guarded)assert.ok(guarded.targetScopes.every(q=>Math.min(q[2],blocker[2])<=Math.max(q[0],blocker[0])||Math.min(q[3],blocker[3])<=Math.max(q[1],blocker[1])));
 assert.equal(planAdaptivePdfParagraph({...options,isVacant:()=>false}),null);
});
test('derive actual exact shaded backdrop from independently removed owned pixels only',()=>{
 const w=12,h=12,point=(x,y)=>[x,y],color=[201,212,223,255],frame=()=>{const pixels=new Uint8ClampedArray(w*h*4);for(let i=0;i<pixels.length;i+=4)pixels.set(color,i);return {w,h,point,pixels};};
 const a=frame(),b=frame(),q=[2,2,8,8];
 a.pixels.set([0,0,0,255],(3*w+3)*4);
 assert.deepEqual(deriveAdaptiveParagraphBackdrop({before:a,clean:b,sourceScopes:[q]}),color);
 a.pixels.set([0,0,0,255],(4*w+4)*4);b.pixels[(4*w+4)*4]=200;
 assert.equal(deriveAdaptiveParagraphBackdrop({before:a,clean:b,sourceScopes:[q]}),null);
 b.pixels[(4*w+4)*4]=201;a.pixels[0]=0;
 assert.equal(deriveAdaptiveParagraphBackdrop({before:a,clean:b,sourceScopes:[q]}),null);
});
test('long authored emphasis may wrap across multiple translated lines without losing the role',()=>{
 const target='一般正文這是一整段需要保留強調樣式的完整中文內容之後繼續正文',focus='這是一整段需要保留強調樣式的完整中文內容',start=target.indexOf(focus),end=start+focus.length;
 const p=planAdaptivePdfParagraph({target,sourceScopes:[[10,50,80,63],[10,35,80,48],[10,20,80,33],[10,5,80,18]],page:[0,0,100,100],nominalSize:10,measure,baseStyle,styles:[{start,end,bold:true,italic:false,ink:'#000000'}],isVacant:()=>true,current:()=>true});
 assert.ok(p);assert.equal(p.lines.map(l=>l.text).join(''),target);const styled=p.lines.flatMap(l=>l.runs.filter(r=>r.bold));assert.ok(styled.length>1);assert.equal(styled.map(r=>r.text).join(''),focus);
});
test('immediate optical Preview verifies source/target/protected pixels without invoking Save equality',async()=>{
 const w=60,h=60,point=(x,y)=>[x,y],q=[10,10,20,20],t=[10,20,20,30],frame=()=>({w,h,point,pixels:new Uint8ClampedArray(w*h*4).fill(255)});
 const black=(f,r)=>{for(let y=r[1]+1;y<r[1]+6;y++)for(let x=r[0]+1;x<r[0]+6;x++)f.pixels.set([0,0,0,255],(y*w+x)*4);};
 const original=frame(),clean=frame(),visible=frame(),soloClean=frame(),soloVisible=frame();
 black(original,q);black(visible,t);black(soloVisible,t);let saveCalls=0;
 const plan={complete:true,paintAuthority:false,sourceScopes:[q],targetScopes:[t],lines:[{runs:[{ink:'#000000'}]}]},p={plan,original,clean,visible,readIsolatedClean:async()=>soloClean,readIsolatedVisible:async()=>soloVisible,readFinal:async()=>{saveCalls++;throw Error('must not Save');},previewOnly:true,current:()=>true};
 const receipt=await proveAdaptiveParagraphFramesStreaming(p);assert.equal(receipt?.physicalAcceptance,'preview-candidate-held');assert.equal(receipt?.saveVerified,false);assert.equal(receipt?.paintAuthority,false);assert.equal(saveCalls,0);
 assert.equal(await proveAdaptiveParagraphFramesStreaming({...p,protectedScopes:[t]}),null);assert.equal(saveCalls,0);
 visible.pixels[0]=0;assert.equal(await proveAdaptiveParagraphFramesStreaming(p),null);assert.equal(saveCalls,0);
});

test('repeated vacancy probes reuse one exact snapshot and reject any observed later buffer drift',()=>{
 const w=4,h=4,p=new Uint8ClampedArray(w*h*4).fill(255),q=p.slice(),point=(x,y)=>[x,y],frames=[{before:{w,h,pixels:p,point},clean:{w,h,pixels:q,point}}];
 const lease=prepareAdaptiveParagraphVacancy(frames);assert.ok(lease?.current());for(let i=0;i<20;i++)assert.equal(lease.isVacant([0,0,2,2]),true);
 q[63]=0;assert.equal(lease.isVacant([0,0,2,2]),false);q[63]=255;assert.equal(lease.current(),false);
});

test('Preview clips foreign renderer drift while preserving complete independently recorded source support and strict target exterior',()=>{
 const frame=()=>({w:30,h:30,point:(x,y)=>[x,30-y],pixels:new Uint8ClampedArray(3600).fill(255)}),a=frame(),b=frame(),q=[[2,20,10,24],[2,15,10,19]],page=[0,0,30,30];
 const pixel=(f,x,y,rgb)=>f.pixels.set([...rgb,255],(y*f.w+x)*4);
 pixel(a,10,7,[0,0,0]);pixel(a,3,7,[0,0,0]);pixel(a,25,25,[187,187,187]);pixel(b,25,25,[189,189,189]);
 assert.equal(deriveAdaptiveParagraphBackdrop({before:a,clean:b,sourceScopes:q}),null);
 const sourcePaintSupport=[[[2,20,11,24]],[q[1]]],sc=deriveAdaptiveRecordedSourceScopes({sourceScopes:q,sourcePaintSupport,page});
 assert.ok(sc);assert.equal(sc[0][2],11);assert.deepEqual(sc[1],q[1]);
 const control=frame();control.pixels.set(a.pixels);pixel(control,25,25,[189,189,189]);
 assert.equal(clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc,expectedExterior:a}),null);
 const clipped=clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc,expectedExterior:control});
 assert.equal(clipped.discarded,1);assert.equal(clipped.previewOnly,true);assert.equal(clipped.frame.pixels[(25*30+25)*4],187);
 assert.deepEqual(deriveAdaptiveParagraphBackdrop({before:a,clean:clipped.frame,sourceScopes:sc}),[255,255,255,255]);
 assert.equal(deriveAdaptiveRecordedSourceScopes({sourceScopes:q,sourcePaintSupport,protectedScopes:[[10,22,11,24]],page}),null);
 assert.equal(clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc,protectedScopes:[[10,22,11,24]]}),null);
 pixel(a,13,7,[0,0,0]);pixel(control,13,7,[0,0,0]);
 assert.equal(clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc,expectedExterior:control}),null,'target delta outside exact target paint scope must hold');
 assert.equal(b.pixels[(25*30+25)*4],189);assert.equal(a.pixels[(7*30+10)*4],0);
});

test('recorded native show support, not a fixed fringe, determines complete source paint and protects unrelated original',()=>{
 const scopes=[[2,20,10,24]],page=[0,0,30,30],support=[[[2,19,13,25]]];
 assert.deepEqual(deriveAdaptiveRecordedSourceScopes({sourceScopes:scopes,sourcePaintSupport:support,page}),[[2,19,13,25]]);
 assert.equal(deriveAdaptiveRecordedSourceScopes({sourceScopes:scopes,sourcePaintSupport:support,protectedScopes:[[12,19,14,25]],page}),null);
 assert.equal(deriveAdaptiveRecordedSourceScopes({sourceScopes:scopes,sourcePaintSupport:[[page]],page}),null);
 assert.equal(deriveAdaptiveRecordedSourceScopes({sourceScopes:scopes,sourcePaintSupport:[[[20,1,22,3]]],page}),null);
});

test('valid signed Canvas text bounds for raised punctuation do not reject complete paragraph fit',()=>{
 const comma='，',target='完整中文'+comma+'保留所有內容',metric=(s,size,style)=>s===comma?{width:12,left:-5.172,right:6.876,ascent:5.148,descent:-1.788}:measure(s,size,style);
 const start=target.indexOf(comma),p=planAdaptivePdfParagraph({target,sourceScopes:[[10,10,90,70]],page:[0,0,100,100],nominalSize:12,measure:metric,baseStyle,styles:[{start,end:start+1,bold:true,italic:false,ink:'#000000'}],isVacant:()=>true,current:()=>true});
 assert.ok(p);assert.equal(p.lines.map(x=>x.text).join(''),target);assert.equal(p.size,12);
 const impossible=(s,size,style)=>s===comma?{...metric(s,size,style),descent:-6}:metric(s,size,style);
 assert.equal(planAdaptivePdfParagraph({target,sourceScopes:[[10,10,90,70]],page:[0,0,100,100],nominalSize:12,measure:impossible,baseStyle,styles:[{start,end:start+1,bold:true,italic:false,ink:'#000000'}],isVacant:()=>true,current:()=>true}),null);
});

test('bounded independent source line receipts must reconcile one complete exact pixel union',()=>{
 const W=40,H=40,frame=()=>({w:W,h:H,pixels:new Uint8ClampedArray(W*H*4).fill(255),point:(x,y)=>[x,y]}),a=frame(),c=frame(),q=[[2,2,12,12],[15,15,25,25]],background=[255,255,255,255];
 const black=(f,r)=>{for(let y=r[1]+1;y<r[1]+6;y++)for(let x=r[0]+1;x<r[0]+6;x++)f.pixels.set([0,0,0,255],(y*W+x)*4);};q.forEach(r=>black(a,r));
 const rows=q.map((scope,i)=>{const f=frame();q.filter((_,j)=>i!==j).forEach(r=>black(f,r));return proveAdaptiveSourceLineReceipt({original:a,clean:c,isolated:f,scope,protectedScopes:[],authoredBackground:background,current:()=>true});});
 assert.equal(rows.every(Boolean),true);const result=aggregateAdaptiveSourceLineReceipts({original:a,clean:c,receipts:rows,sourceScopes:q,authoredBackground:background,current:()=>true});assert.equal(result.changed,50);
 assert.equal(aggregateAdaptiveSourceLineReceipts({original:a,clean:c,receipts:[rows[0],rows[0]],sourceScopes:q,authoredBackground:background,current:()=>true}),null);
 assert.equal(aggregateAdaptiveSourceLineReceipts({original:a,clean:c,receipts:[rows[0]],sourceScopes:[q[0]],authoredBackground:background,current:()=>true}),null);
});

test('bounded target receipts enforce exact optical rows, protected geometry and complete target union',()=>{
 const W=40,H=40,frame=()=>({w:W,h:H,pixels:new Uint8ClampedArray(W*H*4).fill(255),point:(x,y)=>[x,y]}),a=frame(),c=frame(),v=frame(),q=[[2,2,12,12],[15,15,25,25]],bg=[255,255,255,255];
 const ink=(f,r)=>{for(let y=r[1]+1;y<r[1]+6;y++)for(let x=r[0]+1;x<r[0]+6;x++)f.pixels.set([0,0,0,255],(y*W+x)*4);};q.forEach(r=>ink(v,r));
 const rows=q.map(scope=>{const f=frame();ink(f,scope);return proveAdaptiveTargetLineReceipt({original:a,clean:c,visible:v,isolated:f,scope,sourceScopes:[q[0]],protectedScopes:[],authoredBackground:bg,current:()=>true});});
 assert.equal(rows.every(Boolean),true);assert.equal(aggregateAdaptiveTargetLineReceipts({original:a,clean:c,visible:v,receipts:rows,targetScopes:q,sourceScopes:[q[0]],authoredBackground:bg,current:()=>true}).changed,50);
 const f=frame();ink(f,q[0]);assert.equal(proveAdaptiveTargetLineReceipt({original:a,clean:c,visible:v,isolated:f,scope:q[0],sourceScopes:[q[0]],protectedScopes:[q[0]],authoredBackground:bg,current:()=>true}),null);
 assert.equal(aggregateAdaptiveTargetLineReceipts({original:a,clean:c,visible:v,receipts:[rows[0],rows[0]],targetScopes:q,sourceScopes:[q[0]],authoredBackground:bg,current:()=>true}),null);
 assert.equal(aggregateAdaptiveTargetLineReceipts({original:a,clean:c,visible:v,receipts:rows.map(r=>JSON.parse(JSON.stringify(r))),targetScopes:q,sourceScopes:[q[0]],authoredBackground:bg,current:()=>true}),null);
 assert.equal(aggregateAdaptiveTargetLineReceipts({original:a,clean:c,visible:v,receipts:rows,targetScopes:q.toReversed(),sourceScopes:[q[0]],authoredBackground:bg,current:()=>true}),null);
 const mutScope=q[0].slice(),f2=frame();ink(f2,q[0]);let calls=0;
 assert.equal(proveAdaptiveTargetLineReceipt({original:a,clean:c,visible:v,isolated:f2,scope:mutScope,sourceScopes:[q[0]],protectedScopes:[],authoredBackground:bg,current:()=>{calls++;mutScope[2]=calls===1?14:q[0][2];return true;}}),null);
 assert.equal(calls,1);

 assert.equal(aggregateAdaptiveSourceLineReceipts({original:c,clean:v,receipts:rows,sourceScopes:q,authoredBackground:bg,current:()=>true}),null);

});

test('full viewport word comparisons preserve raw unchanged-vs-control exterior, exact protected pixels and all RGBA channels',()=>{
 const w=1200,h=1200,frame=()=>({w,h,point:(x,y)=>[x,h-y],pixels:new Uint8ClampedArray(w*h*4).fill(255)}),a=frame(),b=frame(),control=frame(),sc=[[120,600,1120,620],[120,560,1120,580]],index=(x,y)=>(y*w+x)*4;
 for(let y=580;y<600;y++)for(let x=123;x<150;x++)b.pixels.set([0,1,2,255],index(x,y));
 let r=clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc,expectedExterior:control});assert.ok(r);assert.equal(r.discarded,0);assert.deepEqual(r.frame.pixels,b.pixels);
 // The before and derived pixels agree here, but an independently
 // expected exterior differs in only the green byte. Must still reject.
 control.pixels[index(10,10)+1]=254;assert.equal(clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc,expectedExterior:control}),null);control.pixels[index(10,10)+1]=255;
 b.pixels[index(10,10)+3]=254;assert.equal(clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc,expectedExterior:control}),null);
 r=clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc});assert.ok(r);assert.equal(r.discarded,1);assert.equal(r.frame.pixels[index(10,10)+3],255);assert.equal(r.frame.pixels[index(125,582)+1],1);
 assert.equal(clipAdaptivePreviewFrame({original:a,derived:b,scopes:sc,protectedScopes:[[125,616,126,619]]}),null);
});

test('parallel private source stream is exact one-use, no target paint until complete independent final proof',async()=>{
 const {prepareAdaptivePreviewSourceStream}=await import('../src/pdf-paragraph-reflow.mjs');
 const w=60,h=60,point=(x,y)=>[x,y],q=[10,10,20,20],t=[10,20,20,30],frame=()=>({w,h,point,pixels:new Uint8ClampedArray(w*h*4).fill(255)});
 const black=(f,r)=>{for(let y=r[1]+1;y<r[1]+6;y++)for(let x=r[0]+1;x<r[0]+6;x++)f.pixels.set([0,0,0,255],(y*w+x)*4);};
 const original=frame(),clean=frame(),visible=frame(),soloVisible=frame(),protectedScopes=[],authoredBackground=[255,255,255,255],plan={complete:true,paintAuthority:false,sourceScopes:[q],targetScopes:[t],lines:[{runs:[{ink:'#000000'}]}]};
 black(original,q);black(visible,t);black(soloVisible,t);let currentValue=true;const current=()=>currentValue;
 const common={plan,original,clean,protectedScopes,authoredBackground,current},finish=async(sourceStream,extra={})=>proveAdaptiveParagraphFramesStreaming({...common,visible,readIsolatedVisible:async()=>soloVisible,previewOnly:true,sourceStream,...extra});
 let begin,allow;const started=new Promise(r=>begin=r),gate=new Promise(r=>allow=r);let sourceCalls=0,targetCalls=0;
 const pending=prepareAdaptivePreviewSourceStream({...common,readIsolatedClean:async()=>{sourceCalls++;begin();await gate;return frame();}});
 await started;targetCalls++;assert.equal(sourceCalls,1);assert.equal(targetCalls,1);allow();const token=await pending;assert.ok(token);assert.deepEqual(Object.keys(token),[]);
 const ordinary=await proveAdaptiveParagraphFramesStreaming({...common,visible,readIsolatedClean:async()=>frame(),readIsolatedVisible:async()=>soloVisible,previewOnly:true});
 const merged=await finish(token);assert.deepEqual(merged,ordinary);assert.equal(merged.saveVerified,false);assert.equal(merged.paintAuthority,false);assert.equal(await finish(token),null);
 const mint=()=>prepareAdaptivePreviewSourceStream({...common,readIsolatedClean:async()=>frame()});
 const copied=await mint();assert.equal(await finish({...copied}),null);assert.ok(await finish(copied));
 const foreign=await mint();assert.equal(await finish(foreign,{clean:frame()}),null);assert.equal(await finish(foreign),null);
 const stale=await mint();clean.pixels[0]=254;assert.equal(await finish(stale),null);clean.pixels[0]=255;assert.equal(await finish(stale),null);
 const wrong=await mint();assert.equal(await finish(wrong,{previewOnly:false,readFinal:async()=>visible}),null);
 const held=await prepareAdaptivePreviewSourceStream({...common,readIsolatedClean:async()=>{currentValue=false;return frame();}});assert.equal(held,null);currentValue=true;
 const other=frame();other.pixels[0]=254;assert.equal(await prepareAdaptivePreviewSourceStream({...common,readIsolatedClean:async()=>other}),null);
 const changedPlan=await mint();plan.lines[0].runs[0].ink='#ffffff';assert.equal(await finish(changedPlan),null);plan.lines[0].runs[0].ink='#000000';assert.equal(await finish(changedPlan),null);
 const mutated=await prepareAdaptivePreviewSourceStream({...common,readIsolatedClean:async()=>{clean.pixels[0]=254;return frame();}});assert.equal(mutated,null);clean.pixels[0]=255;
 const controller=new AbortController();assert.equal(await prepareAdaptivePreviewSourceStream({...common,current:()=>!controller.signal.aborted,readIsolatedClean:async()=>{controller.abort();return frame();}}),null);
});

test('actual carrier starts bounded source row stream before optical authoring and joins before host candidate',async()=>{
 const {readFile}=await import('node:fs/promises'),code=await readFile(new URL('../src/pdf-adaptive-paragraph-carrier.mjs',import.meta.url),'utf8');
 const begin=code.indexOf('export async function prepareAdaptiveParagraphPreviewCandidate'),end=code.indexOf('// Compatibility name',begin),body=code.slice(begin,end);
 const launch=body.indexOf('sourceTask=(async()=>'),paint=body.indexOf('const visible=await paint(rows)'),join=body.indexOf('const sourceStream=await sourceTask'),proof=body.indexOf('const proof=await proveAdaptiveParagraphFramesStreaming'),publish=body.indexOf('candidates.set(candidate');
 assert.ok(launch>=0&&paint>launch&&join>paint&&proof>join&&publish>proof);
 assert.match(body,/sourceTask=\(async\(\)=>\{[\s\S]*?prepareAdaptivePreviewSourceStream\(/u);
 assert.match(body,/finally\{if\(!completed\)cancelParallel=true;await sourceTask;/u);
 assert.match(body,/sourceStream,\s*readIsolatedVisible:/u);
});
