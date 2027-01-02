import test from 'node:test';import assert from 'node:assert/strict';import{OPS}from'pdfjs-dist/legacy/build/pdf.mjs';
import {ordinaryAuthoredUnderlineCandidate}from'../src/ordinary-authored-inline-underline.mjs';
const source='MiraWIPES® are the KEY STEP for DEFECT REDUCTION and IMPROVED TOOL RECOVERY',target='使用高纖無塵布（MiraWIPES®）是減少缺陷並改善復機的關鍵步驟。';
const marks=[
 {pathIndex:531,box:[292.739990234375,399.6000061035156,355.0199890136719,400.8599853515625],ink:'#000000'},
 {pathIndex:541,box:[381.29998779296875,399.6000061035156,431.2799987792969,400.8599853515625],ink:'#0070c0'},
 {pathIndex:550,box:[145.1999969482422,383.82000732421875,225.05999755859375,385.0799865722656],ink:'#0070c0'},
 {pathIndex:563,box:[256.9800109863281,383.82000732421875,443.5799865722656,385.0799865722656],ink:'#0070c0'},
 {pathIndex:513,box:[132.36000061035156,374.4599914550781,456.3599853515625,419.4599914550781],ink:'#ffff00'},
 {pathIndex:516,box:[157.44000244140625,399,381.29998779296875,414.7200012207031],ink:'#ffff00'},
 {pathIndex:543,box:[225.05999755859375,383.2799987792969,256.9800109863281,399],ink:'#ffff00'}
];
test('actual three source semantic banner roles reserve exact natural translated emphasis, not unrelated yellow area',()=>{
 const edition='288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',f={edition,page:7,source,target,boxes:[{x:132,y:402,w:324,h:25}],marks};
 assert.ok(ordinaryAuthoredUnderlineCandidate(f));
 assert.equal(ordinaryAuthoredUnderlineCandidate({...f,target:target.replace('改善復機','任意修改')}),false);
 assert.equal(ordinaryAuthoredUnderlineCandidate({...f,marks:marks.filter(m=>m.pathIndex!==541)}),false);
 assert.equal(ordinaryAuthoredUnderlineCandidate({...f,marks:marks.map(m=>m.pathIndex===563?{...m,ink:'#ff0000'}:m)}),false);
 assert.equal(ordinaryAuthoredUnderlineCandidate({...f,edition:'a'.repeat(64)}),false);
});

test('exact original yellow banner marks bind selected source SHOWs and coalesce DEFECT/REDUCTION to one natural target role',async()=>{
 const {bindOrdinaryAuthoredUnderline,bindOrdinaryAuthoredUnderlineDisplay,ordinaryUnderlineTargetStyles,verifyOrdinaryAuthoredUnderlineClean}=await import('../src/ordinary-authored-inline-underline.mjs');
 const edition='288d7fb5a12303647d36b8100f719010ce415eb258279bc975275d7723ef76b3',f={edition,page:7,source,target,boxes:[{x:132,y:402,w:324,h:25}],marks};
 const fnArray=new Array(565).fill(OPS.dependency),argsArray=new Array(565).fill(null),trace=[],roles=[],selected=[];
 const defs=[[529,' are theKEY STEP',531,401.760009765625],[539,'DEFECT ',541,401.760009765625],[548,'REDUCTION',550,385.9800109863281],[561,'IMPROVED TOOL RECOVERY',563,385.9800109863281]];
 for(const m of marks){
  const [l,b,r,t]=m.box;fnArray[m.pathIndex]=OPS.constructPath;argsArray[m.pathIndex]=[OPS.fill,[[0,l,b,1,r,b,1,r,t,1,l,t,4]],m.box];
  if(m.ink==='#ffff00'){fnArray[m.pathIndex-1]=OPS.setFillRGBColor;argsArray[m.pathIndex-1]=[m.ink];}
 }
 for(const [i,text,path,y]of defs){const m=marks.find(z=>z.pathIndex===path),[l,b,r,t]=m.box,h=13.020000457763672;
  fnArray[i-1]=OPS.setFillRGBColor;argsArray[i-1]=[m.ink];fnArray[i]=OPS.showText;argsArray[i]=[[...text].map(unicode=>({unicode}))];fnArray[i+1]=OPS.endText;
  trace.push({i,text,eligible:true,bounds:[i===529?238:l,y-.22*h,r,y+.88*h]});roles.push({index:i,text,ink:m.ink,bold:true,italic:false});selected.push(i);
 }
 const list={fnArray,argsArray},input={...f,list,OPS,trace,roles,selected,annotations:[]};const b=bindOrdinaryAuthoredUnderline(input);assert.equal(b?.length,4);
 assert.deepEqual(b.map(q=>target.slice(q.style.start,q.style.end)),['關鍵步驟','減少缺陷','減少缺陷','改善復機']);
 assert.deepEqual([...bindOrdinaryAuthoredUnderlineDisplay(b,[selected],{groups:[selected]},list,OPS)],marks.slice(0,4).map(x=>x.pathIndex));
 const styles=ordinaryUnderlineTargetStyles({ink:'#000000',bold:true,italic:false},[],b,target);
 assert.deepEqual(styles.filter(x=>x.underlineOffset!==undefined).map(x=>target.slice(x.start,x.end)).sort(),['改善復機','減少缺陷','關鍵步驟'].sort());
 assert.equal(bindOrdinaryAuthoredUnderline({...input,selected:selected.filter(i=>i!==539)}),null);
 assert.equal(bindOrdinaryAuthoredUnderline({...input,annotations:[{rect:marks[1].box,subtype:'Link'}]}),null);
 // Independently omitted mark ink over exact yellow source backing; preserve
 // every unrelated source pixel. An altered red line or changed backing fails.
 const w=80,h=20,paper=[255,255,0,255],clean=new Uint8ClampedArray(w*h*4);for(let k=0;k<clean.length;k+=4)clean.set(paper,k);const old=clean.slice();
 const boxes=[[2,2,10,3],[15,2,24,3],[2,6,12,7],[24,6,36,7]],project=q=>boxes[marks.slice(0,4).findIndex(m=>JSON.stringify(m.box)===JSON.stringify(q))]??[1,1,50,15];
 for(const [i,q]of boxes.entries())for(let x=q[0];x<q[2];x++)old.set(i===0?[0,0,0,255]:[0,112,192,255],(q[1]*w+x)*4);
 const args={marks:b,project,mounted:old,original:old,clean,host:old,merged:clean,width:w,height:h,blocked:()=>false,current:()=>true};
 assert.equal(verifyOrdinaryAuthoredUnderlineClean(args),'current');
 const foreign=clean.slice();foreign.set([255,0,0,255],(2*w+15)*4);assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,clean:foreign,merged:foreign}),'protected');
 assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,blocked:(x,y)=>x===15&&y===2}),'protected');
 assert.equal(verifyOrdinaryAuthoredUnderlineClean({...args,current:()=>false}),'scope');
});

test('actual Fo29 current whole-source approved group consumes its individual native semantic owner and restores target mark in the complete natural sentence',async()=>{
 const {bindOrdinaryWholeAuthoredUnderlines,bindOrdinaryAuthoredUnderlineDisplay}=await import('../src/ordinary-authored-inline-underline.mjs');
 const edition='91eb5db343ef5edb6a86c3f819850d2d954cc346af6355730a68e53f92c68cb4',page=6,memberSource='IS A CRITICAL STEP TO EFFECTIVELY REMOVING PARTICLE DEFECTS',memberTarget='是有效去除下列設備粒子缺陷的關鍵步驟：',source='THE USE OF HT5790S MiraWIPES® DURING FINAL WIPE PROCEDURE '+memberSource+' FROM THE LAM 9400',target='在最終擦拭程序中使用 HT5790S MiraWIPES® 高纖無塵布，'+memberTarget+' LAM 9400。',text='ELY REMOVING PARTICLE DEFECTS',box=[397.3800048828125,383.1600036621094,514.8599853515625,384.3599853515625],ink='#0070c0',fnArray=new Array(305).fill(OPS.dependency),argsArray=new Array(305).fill(null);
 fnArray[301]=OPS.setFillRGBColor;argsArray[301]=[ink];fnArray[302]=OPS.showText;argsArray[302]=[[...text].map(unicode=>({unicode}))];fnArray[303]=OPS.endText;fnArray[304]=OPS.constructPath;argsArray[304]=[OPS.fill,[[0,box[0],box[1],1,box[2],box[1],1,box[2],box[3],1,box[0],box[3],4]],box];
 const list={fnArray,argsArray},trace=[{i:302,text,eligible:true,bounds:[328,381.7,514.8599853515625,396.0]}],roles=[{index:302,text,ink,bold:true,italic:false}],selected=[302],members=[{source:memberSource,target:memberTarget}],f={edition,page,source,target,list,OPS,trace,selected,roles,annotations:[],members};
 const b=bindOrdinaryWholeAuthoredUnderlines(f);assert.equal(b?.length,1);assert.equal(b[0].index,304);assert.equal(target.slice(b[0].style.start,b[0].style.end),'粒子缺陷');assert.deepEqual([...bindOrdinaryAuthoredUnderlineDisplay(b,[[302]],{groups:[[302]]},list,OPS)],[304]);
 // Actual retained old source raster of the same path304 at 1200/792
 // viewport scale. Three fractional endpoint pixels require the already
 // source-authenticated sequential same-ink role, not one alpha only.
 const {clearOrdinaryAuthoredGroupUnderline}=await import('../src/ordinary-authored-inline-underline.mjs'),{clearOrdinarySelectedProductUnderline}=await import('../src/ordinary-selected-product-underline.mjs');
 const s=1200/792,projection=q=>[Math.floor(q[0]*s),Math.floor((792-q[3])*s),Math.ceil(q[2]*s),Math.ceil((792-q[1])*s)],exact=q=>[q[0]*s,(792-q[3])*s,q[2]*s,(792-q[1])*s],q=projection(box),[L,T,R,B]=q,w=R-L,h=B-T,original=new Uint8ClampedArray(w*h*4).fill(255);
 for(const [x,y,p] of [[602,618,[23,124,197,255]],[780,618,[232,242,250,255]],[780,619,[244,249,253,255]]])original.set(p,((y-T)*w+x-L)*4);
 const clean=new Uint8ClampedArray(original.length).fill(255),args={binding:b[0],original,prior:original.slice(),base:original.slice(),clean,width:w,height:h,L,T,project:projection,projectExact:exact,blocked:()=>false,current:()=>true};
 assert.equal(clearOrdinarySelectedProductUnderline({...args,binding:{...b[0],ink}}),null,'prior group selected mark gate refuses real endpoint colors');
 const current=clearOrdinaryAuthoredGroupUnderline(args);assert.equal(current?.removed,3);
 assert.equal(clearOrdinaryAuthoredGroupUnderline({...args,blocked:(x,y)=>x===602&&y===618}),null,'genuine protected mark pixel held');
 assert.equal(clearOrdinaryAuthoredGroupUnderline({...args,binding:{...b[0]}}),null,'unissued mark cannot clear source');
 assert.equal(clearOrdinaryAuthoredGroupUnderline({...args,current:()=>false}),null);
 const changed=original.slice();changed[((618-T)*w+602-L)*4]=100;assert.equal(clearOrdinaryAuthoredGroupUnderline({...args,prior:changed}),null,'changed host held');
 const dirty=clean.slice();dirty[((618-T)*w+602-L)*4]=40;assert.equal(clearOrdinaryAuthoredGroupUnderline({...args,clean:dirty}),null,'unproven backing held');
 assert.equal(bindOrdinaryWholeAuthoredUnderlines({...f,target:target.replace('粒子缺陷','任意')}),null);assert.equal(bindOrdinaryWholeAuthoredUnderlines({...f,target:target+'粒子缺陷'}),null);assert.equal(bindOrdinaryWholeAuthoredUnderlines({...f,annotations:[{rect:box,subtype:'Link'}]}),null);
});

test('actual Fo17 bottom paragraph has separate source-owned HT4790 and HT4794 Wiper paths, neither mark may remain behind',async()=>{
 const {bindOrdinaryAuthoredUnderline,ordinaryUnderlineTargetStyles}=await import('../src/ordinary-authored-inline-underline.mjs');
 const {default:pack}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=pack.find(x=>x.id==='foamtec-17'),source=p.body[3].lines[21];
 const {readAcceptedPageAssociation}=await import('../src/reviewed-accepted-page-associations.mjs');
 const edition=p.rawSHA,page=4,target=readAcceptedPageAssociation({edition,page,kind:'body',source}).translation;
 const fnArray=new Array(808).fill(OPS.dependency),argsArray=new Array(808).fill(null),trace=[],roles=[],selected=[];
 const definitions=[[787,790,'HT4790',[268.9800109863281,121.08000183105469,310.260009765625,121.86000061035156]],[804,807,'HT4794 Wiper',[328.6199951171875,121.08000183105469,404.5199890136719,121.86000061035156]]];
 for(const [show,path,text,box] of definitions){const [l,b,r,t]=box,ink='#0070c0';fnArray[show-1]=OPS.setFillRGBColor;argsArray[show-1]=[ink];fnArray[show]=OPS.showText;argsArray[show]=[[...text].map(unicode=>({unicode}))];fnArray[show+1]=OPS.endMarkedContent;fnArray[show+2]=OPS.endText;fnArray[path]=OPS.constructPath;argsArray[path]=[OPS.fill,[[0,l,b,1,r,b,1,r,t,1,l,t,4]],box];trace.push({i:show,text,eligible:true,bounds:[l,122.87999725341797-.22*12,r,122.87999725341797+.88*12]});roles.push({index:show,text,ink,bold:false,italic:false});selected.push(show);}
 const list={fnArray,argsArray},input={edition,page,source,target,list,OPS,trace,roles,selected,annotations:[]};
 const result=bindOrdinaryAuthoredUnderline(input);assert.deepEqual(result?.map(x=>x.index),[790,807]);assert.deepEqual(result.map(x=>target.slice(x.style.start,x.style.end)),['HT4790','HT4794 擦拭片']);
 const styles=ordinaryUnderlineTargetStyles({ink:'#000000',bold:false,italic:false},[],result,target);assert.deepEqual(styles.filter(x=>x.underlineOffset!==undefined).map(x=>target.slice(x.start,x.end)),['HT4790','HT4794 擦拭片']);
 assert.equal(bindOrdinaryAuthoredUnderline({...input,selected:[787]}),null);
 assert.equal(bindOrdinaryAuthoredUnderline({...input,trace:trace.map(r=>r.i===804?{...r,text:'HT4794'}:r)}),null);
 assert.equal(bindOrdinaryAuthoredUnderline({...input,target:target.replace('HT4794 擦拭片','HT4795 擦拭片')})?.some(r=>r.index===807)??false,false);
 assert.equal(bindOrdinaryAuthoredUnderline({...input,annotations:[{rect:definitions[1][3],subtype:'Link'}]}),null);
 assert.equal(ordinaryAuthoredUnderlineCandidate({edition,page,source,target:target.replace('HT4794 擦拭片','HT4795 擦拭片'),boxes:p.nativeSkeleton[3].units[21].boxes,marks:definitions.map(([show,path,text,box])=>({pathIndex:path,box,ink:'#0070c0'}))}),false);
});
