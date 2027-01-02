import test from 'node:test';
import assert from 'node:assert/strict';
import {mitBandPixelProof,verifyMitStyleTrace,freshMitPreviewTrace} from './mit-precondition-host-proof.mjs';
test('exact repeated bold roles and regular systems on both actual owned tiles; no unrelated canvas or missing occurrence',()=>{
 const tiles=[[300,34],[320,34]],roles=['before','system','reserve','before','system','engage'];
 const rows=roles.map((role,i)=>({canvas:7,role,bold:role!=='system',italic:false,ink:'#000000',width:tiles[+(i>=3)][0],height:34,x:2+i*20,y:26,advance:15,fontPx:20}));
 const withStamps=(r,mode='preview')=>[...r.slice(0,3),{canvas:7,role:'stamp',mode,width:300,height:34},...r.slice(3),{canvas:7,role:'stamp',mode,width:320,height:34}];
 assert.deepEqual(verifyMitStyleTrace(withStamps(rows),tiles,'preview'),{beforeBold:2,controlBold:2,systemRegular:2,samePreconditionInk:true,sameSystemInk:true,tiles:2,consumedTiles:2,minimumFontPoints:8});
 for(const bad of [rows.slice(1),rows.map((x,i)=>i===3?{...x,bold:false}:x),rows.map((x,i)=>i===1?{...x,bold:true}:x),rows.map((x,i)=>i===5?{...x,canvas:8}:x),rows.map((x,i)=>i===5?{...x,role:'reserve'}:x),rows.map((x,i)=>i===0?{...x,fontPx:11}:x),rows.map((x,i)=>i===3?{...x,ink:'#ff0000'}:x),rows.map((x,i)=>i===0?{...x,x:299}:x),[...rows,rows[0]]])assert.equal(verifyMitStyleTrace(withStamps(bad),tiles,'preview'),null);
 assert.equal(verifyMitStyleTrace(rows,tiles,'preview'),null);assert.equal(verifyMitStyleTrace(withStamps(rows,'save'),tiles,'preview'),null);assert.ok(verifyMitStyleTrace(withStamps(rows,'save'),tiles,'save'));
});
test('two disjoint source mask interiors, rounded shared seam and exterior remain exact',()=>{
 const width=12,height=12,channels=3,band=[0,0,12,12],masks=[[1,1,11,6],[1,5,11,11]],before=new Uint8Array(width*height*channels).fill(255),after=before.slice();
 const pixel=(a,x,y,v)=>a.fill(v,(y*width+x)*channels,(y*width+x+1)*channels);
 for(const y of [2,3,7,8])for(let x=2;x<10;x++){pixel(before,x,y,0);pixel(after,x,y+1,0);}
 const p=mitBandPixelProof({before,after,width,height,channels,band,masks});assert.equal(p.protectedChanged,0);assert.equal(p.sharedSeamPixels,10);assert.equal(p.sharedSeamChanged,0);assert.ok(p.rows.every(r=>r.removed>0&&r.added>0));
 pixel(after,0,0,0);pixel(after,2,5,0);const bad=mitBandPixelProof({before,after,width,height,channels,band,masks});assert.equal(bad.protectedChanged,2);assert.equal(bad.sharedSeamChanged,1);
 assert.equal(mitBandPixelProof({before,after,width,height,channels,band,masks:[[1,1,13,6],masks[1]]}),null);
});

test('fresh MIT Preview witness crosses public close/reset/reopen even when both pages cached',async()=>{
 const calls=[],cached=new Set([1,2]);let visible=true,page=1,ready=true,reset=false,fresh=0,disclosure=false;
 const view={locator:id=>({
  isVisible:async()=>id==='#utility-close'?false:id==='#pdf-compare-close'?visible&&disclosure:visible,getAttribute:async name=>{assert.equal(id,'#document-actions');assert.equal(name,'hidden');return '';},inputValue:async()=>String(page),
  evaluate:async fn=>{assert.equal(id,'#pdf-compare-close');return fn({id:'pdf-compare-close',closest:selector=>selector==='[data-utility]'||selector==='#document-actions'?null:({id:'preview-more',open:disclosure,parentElement:null})});},
  click:async opts=>{calls.push(id);assert.equal(opts.timeout,15000);if(id==='#preview-more > summary'){assert.equal(disclosure,false);disclosure=true;return;}if(id==='#pdf-compare-close'){assert.ok(ready&&disclosure);visible=false;cached.clear();}else{assert.equal(id,'#pdf-compare-open');assert.ok(reset);visible=true;page=1;ready=false;if(!cached.has(page)){cached.add(page);fresh++;}}},
  selectOption:async v=>{page=Number(v);ready=false;if(!cached.has(page)){cached.add(page);fresh++;}},
  waitFor:async opts=>{assert.equal(opts.state,'hidden');assert.equal(visible,false);}
 }),waitForFunction:async(_fn,expected)=>{assert.ok(visible);assert.equal(page,Number(expected));ready=true;calls.push('ready:'+page);},evaluate:async()=>{assert.equal(visible,false);reset=true;calls.push('reset');}};
 // Previous page2→1 route hits both already-committed frames.
 await view.locator('#pdf-compare-page').selectOption('2');await view.waitForFunction(null,'2');
 await view.locator('#pdf-compare-page').selectOption('1');await view.waitForFunction(null,'1');
 assert.equal(fresh,0);calls.length=0;
 const phases=[];await freshMitPreviewTrace(view,p=>phases.push(p));
 assert.equal(fresh,1);
 assert.deepEqual(calls,['ready:1','#preview-more > summary','#pdf-compare-close','reset','#pdf-compare-open','ready:1']);
 assert.deepEqual(phases,['prior-preview-settle','prior-preview-disclosure','prior-preview-close','prior-preview-hidden','preview-trace-reset','preview-reopen','reopened-page-settle']);
});

test('MIT failure trace distinguishes two native attempts from pending preview activity without accepting duplicates',async()=>{
 const {summarizeMitStyleTrace}=await import('./mit-precondition-host-proof.mjs');
 const tiles=[[300,34],[320,34]],roles=['before','system','reserve','before','system','engage'];
 const attempt=(canvas,mode)=>{const r=roles.map((role,i)=>({canvas,role,bold:role!=='system',italic:false,ink:'#000000',width:tiles[+(i>=3)][0],height:34,x:2+i*20,y:26,advance:15,fontPx:20}));return [...r.slice(0,3),{canvas,role:'stamp',mode,width:300,height:34},...r.slice(3),{canvas,role:'stamp',mode,width:320,height:34}];};
 const events=[...attempt(1,'preview'),...attempt(2,'save')];
 assert.equal(verifyMitStyleTrace(events,tiles,'save'),null);
 assert.deepEqual(summarizeMitStyleTrace(events,tiles),{events:16,canvases:[{canvas:1,before:2,system:2,reserve:1,engage:1,preview:2,save:0,other:0},{canvas:2,before:2,system:2,reserve:1,engage:1,preview:0,save:2,other:0}],otherEvents:0});
 assert.equal(verifyMitStyleTrace([...attempt(1,'save'),...attempt(2,'save')],tiles,'save'),null);
 assert.equal(summarizeMitStyleTrace([{canvas:1,role:'unexpected private text',width:300,height:34}],tiles).canvases[0].other,1);
});
