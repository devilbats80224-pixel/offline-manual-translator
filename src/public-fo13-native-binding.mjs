import {boundedSourceSHA256 as H} from './bounded-source-sha.mjs';
export const fo13NativeEdition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
export const fo13CanonicalSource='c074aff7b2c3c0361b17281175e790a1226ef3f60bbf787617f6e61963218312';
export const fo13CanonicalTarget='bf118b7e9964bf3c31dd69aa4d8f7a5c9e978817ea69db94c2b81ab516b0a322';
export const fo13Page4Source='ccb8167ccdf39dc59e4efe21b1adc055c83ed9cb646e0227bd5e85d20e4108b6';
export const fo13Page4Target='768460828611c2c9a164313ff6935a9b01ce24c8cae5a1f7c153691b6fcac8c3';
export const fo13Page4Scope=Object.freeze([117.007,97.512,478.848,109.657]);
export const fo13Page4Operators=Object.freeze([420,423,431]);
export const fo13NativeScopes=Object.freeze([
 Object.freeze([117.023,486.441,553.509,498.586]),
 Object.freeze([117.034,473.480,453.352,485.625])
]);
export const fo13LineHashes=Object.freeze(['2c09f979157792b5f15ef30d79ef13b29587a5265bebd84cd8d35a5616be8275','72d324808b5353e07fdc7df6119457f57b05f508ad3c3bf76df9523cc9dc0694']);
export const fo13OperatorGroups=Object.freeze([Object.freeze([238,241,249,252,259]),Object.freeze([263,267,271,274])]);
const view=Object.freeze([0,0,612,792]);
const boxes=Object.freeze([
 Object.freeze({x:117.02351999999982,y:488.8704,w:436.48516799999936,h:11.04}),
 Object.freeze({x:117.03455999999971,y:475.90944,w:336.31703999999996,h:11.04})
]);
export const fo13RasterSHA='f57b660cf98c7bcdb3b8c76ca3251f3d6567f50f2e03c1be7208edb8eb439dd9';
export const fo13RasterBounds=Object.freeze([
 Object.freeze([117.1000748,531.047423,264.5000666,640.6942749]),
 Object.freeze([118.3500671,214.8118548,251.3500537,313.0454712]),
 Object.freeze([115.8999176,108.3459719,319.8878543,198.29595940000002]),
 Object.freeze([143.4999847,398.6948726,219.8499852,458.994873]),
 Object.freeze([427.2499681,401.6949158,503.5999756,461.9949217]),
 Object.freeze([103.8909238,436.9428509,145.2997076,474.7468262]),
 Object.freeze([498.0700828,381.03771279999995,539.0181047,417.9522095])
]);
export const fo13ProtectedOverlap=fo13RasterBounds[5];
// Exact original page5 colored stroke operator765. The observed default
// and matched host divergence points both belong to this retained native
// stroke, not a translation owner. The half-point envelope is derived
// from the original 1pt stroke, not a pixel tolerance.
export const fo13ExteriorStrokeSHA='fed47dab328349cc53c6e27c7d6350ec3395613561ca8426ca2fb0d28dc56851';
export const fo13ExteriorStrokeScope=Object.freeze([259.1258979248047,587.5874002212524,342.8999,596.7944]);

const typedProto=Object.getPrototypeOf(Uint8Array.prototype);
const nativeLength=Object.getOwnPropertyDescriptor(typedProto,'length').get,nativeBuffer=Object.getOwnPropertyDescriptor(typedProto,'buffer').get;
const nativeResizable=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')?.get;
// No caller method, species, accessor, or oversized source is consulted
// before bounded intrinsic typed-array copying.
export function fo13SourceLength(source){
 try{
  if(!ArrayBuffer.isView(source)||Object.getPrototypeOf(source)!==Uint8Array.prototype)return null;
  const n=nativeLength.call(source),buffer=nativeBuffer.call(source);
  if(!Number.isSafeInteger(n)||n<14||n>8*1024*1024||Object.getPrototypeOf(buffer)!==ArrayBuffer.prototype||nativeResizable?.call(buffer))return null;
  return [37,80,68,70,45].every((v,i)=>source[i]===v)?n:null;
 }catch{return null;}
}
export function sealFo13Source(source){
 const length=fo13SourceLength(source);
 if(length===null)return null;
 try{const copy=new Uint8Array(source);return nativeLength.call(copy)===length?copy:null;}catch{return null;}
}
export function sameFo13Source(source,sealed){
 const n=fo13SourceLength(source);if(n===null||n!==fo13SourceLength(sealed))return false;
 for(let i=0;i<n;i++)if(source[i]!==sealed[i])return false;
 return true;
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const own=(o,k)=>Object.getOwnPropertyDescriptor(o,k)?.value;
const dense=(a,n)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length===n&&Reflect.ownKeys(a).length===n+1&&Array.from({length:n},(_,i)=>Object.hasOwn(Object.getOwnPropertyDescriptor(a,String(i))??{},'value')).every(Boolean);
const keys=(o,names)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===names.length&&names.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(o,k)??{},'value'));
const exactBox=(b,i)=>keys(b,['x','y','w','h'])&&Object.keys(boxes[i]).every(k=>b[k]===boxes[i][k]);
export function fo13TargetParts(target){
 if(H(target)!==fo13CanonicalTarget)return null;
 // Current exact approved source wording retains the printed duration.
 // Split at the semantic duration boundary, not an arbitrary character cap.
 const at=target.indexOf(' 3-5 分鐘');if(at<0)return null;
 const parts=[target.slice(0,at),target.slice(at+1)];
 if(H(parts[0])!=='449ef4167d2c36aa32053d88959a5bdf971f5f69088b5f2480e2e71c889846a1'||H(parts[1])!=='45daa8edbb8f44a1395d390601cf7aa6fe5a420d30b319b4cff55de11b0d14d4')return null;
 return Object.freeze(parts);
}
// The independently read original owner fixes its protected source
// geometry. The target painter may move inside that owner, but cannot
// substitute or remove its recorded source-exclusion evidence.
const protectedTileGeometry=new WeakMap();
const tileGeometryStamp=row=>JSON.stringify([row.box,row.original,row.localized,row.placement,row.inkExclusion]);
export function bindFo13ProtectedTileGeometry(row,{edition,page}={}){
 try{
  if(edition!==fo13NativeEdition||![4,5].includes(page)||!Array.isArray(row?.box)||!Array.isArray(row.inkExclusion)||
     row.inkExclusion.some(r=>!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||r[0]>=r[2]||r[1]>=r[3])||
     ![row.placement?.x,row.placement?.y,row.placement?.size].every(Number.isFinite))return null;
  const i=page===4?(same(row.box,fo13Page4Scope)?0:-1):fo13NativeScopes.findIndex(b=>same(row.box,b));
  const targets=['449ef4167d2c36aa32053d88959a5bdf971f5f69088b5f2480e2e71c889846a1','45daa8edbb8f44a1395d390601cf7aa6fe5a420d30b319b4cff55de11b0d14d4'];
  if(i<0||H(row.original)!==(page===4?fo13Page4Source:fo13LineHashes[i])||H(row.localized)!==(page===4?fo13Page4Target:targets[i]))return null;
  const token=Object.freeze({});protectedTileGeometry.set(token,tileGeometryStamp(row));return token;
 }catch{return null;}
}
export function fo13ProtectedTileGeometryCurrent(row){
 try{return !!row?.fo13ProtectedTileGeometry&&protectedTileGeometry.get(row.fo13ProtectedTileGeometry)===tileGeometryStamp(row);}catch{return false;}
}
export function exactFo13NativeRequest(sourceSha,page){
 if(sourceSha!==fo13NativeEdition||!keys(page,['pageNumber','view','displayRotation','rows'])||page.pageNumber!==5||page.displayRotation!==0||
    !dense(page.view,4)||!view.every((v,i)=>own(page.view,String(i))===v)||!dense(page.rows,1))return false;
 const r=own(page.rows,'0');
 return !!r&&keys(r,['kind','rowIndex','original','localized','current','boxes'])&&r.kind==='fo13-two-line'&&r.rowIndex===8&&H(r.original)===fo13CanonicalSource&&
   r.current===r.localized&&!!fo13TargetParts(r.localized)&&dense(r.boxes,2)&&[0,1].every(i=>exactBox(own(r.boxes,String(i)),i));
}
export function exactFo13NativeScopes(value){return dense(value,2)&&fo13NativeScopes.every((r,i)=>{const candidate=own(value,String(i));return dense(candidate,4)&&r.every((v,j)=>own(candidate,String(j))===v);});}
export function fo13HostReading({edition,sections,section,revision,current}={}){
 if(edition!==fo13NativeEdition||section?.p!==5||sections?.[4]!==section||section.view?.rotation!==0||
    !same(section.view.viewBox,view)||typeof revision!=='function'||typeof current!=='function')return null;
 const list=section.units,unit=list?.[8],source=unit?.orig,target=unit?.tr,raw=unit?.boxes;
 if(!dense(sections,6)||!sections.every((s,i)=>s?.p===i+1)||!dense(list,22))return null;
 const sectionRefs=sections.slice(),unitRefs=list.slice(),allBoxes=unitRefs.map(u=>u?.boxes);
 if(allBoxes.some(a=>!Array.isArray(a)||a.length<1||a.length>8||!dense(a,a.length)))return null;
 const allBoxRefs=allBoxes.map(a=>a.slice()),allRuns=allBoxRefs.map(a=>a.map(b=>b?.styleRuns));
 if(allRuns.some(a=>a.some(r=>!Array.isArray(r)||r.length>100||!dense(r,r.length))))return null;
 const allRunRefs=allRuns.map(a=>a.map(r=>r.slice()));
 const graph=()=>JSON.stringify(unitRefs.map((u,i)=>[u.orig,u.text,allBoxRefs[i].map((b,j)=>[b.orig,b.text,b.x,b.y,b.w,b.h,b.noOverlay,
   allRunRefs[i][j].map(r=>[r.text,r.x,r.y,r.w])])]));
 if(H(graph())!=='b08d10305dc0c3f0eed7436b10f7dbfa62195161201a1c3bdfa57fd9f08fb6f5')return null;
 const rawGraph=graph(),fontGraph=()=>JSON.stringify(allRunRefs.map(a=>a.map(r=>r.map(v=>v.fontName)))),rawFonts=fontGraph();
 const graphCurrent=()=>dense(sections,6)&&sectionRefs.every((s,i)=>sections[i]===s&&s.p===i+1)&&dense(list,22)&&
  unitRefs.every((u,i)=>list[i]===u&&u.boxes===allBoxes[i]&&dense(allBoxes[i],allBoxRefs[i].length)&&allBoxRefs[i].every((b,j)=>
   allBoxes[i][j]===b&&b.styleRuns===allRuns[i][j]&&dense(allRuns[i][j],allRunRefs[i][j].length)&&allRunRefs[i][j].every((r,k)=>allRuns[i][j][k]===r)))&&
   graph()===rawGraph&&fontGraph()===rawFonts;
 if(H(source)!==fo13CanonicalSource||unit?.text!==source||!fo13TargetParts(target)||!Array.isArray(raw)||raw.length!==2||
   raw.some((b,i)=>!b||b.noOverlay||Object.keys(boxes[i]).some(k=>b[k]!==boxes[i][k])))return null;
 const refs=raw.slice(),runLists=refs.map(b=>b.styleRuns),runRefs=runLists.map(r=>r?.slice());
 if(runRefs.some(r=>!Array.isArray(r)||!r.length||r.length>20))return null;
 const stamp=()=>JSON.stringify(refs.map((b,i)=>[b.x,b.y,b.w,b.h,b.noOverlay,b.orig,b.text,
   runLists[i].map(r=>[r.text,r.fontName,r.x,r.y,r.w])]));
 const exact=stamp(),rev=revision(unit),viewRef=section.view,viewBox=viewRef.viewBox;
 if(!Number.isSafeInteger(rev)||rev<0)return null;
 let valid=true;
 const live=()=>{if(!valid)return false;try{valid=Boolean(current()&&revision(unit)===rev&&sections[4]===section&&section.p===5&&section.view===viewRef&&viewRef.rotation===0&&
   viewRef.viewBox===viewBox&&same(viewBox,view)&&section.units===list&&graphCurrent()&&list[8]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&unit.boxes===raw&&
   raw.length===2&&refs.every((b,i)=>raw[i]===b&&b.styleRuns===runLists[i]&&runLists[i].length===runRefs[i].length&&runRefs[i].every((r,j)=>runLists[i][j]===r))&&stamp()===exact);}catch{valid=false;}return valid;};
 const row=Object.freeze({kind:'fo13-two-line',rowIndex:8,original:source,localized:target,current:target,boxes});
 return live()?Object.freeze({section,unit,row,current:live}):null;
}

export const fo13Page4RasterBounds=Object.freeze([
 Object.freeze([107.4599762,56.4402361,170.7099288,97.6401367]),
 Object.freeze([113.3000717,536.4003985,293.2832939,625.9003906]),
 Object.freeze([115.8000717,356.1537717,297.3500684,455.40109259999997]),
 Object.freeze([114.5500793,220.9526143,256.6456626,300.9526062]),
 Object.freeze([114.5500793,133.8036155,255.8000758,215.8030549])
]);
export const fo13Page4RasterSHA='c5a7fb752f2400a9905789b6af551b408476a4ab8b530893cb677d516ffa2d9a';
const page4Box=Object.freeze({x:117.00719999999998,y:99.94128,w:361.8404160000001,h:11.04});
export function exactFo13Page4Request(sourceSha,page,edition){
 if(edition!==fo13NativeEdition||typeof sourceSha!=='string'||! /^[a-f0-9]{64}$/u.test(sourceSha)||!keys(page,['pageNumber','view','displayRotation','rows'])||page.pageNumber!==4||page.displayRotation!==0||
    !dense(page.view,4)||!view.every((v,i)=>own(page.view,String(i))===v)||!dense(page.rows,1))return false;
 const r=own(page.rows,'0'),b=dense(r?.boxes,1)?own(r.boxes,'0'):null;
 return !!r&&keys(r,['kind','rowIndex','original','localized','current','boxes'])&&r.kind==='fo13-page4'&&r.rowIndex===11&&H(r.original)===fo13Page4Source&&H(r.localized)===fo13Page4Target&&r.current===r.localized&&keys(b,['x','y','w','h'])&&Object.keys(page4Box).every(k=>b[k]===page4Box[k]);
}
export function exactFo13Page4Scopes(value){return dense(value,1)&&dense(own(value,'0'),4)&&fo13Page4Scope.every((v,i)=>own(own(value,'0'),String(i))===v);}
export function fo13Page4HostReading({edition,sections,section,revision,current}={}){
 if(edition!==fo13NativeEdition||section?.p!==4||sections?.[3]!==section||section.view?.rotation!==0||!same(section.view.viewBox,view)||typeof revision!=='function'||typeof current!=='function'||!dense(sections,6)||!sections.every((s,i)=>s?.p===i+1))return null;
 const list=section.units,unit=list?.[11],source=unit?.orig,target=unit?.tr,raw=unit?.boxes;
 if(!dense(list,17)||H(source)!==fo13Page4Source||unit?.text!==source||H(target)!==fo13Page4Target||!dense(raw,1)||raw[0]?.noOverlay||Object.keys(page4Box).some(k=>raw[0][k]!==page4Box[k]))return null;
 const sectionRefs=sections.slice(),unitRefs=list.slice(),allBoxes=unitRefs.map(u=>u?.boxes);
 if(allBoxes.some(a=>!Array.isArray(a)||a.length<1||a.length>8||!dense(a,a.length)))return null;
 const allBoxRefs=allBoxes.map(a=>a.slice()),allRuns=allBoxRefs.map(a=>a.map(b=>b?.styleRuns));
 if(allRuns.some(a=>a.some(r=>!Array.isArray(r)||r.length>100||!dense(r,r.length))))return null;
 const allRunRefs=allRuns.map(a=>a.map(r=>r.slice()));
 const graph=()=>JSON.stringify(unitRefs.map((u,i)=>[u.orig,u.text,allBoxRefs[i].map((b,j)=>[b.orig,b.text,b.x,b.y,b.w,b.h,b.noOverlay,allRunRefs[i][j].map(r=>[r.text,r.x,r.y,r.w])])]));
 const rawGraph=graph();if(H(rawGraph)!=='c469af571fba502e57289084c801b705028d2f4d7ae9db5eebb4b3f2df276fcd')return null;
 const fontGraph=()=>JSON.stringify(allRunRefs.map(a=>a.map(r=>r.map(v=>v.fontName)))),rawFonts=fontGraph();
 const rev=revision(unit),viewRef=section.view,viewBox=viewRef.viewBox;if(!Number.isSafeInteger(rev)||rev<0)return null;
 let valid=true;
 const live=()=>{if(!valid)return false;try{valid=Boolean(current()&&revision(unit)===rev&&dense(sections,6)&&sectionRefs.every((s,i)=>sections[i]===s&&s.p===i+1)&&sections[3]===section&&section.p===4&&section.view===viewRef&&viewRef.rotation===0&&viewRef.viewBox===viewBox&&same(viewBox,view)&&section.units===list&&dense(list,17)&&list[11]===unit&&unit.orig===source&&unit.text===source&&unit.tr===target&&unit.boxes===raw&&
  unitRefs.every((u,i)=>list[i]===u&&u.boxes===allBoxes[i]&&dense(allBoxes[i],allBoxRefs[i].length)&&allBoxRefs[i].every((b,j)=>allBoxes[i][j]===b&&b.styleRuns===allRuns[i][j]&&dense(allRuns[i][j],allRunRefs[i][j].length)&&allRunRefs[i][j].every((r,k)=>allRuns[i][j][k]===r)))&&graph()===rawGraph&&fontGraph()===rawFonts);}catch{valid=false;}return valid;};
 const row=Object.freeze({kind:'fo13-page4',rowIndex:11,original:source,localized:target,current:target,boxes:Object.freeze([page4Box])});
 return live()?Object.freeze({section,unit,row,current:live}):null;
}

// Generic source-frame candidates have not yet earned native bytes. They
// cannot withhold an independently current exact selected-page preview, but
// remain separately unresolved until their own ordinary placement succeeds.
// Existing whole Save, changed source/prior, and conflicting owner gates stay.
export function fo13NativeDispatchGate({prior,sourceSha,rows,section,owner,previewPage,independentPreview}={}){
 if(prior)return 'prior-held';
 if(sourceSha!==fo13NativeEdition)return 'source-sha-held';
 if(!Array.isArray(rows))return 'other-rows-held';
 if(!rows.length)return 'worker-ready';
 const selected=independentPreview===true&&!!section&&previewPage===section.p&&[4,5].includes(section.p)&&Array.isArray(section.units)&&section.units.filter(u=>u===owner).length===1;
 const separate=selected&&rows.every(r=>Number.isSafeInteger(r?.rowIndex)&&r.rowIndex>=0&&r.rowIndex<section.units.length&&section.units[r.rowIndex]!==owner);
 return separate?'worker-ready':'other-rows-held';
}

// Exact public fixture diagnostic only. This carries no source glyphs,
// PDF bytes, geometry, or authority to accept a worker or host candidate.
const fo13DiagnosticStages=new Set(['not-dispatched','layout-admission','scope-aborted','no-producer','source-size','source-drift-or-aborted','worker-verified','no-worker-proof','source-or-worker-exception']);
const fo13DiagnosticGates=new Set(['not-dispatched','prior-held','source-sha-held','other-rows-held','worker-ready']);
const fo13DiagnosticPageStages=new Set(['not-dispatched','source-frame','source-frame-rejected','fo13-page4-source','fo13-native-source','fo13-native-held','worker-verified','display-worker-proof-unavailable','mixed-legacy-source-transaction','mixed-scoped-plan-drift','display-work-unit-budget','display-worker-source-size']);
// Refusal-only bounded worker diagnostics. No geometry, pixels, text, or
// placement authority is returned; successful proof retains pixel-proof.
const fo13PixelRefusalStages=new Set(['fo13-other-page-graph-held',
 ...['1','15'].flatMap(scale=>[
  ...['written','final'].flatMap(kind=>['shape','foreign','shared','ink-count'].map(reason=>'fo13-pixel-'+kind+'-'+reason+'-s'+scale)),
  ...['carrier-drift','protected-shape','retained-nonwhite','protected-geometry','protected-empty'].map(reason=>'fo13-pixel-'+reason+'-s'+scale),
  ...Array.from({length:7},(_,i)=>['fo13-pixel-protected-raster-'+(i+1)+'-s'+scale,'fo13-pixel-retained-nonwhite-raster-'+(i+1)+'-s'+scale]).flat()
 ])]);
export function isFo13PixelRefusalStage(stage){return typeof stage==='string'&&fo13PixelRefusalStages.has(stage);}
const fo13DiagnosticWorkerStages=new Set(['not-dispatched','request-admission','worker-request','worker-reply-admission','worker-timeout','worker-no-receipt','worker-receipt-scope-held','typed-reading','source-page','source-layout-bind','source-omission','omission-raster','visible-paint','visible-source-font-probe','visible-fit-floor','visible-ink-boundary','visible-ink-density','visible-encoding','search-layer','independent-reopen','native-readback','pixel-proof','omission-source-seal','omission-native-transcript','omission-native-transcript-unavailable','omission-source-resource','omission-source-resource-scope','omission-raw-slot-budget','omission-numeric-omission','omission-source-glyph-group','omission-raw-slot-probe','omission-native-omission-proved']);
const fo13DiagnosticHostStages=new Set(['not-attempted','direct-witness-held','direct-witness-shape','direct-witness-geometry','direct-witness-foreign-exterior','direct-witness-row-ink','direct-witness-readback','direct-witness-proved','protected-crop-held','pre-body-witness-held','post-stamp-witness-held','generic-stamp-overlap','host-composition-exception','native-readback','pixel-proof','independent-reopen']);
// Bounded exact two-scale typed telemetry, no pixels, crop coordinates,
// source strings or admission authority. Missing/malformed remains unknown.
const projectedFo13RasterArea=(i,scale)=>{
 const [l,b,r,t]=fo13RasterBounds[i];
 return (Math.ceil(r*scale)-Math.floor(l*scale))*(Math.ceil((792-b)*scale)-Math.floor((792-t)*scale));
};
export function readFo13RasterAttribution(value){
 try{
  if(!dense(value,2))return null;
  const result=[];
  for(let i=0;i<2;i++){
   const v=own(value,String(i)),rows=own(v,'rasters'),scale=own(v,'scale');
   if(!keys(v,['scale','rasters'])||scale!==[1,1.5][i]||!dense(rows,7))return null;
   const rasters=[];
   for(let j=0;j<7;j++){
    const r=own(rows,String(j)),fields=['removed','finalDelta','retainedDelta'];
    if(!keys(r,fields)||!fields.every(k=>Number.isSafeInteger(own(r,k))&&own(r,k)>=0&&own(r,k)<=projectedFo13RasterArea(j,scale))||
       own(r,'retainedDelta')!==0||own(r,'removed')!==own(r,'finalDelta'))return null;
    rasters.push(Object.freeze(Object.fromEntries(fields.map(k=>[k,own(r,k)]))));
   }
   result.push(Object.freeze({scale,rasters:Object.freeze(rasters)}));
  }
  return Object.freeze(result);
 }catch{return null;}
}
// For this exact public fixture only, preserve the first foreign pixel's
// frame coordinate and *possible* native source/raster owners. This is a
// closed diagnostic, not a claim that the pixel belongs to that owner.
const exteriorTones=new Set(['transparent','white','neutral-ink','colored-ink']);
function validExteriorPoint(v){
 const fields=['x','y','width','height','sourceTone','targetTone'];
 return keys(v,fields)&&['x','y','width','height'].every(k=>Number.isSafeInteger(own(v,k)))&&v.width>0&&v.height>0&&v.x>=0&&v.y>=0&&v.x<v.width&&v.y<v.height&&exteriorTones.has(v.sourceTone)&&exteriorTones.has(v.targetTone);
}
export function fo13ExteriorSourcePoint(point,{edition,section,viewport}={}){
 try{
  if(edition!==fo13NativeEdition||section?.p!==5||section.units?.length!==22||!validExteriorPoint(point)||viewport?.rotation!==0||!same(viewport.viewBox,[0,0,612,792])||!Number.isFinite(viewport.scale)||viewport.scale<=0||point.width!==Math.ceil(viewport.width)||point.height!==Math.ceil(viewport.height))return null;
  const [x,y]=viewport.convertToPdfPoint(point.x+.5,point.y+.5);if(![x,y].every(Number.isFinite))return null;
  const contains=(r)=>x>=r[0]&&x<r[2]&&y>=r[1]&&y<r[3];
  const unitCandidates=section.units.flatMap((u,i)=>u.boxes?.some(b=>[b.x,b.y,b.w,b.h].every(Number.isFinite)&&contains([b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88]))?[i]:[]);
  const rasterCandidates=fo13RasterBounds.flatMap((r,i)=>contains(r)?[i]:[]);
  return {...point,scale:viewport.scale,unitCandidates,rasterCandidates};
 }catch{return null;}
}
function readFo13ExteriorSourcePoint(v){
 try{
  if(!keys(v,['x','y','width','height','sourceTone','targetTone','scale','unitCandidates','rasterCandidates']))return null;
  const point=Object.fromEntries(['x','y','width','height','sourceTone','targetTone'].map(k=>[k,own(v,k)])),scale=own(v,'scale'),units=own(v,'unitCandidates'),rasters=own(v,'rasterCandidates');
  const indices=(a,n)=>Array.isArray(a)&&dense(a,a.length)&&a.length<=n&&a.every((x,i)=>Number.isSafeInteger(x)&&x>=0&&x<n&&(i===0||a[i-1]<x));
  if(!validExteriorPoint(point)||!Number.isFinite(scale)||scale<=0||point.width!==Math.ceil(612*scale)||point.height!==Math.ceil(792*scale)||!indices(units,22)||!indices(rasters,7))return null;
  return {...point,scale,unitCandidates:units.slice(),rasterCandidates:rasters.slice()};
 }catch{return null;}
}
export function publicFo13Diagnostic(value){
 try{
  const page=own(value,'page'),intent=own(value,'intent'),direct=own(value,'direct'),enabled=own(value,'enabled'),placed=own(value,'placed'),fallback=own(value,'fallback');
  if(![4,5].includes(page)||typeof intent!=='boolean'||typeof direct!=='boolean'||typeof enabled!=='boolean'||typeof fallback!=='boolean'||!Number.isSafeInteger(placed)||placed<0||placed>(page===4?1:2))return null;
  const pick=(k,set)=>set.has(own(value,k))?own(value,k):'other-held';
  const out={page,intent,direct,enabled,stage:pick('stage',fo13DiagnosticStages),gate:pick('gate',fo13DiagnosticGates),workerStage:isFo13PixelRefusalStage(own(value,'workerStage'))?own(value,'workerStage'):pick('workerStage',fo13DiagnosticWorkerStages),pageStage:pick('pageStage',fo13DiagnosticPageStages),host:pick('host',fo13DiagnosticHostStages),placed,fallback};
  if(page===4&&direct&&out.stage==='worker-verified'){
   const protectedChanged=own(value,'hostMatchedProtected'),rasters=fo13Page4RasterBounds;
   if(out.host==='protected-crop-held'&&dense(protectedChanged,rasters.length)){
    const counts=Array.from({length:rasters.length},(_,i)=>own(protectedChanged,String(i)));
    if(counts.every((n,i)=>{const [l,b,r,t]=rasters[i],area=(Math.ceil(r*1.5)-Math.floor(l*1.5))*(Math.ceil((792-b)*1.5)-Math.floor((792-t)*1.5));return Number.isSafeInteger(n)&&n>=0&&n<=area;})&&counts.some(Boolean))out.hostMatchedProtected=counts;
   }
   for(const k of ['hostDefaultExterior','hostMatchedExterior']){
    const d=own(value,k),fields=['gap','near','distant'];
    if(d&&Object.getPrototypeOf(d)===Object.prototype&&Reflect.ownKeys(d).length===3&&fields.every(j=>Number.isSafeInteger(own(d,j))&&own(d,j)>=0)&&fields.reduce((n,j)=>n+own(d,j),0)>0&&fields.reduce((n,j)=>n+own(d,j),0)<=2_000_000)out[k]=Object.fromEntries(fields.map(j=>[j,own(d,j)]));
   }
   if(own(value,'hostPreviewScale')===1.5&&placed===1&&!fallback&&out.host==='direct-witness-proved'&&out.hostDefaultExterior&&!out.hostMatchedExterior)out.hostPreviewScale=1.5;
  }
  if(page===5&&direct&&out.stage==='worker-verified'){
   const recovery=own(value,'hostP5Recovery');if(['raw-source-omission-held','candidate-source-graph-held','live-source-owner-crop-held','source-owner-pixel-proof-held','source-owner-proof-current'].includes(recovery))out.hostP5Recovery=recovery;
   const issue=own(value,'hostP5PixelIssue'),reason=issue&&own(issue,'reason'),pointOnly=['source-exterior','owner-foreign'],protectedPoint=['protected-target','protected-source'];
   const noPoint=['owner-shape','owner-geometry','owner-ink','projection-shape','projection-geometry','projection-copy','exterior-empty','graph-current','canvas-shape','canvas-readback','canvas-commit-readback','direct-witness-shape','direct-witness-geometry','direct-witness-foreign-exterior','direct-witness-row-ink','direct-witness-readback','protected-crop-held'];
   if(recovery==='source-owner-pixel-proof-held'&&noPoint.includes(reason)&&keys(issue,['reason']))out.hostP5PixelIssue={reason};
   else if(recovery==='source-owner-pixel-proof-held'&&(pointOnly.includes(reason)||protectedPoint.includes(reason))){
    const point=['reason','x','y','sourceChanged','targetChanged'],fields=protectedPoint.includes(reason)?[...point,'owner','raster']:point;
    const x=own(issue,'x'),y=own(issue,'y'),sourceChanged=own(issue,'sourceChanged'),targetChanged=own(issue,'targetChanged'),owner=own(issue,'owner'),raster=own(issue,'raster');
    if(keys(issue,fields)&&Number.isSafeInteger(x)&&x>=0&&x<918&&Number.isSafeInteger(y)&&y>=0&&y<1188&&typeof sourceChanged==='boolean'&&typeof targetChanged==='boolean'&&(sourceChanged||targetChanged)&&(!protectedPoint.includes(reason)||Number.isSafeInteger(owner)&&owner>=0&&owner<2&&Number.isSafeInteger(raster)&&raster>=0&&raster<7))out.hostP5PixelIssue=Object.fromEntries(fields.map(k=>[k,own(issue,k)]));
   }
   const attribution=readFo13RasterAttribution(own(value,'workerRasterAttribution'));if(attribution)out.workerRasterAttribution=attribution;
   const protectedChanged=own(value,'hostMatchedProtected');
   if(out.host==='protected-crop-held'&&dense(protectedChanged,7)){
    const counts=Array.from({length:7},(_,i)=>own(protectedChanged,String(i)));
    if(counts.every((n,i)=>Number.isSafeInteger(n)&&n>=0&&n<=projectedFo13RasterArea(i,1.5))&&counts.some(Boolean))out.hostMatchedProtected=counts;
   }
   for(const k of ['hostDefaultExterior','hostMatchedExterior']){
    const d=own(value,k),keys=['gap','near','distant'];
    if(d&&Object.getPrototypeOf(d)===Object.prototype&&Reflect.ownKeys(d).length===3&&keys.every(j=>Number.isSafeInteger(own(d,j))&&own(d,j)>=0)&&keys.reduce((n,j)=>n+own(d,j),0)>0&&keys.reduce((n,j)=>n+own(d,j),0)<=2_000_000)out[k]=Object.fromEntries(keys.map(j=>[j,own(d,j)]));
   }
   for(const [counts,first] of [['hostDefaultExterior','hostDefaultExteriorFirst'],['hostMatchedExterior','hostMatchedExteriorFirst']])if(out[counts]?.distant>0){const point=readFo13ExteriorSourcePoint(own(value,first));if(point)out[first]=point;}
   const restored=own(value,'hostExteriorRestored');
   const sourceExteriorRestored=own(value,'hostOmissionBound')===true&&Number.isSafeInteger(restored)&&restored>0&&restored===out.hostMatchedExterior?.distant&&out.hostMatchedExterior?.distant>0&&!out.hostMatchedExterior.gap&&!out.hostMatchedExterior.near;
   if(own(value,'hostPreviewScale')===1.5&&placed===2&&!fallback&&out.host==='direct-witness-proved'&&out.hostDefaultExterior&&(!out.hostMatchedExterior||sourceExteriorRestored)){out.hostPreviewScale=1.5;if(sourceExteriorRestored)out.hostExteriorRestored=restored;}
  }
  if(out.hostPreviewScale===1.5&&own(value,'hostOmissionBound')===true){
    out.hostOmissionBound=true;
    if(own(value,'hostLiveOwnerClean')===true)out.hostLiveOwnerClean=true;
   }
  // The committed generic-owner delta belongs to the actual mounted Fo13
  // viewport. Both default and matched frames use the same exact ledger;
  // dimensions are measured from that frame, never inferred from a scale cap.
  if(out.direct&&out.intent&&out.enabled&&!out.fallback&&out.stage==='worker-verified'&&out.pageStage==='worker-verified'&&out.host==='direct-witness-proved'&&out.placed===(page===4?1:2)){
   const delta=own(value,'hostGenericPaint');if(delta&&typeof delta==='object'){
   const owners=own(delta,'owners'),count=own(delta,'count'),sha=own(delta,'sha'),width=own(delta,'width'),height=own(delta,'height');
   const common=Number.isSafeInteger(owners)&&owners>=0&&Number.isSafeInteger(count)&&count>=0&&(!count||owners>0)&&/^[a-f0-9]{64}$/u.test(sha??'');
   if(common&&keys(delta,['owners','count','sha','width','height'])&&Number.isSafeInteger(width)&&width>0&&Number.isSafeInteger(height)&&height>0&&Number.isSafeInteger(width*height*4)&&count<=width*height)out.hostGenericPaint={owners,count,sha,width,height};
   else if(common&&out.hostPreviewScale===1.5&&out.hostOmissionBound&&keys(delta,['owners','count','sha'])&&count<=918*1188)out.hostGenericPaint={owners,count,sha}; // previously authenticated matched receipt compatibility only
   }
  }

  return out;
 }catch{return null;}
}
