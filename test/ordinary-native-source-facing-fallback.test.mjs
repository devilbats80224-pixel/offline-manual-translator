import test from 'node:test';import assert from 'node:assert/strict';import {createCanvas} from '@napi-rs/canvas';
import {createHash} from 'node:crypto';
const white=(a,k)=>a.slice(k,k+4).every(v=>v===255),same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
test('one source-facing native fallback plans clear and explicitly retained source owners in actual shared blank paper, foreign and stale remain protected',async()=>{
 const m=await import('../src/ordinary-native-source-facing-fallback.mjs').catch(()=>({}));assert.equal(typeof m.prepareOrdinaryNativeSourceFacingFallback,'function');
 const W=360,H=160,original=new Uint8ClampedArray(W*H*4).fill(255),host=original.slice(),clean=original.slice(),source1=[20,20,110,40],source2=[20,95,110,115],protectedImage=[230,10,345,150],mark=(a,x,y)=>{let k=(y*W+x)*4;a[k]=a[k+1]=a[k+2]=0;};
 for(let y=24;y<36;y++)for(let x=24;x<100;x++)mark(original,x,y);for(let y=99;y<111;y++)for(let x=24;x<100;x++)mark(original,x,y);for(let y=10;y<150;y++)for(let x=230;x<345;x++)mark(original,x,y);host.set(original);clean.set(original);
 const deltas=[];for(let y=24;y<36;y++)for(let x=24;x<100;x++){let k=(y*W+x)*4;clean.set([255,255,255,255],k);deltas.push([k,k]);}
 // The second independently verified source must not be erased; the
 // source-facing nearby note explicitly labels retained original source.
 let live=true;const style={ink:'#000000',bold:false,italic:false},candidate=(id,source,anchor,target,retained,delta)=>({id,source,target,anchor,nominal:15,style,retained,deltas:delta,current:()=>live});
 const args={original,host,clean,width:W,height:H,protectedRects:[source1,source2,protectedImage],createCanvas,current:()=>live,candidates:[candidate(1,'First source',source1,'來源一',false,deltas),candidate(2,'Second source',source2,'來源二',true,[])]};
 const out=m.prepareOrdinaryNativeSourceFacingFallback(args);assert.ok(out);assert.equal(out.placements.length,2);assert.ok(out.placements.find(r=>r.id===2).retained);assert.ok(out.placements.find(r=>r.id===2).shownText.startsWith('譯：'));assert.equal(out.placements.find(r=>r.id===1).target,'來源一');assert.ok(white(out.pixels,(25*W+25)*4));assert.ok(!white(out.pixels,(100*W+25)*4));
 assert.ok(same(out.pixels.slice((60*W+240)*4,(60*W+241)*4),original.slice((60*W+240)*4,(60*W+241)*4)));const Hh=b=>createHash('sha256').update(b).digest('hex');assert.equal(Hh(host),Hh(original),'preview preparation never mutates caller host');
 const obstructed=host.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!(x>=20&&x<110&&y>=95&&y<115))mark(obstructed,x,y);assert.equal(m.prepareOrdinaryNativeSourceFacingFallback({...args,host:obstructed,candidates:[args.candidates[1]]}),null);
 live=false;assert.equal(m.prepareOrdinaryNativeSourceFacingFallback(args),null);
});

test('a physically collapsed Han mask cannot become a readable source-facing target solely because nonzero ink fits',async()=>{
 const {actualNativeFacingGlyphsReadable}=await import('../src/ordinary-native-source-facing-fallback.mjs');assert.equal(typeof actualNativeFacingGlyphsReadable,'function');const {paintNearPhotoLabelPlan}=await import('../src/local-photo-label-placement.mjs');
 const W=160,H=48,sourceStyle={ink:'#000000',bold:false,italic:false},ctx=createCanvas(W,H).getContext('2d'),metrics=createCanvas(1,1).getContext('2d');
 for(const size of [15,.138]){ctx.clearRect(0,0,W,H);const plan={box:[0,0,W,H],fontSize:size,lineHeight:size*1.34,padding:4,lines:['譯：腔室'],nativeSourceStyle:sourceStyle};const painted=paintNearPhotoLabelPlan(ctx,[plan],()=>true);const mask=ctx.getImageData(0,0,W,H).data;assert.equal(painted&&actualNativeFacingGlyphsReadable({plan,mask,width:W,height:H,metrics,nominal:15}),size===15);}
});

test('a real selected ink clearance refusal preserves the approved adjacent note without granting source erasure',async()=>{
 const m=await import('../src/ordinary-native-source-facing-fallback.mjs');
 assert.equal(m.retainedSourceFacingReasonAllowed?.('protected-source-ink'),true,'R19 first ink refusal must not erase already valid translated note');
 for(const reason of ['protected-source-host','protected-source-no-delta','protected-source-geometry','show-owner','no-reading','current-reading','protected-source-opacity'])assert.equal(m.retainedSourceFacingReasonAllowed(reason),false,reason);
 const W=420,H=190,original=new Uint8ClampedArray(W*H*4).fill(255),anchor=[180,75,390,105],clean=original.slice();
 for(let y=anchor[1];y<anchor[3];y++)for(let x=anchor[0];x<anchor[2];x++){const k=(y*W+x)*4,p=x%3===0?[0,90,190,255]:[255,255,0,255];original.set(p,k);clean.set([255,255,0,255],k);}
 const host=original.slice();let live=true;const note={id:20,source:'1 hour using Diamond ScrubPAD and MiraWIPES',target:'作業時間1小時，使用Diamond ScrubPAD研磨墊及MiraWIPES高纖維無塵布。',anchor,nominal:14,style:{ink:'#005aae',bold:false,italic:false},retained:true,deltas:[],current:()=>live};
 const args={original,host,clean,width:W,height:H,protectedRects:[anchor],candidates:[note],createCanvas,current:()=>live};
 const out=m.prepareOrdinaryNativeSourceFacingFallback(args);assert.ok(out?.placements[0]?.retained);assert.equal(out.placements[0].shownText,'譯：'+note.target);
 for(let y=anchor[1];y<anchor[3];y++)for(let x=anchor[0];x<anchor[2];x++){const k=(y*W+x)*4;assert.deepEqual(out.pixels.slice(k,k+4),original.slice(k,k+4));}
 const changed=host.slice();changed.set([0,0,0,255],(anchor[1]*W+anchor[0])*4);assert.equal(m.prepareOrdinaryNativeSourceFacingFallback({...args,host:changed}),null);
 live=false;assert.equal(m.prepareOrdinaryNativeSourceFacingFallback(args),null);
});

test('an authenticated unique retained source cue chooses a larger safe note outside an obstructing authored callout instead of shrinking in the old frame',async()=>{
 const m=await import('../src/ordinary-native-source-facing-fallback.mjs');
 assert.equal(m.uniqueNativeSourceCue?.([{orig:'Chiller Fill'},{orig:'Line'}],[0],'Chiller Fill'),'Chiller Fill');
 assert.equal(m.uniqueNativeSourceCue([{orig:'Chiller Fill'},{orig:'Chiller'}],[1],'Chiller'),null);
 assert.equal(m.uniqueNativeSourceCue([{orig:'Other'}],[0],'Chiller Fill'),null);
 const W=400,H=190,original=new Uint8ClampedArray(W*H*4).fill(255),anchor=[110,74,157,88],frame=[95,65,172,95],mark=(x,y)=>original.set([0,0,0,255],(y*W+x)*4);
 for(let x=frame[0];x<frame[2];x++){mark(x,frame[1]);mark(x,frame[3]-1);}for(let y=frame[1];y<frame[3];y++){mark(frame[0],y);mark(frame[2]-1,y);}
 for(let x=anchor[0];x<anchor[2];x++)for(let y=anchor[1];y<anchor[3];y++)mark(x,y);
 const host=original.slice(),clean=original.slice(),note={id:15,source:'Chiller Fill',target:'冷卻機補水',anchor,nominal:16,style:{ink:'#000000',bold:false,italic:false},retained:true,deltas:[],current:()=>true,explicitSourceCue:m.uniqueNativeSourceCue([{orig:'Chiller Fill'},{orig:'Line'}],[0],'Chiller Fill')};
 const args={original,host,clean,width:W,height:H,protectedRects:[anchor,frame],candidates:[note],createCanvas,current:()=>true};
 const out=m.prepareOrdinaryNativeSourceFacingFallback(args);const p=out?.placements[0];assert.ok(p?.explicitSourceLinked);assert.equal(p.size,note.nominal);assert.match(p.shownText,/Chiller Fill/);assert.match(p.shownText,/冷卻機補水/);assert.ok(p.retained);
 for(let y=frame[1];y<frame[3];y++)for(let x=frame[0];x<frame[2];x++){const k=(y*W+x)*4;assert.deepEqual(out.pixels.slice(k,k+4),original.slice(k,k+4));}
 const ambiguous={...note,explicitSourceCue:m.uniqueNativeSourceCue([{orig:'Chiller Fill'},{orig:'Chiller Fill'}],[0],'Chiller Fill')};assert.equal(m.prepareOrdinaryNativeSourceFacingFallback({...args,candidates:[ambiguous]}),null);
 const blocked=host.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!(x>=frame[0]&&x<frame[2]&&y>=frame[1]&&y<frame[3]))blocked.set([0,0,0,255],(y*W+x)*4);assert.equal(m.prepareOrdinaryNativeSourceFacingFallback({...args,host:blocked}),null);
});

test('two original closed callouts bind only their exact contiguous approved fragments into unique full labels',async()=>{
 const m=await import('../src/ordinary-native-source-facing-fallback.mjs'),W=500,H=250,original=new Uint8ClampedArray(W*H*4).fill(255),frames=[[145,38,240,92],[150,150,235,226]],boxes=[[155,47,226,63],[155,68,200,81],[160,159,218,174],[160,180,209,195],[160,202,208,216]],str=['Chiller Fill','Line','Chiller','Power','Start'],target=['冷卻機補水','標示線','冷卻機','電源','啟動'],units=str.map(orig=>({orig})),mark=(x,y)=>original.set([0,0,0,255],(y*W+x)*4),style={ink:'#000000',bold:false,italic:false};
 for(const [l,t,r,b] of frames){for(let x=l;x<r;x++){mark(x,t);mark(x,b-1);}for(let y=t;y<b;y++){mark(l,y);mark(r-1,y);}}
 for(const [l,t,r,b] of boxes)for(let y=t+1;y<b-1;y++)for(let x=l+1;x<r-1;x++)if(x%3)mark(x,y);
 const candidates=boxes.map((anchor,id)=>({id,ordinals:[id],source:str[id],target:target[id],anchor,nominal:16,style,retained:true,deltas:[],current:()=>true}));
 const allOwners=candidates.map(c=>({id:c.id,anchor:c.anchor})),host=original.slice(),args={original,host,width:W,height:H,candidates,allOwners,foreignRects:[],units,current:()=>true};
 const groups=m.groupRetainedNativeCalloutCandidates(args);assert.deepEqual(groups.map(g=>g.memberIds),[[0,1],[2,3,4]]);assert.deepEqual(groups.map(g=>g.source),['Chiller Fill Line','Chiller Power Start']);assert.deepEqual(groups.map(g=>g.target),['冷卻機補水 標示線','冷卻機 電源 啟動']);
 const out=m.prepareOrdinaryNativeSourceFacingFallback({original,host,clean:original.slice(),width:W,height:H,protectedRects:frames,candidates:[...groups,...candidates],createCanvas,current:()=>true});assert.equal(out?.placements.length,2);assert.deepEqual(out.placements.map(p=>p.memberIds),[[0,1],[2,3,4]]);assert.ok(out.placements.every(p=>p.retained&&p.size===16));for(const [l,t,r,b] of frames)for(let y=t;y<b;y++)for(let x=l;x<r;x++){const k=(y*W+x)*4;assert.deepEqual(out.pixels.slice(k,k+4),original.slice(k,k+4));}
 const foreign=[...allOwners,{id:99,anchor:[180,82,210,90]}];assert.deepEqual(m.groupRetainedNativeCalloutCandidates({...args,allOwners:foreign}).map(g=>g.memberIds),[[2,3,4]]);
 const changed=host.slice();changed.set([80,80,80,255],(50*W+148)*4);assert.deepEqual(m.groupRetainedNativeCalloutCandidates({...args,host:changed}).map(g=>g.memberIds),[[2,3,4]]);
 const unknown=original.slice();unknown.set([0,0,0,255],(85*W+180)*4);assert.deepEqual(m.groupRetainedNativeCalloutCandidates({...args,original:unknown,host:unknown}).map(g=>g.memberIds),[[2,3,4]]);
 const open=original.slice();open.set([255,255,255,255],(38*W+190)*4);assert.deepEqual(m.groupRetainedNativeCalloutCandidates({...args,original:open,host:open}).map(g=>g.memberIds),[[2,3,4]]);
 assert.deepEqual(m.groupRetainedNativeCalloutCandidates({...args,units:[...units,...units.slice(0,2)]}).map(g=>g.memberIds),[[2,3,4]]);
});
