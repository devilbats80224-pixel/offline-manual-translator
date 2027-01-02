import test from 'node:test';
import assert from 'node:assert/strict';
import {buildNearPhotoLabelPlan, exactPhotoNoteEvidence, paintNearPhotoLabelPlan} from '../src/local-photo-label-placement.mjs';
import claims from '../src/public-local-photo-labels.json' with {type:'json'};
const row=claims.pages[0],claim=row.groups[0],scope={edition:row.edition,page:row.page,ownerKey:claim.ownerKey,operatorIndex:claim.operatorIndex,ownerBox:claim.ownerBox,assetSHA:claim.assetSHA};
test('independent source evidence cannot cross edition/page/owner or source asset',()=>{
 assert.ok(exactPhotoNoteEvidence(claim,scope));
 for(const changed of [{edition:'0'.repeat(64)},{page:2},{ownerKey:'other'},{operatorIndex:12},{assetSHA:'1'.repeat(64)},{ownerBox:[0,0,1,1]}])assert.equal(exactPhotoNoteEvidence(claim,{...scope,...changed}),false);
});
test('grouped tilted-photo notes occupy only nearby actual blank pixels and avoid the protected figures in one occupancy pass',()=>{
 const width=240,height=160,pixels=new Uint8ClampedArray(width*height*4).fill(255),figure=[15,40,100,115];
 const mark=(l,t,r,b)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++){const i=(y*width+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=20;}};
 mark(15,40,100,115);mark(110,40,230,85);mark(0,122,240,130);
 const out=buildNearPhotoLabelPlan({pixels,width,height,protectedRects:[figure],groups:[{id:'test',figure,lines:['包裝標示','高纖無塵布'],maxWidth:90}],measureText:(s,f)=>s.length*f,fontSize:10,minFontSize:10});
 assert.equal(out.length,1);const {box}=out[0];assert.ok(box[0]>=104);assert.ok(box[1]>=85||box[3]<=40);assert.ok(box[3]<=122);
 for(let y=box[1];y<box[3];y++)for(let x=box[0];x<box[2];x++)assert.equal(pixels[(y*width+x)*4],255);
 const black=new Uint8ClampedArray(width*height*4).fill(0);
 assert.deepEqual(buildNearPhotoLabelPlan({pixels:black,width,height,protectedRects:[figure],groups:[{id:'none',figure,lines:['文字'],maxWidth:80}],measureText:(s,f)=>s.length*f}),[]);
});
test('no partial or stale drawing transaction is accepted',()=>{
 const ctx={save(){},restore(){},font:'',fillStyle:'',fillText(){assert.fail('stale draw');}};
 assert.equal(paintNearPhotoLabelPlan(ctx,[{id:'test',box:[10,10,80,50],lines:['文字'],fontSize:10,lineHeight:13,padding:4}],()=>false),false);
});

test('the repeated product photo reading is independently bound to its real page and operator',()=>{
 const p=claims.pages.find(x=>x.page===2),g=p.groups[0];assert.deepEqual(g.readingOrdinals,[1,2,3]);assert.ok(exactPhotoNoteEvidence(g,g));assert.equal(exactPhotoNoteEvidence(g,{...g,page:7,ownerKey:claim.ownerKey,assetSHA:claim.assetSHA}),false);
});
import directClaims from '../src/public-local-direct-image-labels.json' with {type:'json'};
import {mapOwnedDirectLabel} from '../src/local-photo-label-placement.mjs';
test('real repeated TEL chart labels map to separate source owners and never a mismatched chart',()=>{
 const [top,bottom]=directClaims.owners.filter(x=>x.page===9),vp={convertToViewportPoint:(x,y)=>[x*928/612,(792-y)*1200/792]};
 const a=mapOwnedDirectLabel(top,top,vp,top.labels[0]);const b=mapOwnedDirectLabel(bottom,bottom,vp,bottom.labels[0]);assert.deepEqual(a.pixels,[134,284,199,300]);assert.deepEqual(b.pixels,[135,702,202,719]);assert.equal(a.target,'加總計數');assert.equal(b.target,'加總計數');assert.equal(mapOwnedDirectLabel(top,bottom,vp,top.labels[0]),null);assert.equal(mapOwnedDirectLabel(top,top,vp,bottom.labels[0]),null);
});

test('compact exact source toolbar group remains contiguous beside source; intervening authored body cannot become a remote glossary',()=>{
 const width=240,height=160,pixels=new Uint8ClampedArray(width*height*4).fill(255),owner=[30,35,210,115],source=[35,39,205,51];
 const mark=(l,t,r,b)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++){const i=(y*width+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=20;}};
 mark(...owner);mark(0,120,240,130); // authored body across the lower path
 const groups=[{id:'toolbar',figure:source,ownerBounds:owner,compact:true,lines:['Accept = 確認','Exit = 離開','Help = 說明','Print = 列印','Stop = 停止','Misc = 其他']}];
 const options={pixels,width,height,protectedRects:[owner],groups,measureText:(s,f)=>s.length*f*.6,fontSize:10,minFontSize:10};
 const [g]=buildNearPhotoLabelPlan(options);assert.ok(g);assert.ok(g.box[3]<=owner[1]);assert.equal(g.slots.length,6);assert.ok(new Set(g.slots.map(s=>s.box[0])).size>1,'measured compact multi-column group');
 assert.ok(g.slots.every(s=>s.box[0]>=0&&s.box[2]<=g.box[2]-g.box[0]));
 mark(0,0,240,35);mark(0,35,30,115);mark(210,35,240,115);
 assert.deepEqual(buildNearPhotoLabelPlan(options),[],'never cross the authored body line just to find remote empty paper');
});

test('single long known image instruction wraps naturally into one source-controlled note without clipping or splitting its receipt',()=>{
 const width=290,height=180,pixels=new Uint8ClampedArray(width*height*4).fill(255),owner=[30,20,260,100],figure=[35,85,250,98];
 for(let y=owner[1];y<owner[3];y++)for(let x=owner[0];x<owner[2];x++)pixels[(y*width+x)*4]=0;
 const text="Use cursor keys to scroll, and return to select. 指定已定義的影像 ID。";
 const [g]=buildNearPhotoLabelPlan({pixels,width,height,protectedRects:[owner],groups:[{id:'instruction',figure,ownerBounds:owner,compact:true,lines:[text]}],measureText:(s,f)=>s.length*f*.7,fontSize:13,minFontSize:13});
 assert.ok(g);assert.equal(g.slots.length,1);assert.ok(g.slots[0].textLines.length>1);assert.equal(g.slots[0].textLines.join(' ').replace(/\s+/gu,''),text.replace(/\s+/gu,''));assert.ok(g.box[1]>=owner[3]);
});

test('joint candidate alternatives assign each exact source owner once and fall back when strict connected group cannot fit',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{placeVerifiedAdjacentPhotoReadings}=await import('../src/local-photo-label-placement.mjs');
 const width=250,height=180,before=createCanvas(width,height),host=createCanvas(width,height),owner=[25,20,225,95],figure=[30,30,220,43],paint=c=>{const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,width,height);g.fillStyle='#333';g.fillRect(...[25,20,200,75]);g.fillRect(0,0,width,20);g.fillRect(0,20,25,75);g.fillRect(225,20,25,75);g.fillRect(0,100,width,8);};
 paint(before);paint(host);
 const options={before,host:host.getContext('2d'),protectedRects:[owner,[0,100,width,108]],createCanvas,current:()=>true};
 const compact={id:'compact',figure,ownerBounds:owner,compact:true,memberKeys:['source1','source2'],lines:['Accept = 確認','Exit = 離開']};
 const first={id:'first',figure,memberKeys:['source1'],lines:['Accept = 確認']},second={id:'second',figure,memberKeys:['source2'],lines:['Exit = 離開']};
 const got=placeVerifiedAdjacentPhotoReadings({...options,groups:[compact,first,second],strategies:[['compact','first','second'],['first','second']]});
 assert.equal(got.length,2);assert.deepEqual(new Set(got.map(r=>r.id)),new Set(['first','second']));
 assert.ok(got.every(r=>r.box[1]>=108),'actual original authored line never overwritten');
 const clean=c=>{const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,width,height);g.fillStyle='#333';g.fillRect(25,20,200,75);};
 clean(before);clean(host);
 const preferred=placeVerifiedAdjacentPhotoReadings({...options,protectedRects:[owner],groups:[compact,first,second],strategies:[['compact','first','second'],['first','second']]});
 assert.deepEqual(preferred.map(r=>r.id),['compact'],'one coherent complete source group, no duplicate fallback notes');

});

test('actual measured source-owned uniform dialog panel note keeps its own footprint and rejects changed backing',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{prepareVerifiedInternalUIPanelNotes}=await import('../src/local-photo-label-placement.mjs'),panel=[20,40,310,130],c=createCanvas(290,90),g=c.getContext('2d');g.fillStyle='rgb(245,247,244)';g.fillRect(0,0,290,90);
 const base=g.getImageData(0,0,290,90),args={panel,base,createCanvas,current:()=>true,pageWidth:928,sourceMembers:[{text:'Report = 報表',sourcePixels:[70,20,120,35]},{text:'View Marks Exposure = 檢視標記曝光',sourcePixels:[125,20,250,35]}]};
 const r=prepareVerifiedInternalUIPanelNotes(args);assert.ok(r);assert.equal(r.lineBoxes.length,2);assert.ok(r.box[0]>=panel[0]&&r.box[1]>=panel[1]&&r.box[2]<=panel[2]&&r.box[3]<=panel[3]);assert.ok(r.out.data.some((v,i)=>v!==r.prior.data[i]));
 base.data[4]++;assert.equal(prepareVerifiedInternalUIPanelNotes(args),null);
});

test('reviewed source panel uses preferred readable subset rather than collapsing all labels; other readings remain available for exterior fallback',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{prepareVerifiedInternalUIPanelNotes}=await import('../src/local-photo-label-placement.mjs'),panel=[355,700,721,751],c=createCanvas(366,51),g=c.getContext('2d');g.fillStyle='rgb(240,240,240)';g.fillRect(0,0,366,51);
 const base=g.getImageData(0,0,366,51),sourceMembers=[{text:'Roughness Waviness = 粗糙度 / 波紋度',sourcePixels:[255,490,332,525]},{text:'Roll Off Width Analysis = 邊緣滾降寬度分析',sourcePixels:[255,722,332,753]},{text:'Recommended Maximum (mg) = 建議最大值 (mg)',sourcePixels:[543,597,622,625]}];
 const r=prepareVerifiedInternalUIPanelNotes({panel,base,createCanvas,current:()=>true,pageWidth:928,sourceMembers});assert.ok(r);assert.equal(r.memberIndices.length,2);assert.equal(r.fontSize,14,'normal measured note preference, remaining source owner stays eligible elsewhere');assert.equal(new Set(r.memberIndices).size,2);assert.ok(r.memberIndices.includes(1));
});

test('complete remote reading does not preempt complete locally attached wrapped alternative for a verified UI control',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{placeVerifiedAdjacentPhotoReadings}=await import('../src/local-photo-label-placement.mjs');
 const width=400,height=330,before=createCanvas(width,height),host=createCanvas(width,height),owner=[180,35,390,170],figure=[181,81,230,100],paint=c=>{const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,width,height);g.fillStyle='#333';g.fillRect(180,35,210,135);g.fillRect(0,0,width,35);g.fillRect(0,180,width,12);};paint(before);paint(host);
 const lines=['Roughness Waviness ＝ 粗糙度 / 波紋度'],memberKeys=['source-control'];
 const a={id:'remote-unwrapped',figure,ownerBounds:owner,memberKeys,lines},b={id:'local-wrapped',figure,ownerBounds:owner,memberKeys,lines,compact:true,relaxedAttachment:true};
 const got=placeVerifiedAdjacentPhotoReadings({before,host:host.getContext('2d'),protectedRects:[owner,[0,180,width,192]],groups:[a,b],strategies:[[a.id],[b.id]],preferSourceAttachment:true,createCanvas,current:()=>true});
 assert.deepEqual(got.map(x=>x.id),[b.id]);assert.ok(got[0].box[2]<=owner[0],'actual left source control connected without intervening body');assert.ok(got[0].box[1]<figure[3]&&got[0].box[3]>figure[1]);
});

test('short exact target-only reading can occupy the original visible control-facing margin without repeating English',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{placeVerifiedAdjacentPhotoReadings}=await import('../src/local-photo-label-placement.mjs');
 const width=400,height=330,before=createCanvas(width,height),host=createCanvas(width,height),owner=[180,35,390,170],figure=[181,81,230,100],paint=c=>{const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,width,height);g.fillStyle='#333';g.fillRect(180,35,210,135);g.fillRect(0,0,width,35);g.fillRect(0,180,width,12);};paint(before);paint(host);
 const memberKeys=['source-control'],a={id:'remote-bilingual',figure,ownerBounds:owner,memberKeys,lines:['Roughness Waviness ＝ 粗糙度／波紋度']},b={id:'local-target-only',figure,ownerBounds:owner,memberKeys,lines:['粗糙度／波紋度'],compact:true,targetOnly:true,sourceFacingOnly:true};
 const stages=[],got=placeVerifiedAdjacentPhotoReadings({before,host:host.getContext('2d'),protectedRects:[owner,[0,180,width,192]],groups:[a,b],strategies:[[a.id]],preferSourceAttachment:true,createCanvas,current:()=>true,acceptLine:()=>true,onTargetOnlyStage:r=>stages.push(r)});assert.deepEqual(stages,['plan-current','prepare-current']);
 assert.deepEqual(got.map(x=>x.id),[b.id]);assert.ok(got[0].sourceAttached);assert.ok(got[0].box[2]<=owner[0]);assert.ok(got[0].box[1]<figure[3]&&got[0].box[3]>figure[1]);
});

test('verified same action and report group can use its available panel complete instead of unnecessarily leaving one detached',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{prepareVerifiedInternalUIPanelNotes}=await import('../src/local-photo-label-placement.mjs'),panel=[144,571,547,614],c=createCanvas(403,43),g=c.getContext('2d');g.fillStyle='rgb(245,247,244)';g.fillRect(0,0,403,43);
 const args={panel,base:g.getImageData(0,0,403,43),createCanvas,current:()=>true,pageWidth:928,sourceMembers:[{text:'Draw Wafer ＝ 繪製晶圓',sourcePixels:[221,539,279,547]},{text:'Draw Cell ＝ 繪製單元',sourcePixels:[406,539,458,547]},{text:'View Distribution ＝ 檢視分布',sourcePixels:[221,559,315,567]}]};
 const a=prepareVerifiedInternalUIPanelNotes(args);assert.ok(a.memberIndices.length<3);
 const b=prepareVerifiedInternalUIPanelNotes({...args,preferWholeSourceGroup:true});assert.deepEqual(b.memberIndices,[0,1,2]);assert.ok(b.lineBoxes.every(q=>q[0]>=panel[0]&&q[1]>=panel[1]&&q[2]<=panel[2]&&q[3]<=panel[3]));
});

test('exact source-facing target-only note is not rejected solely because another note uses the same or larger font',async()=>{
 const {createCanvas}=await import('@napi-rs/canvas'),{placeVerifiedAdjacentPhotoReadings}=await import('../src/local-photo-label-placement.mjs');
 const width=400,height=330,before=createCanvas(width,height),host=createCanvas(width,height),owner=[180,35,390,170],figure=[181,81,230,100];
 const paint=c=>{const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,width,height);g.fillStyle='#333';g.fillRect(180,35,210,135);g.fillRect(0,0,width,35);g.fillRect(0,180,width,12);};paint(before);paint(host);
 const memberKeys=['source-control'],a={id:'existing-attached-bilingual',figure,ownerBounds:owner,memberKeys,lines:['Report ＝ 報表'],compact:true,relaxedAttachment:true},b={id:'local-target-only',figure,ownerBounds:owner,memberKeys,lines:['報表'],compact:true,targetOnly:true,sourceFacingOnly:true};
 const stages=[],options={before,host:host.getContext('2d'),protectedRects:[owner,[0,180,width,192]],groups:[a,b],strategies:[[a.id]],preferSourceAttachment:true,createCanvas,current:()=>true,acceptLine:()=>true,onTargetOnlyStage:r=>stages.push(r)};
 const got=placeVerifiedAdjacentPhotoReadings(options);assert.deepEqual(got.map(x=>x.id),[b.id],stages.join(', '));assert.ok(got[0].sourceAttached);assert.ok(got[0].box[2]<=owner[0]);assert.ok(got[0].box[1]<figure[3]&&got[0].box[3]>figure[1]);assert.ok(stages.includes('prepare-current'));
 // Wrong member retains original note; legitimate source only with actual rendered accepted ink.
 paint(host);const wrong=placeVerifiedAdjacentPhotoReadings({...options,groups:[a,{...b,memberKeys:['foreign-control']}]});assert.deepEqual(wrong.map(x=>x.id),[a.id]);
 paint(host);const unreadable=placeVerifiedAdjacentPhotoReadings({...options,acceptLine:g=>!g.targetOnly});assert.deepEqual(unreadable.map(x=>x.id),[a.id]);
 paint(host);const blocked=placeVerifiedAdjacentPhotoReadings({...options,protectedRects:[...options.protectedRects,[0,35,180,170]]});assert.ok(blocked.every(x=>x.id!==b.id));
});
