/* Inert receipt schema for actual native-resolution guide assets.
 * Producer/artifact custody and independent visual acceptance remain separate
 * release requirements. A receipt is never an export or physical placement grant.
 */
import {createHash} from 'node:crypto';
const hash=b=>createHash('sha256').update(b).digest('hex');
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const git=x=>typeof x==='string'&&/^[a-f0-9]{40}$/u.test(x);
const num=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const controls=Object.freeze({
 '01-chooser':[['#drop',null]],'01-input':[['#queue .doc-tab',null]],'01-start':[['#go',null]],
 '03-region':[['#region-mode',null]],'03-region-undo':[['#region-undo',null]],'04-export':[['#save',null]],'04-history':[['#history-enabled',null]],
 '05-auto-start':[['#auto-start',null]],'05-completion':[['#count',null]],'05-page':[['#pdf-compare-page',1],['#pdf-compare-range',2]],'05-page-step':[['#page-step',null]],
 '06-memory':[['#memory-enabled',null]],'06-public':[['#public-auto',null]],'06-reading':[['#reading',1],['#workspace-save',2],['#workspace-open',3]]
});
const scenes=Object.freeze({'05-page-original':'slider-original','05-page-translated':'slider-translated','03-region-baseline':'region-baseline','03-region-drag':'native-green-drag','03-region-result':'region-after'});
export const retinaNames=Object.freeze([...Object.keys(controls),...Object.keys(scenes)].flatMap(n=>['desktop','mobile'].map(m=>n+'-'+m+'.png')));
export const verifiedPriorCaptureRuntime=Object.freeze({commit:'2825aec2c9759ccf69d166d71d4aee7fa498c3f1',index_sha256:'bafadaf04463ee70d6ba20a974c1c35899a1e488b309efb72c268d149821e729'});
const fail=s=>{throw Error('Retina guide receipt: '+s);};
const inside=(r,v)=>r&&[r.x,r.y,r.width,r.height].every(Number.isFinite)&&r.x>=0&&r.y>=0&&r.width>0&&r.height>0&&r.x+r.width<=v.width+.01&&r.y+r.height<=v.height+.01;
const fit=(outer,inner)=>outer.x<=inner.x&&outer.y<=inner.y&&outer.x+outer.width>=inner.x+inner.width&&outer.y+outer.height>=inner.y+inner.height;
const overlaps=(a,b)=>a.x<b.x+b.width&&b.x<a.x+a.width&&a.y<b.y+b.height&&b.y<a.y+a.height;
function validateControls(r,key,v){
 const roles=controls[key];if(!Array.isArray(r.geometry)||r.geometry.length!==roles.length||!num(r.closedDetailsOmitted,0,10000))fail('control set '+r.name);
 const frames=[];
 for(const [i,b] of r.geometry.entries()){
  const f=b.frame,c=b.control,d=b.badge,l=b.leader;
  if(b.id!==roles[i][0]||b.n!==roles[i][1]||b.actualHit!==true||b.protectedClear!==true||!inside(f,v)||!inside(c,v)||!fit(f,c))fail('visible control '+r.name);
  if(b.n===null){if(d!==null||l!==null)fail('unnecessary marker');}
  else{
   const left=d?.x+d?.width<=f.x-7,right=d?.x>=f.x+f.width+7;
   if(!inside(d,v)||!inside(l,v)||!((d.width===22&&d.height===22&&l.width===8)||(r.mode==='mobile'&&key==='06-reading'&&b.id==='#workspace-open'&&d.width===20&&d.height===20&&l.width===7))||l.height!==2||Math.abs(l.y-d.y-d.height/2)>.01||!left&&!right||Math.abs(l.x-(left?d.x+d.width:f.x+f.width))>.01||Math.abs(l.x+l.width-(left?f.x:d.x))>.01)fail('marker geometry '+r.name);
   if(frames.some(p=>overlaps(d,p)))fail('duplicate badge');
   frames.push(d);
  }
 }
}
function validateScene(r,key,v){
 const q=r.scene,z=q?.roi,s=q?.stage,n=q?.selection;
 if(q?.kind!==scenes[key]||!inside({x:z?.x,y:z?.y,width:z?.w,height:z?.h},v)||!s||![s.x,s.y,s.width,s.height].every(Number.isFinite)||s.width<=0||s.height<=0||!n||![n.x,n.y,n.w,n.h].every(Number.isFinite)||n.x<=0||n.y<=0||n.w<=0||n.h<=0||n.x+n.w>1||n.y+n.h>1||!num(n.canvasWidth,100,10000)||!num(n.canvasHeight,100,10000)||n.canvasWidth*n.canvasHeight>12000000||!num(n.commonGutterPixels,7,200)||!num(n.sidePaddingPixels,3,100)||n.commonGutterPixels!==2*n.sidePaddingPixels+1||!num(n.diff,100,12000000)||!num(n.total,n.diff,12000000)||n.diff/n.total<.015||![n.inkA,n.inkB].every(x=>num(x,1,n.total)&&x/n.total>=.01&&x/n.total<.45))fail('actual complete ROI scene '+r.name);
 if([z.x-s.x-n.x*s.width,z.y-s.y-n.y*s.height,z.w-n.w*s.width,z.h-n.h*s.height].some(x=>Math.abs(x)>.2))fail('ROI source-stage mismatch '+r.name);
}
function positiveInside(x){return x&&num(x.changed,100,12000000)&&num(x.total,x.changed,12000000)&&x.changed/x.total>=.01;}
function validateComparison(x){
 if(!positiveInside(x.sliderEvidence)||!positiveInside(x.regionEvidence)||x.regionCanvasWitness?.rawPairUnchanged!==true||x.regionCanvasWitness?.actualClipMatched!==true||!exact(Object.keys(x.regionCanvasWitness).sort(),['actualClipMatched','rawPairUnchanged']))fail('actual before/after or clip witness');
 const r=x.regionEvidence;
 if(r.outsidePixelStatus==='held-stage-alignment'){
  if(r.outsideAllVisibleDevicePixels!==false||r.outsideChanged!==null||r.outsideMaxChannelDelta!==null||r.outsideTotal!==0)fail('misaligned exterior mislabeled');
 }else{
  if(r.outsideAllVisibleDevicePixels!==true||!num(r.outsideTotal,101,12000000)||!num(r.outsideChanged,0,r.outsideTotal)||!num(r.outsideMaxChannelDelta,0,255))fail('native exterior witness');
  if(r.outsidePixelStatus==='exact'){if(r.outsideChanged!==0||r.outsideMaxChannelDelta!==0)fail('false exterior equality');}
  else if(r.outsidePixelStatus==='held-visible-exterior-delta'){if(r.outsideChanged===0||r.outsideMaxChannelDelta===0)fail('invalid held exterior');}
  else fail('unsupported exterior disposition');
 }
}
export function validateRetinaGuideManifest(manifest,{expectedShell,expectedRuntime,approvedOriginal='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61'}={}){
 const p=manifest?.provenance,q=manifest?.capture;
 if(manifest?.schema!=='translator-retina-guide-manifest-v2'||!sha(expectedShell)||manifest.sourceShellSHA!==expectedShell||p?.workflow!=='illustrated-sop-public-manual.yml'||!num(p.runId,1,Number.MAX_SAFE_INTEGER)||!num(p.artifactId,1,Number.MAX_SAFE_INTEGER)||!num(p.bytes,1,100*1024*1024)||!sha(p.artifactSHA)||!sha(p.receiptSHA)||typeof p.capturedAt!=='string'||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/u.test(p.capturedAt)||!Number.isFinite(Date.parse(p.capturedAt))||!git(p.producerCommit))fail('source or hosted provenance');
 if(hash(Buffer.from(JSON.stringify(q,null,2)+'\n'))!==p.receiptSHA)fail('exact producer receipt hash');
 if(!git(expectedRuntime?.commit)||!sha(expectedRuntime?.index_sha256)||q?.htmlSHA!==expectedRuntime.index_sha256||!(q.deployedCommit===expectedRuntime.commit||(q.deployedCommit===verifiedPriorCaptureRuntime.commit&&q.htmlSHA===verifiedPriorCaptureRuntime.index_sha256)))fail('independently pinned official runtime mismatch');
 if(q?.schema!=='translator-actual-retina-public-manual-guide-v2'||q.commit!==p.producerCommit||!git(q.deployedCommit)||!sha(q.htmlSHA)||q.originalSHA!==approvedOriginal||q.sourceName!=='amat-dps-200mm-chamber.pdf'||q.sourcePages!==8||q.publicPublisherSource!==true||q.nativeDevicePixels!==true||q.physicalPhone!==false||q.outwardRequests!==0||q.errors!==0||q.verifiedWholeTranslation!==false||q.regionPreviewOnly!==true||q.downloadNotClaimed!==true||q.actual?.length!==2||q.captures?.length!==retinaNames.length)fail('actual source/operation identity');
 for(const [i,x] of q.actual.entries()){
  if(x.mode!==['desktop','mobile'][i]||x.wholeMode!==true||x.sourcePages!==8||!/^正文 [0-8] \/ 8$/u.test(x.body)||!/^圖片頁面 [0-8] \/ 8$/u.test(x.image)||typeof x.reachedWhole!=='boolean'||(x.reachedWhole===true&&x.body!=='正文 8 / 8')||x.firstBodyChinese!==true||typeof x.renderPath!=='string'||!x.renderPath||x.sliderMoved!==true||x.regionPreview!==true||x.downloadNotClaimed!==true)fail('actual whole workflow disposition');
  validateComparison(x);
 }
 const rows=new Map();
 for(const r of q.captures){
  if(!retinaNames.includes(r.name)||rows.has(r.name)||!sha(r.sha256)||!num(r.bytes,9000,16*1024*1024))fail('exact screenshot '+r.name);
  const mobile=r.name.endsWith('-mobile.png'),key=r.name.replace(/-(desktop|mobile)\.png$/u,''),v=r.viewport??r.scene?.viewport;
  if(r.mode!==(mobile?'mobile':'desktop')||r.dpr!==(mobile?3:2)||!v||!num(v.width,mobile?320:900,mobile?430:1600)||!num(v.height,400,1300)||!exact(r.dimensions,[v.width*r.dpr,v.height*r.dpr]))fail('native device screenshot '+r.name);
  if(Object.hasOwn(controls,key))validateControls(r,key,v);else validateScene(r,key,v);
  rows.set(r.name,r);
 }
 for(const mode of ['desktop','mobile']){
  const list=Object.keys(scenes).map(key=>rows.get(key+'-'+mode+'.png').scene);
  if(list.some(x=>!exact(x.selection,list[0].selection)))fail('different source/target comparison selection');
 }
 return rows;
}
