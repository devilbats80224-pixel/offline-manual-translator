// The current control supplement is an independently captured guide snapshot.
// It never claims a translation, a loaded original, model quality or a runtime release.
import {createHash} from 'node:crypto';
const H=b=>createHash('sha256').update(b).digest('hex');
const SHA=/^[0-9a-f]{64}$/u,GIT=/^[0-9a-f]{40}$/u;
const positive=n=>Number.isSafeInteger(n)&&n>0;
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const currentGuideControls=Object.freeze({
 entry:['#drop','#storage-open','#relation-open','#settings-open','#tools-open'],
 'reading-entry':['#save','#view-translation','#view-source'],
 storage:['.storage-choices','#storage-clear-selected'],
 relations:['#relation-search','#relation-type'],
 'relation-detail':['#relation-detail'],
 settings:['#auto-start','#saved-results-enabled','#online-lookup-mirror']
});
export const minimalGuideControls=Object.freeze({
 entry:['#drop','#relation-open','#settings-open'],
 'reading-entry':['#pdf-compare-range','#region-mode'],
 export:['#save','#pdf-compare-open'],
 storage:['.storage-choices','#storage-clear-selected'],
 relations:['#relation-search','#relation-process','#relation-add'],
 'relation-detail':['#relation-detail'],
 'relation-edit':['#relation-edit-source','#relation-edit-target','#relation-detail button[type=submit]'],
 'relation-local':['#relation-detail .relation-row-actions'],
 settings:['#auto-start','#memory-enabled','#online-lookup-mirror','#profile']
});
export const recycleGuideControls=Object.freeze({...minimalGuideControls,recycle:['#recycle-list .recycle-row:first-child .compact-actions']});
export const automaticGuideControls=Object.freeze({...recycleGuideControls,entry:['#drop','#utility-close','#relation-open','#settings-open'],settings:['#portable-backup-export','#portable-backup-import'],storage:['#storage-title','.storage-choices','#storage-clear-selected']});
const modes=['desktop','mobile'];
export const currentGuideNames=Object.freeze(Object.keys(currentGuideControls).flatMap(scene=>modes.map(mode=>'current-'+scene+'-'+mode+'.png')));
export const minimalGuideNames=Object.freeze(Object.keys(minimalGuideControls).flatMap(scene=>modes.map(mode=>'current-'+scene+'-'+mode+'.png')));
export const recycleGuideNames=Object.freeze(Object.keys(recycleGuideControls).flatMap(scene=>modes.map(mode=>'current-'+scene+'-'+mode+'.png')));
export const automaticGuideNames=Object.freeze(Object.keys(automaticGuideControls).flatMap(scene=>modes.map(mode=>'current-'+scene+'-'+mode+'.png')));
export const nativePickerGuideNames=Object.freeze(['translator-native-picker-desktop.png','translator-native-selected-desktop.png']);
export const guideNamesForManifest=manifest=>manifest?.schema==='translator-current-utility-guide-manifest-v4'?automaticGuideNames:manifest?.schema==='translator-current-utility-guide-manifest-v3'?recycleGuideNames:manifest?.schema==='translator-current-utility-guide-manifest-v2'?(manifest.nativePicker===undefined?minimalGuideNames:[...minimalGuideNames,...nativePickerGuideNames]):currentGuideNames;
// Separate actual native OS file-picker evidence; never substitute a web
// file-input screenshot or an emulated phone for a native desktop dialog.
export function validateNativePickerGuide(manifest){
 const fail=reason=>{throw Error('Current utility guide native picker receipt: '+reason);},p=manifest?.provenance,r=manifest?.capture;
 if(p?.workflow!=='actual-formal-picker-once.yml'||!GIT.test(p.producerCommit??'')||!positive(p.runId)||!positive(p.artifactId)||!positive(p.bytes)||p.bytes>16*1024*1024||!SHA.test(p.artifactSHA??'')||!SHA.test(p.receiptSHA??'')||!Number.isFinite(Date.parse(p.capturedAt??''))||!GIT.test(p.formalCommit??'')||!SHA.test(p.htmlSHA??''))fail('hosted provenance');
 if(H(Buffer.from(JSON.stringify(r,null,2)+'\n'))!==p.receiptSHA)fail('exact receipt bytes');
 if(r?.schema!=='translator-actual-formal-native-picker-v1'||r.producerCommit!==p.producerCommit||r.formalCommit!==p.formalCommit||r.htmlSHA!==p.htmlSHA||r.sourceSHA!=='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61'||r.sourceBytes!==2892117||r.sourcePages!==8||r.sourceName!=='amat-dps-200mm-chamber.pdf'||!GIT.test(r.fixtureCommit??'')||r.actualDesktop!==true||r.physicalPhone!==false||r.isolatedHome!==true||r.noPrivateFiles!==true||r.noProviderRequests!==true||r.realNativeChooser!==true||r.typedRealPublicFile!==true||r.actualSelected!==true||r.pageErrors!==0||!Number.isSafeInteger(r.blockedExternal)||r.blockedExternal<0)fail('actual public source selection');
 const q=r.selected,c=q?.control;if(!exact(q?.picked,[{name:r.sourceName,size:r.sourceBytes}])||q.queueHasFile!==true||!c||![c.x,c.y,c.width,c.height,c.top,c.right,c.bottom,c.left].every(Number.isFinite)||c.width<=0||c.height<=0||c.x!==c.left||c.y!==c.top||Math.abs(c.right-c.x-c.width)>.001||Math.abs(c.bottom-c.y-c.height)>.001)fail('selected result');
 if(!Array.isArray(r.captures)||r.captures.length!==2)fail('capture count');const rows=new Map();
 for(const [i,x] of r.captures.entries()){
  if(x.name!==nativePickerGuideNames[i]||x.kind!==['native-picker','actual-selection-result'][i]||!SHA.test(x.sha256??'')||!positive(x.bytes)||x.bytes>16*1024*1024||!exact(x.dimensions,[1440,1000])||typeof x.windowTitle!=='string'||x.windowTitle.length>200||(i===0?!/^(?:Open|Choose|Select) Files?$/iu.test(x.windowTitle):!/Chrome|Chromium/u.test(x.windowTitle))||typeof x.windowGeometry!=='string'||!/^WINDOW=\d+\nX=-?\d+\nY=-?\d+\nWIDTH=[1-9]\d*\nHEIGHT=[1-9]\d*\nSCREEN=\d+$/u.test(x.windowGeometry))fail('actual native pixel identity');
  rows.set(x.name,x);
 }
 const a=manifest.annotations,roles=[['file-location','open-button'],['selected-filename','processing-progress']];
 if(a?.schema!=='actual-desktop-native-picker-manual-annotations-v1'||!Array.isArray(a.rows)||a.rows.length!==2)fail('actual screenshot annotations');
 for(const [i,x] of a.rows.entries()){if(x?.name!==nativePickerGuideNames[i]||!Array.isArray(x.regions)||x.regions.length!==2)fail('annotation identities');for(const [j,g] of x.regions.entries()){const b=g?.box;if(g?.role!==roles[i][j]||!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[0]<0||b[1]<0||b[2]>1440||b[3]>1000||b[0]>=b[2]||b[1]>=b[3])fail('annotation bounds');}}
 return rows;
}
export function validateManualCurrentGuideAnnotations(manifest,rows){
 const a=manifest?.manualCurrentAnnotations;if(a===undefined)return;
 const fail=()=>{throw Error('Current utility guide receipt: exact current subcontrol annotations');};
 if(a?.schema!=='actual-current-control-detail-v1'||!Array.isArray(a.rows)||a.rows.length!==2)fail();
 for(const [i,x] of a.rows.entries()){const name='current-relation-local-'+['desktop','mobile'][i]+'.png',c=rows.get(name),g=c?.geometry.find(q=>q.id==='#relation-detail .relation-row-actions');if(x?.name!==name||x.screenshotSHA!==c?.sha256||x.parentControl!==g?.id||!Array.isArray(x.regions)||x.regions.length!==3)fail();let prior=g.x;for(const [j,r] of x.regions.entries()){const b=r?.box;if(r?.role!==['edit','retain','delete'][j]||!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[0]<prior||b[0]<g.x||b[1]<g.y||b[2]>g.x+g.width+.01||b[3]>g.y+g.height+.01||b[0]>=b[2]||b[1]>=b[3])fail();prior=b[2];}}
}
export const guideHistoricalScenes=Object.freeze(['05-page-original','05-page-translated','03-region-drag','03-region-result'].flatMap(scene=>modes.map(mode=>scene+'-'+mode+'.png')));
export function validateCurrentUtilityManifest(manifest){
 const p=manifest?.provenance,r=manifest?.capture,fail=reason=>{throw Error('Current utility guide receipt: '+reason)};
 if(manifest?.schema==='translator-current-utility-guide-manifest-v2'){
  if(p?.workflow!=='verify.yml'||!GIT.test(p.producerCommit??'')||!positive(p.runId)||!positive(p.artifactId)||!positive(p.bytes)||p.bytes>100*1024*1024||!SHA.test(p.artifactSHA??'')||!SHA.test(p.receiptSHA??'')||!Number.isFinite(Date.parse(p.capturedAt??'')))fail('hosted provenance');
  if(H(Buffer.from(JSON.stringify(r,null,2)+'\n'))!==p.receiptSHA)fail('exact receipt bytes');
  const rows=validateMinimalGuideActual(r);validateManualCurrentGuideAnnotations(manifest,rows);if(manifest.nativePicker!==undefined)for(const [name,row] of validateNativePickerGuide(manifest.nativePicker))rows.set(name,row);return rows;
 }
 if(manifest?.nativePicker!==undefined||manifest?.manualCurrentAnnotations!==undefined)fail('native picker requires actual current guide');
 if(['translator-current-utility-guide-manifest-v3','translator-current-utility-guide-manifest-v4'].includes(manifest?.schema)){
  if(p?.workflow!=='verify.yml'||!GIT.test(p.producerCommit??'')||!positive(p.runId)||!positive(p.artifactId)||!positive(p.bytes)||p.bytes>100*1024*1024||!SHA.test(p.artifactSHA??'')||!SHA.test(p.receiptSHA??'')||!Number.isFinite(Date.parse(p.capturedAt??'')))fail('hosted provenance');
  if(H(Buffer.from(JSON.stringify(r,null,2)+'\n'))!==p.receiptSHA)fail('exact receipt bytes');
  if(manifest.schema.replace('-manifest-','-actual-')!==r?.schema)fail('actual receipt version mismatch');
  return validateMinimalGuideActual(r);
 }
 if(manifest?.schema!=='translator-current-utility-guide-manifest-v1'||p?.workflow!=='translator-utility-source-ui-once.yml'||!GIT.test(p.producerCommit??'')||!positive(p.runId)||!positive(p.artifactId)||!positive(p.bytes)||p.bytes>100*1024*1024||!SHA.test(p.artifactSHA??'')||!SHA.test(p.receiptSHA??'')||!Number.isFinite(Date.parse(p.capturedAt??'')))fail('hosted provenance');
 if(H(Buffer.from(JSON.stringify(r,null,2)+'\n'))!==p.receiptSHA)fail('exact receipt bytes');
 if(r?.schema!=='translator-current-utility-guide-source-v1'||!GIT.test(r.sourceCommit??'')||!GIT.test(r.sourceTree??'')||!SHA.test(r.shellSHA??'')||!SHA.test(r.appSHA??'')||!Array.isArray(r.actual)||r.actual.length!==2||!Array.isArray(r.captures)||r.captures.length!==currentGuideNames.length)fail('source-only identity');
 for(const [i,x] of r.actual.entries())if(!exact(x,{mode:modes[i],sourceOnly:true,originalLoaded:false,modelLoaded:false,translationClaimed:false,storageCategories:3,actualBuiltinRelation:true,entryControls:true,readingDisabledBeforeUpload:true,pdfPreviewHiddenBeforeUpload:true,outbound:0,errors:0}))fail('actual application operation');
 return readCurrentRows(r,currentGuideControls,fail);
}
export function validateMinimalGuideActual(r){
 const fail=reason=>{throw Error('Current utility guide receipt: '+reason)};
  const automatic=r?.schema==='translator-current-utility-guide-actual-v4',recycle=automatic||r?.schema==='translator-current-utility-guide-actual-v3';
 if(!['translator-current-utility-guide-actual-v2','translator-current-utility-guide-actual-v3','translator-current-utility-guide-actual-v4'].includes(r?.schema)||!GIT.test(r.sourceCommit??'')||!GIT.test(r.sourceTree??'')||!SHA.test(r.shellSHA??'')||!SHA.test(r.appSHA??'')||!SHA.test(r.htmlSHA??'')||r.originalSHA!=='4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61'||r.sourceName!=='amat-dps-200mm-chamber.pdf'||r.sourcePages!==8||r.publicPublisherSource!==true||r.physicalPhone!==false||!Array.isArray(r.actual)||r.actual.length!==2)fail('actual public source identity');
  for(const [i,x] of r.actual.entries()){
   if(!exact(x,{mode:modes[i],wholeBody:'正文 8 / 8',firstBodyChinese:true,sliderMoved:true,sourcePages:8,sourceOnly:false,originalLoaded:true,publicPublisherSource:true,customCrud:true,localScopedCrud:true,exactFirstAndCommonFilter:true,directReturn:true,customRetainedOnReload:i===0,translationClaimed:false,downloadVerified:true,downloadNotClaimed:false,outbound:0,errors:0,...(recycle?{localScopedReviewRecycled:true,localScopedReviewRestored:true}:{}),...(automatic?{automaticDefaultsFixed:true,portableBackupRoundtrip:true,portableCorruptRefused:true,backupExcludesOriginal:true,threeEqualTabs:true}:{})}))fail('actual application operation');
  }
  return readCurrentRows(r,automatic?automaticGuideControls:recycle?recycleGuideControls:minimalGuideControls,fail);
}
function readCurrentRows(r,controls,fail){
 const names=controls===automaticGuideControls?automaticGuideNames:controls===recycleGuideControls?recycleGuideNames:controls===minimalGuideControls?minimalGuideNames:currentGuideNames;
 if(!Array.isArray(r.captures)||r.captures.length!==names.length)fail('capture count');
 const rows=new Map();
 for(const c of r.captures){
  if(!names.includes(c?.name)||rows.has(c.name)||!SHA.test(c.sha256??'')||!positive(c.bytes)||c.bytes>16*1024*1024||!modes.includes(c.mode)||!Object.hasOwn(controls,c.scene)||c.name!=='current-'+c.scene+'-'+c.mode+'.png')fail('capture identity');
  const v=c.mode==='desktop'?{width:1280,height:960}:{width:390,height:844},d=c.mode==='desktop'?2:3;
  if(!exact(c.viewport,v)||c.dpr!==d||!exact(c.dimensions,[v.width*d,v.height*d])||!Array.isArray(c.geometry)||!exact(c.geometry.map(g=>g.id),controls[c.scene]))fail('capture geometry set');
  for(const g of c.geometry)if(g.actualHit!==true||![g.x,g.y,g.width,g.height].every(Number.isFinite)||g.x<0||g.y<0||g.width<=0||g.height<=0||g.x+g.width>v.width+.5||g.y+g.height>v.height+.5)fail('unobscured current control');
  rows.set(c.name,c);
 }
 return rows;
}
export function verifyGuideScreenshot(name,bytes,receipt){
 if(!receipt||receipt.name!==name||receipt.bytes!==bytes.length||receipt.sha256!==H(bytes)||bytes.length<24||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==receipt.dimensions[0]||bytes.readUInt32BE(20)!==receipt.dimensions[1])throw Error('Current utility guide screenshot mismatch: '+name);
 return bytes;
}
