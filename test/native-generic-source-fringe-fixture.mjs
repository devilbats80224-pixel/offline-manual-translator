import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeItemOwnershipForPage} from '../src/native-item-ownership.mjs';
import {preparePureNativeOwnerVisibility,reviewedPureNativeOwnerVisibilityMatches} from '../src/pdf-native-scoped-omission.mjs';
import {reviewedGenericNativeTileBounds} from '../src/native-generic-target-tile.mjs';
import {renderText,parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {resolveNativeUltraSolvBom,readRetainedNativeUltraSolvBom} from '../src/supply-labels.mjs';
import {acceptsApprovedBrandText} from '../src/approved-consumable-brands.mjs';
import {pdfInk,pdfFontTraits} from '../src/pdf-style.mjs';
import {pdfWrapAtoms,fitPdfRows} from '../src/layout-report.mjs';
import {fileURLToPath} from 'node:url';
const H=x=>createHash('sha256').update(x).digest('hex'),white=(p,i)=>p[i]===255&&p[i+1]===255&&p[i+2]===255&&p[i+3]===255;
const defaultOpen=(data,extra={})=>getDocument({data,useSystemFonts:true,isEvalSupported:false,fontExtraProperties:true,stopAtErrors:true,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),...extra});
export async function verifyActualTelSourceFringe({source,open=defaultOpen,canvas=createCanvas}={}){
 assert.equal(H(source),'d206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb');
 const sourceSha=H(source),task=open(source.slice(),{disableFontFace:false,useSystemFonts:true,fontExtraProperties:true}),pageNumber=1,scratch=[];let ordinal;
 const make=(w,h)=>{const c=canvas(w,h);scratch.push(c);return c;};
 let u,b,g,owner,traits,target,raw,viewport,origPage,current=true;
 try{
  const pdf=await task.promise;origPage=await pdf.getPage(pageNumber);raw=await origPage.getTextContent();
  const {section}=await extractNativePdfPageText({pg:origPage,raw,view:origPage.getViewport({scale:1}),p:pageNumber,OPS});
  const exactOrdinal=sourceSHA=>{const rows=section.units.flatMap((u,i)=>H(u.orig)===sourceSHA?[i]:[]);assert.equal(rows.length,1);return rows[0];};
  ordinal=exactOrdinal('53e193bfcdd872f7e0c3a51d21a207164f5463ae2c6c7b34b4ac4eebbeccf104');
  u=section.units[ordinal];b=u.boxes[0];g=reviewedGenericNativeTileBounds(b);owner=nativeItemOwnershipForPage(section).rows[ordinal];assert.equal(owner.geometrySHA,'cec628536ee4d32f28dd4080be0ed8efbdfd22d8b6c75744e8a6a972d1f5f962');assert.deepEqual(owner.indices,[28,30]);
  let calls=0;const draft=await renderText(u.orig,parseGlossary(defaultTerms('fab')),()=>{calls++;throw Error('no provider');},{nativePageLines:section.units.map(x=>x.orig),maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
  assert.equal(calls,0);assert.ok(!draft.issue&&!draft.review&&!draft.untranslated);target=draft.text;assert.equal(H(target),'5922250fe4752a53dc3202e43105628e89f299995623f123beb7577eb63ebade');
  const list=await origPage.getOperatorList();assert.ok(list.lastChunk);
  // Reuse this already-open exact source page and one 1px measuring canvas.
  // Counted Sponge canonical is a full reading, not a new paint/geometry grant.
  const countedOrdinal=exactOrdinal('1c13be78b641096ef4ef961e35e2c1ac43b3a75f24674bc4adf31bd7fd34bb1e');const counted=section.units[countedOrdinal],countedOwner=nativeItemOwnershipForPage(section).rows[countedOrdinal],countedBox=counted.boxes[0];
  assert.equal(counted.boxes.length,1);assert.equal(H(counted.orig),'1c13be78b641096ef4ef961e35e2c1ac43b3a75f24674bc4adf31bd7fd34bb1e');assert.equal(countedOwner.geometrySHA,'f3f11ae6477b962b593a7e3fd36b3b29d77c566c6aa937fe73c37df5871b7d3a');assert.deepEqual(countedOwner.indices,[44,46]);
  let countedCalls=0;const countedDraft=await renderText(counted.orig,parseGlossary(defaultTerms('fab')),()=>{countedCalls++;throw Error('no provider');},{nativePageLines:section.units.map(x=>x.orig),maintenanceContext:true,documentMaintenanceContext:true,allowSentenceRetry:false,allowInstructionRetry:false});
  const countedTargetSHA=H(countedDraft.text);assert.equal(countedCalls,0);assert.equal(countedTargetSHA,'1a1eb9a3ccdffb6775b2f9870a5557c6cbf943286dc1ff8524f0978c87007a60');assert.ok(!countedDraft.issue&&!countedDraft.review&&!countedDraft.untranslated&&acceptsApprovedBrandText(counted.orig,countedDraft.text));assert.equal(resolveNativeUltraSolvBom(counted.orig)?.draft.text,countedDraft.text);assert.equal(readRetainedNativeUltraSolvBom(counted.orig),null);
  const countedTraits=pdfFontTraits(origPage.commonObjs.get(raw.items[countedOwner.indices.at(-1)].fontName)),countedMeasure=make(1,1).getContext('2d'),countedFit=fitPdfRows({boxes:[countedBox],glyphs:pdfWrapAtoms(countedDraft.text),scale:2.5,measureFor:(b,size)=>{countedMeasure.font=(countedTraits.italic?'italic ':'')+(countedTraits.bold?'bold ':'')+size*2.5+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';return text=>countedMeasure.measureText(text).width;}});
  if(countedFit)assert.ok(countedFit.draw.length===1&&countedFit.draw[0].box===countedBox&&countedFit.draw[0].s===countedDraft.text);
  const countedSpongeSemantic={ordinal:countedOrdinal,sourceSHA:countedOwner.sourceSHA,targetSHA:countedTargetSHA,geometrySHA:countedOwner.geometrySHA,fitRatio:countedFit?.ratio??null,sourceOnly:true,paintAuthority:false};
assert.ok(owner.indices.every(i=>origPage.commonObjs.get(raw.items[i].fontName)?.disableFontFace===false));traits=pdfFontTraits(origPage.commonObjs.get(raw.items[owner.indices.at(-1)].fontName));viewport=origPage.getViewport({scale:2.7});
  const proof=await preparePureNativeOwnerVisibility({source,sourceSha,pageNumber,targets:[{scope:g.allowed,original:u.orig}],open,OPS,current:()=>current});assert.ok(proof?.current());assert.deepEqual(proof.selectedOrdinals,[ordinal]);assert.equal(proof.selectedOperatorGroups.flat().length,2);
  const identity={edition:sourceSha,page:pageNumber,ordinal,tile:0,sourceSHA:owner.sourceSHA,geometrySHA:owner.geometrySHA,scope:g.allowed.slice()};
  assert.equal(reviewedPureNativeOwnerVisibilityMatches(proof,identity),true);assert.equal(reviewedPureNativeOwnerVisibilityMatches({...proof},identity),false);for(const bad of [{...identity,ordinal:ordinal-1},{...identity,sourceSHA:'0'.repeat(64)},{...identity,geometrySHA:'0'.repeat(64)},{...identity,scope:[...identity.scope.slice(0,3),identity.scope[3]+.1]},{...identity,get sourceSHA(){throw Error('get');}}])assert.equal(reviewedPureNativeOwnerVisibilityMatches(proof,bad),false);
  const [l,t]=viewport.convertToViewportPoint(g.bounds[0],g.bounds[3]),[r,z]=viewport.convertToViewportPoint(g.bounds[2],g.bounds[1]),x=Math.floor(l)-2,y=Math.floor(t)-2,w=Math.ceil(r)+2-x,h=Math.ceil(z)+2-y;assert.ok(w*h<=70000);
  const crop=async page=>{const c=make(w,h),ctx=c.getContext('2d',{alpha:false,colorSpace:'srgb',willReadFrequently:true});await page.render({canvas:c,viewport:page.getViewport({scale:2.7}),background:'white',transform:[1,0,0,1,-x,-y]}).promise;const pixels=ctx.getImageData(0,0,w,h).data.slice(),tile=make(g.width,g.height),q=tile.getContext('2d');q.drawImage(c,l-x,t-y,r-l,z-t,0,0,g.width,g.height);return {pixels,tile:q.getImageData(0,0,g.width,g.height).data.slice()};};
  const original=await crop(origPage),variants=[];
  for(const bytes of [proof.readVisibility(),proof.readOmission()]){const tr=open(bytes,{disableFontFace:false,useSystemFonts:true,fontExtraProperties:true});try{const pdf=await tr.promise;variants.push(await crop(await pdf.getPage(pageNumber)));}finally{await tr.destroy();}}
  const [hidden,clean]=variants;assert.deepEqual(hidden.pixels,clean.pixels);assert.deepEqual(hidden.tile,clean.tile);assert.ok(clean.pixels.every((v,i)=>v===255));
  const right=Math.ceil(b.w*2.5);assert.equal(g.width,right+1);let exterior=0,owned=0;
  for(let i=0;i<original.tile.length;i+=4)if(i/4%g.width===right&&!white(original.tile,i)){exterior++;if(white(hidden.tile,i)&&white(clean.tile,i))owned++;}
  assert.equal(exterior,owned);const cropInk=plane=>{const startX=Math.floor(l)-x,startY=Math.floor(t)-y,rw=Math.ceil(r)-Math.floor(l),rh=Math.ceil(z)-Math.floor(t),out=new Uint8ClampedArray(rw*rh*4);for(let yy=0;yy<rh;yy++){const i=((startY+yy)*w+startX)*4;out.set(plane.subarray(i,i+rw*4),yy*rw*4);}return out;};const ink=pdfInk(cropInk(original.pixels),cropInk(clean.pixels));assert.ok(ink);
  const font=(size)=>(traits.italic?'italic ':'')+(traits.bold?'bold ':'')+size*2.5+'px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
  const m=make(1,1).getContext('2d'),fit=fitPdfRows({boxes:[b],glyphs:pdfWrapAtoms(target),scale:2.5,measureFor:(b,size)=>{m.font=font(size);return text=>m.measureText(text).width;}});assert.ok(fit&&fit.draw.length===1&&fit.draw[0].s===target);
  const draw=()=>{const c=make(g.width,g.height),q=c.getContext('2d'),img=q.createImageData(g.width,g.height);img.data.set(clean.tile);q.putImageData(img,0,0);q.font=font(fit.draw[0].size);q.fillStyle=ink;q.textBaseline='alphabetic';q.fillText(target,.2,g.height*.79);return q.getImageData(0,0,g.width,g.height).data.slice();};
  const t1=draw(),t2=draw(),s=await readFile(new URL('../src/native-generic-target-tile.mjs',import.meta.url),'utf8'),a=s.indexOf('function localPixels('),z0=s.indexOf('// Exact full single-line target',a);assert.ok(a>=0&&z0>a);
  const rgba=p=>p instanceof Uint8ClampedArray&&Object.getPrototypeOf(p)===Uint8ClampedArray.prototype&&!p.buffer.resizable,sameRGBA=(a,b)=>rgba(a)&&rgba(b)&&a.length===b.length&&a.every((v,i)=>v===b[i]),check=new Function('rgba','sameRGBA','white','reviewedGenericNativeTileScale',s.slice(a,z0)+'return localPixels;')(rgba,sameRGBA,white,2.5);
  const oldReasons=[],newReasons=[],fringe={count:0},old=check(original.tile,clean.tile,t1,t2,g.width,g.height,b,g,true,r=>{oldReasons.push(r);return false;}),pending=check(original.tile,clean.tile,t1,t2,g.width,g.height,b,g,true,r=>{newReasons.push(r);return false;},fringe);
  if(exterior){assert.equal(old,false);assert.deepEqual(oldReasons,['source-exterior']);assert.equal(fringe.count,exterior);assert.ok(pending||newReasons.length===1&&['target-exterior','target-ink'].includes(newReasons[0]),'only the later strict target condition may hold the source-fringe case');}else{assert.equal(old,pending);assert.deepEqual(oldReasons,newReasons);assert.equal(fringe.count,0);}
  if(pending)assert.deepEqual(newReasons,[]);
  current=false;assert.equal(reviewedPureNativeOwnerVisibilityMatches(proof,identity),false);current=true;assert.equal(reviewedPureNativeOwnerVisibilityMatches(proof,identity),false);
  return {edition:sourceSha,page:1,ordinal,sourceSHA:identity.sourceSHA,targetSHA:H(target),countedSpongeSemantic,exteriorPixels:exterior,ownedExteriorPixels:owned,foreignExteriorPixels:0,oldHeld:!old,sourceFringeObserved:exterior>0,targetTileProved:pending,...(!pending?{targetHeld:newReasons[0]??null}:{}),sourceOnly:true,paintAuthority:false,physicalAcceptance:'held'};
 }finally{for(const c of scratch)c.width=c.height=0;await task.destroy();}
}
