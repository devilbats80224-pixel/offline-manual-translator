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
const modes=['desktop','mobile'];
export const currentGuideNames=Object.freeze(Object.keys(currentGuideControls).flatMap(scene=>modes.map(mode=>'current-'+scene+'-'+mode+'.png')));
export const guideHistoricalScenes=Object.freeze(['05-page-original','05-page-translated','03-region-drag','03-region-result'].flatMap(scene=>modes.map(mode=>scene+'-'+mode+'.png')));
export function validateCurrentUtilityManifest(manifest){
 const p=manifest?.provenance,r=manifest?.capture,fail=reason=>{throw Error('Current utility guide receipt: '+reason)};
 if(manifest?.schema!=='translator-current-utility-guide-manifest-v1'||p?.workflow!=='translator-utility-source-ui-once.yml'||!GIT.test(p.producerCommit??'')||!positive(p.runId)||!positive(p.artifactId)||!positive(p.bytes)||p.bytes>100*1024*1024||!SHA.test(p.artifactSHA??'')||!SHA.test(p.receiptSHA??'')||!Number.isFinite(Date.parse(p.capturedAt??'')))fail('hosted provenance');
 if(H(Buffer.from(JSON.stringify(r,null,2)+'\n'))!==p.receiptSHA)fail('exact receipt bytes');
 if(r?.schema!=='translator-current-utility-guide-source-v1'||!GIT.test(r.sourceCommit??'')||!GIT.test(r.sourceTree??'')||!SHA.test(r.shellSHA??'')||!SHA.test(r.appSHA??'')||!Array.isArray(r.actual)||r.actual.length!==2||!Array.isArray(r.captures)||r.captures.length!==currentGuideNames.length)fail('source-only identity');
 for(const [i,x] of r.actual.entries())if(!exact(x,{mode:modes[i],sourceOnly:true,originalLoaded:false,modelLoaded:false,translationClaimed:false,storageCategories:3,actualBuiltinRelation:true,entryControls:true,readingDisabledBeforeUpload:true,pdfPreviewHiddenBeforeUpload:true,outbound:0,errors:0}))fail('actual application operation');
 const rows=new Map();
 for(const c of r.captures){
  if(!currentGuideNames.includes(c?.name)||rows.has(c.name)||!SHA.test(c.sha256??'')||!positive(c.bytes)||c.bytes>16*1024*1024||!modes.includes(c.mode)||!Object.hasOwn(currentGuideControls,c.scene)||c.name!=='current-'+c.scene+'-'+c.mode+'.png')fail('capture identity');
  const v=c.mode==='desktop'?{width:1280,height:960}:{width:390,height:844},d=c.mode==='desktop'?2:3;
  if(!exact(c.viewport,v)||c.dpr!==d||!exact(c.dimensions,[v.width*d,v.height*d])||!Array.isArray(c.geometry)||!exact(c.geometry.map(g=>g.id),currentGuideControls[c.scene]))fail('capture geometry set');
  for(const g of c.geometry)if(g.actualHit!==true||![g.x,g.y,g.width,g.height].every(Number.isFinite)||g.x<0||g.y<0||g.width<=0||g.height<=0||g.x+g.width>v.width+.5||g.y+g.height>v.height+.5)fail('unobscured current control');
  rows.set(c.name,c);
 }
 return rows;
}
export function verifyGuideScreenshot(name,bytes,receipt){
 if(!receipt||receipt.name!==name||receipt.bytes!==bytes.length||receipt.sha256!==H(bytes)||bytes.length<24||bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.readUInt32BE(16)!==receipt.dimensions[0]||bytes.readUInt32BE(20)!==receipt.dimensions[1])throw Error('Current utility guide screenshot mismatch: '+name);
 return bytes;
}
