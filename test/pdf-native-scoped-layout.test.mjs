import test from 'node:test';
import assert from 'node:assert/strict';

test('unified scoped planner keeps every upright page when a rotated page is also present',async()=>{
 const {planScopedSavePages}=await import('../src/pdf-native-scoped-layout.mjs');
 const original='Fig 6: Dampened 280 grit diamond ScrubPAD',tr='圖 6：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。';
 const sections=Array.from({length:6},(_,i)=>({p:i+1,view:{rotation:i===2?90:0,viewBox:[0,0,440,720]},units:[{orig:original,tr,boxes:[{x:20,y:80,w:250,h:10}]}]}));
 assert.deepEqual(planScopedSavePages(sections),[]);
 assert.deepEqual(planScopedSavePages(sections,undefined,{allPages:true}).map(p=>p.pageNumber),[1,2,4,5,6]);
 const many=[{...sections[0],units:Array.from({length:5},(_,i)=>({...sections[0].units[0],boxes:[{x:20,y:80+i*15,w:250,h:10}]}))}];
 assert.deepEqual(planScopedSavePages(many),[]);assert.equal(planScopedSavePages(many,undefined,{allPages:true})[0].rows.length,5);
});

test('same-original independently rendered disjoint native owner pages compose, overlapping or stale owners hold',async()=>{
 const {captureIndependentScopedOwner,composeIndependentScopedOwnerCanvases}=await import('../src/pdf-native-scoped-layout.mjs');
 const {createCanvas}=await import('@napi-rs/canvas');
 const w=180,h=100,viewport={width:w,height:h,scale:1,rotation:0,transform:[1,0,0,-1,0,h],convertToViewportPoint:(x,y)=>[x,h-y]};
 const render=(a,b)=>{const c=createCanvas(w,h),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#000';g.font='14px sans-serif';g.fillText(a,10,25);g.fillText(b,10,65);g.fillRect(140,10,20,10);return c;};
 const read=c=>Array.from(c.getContext('2d').getImageData(0,0,w,h).data),original=render('Source A','Source B'),left=render('Target A','Source B'),right=render('Source A','Target B'),expected=render('Target A','Target B');
 const scopeA=[[5,65,110,90]],scopeB=[[5,25,110,50]],protectedScope=[[135,75,170,95]];
 const current=()=>true,a=captureIndependentScopedOwner({before:original,candidate:left,viewport,scopes:scopeA,crossProtectedScopes:scopeA,protectedScopes:protectedScope,current}),b=captureIndependentScopedOwner({before:original,candidate:right,viewport,scopes:scopeB,crossProtectedScopes:scopeB,protectedScopes:protectedScope,current});
 assert.ok(a&&b);assert.equal(composeIndependentScopedOwnerCanvases({before:original,target:left,viewport,owners:[{...a},b],current}),null);
 let getterCalls=0;const accessorOwners=[a,b];Object.defineProperty(accessorOwners,'1',{get(){getterCalls++;return b;}});assert.equal(composeIndependentScopedOwnerCanvases({before:original,target:left,viewport,owners:accessorOwners,current}),null);assert.equal(getterCalls,0);
 const old=read(left),foreign=render('Foreign A','Source B'),x=captureIndependentScopedOwner({before:original,candidate:foreign,viewport,scopes:scopeA,crossProtectedScopes:scopeA,protectedScopes:protectedScope,current});assert.ok(x);
 assert.equal(composeIndependentScopedOwnerCanvases({before:original,target:left,viewport,owners:[a,x],current}),null);assert.deepEqual(read(left),old);
 const otherOriginal=render('Source A','Source B'),otherCandidate=render('Source A','Target B'),foreignProof=captureIndependentScopedOwner({before:otherOriginal,candidate:otherCandidate,viewport,scopes:scopeB,crossProtectedScopes:scopeB,protectedScopes:protectedScope,current});assert.ok(foreignProof);
 assert.equal(composeIndependentScopedOwnerCanvases({before:original,target:left,viewport,owners:[a,foreignProof],current}),null);assert.deepEqual(read(left),old);
 const otherView={...viewport,transform:viewport.transform.slice()},left2=render('Target A','Source B'),right2=render('Source A','Target B');
 const a2=captureIndependentScopedOwner({before:original,candidate:left2,viewport:otherView,scopes:scopeA,current}),b2=captureIndependentScopedOwner({before:original,candidate:right2,viewport:otherView,scopes:scopeB,current});assert.ok(a2&&b2);
 const savedConverter=otherView.convertToViewportPoint;let converterCalls=0;Object.defineProperty(otherView,'convertToViewportPoint',{configurable:true,get(){converterCalls++;return savedConverter;}});
 assert.equal(composeIndependentScopedOwnerCanvases({before:original,target:left2,viewport:otherView,owners:[a2,b2],current}),null);assert.equal(converterCalls,0);
 Object.defineProperty(otherView,'convertToViewportPoint',{configurable:true,writable:true,value:savedConverter});
 assert.equal(composeIndependentScopedOwnerCanvases({before:original,target:left2,viewport:otherView,owners:[a2,b2],current}),null,'observed converter mutation is sticky after restoration');
 const composite=composeIndependentScopedOwnerCanvases({before:original,target:left,viewport,owners:[a,b],current});
 assert.ok(composite?.check());assert.equal(composite.saveVerified,false);assert.deepEqual(read(left),read(expected));
 assert.equal(composeIndependentScopedOwnerCanvases({before:original,target:left,viewport,owners:[a,b],current}),null,'consumed receipts cannot be reused');
 right.width=right.height=1;assert.equal(composite.check(),true,'detached owner canvas can be released after exact composite');
 left.getContext('2d').fillRect(145,12,1,1);left.getContext('2d').fillStyle='#fff';left.getContext('2d').fillRect(145,12,1,1);assert.equal(composite.check(),false);
});

test('complete typed writer retains every exact source piece and box in a densely populated page',async()=>{
 const {planScopedSavePages,bindScopedSavePage}=await import('../src/pdf-native-scoped-layout.mjs');
 const original='Fig 6: Dampened 280 grit diamond ScrubPAD',tr='圖 6：已沾濕的 280 grit 鑽石研磨墊（diamond ScrubPAD）。';
 const pieces=Array.from(original.replace(/\s/gu,'')),boxes=pieces.map((_,i)=>({x:20+i*24,y:100,w:24,h:10}));
 const sections=[{p:1,view:{rotation:0,viewBox:[0,0,1200,220]},units:[{orig:original,tr,boxes}]}];
 const [intent]=planScopedSavePages(sections,undefined,{allPages:true});
 assert.equal(intent.rows[0].boxes.length,pieces.length);
 const items=Array.from({length:1600},()=>({str:'Foreign',width:25,height:8,transform:[8,0,0,8,5,180]}));
 items.push(...pieces.map((str,i)=>({str,width:22,height:10,transform:[10,0,0,10,20+i*24,100]})));
 const bound=bindScopedSavePage(intent,items);assert.equal(bound?.length,1);
 assert.equal(bound[0].original,original);assert.ok(bound[0].scope[2]-bound[0].scope[0]>650);
 const changed=items.slice();changed[1618]={...changed[1618],str:'X'};assert.equal(bindScopedSavePage(intent,changed),null);
 assert.equal(bindScopedSavePage(intent,items.concat(items.slice(1600))),null,'ambiguous exact owner remains refused');
});
