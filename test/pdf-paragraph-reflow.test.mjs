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
 assert.equal(fitPdfRows({boxes:rows,glyphs:pdfWrapAtoms(target),scale:1,preferredOnly:true,measureFor:(b,size)=>t=>measure(t,size,baseStyle).width}),null);
 const p=planAdaptivePdfParagraph({...args,isVacant:()=>true});
 assert.ok(p);assert.ok(p.targetLineCount>p.sourceLineCount);assert.equal(p.lines.map(x=>x.text).join(''),target);assert.ok(p.size>=8);assert.equal(p.lines.filter(x=>x.text.includes('12 nm')).length,1);assert.equal(p.paintAuthority,false);
});
test('unproven vacancy and protected graphics never become target space',()=>{
 const owned=planAdaptivePdfParagraph(args);assert.ok(owned);assert.equal(owned.paintAuthority,false);assert.equal(owned.lines.map(x=>x.text).join(''),args.target);assert.ok(owned.targetScopes.every(q=>args.sourceScopes.some(r=>q[0]>=r[0]&&q[1]>=r[1]&&q[2]<=r[2]&&q[3]<=r[3])));
 const protectedBand=[9,23,81,31],guarded=planAdaptivePdfParagraph({...args,isVacant:()=>true,protectedScopes:[protectedBand]});assert.ok(guarded);assert.ok(guarded.targetScopes.every(q=>q[0]>=protectedBand[2]||q[2]<=protectedBand[0]||q[1]>=protectedBand[3]||q[3]<=protectedBand[1]));assert.equal(guarded.paintAuthority,false);assert.equal(planAdaptivePdfParagraph({...args,isVacant:()=>true,protectedScopes:[[9,32,81,42]]}),null);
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
 const owned=planAdaptivePdfParagraph({...options,isVacant:()=>false});assert.ok(owned);assert.equal(owned.paintAuthority,false);assert.ok(owned.targetScopes.every(q=>options.sourceScopes.some(r=>q[0]>=r[0]&&q[1]>=r[1]&&q[2]<=r[2]&&q[3]<=r[3])));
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

test('authored underline survives reflow and rejects invalid metrics without widening scope',()=>{
 const s={start:0,end:target.length,bold:false,italic:false,ink:'#000000',underlineOffset:.11,underlineThickness:.05};
 const p=planAdaptivePdfParagraph({...args,isVacant:()=>true,styles:[s]});assert.ok(p);
 assert.equal(p.lines.flatMap(l=>l.runs).map(r=>r.text).join(''),target);
 assert.ok(p.lines.flatMap(l=>l.runs).every(r=>r.underlineOffset===.11&&r.underlineThickness===.05));
 assert.equal(planAdaptivePdfParagraph({...args,isVacant:()=>true,styles:[{...s,underlineThickness:.3}]}),null);
});

test('measured selected source support cannot promote a conservative overlap to protected pixel authority',async()=>{
 const {deriveAdaptiveMeasuredSourceScopes}=await import('../src/pdf-paragraph-reflow.mjs');
 const w=20,h=20,page=[0,0,20,20],point=(x,y)=>[x,20-y],frame=()=>({w,h,point,pixels:new Uint8ClampedArray(w*h*4).fill(255)}),sourceScopes=[[2,10,6,14]],sourcePaintSupport=[[[1,9,9,15]]],protectedScopes=[[7,9,10,15]];
 const original=frame(),clean=frame(),black=(f,x,y)=>f.pixels.set([0,0,0,255],(y*w+x)*4),args={sourceScopes,sourcePaintSupport,protectedScopes,page,original,clean,current:()=>true};
 black(original,3,8);
 assert.equal(deriveAdaptiveRecordedSourceScopes(args),null,'old conservative union crosses protected envelope');
 const exact=deriveAdaptiveMeasuredSourceScopes(args);assert.equal(exact.reason,'current');assert.deepEqual(exact.scopes,sourceScopes);assert.equal(exact.changedPixels,1);assert.equal(exact.protectedChanges,0);assert.equal(exact.paintAuthority,false);assert.ok(exact.current());
 black(original,1,8);const overhang=deriveAdaptiveMeasuredSourceScopes(args);assert.deepEqual(overhang.scopes,[[1,10,6,14]]);
 black(original,7,8);const foreign=deriveAdaptiveMeasuredSourceScopes(args);assert.equal(foreign.reason,'protected-delta-held');assert.equal(foreign.scopes,null);assert.equal(foreign.protectedChanges,1);
 original.pixels.set([255,255,255,255],(8*w+7)*4);
 const other=frame(),c=frame(),both=[[2,10,6,14],[10,10,14,14]],support=[[[1,9,10,15]],[[7,9,15,15]]];black(other,3,8);black(other,12,8);black(other,8,8);
 const ambiguous=deriveAdaptiveMeasuredSourceScopes({sourceScopes:both,sourcePaintSupport:support,page,original:other,clean:c,current:()=>true});assert.equal(ambiguous.reason,'ambiguous-delta-held');assert.equal(ambiguous.scopes,null);
 const mutated=frame(),held=deriveAdaptiveMeasuredSourceScopes({...args,original:{...mutated,point(x,y){mutated.pixels[0]=254;return point(x,y);}}});assert.equal(held,null);
 const after=deriveAdaptiveMeasuredSourceScopes(args);assert.ok(after.current());original.pixels[0]=254;assert.equal(after.current(),false);original.pixels[0]=255;assert.equal(after.current(),false,'observed ABA remains held');
});

test('fractional source ownership is projected before testing truly vacant pixels',async()=>{
 const {prepareAdaptiveParagraphVacancy:prepare}=await import('../src/pdf-paragraph-reflow.mjs');
 const w=40,h=30,frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point:(x,y)=>[x*1.515,y*1.515]}),before=frame(),clean=frame();
 const source=[[2,2,8.4,8.4]],extension=[8.4,3,11,6],edge=Math.floor(8.4*1.515),set=(f,x,y,v)=>f.pixels.set([v,v,v,255],(y*w+x)*4);
 set(before,edge,6,0);
 const own=prepare([{before,clean}]);assert.equal(own.isVacant(extension),false);assert.equal(own.isVacant(extension,source),true);
 const foreign=frame();set(foreign,edge+1,6,0);const q=prepare([{before:foreign,clean}]);assert.equal(q.isVacant(extension,source),false);
 const unclean=frame();set(unclean,edge,6,0);assert.equal(prepare([{before,clean:unclean}]).isVacant(extension,source),false);
 clean.pixels[0]=254;assert.equal(own.isVacant(extension,source),false);clean.pixels[0]=255;assert.equal(own.isVacant(extension,source),false);
});

test('single actual fractional pixel occupancy matches every prior exact vacancy query and retains sticky frame custody',async()=>{
 const {prepareAdaptiveParagraphVacancy:old,prepareAdaptiveParagraphPixelOccupancy:fast}=await import('../src/pdf-paragraph-reflow.mjs');
 const w=928,h=1200,transform=Object.freeze([1.515,0,0,-1.515,0,1200]),point=(x,y)=>[x*1.515,1200-y*1.515],frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point});
 const before=frame(),clean=frame(),source=[[108.853,632.6403,529.2478,645.8403],[108.853,618.2403,256.3198,631.4403]],put=(f,x,y,v)=>f.pixels.set([v,v,v,255],(y*w+x)*4);
 const edge=Math.floor(256.3198*1.515),y=Math.floor(1200-625*1.515);put(before,edge,y,0);put(before,700,400,0);put(clean,700,400,0);
 const geometry={transform,current:()=>true},slow=old([{before,clean}]),plane=fast({before,clean,beforeGeometry:geometry,cleanGeometry:geometry});assert.ok(plane?.current());
 const probes=[[256.3198,621,260,629],[450,525,470,535],[258,621,260,629],...Array.from({length:40},(_,i)=>[110+i*3,624,112+i*3,630])];
 for(const q of probes)assert.equal(plane.isVacant(q,source),slow.isVacant(q,source));
 before.pixels[0]=254;assert.equal(plane.current(),false);before.pixels[0]=255;assert.equal(plane.current(),false);
});

test('memoized exact styled font measurements preserve layout and search actual neighbor-bounded available area',async()=>{
 const {planAdaptivePdfParagraph:plan}=await import('../src/pdf-paragraph-reflow.mjs');
 const base={target:'自然排列完整測試內容文字符號保留原始語意',sourceScopes:[[5,70,49,85],[5,53,49,68]],page:[0,0,100,120],protectedScopes:[[60,0,100,120]],nominalSize:12,minSize:10.2,baseStyle:{bold:false,italic:false,ink:'#000000'},isVacant:()=>true,current:()=>true};
 let count=0;const measure=(text,size)=>{count++;return {width:text.length*size*.45,left:0,right:text.length*size*.45,ascent:size*.8,descent:size*.15};};
 const a=plan({...base,measure});const oldCount=count;count=0;const b=plan({...base,measure,memoizedMeasurement:true});assert.deepEqual(a,b);assert.ok(count<oldCount);
 const long={...base,target:'完整中文段落應該保留所有語意與數值格式並使用原位置可以安全使用的足夠空間完成翻譯而不影響圖片',sourceScopes:[[5,70,30,85]],protectedScopes:[[60,0,100,120]]};
 const c=plan({...long,measure,memoizedMeasurement:true,fullVacantOwnerArea:true});assert.ok(c);assert.equal(c.lines.map(x=>x.text).join(''),long.target);assert.ok(c.targetScopes.every(q=>q[2]<60));
 const owned=plan({...long,measure,fullVacantOwnerArea:true,isVacant:()=>false});assert.ok(owned);assert.equal(owned.paintAuthority,false);assert.equal(owned.lines.map(x=>x.text).join(''),long.target);assert.ok(owned.targetScopes.every(q=>long.sourceScopes.some(r=>q[0]>=r[0]&&q[1]>=r[1]&&q[2]<=r[2]&&q[3]<=r[3])));
});

test('authentic clipped clean frame gets one exact occupancy plane, not repeated page scans; foreign/stale clip held',async()=>{
 const {clipAdaptivePreviewFrame:clip,prepareAdaptiveParagraphVacancy:old,prepareAdaptiveClippedPixelOccupancy:fast}=await import('../src/pdf-paragraph-reflow.mjs');
 assert.equal(typeof fast,'function');
 const w=928,h=1200,transform=Object.freeze([1.515,0,0,-1.515,0,1200]),point=(x,y)=>[x*1.515,1200-y*1.515],frame=()=>({w,h,pixels:new Uint8ClampedArray(w*h*4).fill(255),point}),before=frame(),raw=frame();
 const source=[[234,296.7084,378.56478,312.5064]],put=(f,x,y,v)=>f.pixels.set([v,v,v,255],(y*w+x)*4),geometry={transform,current:()=>true};
 put(before,370,740,0);put(before,700,400,0);put(raw,700,400,32); // unrelated raw-render change must remain ORIGINAL in clip
 const prepared=clip({original:before,derived:raw,scopes:source,retainVacancy:true});
 assert.equal(prepared.discarded,1);assert.equal(prepared.frame.pixels[(400*w+700)*4],0);
 const prior=old([{before,clean:prepared.frame}]),plane=fast({clip:prepared,beforeGeometry:geometry,cleanGeometry:geometry});assert.ok(plane?.current());
 for(const q of [[234,297,378,312],[198.606,301.6564,234,312.5064],[460,525,470,535],...Array.from({length:48},(_,i)=>[198+i*3,301.6,200+i*3,312.5])])assert.equal(plane.isVacant(q,source),prior.isVacant(q,source));
 assert.equal(fast({clip:{...prepared},beforeGeometry:geometry,cleanGeometry:geometry}),null,'copied clip cannot claim custody');
 assert.equal(fast({clip:prepared,beforeGeometry:geometry,cleanGeometry:geometry}),null,'one consumed plane per clip');
 raw.pixels[0]=254;assert.equal(plane.current(),false);raw.pixels[0]=255;assert.equal(plane.current(),false,'stale paint cannot revive');
 const altered=clip({original:before,derived:raw,scopes:source,retainVacancy:true});altered.frame.pixels[0]=254;assert.equal(fast({clip:altered,beforeGeometry:geometry,cleanGeometry:geometry}),null,'changed clipped bytes held');
 const plain=clip({original:before,derived:raw,scopes:source});assert.equal(fast({clip:plain,beforeGeometry:geometry,cleanGeometry:geometry}),null,'not an opted-in source clip');
});

test('ordinary measured target uses a wider available band beyond the first partial fit without shrinking, and all verified styled spans are retained',()=>{
 const t='完整正文',span=Array.from({length:140},(_,i)=>({start:i,end:i+1,bold:i%2===0,italic:false,ink:'#000000'})),styleTarget='字'.repeat(span.length);
 const base={target:t,sourceScopes:[[2,2,60,78]],page:[0,0,65,82],nominalSize:10,measure,baseStyle,isVacant:()=>true,current:()=>true,ordinaryActualInkVacancy:true};
 const eligible=q=>q[3]<38||q[2]-q[0]<=10.1&&q[1]>51;
 const p=planAdaptivePdfParagraph({...base,targetInkVacant:eligible});
 assert.ok(p?.complete);assert.equal(p.size,10);assert.equal(p.targetLineCount,1);assert.ok(p.targetScopes[0][3]<40);
 const all=planAdaptivePdfParagraph({...base,target:styleTarget,sourceScopes:[[2,2,600,600]],page:[0,0,620,620],styles:span,targetInkVacant:()=>true});
 assert.ok(all?.complete);assert.equal(all.lines.flatMap(x=>x.runs).map(r=>r.text).join(''),styleTarget);
});
test('independent exact vacancy supports any number of actual source owner rows, with unchanged foreign and stale guards',()=>{
 const frame=()=>({w:70,h:70,pixels:new Uint8ClampedArray(70*70*4).fill(255),point:(x,y)=>[x,y]}),a=frame(),b=frame(),scopes=Array.from({length:30},(_,i)=>[2,2+i*2,20,3+i*2]);
 const args=[{before:a,clean:b}],q=[1,1,25,65];
 assert.equal(prepareAdaptiveParagraphVacancy(args).isVacant(q,scopes),true);
 b.pixels[4*(20*70+24)]=0;assert.equal(prepareAdaptiveParagraphVacancy(args).isVacant(q,scopes),false);
});

test('independent exact row source/target union does not require arbitrary visible pixel counts',()=>{
 const W=40,H=40,frame=()=>({w:W,h:H,pixels:new Uint8ClampedArray(W*H*4).fill(255),point:(x,y)=>[x,y]}),a=frame(),c=frame(),v=frame(),q=[[2,2,12,12],[15,15,25,25]],bg=[255,255,255,255];
 const ink=(f,r,offset=1)=>f.pixels.set([0,0,0,255],((r[1]+offset)*W+r[0]+offset)*4);q.forEach(r=>{ink(a,r);ink(v,r,2);});
 const source=q.map((scope,i)=>{const isolated=frame();q.filter((_,j)=>i!==j).forEach(r=>ink(isolated,r));return proveAdaptiveSourceLineReceipt({original:a,clean:c,isolated,scope,protectedScopes:[],authoredBackground:bg,current:()=>true});});
 assert.equal(source.every(Boolean),true);assert.equal(aggregateAdaptiveSourceLineReceipts({original:a,clean:c,receipts:source,sourceScopes:q,authoredBackground:bg,current:()=>true}).changed,2);
 const target=q.map(scope=>{const isolated=frame();ink(isolated,scope,2);return proveAdaptiveTargetLineReceipt({original:a,clean:c,visible:v,isolated,scope,sourceScopes:q,protectedScopes:[],authoredBackground:bg,current:()=>true});});
 assert.equal(target.every(Boolean),true);assert.equal(aggregateAdaptiveTargetLineReceipts({original:a,clean:c,visible:v,receipts:target,targetScopes:q,sourceScopes:q,authoredBackground:bg,current:()=>true}).changed,2);
 assert.equal(aggregateAdaptiveTargetLineReceipts({original:a,clean:c,visible:v,receipts:[target[0],target[0]],targetScopes:q,sourceScopes:q,authoredBackground:bg,current:()=>true}),null);
});
