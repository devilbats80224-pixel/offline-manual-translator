import {test} from 'node:test';import assert from 'node:assert/strict';
import {sha,findSourceGroup,proveTarget,projectBox,classifyDraft,orientIndependentPage} from './public-source-group-proof.mjs';
const item=(text,x,w)=>({text,box:[x,20,w,12]});
const target={sourceSHA:sha('Whole label'),sourceLength:11,kind:'exact-full-native-reading-group'};
const box=[10,20,58,12], grouped=[[item('Whole',10,25),item('label',38,30)]], combined=[[item('Whole label',10,58)]];
test('exact split and independent combined bound source group',()=>{assert.equal(proveTarget(grouped,combined,target,box).complete,true);});
test('missing tail, wrong source, wrong geometry, duplicate or separate column fail',()=>{
 for(const bad of [[[item('Whole',10,25)]],[[item('Other label',10,58)]],[[item('Whole label',90,58)]],[...combined,...combined],[[item('Whole',10,25),item('label',100,30)]]])assert.equal(findSourceGroup(bad,target,box),null);
});
test('one reader alone, or a fragment, cannot become complete source',()=>{assert.equal(proveTarget(grouped,[],target,box),null);assert.equal(proveTarget(grouped,combined,{...target,kind:'exact-single-source-span'},box).complete,false)});
test('rotation uses four corners, numeric mismatch or no Han stays held',()=>{
 assert.deepEqual(projectBox([10,20,30,40],{convertToViewportPoint:(x,y)=>[y,100-x]}),[20,60,40,30]);
 assert.equal(classifyDraft('內容 10','label 100'),'numeric-mismatch');assert.equal(classifyDraft('label 100','label 100'),'missing-han');assert.equal(classifyDraft('內容 100','label 100'),'candidate-only');
});

test('short exact span translates only independently identical larger context',()=>{
 const short={sourceSHA:sha('label'),sourceLength:5,kind:'exact-single-source-span'};
 const line=[[item('Whole',10,25),item('label',38,30),item('end',71,18)]];
 const same=proveTarget(line,line,short,[38,20,30,12]);
 assert.equal(same.candidateText,'Whole label end');
 const changed=[[item('Other',10,25),item('label',38,30),item('end',71,18)]];
 assert.equal(proveTarget(line,changed,short,[38,20,30,12]).candidateText,null);
 assert.equal(proveTarget([[item('label',38,30)]],[[item('label',38,30)]],short,[38,20,30,12]).candidateText,null);
});
test('disconnected same-y columns cannot supply whole-line context',()=>{
 const short={sourceSHA:sha('label'),sourceLength:5,kind:'exact-single-source-span'};
 const line=[[item('label',10,30),item('foreign-column',100,65)]];
 const proof=proveTarget(line,line,short,[10,20,30,12]);
 assert.equal(proof.candidateText,null);
});


test('asymmetric display anchor: 0/90/180/270 raw headers, never double-rotate',()=>{
 const raw=[0,0,612,792],examples=[
  [0,612,792,(x,y)=>[x,792-y],[10,760,58,12]],
  [90,792,612,(x,y)=>[y,x],[20,10,12,58]],
  [180,612,792,(x,y)=>[612-x,y],[544,20,58,12]],
  [270,792,612,(x,y)=>[792-y,612-x],[580,724,12,58]],
 ];
 for(const [rotation,width,height,convertToViewportPoint,rawBox] of examples){
  const view={width,height,rotation,convertToViewportPoint},pin={...target,id:'t',rawBox};
  assert.deepEqual(projectBox(rawBox,view),box);
  const proof=orientIndependentPage({width:612,height:792,lines:combined},combined,view,raw,[pin]);
  assert.equal(proof.orientation,'display-coordinates');assert.equal(proof.header,'unrotated');assert.deepEqual(proof.matched,['t']);
 }
 const view={width:792,height:612,convertToViewportPoint:(x,y)=>[y,x]},pin={...target,id:'t',rawBox:[20,10,12,58]};
 const rawWords=[[{text:'Whole label',box:[20,724,12,58]}]];
 assert.equal(orientIndependentPage({width:612,height:792,lines:rawWords},combined,view,raw,[pin]).lines,null);
 assert.equal(orientIndependentPage({width:100,height:100,lines:combined},combined,view,raw,[pin]).orientation,'header-mismatch');
 const wrong=orientIndependentPage({width:612,height:792,lines:[[item('Foreign label',10,58)]]},combined,view,raw,[pin]);
 assert.equal(wrong.orientation,'no-exact-anchor');assert.equal(wrong.lines,null);
});
test('diagnostic distinguishes exact text from wrong geometry and missing whole span',async()=>{
 const {inspectSourceCandidates,inspectRawTextHashes}=await import('./public-source-group-proof.mjs');
 const shifted=[[item('Whole label',70,58)]],d=inspectSourceCandidates(shifted,target,box);
 assert.deepEqual({single:d.single,geometry:d.geometry,deltas:d.deltas},{single:1,geometry:0,deltas:[[60,0,60,0]]});
 assert.equal(findSourceGroup(shifted,target,box),null);
 const split=inspectSourceCandidates([[item('Whole',10,25),item('label',100,30)]],target,box);
 assert.equal(split.unconnectedGroup,1);assert.equal(split.geometry,0);
 assert.deepEqual(inspectRawTextHashes([{str:'prefix Whole label suffix'}, {str:'Whole label'}],target),{exact:1,substring:2});
 assert.equal(JSON.stringify(d).includes('Whole label'),false);
});

test('Fo04 pinned 18pt cross-reader baseline proves exact target and rejects foreign font/duplicates',async()=>{
 const {proveFo04PinnedBaseline}=await import('./public-source-group-proof.mjs');
 const source='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
 const pin={sourceSHA:sha('label'),sourceLength:5,kind:'exact-single-source-span'};
 const pop=[[{text:'Whole',box:[10,20,25,24.57]},{text:'label',box:[38,20,30,24.57]}]];
 const exact=[[{text:'Whole',box:[10,20.72,25,18],fontSize:18},{text:'label',box:[38,20.72,30,18],fontSize:18}]];
 const targetBox=[38,20,30,24.57];
 assert.equal(proveTarget(exact,pop,pin,targetBox),null);
 assert.equal(proveFo04PinnedBaseline(exact,pop,pin,targetBox,source).candidateText,'Whole label');
 assert.equal(proveFo04PinnedBaseline(exact,pop,pin,targetBox,'f'.repeat(64)),null);
 assert.equal(proveFo04PinnedBaseline([[{...exact[0][1],fontSize:17}]],pop,pin,targetBox,source),null);
 assert.equal(proveFo04PinnedBaseline([...exact,[exact[0][1]]],pop,pin,targetBox,source),null);
 assert.equal(proveFo04PinnedBaseline(exact,[...pop,[pop[0][1]]],pin,targetBox,source),null);
 assert.equal(proveFo04PinnedBaseline(exact,[[{...pop[0][1],box:[38,20,30,24]}]],pin,targetBox,source),null);
 const distant=[[...exact[0]], [{text:'label',box:[38,150.32,30,18],fontSize:18}]];
 assert.equal(proveFo04PinnedBaseline(distant,pop,pin,targetBox,source).binding,'fo04-18pt-cross-reader-baseline');
});

test('full source-region reconstruction crosses parser layout lines only inside exact region',async()=>{
 const {collectFullRegion,proveFo04FullRegion}=await import('./public-source-group-proof.mjs');
 const pin={sourceSHA:sha('Whole label'),sourceLength:11,id:'p9:whole-label-source',kind:'exact-full-native-reading-group'};
 const disconnected=[[item('Whole',10,25)],[item('label',50,30)]],region=[10,20,70,12];
 assert.equal(collectFullRegion(disconnected,region,pin).text,'Whole label');
 assert.equal(collectFullRegion([[item('Whole',10,25)]],region,pin),null);
 assert.equal(collectFullRegion([...disconnected,[item('extra',39,8)]],region,pin),null);
 assert.equal(collectFullRegion([...disconnected,[item('foreign',77,8)]],region,pin),null);
 assert.equal(collectFullRegion([...disconnected,[item('label',50,30)]],region,pin),null);
 assert.equal(proveFo04FullRegion(disconnected,disconnected,pin,region,'d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c'),null);
});

test('exact adjacent span group requires both readers, correct order/geometry/hash and source identity',async()=>{
 const {proveFo04AdjacentGroup,inspectRegionItems}=await import('./public-source-group-proof.mjs');
 const source='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c',view={convertToViewportPoint:(x,y)=>[x,y]};
 const t={kind:'exact-single-source-span',sourceSHA:sha('label'),sourceLength:5,nativeSpan:5,rawBox:[10,20,30,24.57],sourceGroupSHA:sha('label\nnext'),adjacent:[{sourceSHA:sha('next'),sourceLength:4,nativeSpan:6,rawBox:[10,41.6,30,24.57]}]};
 const pop=[[{text:'label',box:t.rawBox}],[{text:'next',box:t.adjacent[0].rawBox}]];
 const pdf=[[{text:'label',box:[10,20.72,30,18],fontSize:18}],[{text:'next',box:[10,42.32,30,18],fontSize:18}]];
 assert.equal(proveFo04AdjacentGroup(pdf,pop,t,view,source).candidateText,'label\nnext');
 assert.equal(proveFo04AdjacentGroup(pdf,pop,t,view,'f'.repeat(64)),null);
 assert.equal(proveFo04AdjacentGroup(pdf,pop.slice(0,1),t,view,source),null);
 assert.equal(proveFo04AdjacentGroup(pdf,pop,{...t,sourceGroupSHA:sha('next\nlabel')},view,source),null);
 assert.equal(proveFo04AdjacentGroup(pdf,pop,{...t,adjacent:[{...t.adjacent[0],nativeSpan:8}]},view,source),null);
 assert.equal(proveFo04AdjacentGroup(pdf,[[pop[0][0]],[{...pop[1][0],text:'foreign'}]],t,view,source),null);
 assert.equal(JSON.stringify(inspectRegionItems(pop,t.rawBox)).includes('label'),false);
});


test('short public draft review artifact recomputes source/draft classifier and refuses excess',async()=>{
 const {boundedPublicDraftRecord,publicDraftArtifact}=await import('./public-source-group-proof.mjs');
 const c={id:'4:9',sourceSHA:sha('target'),candidateSourceSHA:sha('public group 12'),candidateScope:'pinned-adjacent-source-context',candidateText:'public group 12'};
 const r=boundedPublicDraftRecord(c,'繁體中文候選 12');
 assert.equal(r.draft,'繁體中文候選 12');assert.equal(r.semanticAccepted,false);assert.equal(JSON.stringify(publicDraftArtifact([r])).includes('public group 12'),false);
 assert.equal(boundedPublicDraftRecord(c,'字'.repeat(201)),null);
 assert.equal(boundedPublicDraftRecord(c,'文字\u0000'),null);
 assert.equal(boundedPublicDraftRecord(c,'文字 13'),null);
 assert.equal(boundedPublicDraftRecord({...c,candidateText:'wrong 12'},'文字 12'),null);
 assert.equal(boundedPublicDraftRecord({...c,candidateScope:'context-held'},'文字 12'),null);
 assert.throws(()=>publicDraftArtifact([r,r]));
 assert.throws(()=>publicDraftArtifact([{...r,source:'private'}]));
 assert.throws(()=>publicDraftArtifact([{...r,draftSHA:sha('wrong')}]));
 assert.throws(()=>publicDraftArtifact([{...r,semanticAccepted:true}]));
});
test('fresh exclusive candidate artifact marks only after strict readback, never stale',async()=>{
 const {boundedPublicDraftRecord,publishPublicDraftArtifact}=await import('./public-source-group-proof.mjs');
 const c={id:'4:9',sourceSHA:sha('target'),candidateSourceSHA:sha('public group'),candidateScope:'pinned-adjacent-source-context',candidateText:'public group'};
 const records=[boundedPublicDraftRecord(c,'繁體中文候選')],dir='/runner/private-review';
 let dirMade=false,file=null,marker=null;
 const ops={mkdir:async()=>{if(dirMade)throw Error('existing dir');dirMade=true;},writeFile:async(_p,v,o)=>{assert.equal(o.flag,'wx');if(file!==null)throw Error('stale file');file=v;},readFile:async()=>file};
 const mark=async digest=>{marker=digest;};
 const result=await publishPublicDraftArtifact(records,dir,ops,mark);
 assert.equal(marker,result);assert.equal(sha(file),marker);
 marker=null;await assert.rejects(publishPublicDraftArtifact(records,dir,ops,mark));assert.equal(marker,null);
 dirMade=false;await assert.rejects(publishPublicDraftArtifact(records,dir,ops,mark));assert.equal(marker,null);
 dirMade=false;file=null;await assert.rejects(publishPublicDraftArtifact(records,dir,{...ops,readFile:async()=>'{"stale":true}'},mark));assert.equal(marker,null);
});

test('exact overlap sequence permits only pinned adjacent partials and unchanged source sequence',async()=>{
 const {matchPinnedRegionSequence,inspectRawOrderGroup}=await import('./public-source-group-proof.mjs');
 const box=[10,20,70,24.57],target={sourceSHA:sha('Whole label'),sourceLength:11};
 const a={text:'Whole',box:[10,20,40,24.57]},b={text:'label',box:[45,20,35,24.57]},n={text:'neighbor',box:[10,41.6,30,24.57]};
 const pins={inside:[[sha('Whole'),5,[0,0,-30,0]],[sha('label'),5,[35,0,0,0]]],partial:[[sha('neighbor'),8,[0,21.6,-40,21.6]]]};
 assert.equal(matchPinnedRegionSequence([[a,b],[n]],box,pins,target),'Whole label');
 assert.equal(matchPinnedRegionSequence([[a,b],[{...n,text:'foreign'}]],box,pins,target),null);
 assert.equal(matchPinnedRegionSequence([[b,a],[n]],box,pins,target),null);
 assert.equal(matchPinnedRegionSequence([[a,b],[n],[n]],box,pins,target),null);
 assert.equal(inspectRawOrderGroup('Other Whole\nlabel text',target).candidateCount,1);
 assert.equal(inspectRawOrderGroup('Whole label Whole label',target).candidateCount,2);
 assert.equal(JSON.stringify(inspectRawOrderGroup('Other Whole label text',target)).includes('Whole'),false);
});

test('Fo04 overlapping public title requires both exact independent geometry and unique raw-order source',async()=>{
 const {proveFo04PinnedP1}=await import('./public-source-group-proof.mjs');
 const documentSHA='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c',text='AMATAMAT CenturaCentura®* CChamberhamber';
 const target={id:'p1:whole-title-source',sourceSHA:sha(text),sourceLength:text.length,kind:'exact-full-native-reading-group'},box=[0,0,533.68,60.03];
 const toItem=(s,[x,y,r,b],fontSize)=>({text:s,box:[x,y,box[2]+r-x,box[3]+b-y],fontSize});
 const a=[[toItem('AMAT',[0,1.76,-411.48,-14.29],43.98),toItem('AMAT Centura',[.01,1.76,-242.73,-14.29],43.98),toItem('Centura®* C',[134.45,1.76,-149.09,-14.29],43.98),toItem('Chamber',[352.81,1.76,.08,-14.29],43.98),toItem('hamber',[384.52,1.76,0,-14.29],43.98)]];
 const b=[[toItem('AMAT',[0,0,-411.48,0]),toItem('Centura®*',[134.45,0,-193.17,0]),toItem('Centura',[134.46,0,-242.73,0]),toItem('C',[352.81,0,-149.11,0]),toItem('hamber',[384.52,0,0,0])]];
 const raw='AMAT AMAT Centura Centura®* C Chamber hamber';
 assert.equal(proveFo04PinnedP1(a,b,raw,target,box,documentSHA)?.candidateText,text);
 assert.equal(proveFo04PinnedP1(a,b,raw+' '+raw,target,box,documentSHA),null);
 assert.equal(proveFo04PinnedP1(a,b,'Other '+raw,target,box,documentSHA),null);
 assert.equal(proveFo04PinnedP1(a,[[...b[0].slice(0,4),{...b[0][4],text:'foreign'}]],raw,target,box,documentSHA),null);
 assert.equal(proveFo04PinnedP1(a,b,raw,target,box,'f'.repeat(64)),null);
});
