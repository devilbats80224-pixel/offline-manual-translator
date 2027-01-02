import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas,loadImage,ImageData} from '@napi-rs/canvas';
import {beginPdfUploadIdentity,pdfDirectSourceSession} from '../src/pdf-preview-session.mjs';
import {readAdaptiveUploadSourcePage,createAdaptivePreviewSourceSession,acquireAdaptivePreviewSourcePage,closeAdaptivePreviewSourceSession} from '../src/adaptive-preview-source-session.mjs';
import {bindNativeItemOwnershipDocument} from '../src/native-item-ownership.mjs';
import {captureCurrentLocalMultilineReadings} from '../src/pdf-local-multiline-preview.mjs';
import {ordinaryAdjacentSelectedLabelCohorts,prepareOrdinarySelectedLabelGroupPreview} from '../src/ordinary-selected-label-group-preview.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
globalThis.ImageData=ImageData;
const [path,retained]=process.argv.slice(2),source=new Uint8Array(await readFile(path)),edition=createHash('sha256').update(source).digest('hex'),pack=packs.find(p=>p.id==='foamtec-22');
assert.equal(edition,pack.rawSHA);const identity=beginPdfUploadIdentity(source);assert.equal(await identity.digest,edition);
const open=(data,extra={})=>getDocument({data:new Uint8Array(data),verbosity:VerbosityLevel.ERRORS,fontExtraProperties:true,disableFontFace:false,...extra});
const direct=pdfDirectSourceSession({open:()=>open(source),sourceBytes:source,readEdition:()=>edition,uploadIdentity:identity.token,openSource:open});
try{await direct.withDocument(async(pdf,lease)=>{
 const sections=Array.from({length:pdf.numPages},(_,i)=>({p:i+1})),doc={fileDigest:edition,sections};const retainedPage=await readAdaptiveUploadSourcePage({directLease:lease,source,edition,page:1,sections,OPS});assert.ok(retainedPage?.retained);doc.sections[0]=retainedPage.extracted.section;doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
 const page=await pdf.getPage(1),section=doc.sections[0],token=createAdaptivePreviewSourceSession({doc,source,page:1,edition,open,OPS,directLease:lease,borrowedPage:page,ordinaryVisual:true});
 try{
  const a=await acquireAdaptivePreviewSourcePage(token,{doc,source,page:1,edition});assert.ok(a?.current());const vp=page.getViewport({scale:1200/(page.view[3]-page.view[1])}),before=createCanvas(Math.ceil(vp.width),Math.ceil(vp.height)),after=createCanvas(before.width,before.height),host=after.getContext('2d');
  if(retained)before.getContext('2d').drawImage(await loadImage(await readFile(retained)),0,0);else await page.render({canvas:before,viewport:vp,background:'white'}).promise;
  host.drawImage(before,0,0);const original=host.getImageData(0,0,before.width,before.height).data;
  const ids=[26,27],body={...pack.body[0],lines:pack.body[0].lines.slice(),result:pack.body[0].result.slice(),unresolved:pack.body[0].unresolved.slice()};
  body.result[26]='• (1) HT1511FC-5 超細纖維無塵清潔棉棒（MiraSWABS®）（5 支 MiraSWABS®）';body.result[27]='• (1) HT179028D-1 280 Grit ScrubTIP® 研磨棉棒';
  for(const n of ids){assert.equal(section.units[n].orig,body.lines[n]);body.unresolved[n]=false;section.units[n].put(body.result[n]);}
  const readings=captureCurrentLocalMultilineReadings({section,body,current:()=>true}).filter(r=>ids.includes(r.ordinal));assert.deepEqual(ordinaryAdjacentSelectedLabelCohorts(readings).map(g=>g.map(r=>r.ordinal)),[ids]);
  const stages=[],group=await prepareOrdinarySelectedLabelGroupPreview({doc,section,source,edition,sourceSession:token,OPS,ordinals:ids,readings,viewport:vp,before,host,createCanvas:(w,h)=>{assert.ok(w<before.width||h<before.height,'no second full render');return createCanvas(w,h);},current:()=>true,onStage:s=>stages.push(s)});
  assert.ok(group?.current(),JSON.stringify(stages));assert.deepEqual(group.placements.map(p=>p.target),ids.map(n=>body.result[n]));assert.equal(group.saveAuthority,false);assert.ok(group.placements.every(p=>Number.isFinite(p.size)&&p.size>0),'each exact target uses actual measured physical font');
  assert.ok(group.placements[0].boxes[0][3]-group.placements[0].boxes[0][1]>group.placements[0].size*vp.scale,'first full row naturally wraps');assert.ok(group.placements[1].boxes[0][1]>=group.placements[0].boxes[0][3],'source group preserves ordering without overwriting');
  host.putImageData(group.imageData,group.x,group.y);assert.ok(group.readbackCurrent());const mounted=group.sealMounted();assert.ok(mounted?.current());const final=host.getImageData(0,0,before.width,before.height).data;let changed=0,exterior=0;
  for(let k=0;k<final.length;k+=4){if(original.subarray(k,k+4).every((v,i)=>v===final[k+i]))continue;const x=k/4%before.width,y=Math.floor(k/(4*before.width));changed++;if(!group.boxes.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]))exterior++;}
  assert.ok(changed>0);assert.equal(exterior,0);console.log('CURRENT_ORDINARY_NATURAL_GROUP',JSON.stringify({rows:ids,changed,exterior,sourceOnly:true,saveAuthority:false}));group.dispose();
 }finally{await closeAdaptivePreviewSourceSession(token);}
});}finally{await direct.close();}
