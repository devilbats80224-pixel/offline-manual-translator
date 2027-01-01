// Local retained actual source fixture: source PDF metadata only, no canvas
// rendering of a PDF, no OCR. Input plan identifies exact retained PNGs.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {prepareReviewedVisiblePhotoCaption} from '../src/reviewed-visible-photo-caption.mjs';
import {nativeItemOwnershipForPage,nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
const [planPath,outPath,priorPath]=process.argv.slice(2),plan=JSON.parse(await readFile(planPath)),H=b=>createHash('sha256').update(b).digest('hex'),source=new Uint8Array(await readFile(plan.sourcePath));
assert.equal(H(source),plan.edition);const prior=priorPath?(await import(priorPath)).prepareReviewedVisiblePhotoCaption:null;
const task=getDocument({data:source.slice(),useSystemFonts:false,verbosity:VerbosityLevel.ERRORS}),results=[];
try{const docPDF=await task.promise;for(const row of plan.rows){const n=row.page,page=await docPDF.getPage(n),[raw,list,annotations]=await Promise.all([page.getTextContent(),page.getOperatorList(),page.getAnnotations()]),view=page.getViewport({scale:1}),viewport=page.getViewport({scale:1200/view.height}),{section}=await extractNativePdfPageText({pg:page,raw,view,p:n,OPS}),doc={fileDigest:plan.edition,sections:Array.from({length:8},(_,i)=>i===n-1?section:null)};
 const ownership=nativeItemOwnershipForPage(section).rows[10],lines=nativeOwnedLineIndicesForPage(section,10,raw);assert.equal(section.units[10].orig,'A�er');assert.ok(lines?.length===1);
 const beforeBytes=await readFile(row.before.path),hostBytes=await readFile(row.host.path);assert.equal(H(beforeBytes),row.before.sha);assert.equal(H(hostBytes),row.host.sha);
 const beforeImg=await loadImage(beforeBytes),hostImg=await loadImage(hostBytes),before=createCanvas(beforeImg.width,beforeImg.height),after=createCanvas(hostImg.width,hostImg.height),host=after.getContext('2d');before.getContext('2d').drawImage(beforeImg,0,0);
 const reset=()=>{host.clearRect(0,0,after.width,after.height);host.drawImage(hostImg,0,0);};reset();let live=true;
 const args={source,doc,section,page,list,raw,OPS,viewport,before,host,createCanvas,annotations,current:()=>live},pixels=()=>host.getImageData(0,0,after.width,after.height).data;
 if(prior)assert.equal(await prior(args),null,'old renderer anchor rejects actual current original');
 const p=pixels().slice(),r=await prepareReviewedVisiblePhotoCaption(args);assert.ok(r?.current(),JSON.stringify({n,ownership,rawLines:lines}));assert.deepEqual(r.ordinals,[10]);assert.equal(r.source,'After');assert.equal(r.target,'清潔後');assert.equal(r.originalRetained,true);assert.equal(r.saveAuthority,false);assert.ok(r.commit());assert.ok(r.current());assert.equal(r.commit(),false);
 const fin=pixels(),[x,y,rr,b]=r.captionBox,[ax,ay,ar,ab]=r.sourceAnchor,changed=[];let outside=0,anchorChanged=0;for(let k=0;k<fin.length;k+=4){if(fin.subarray(k,k+4).every((v,i)=>v===p[k+i]))continue;changed.push(k/4);const a=k/4%after.width,z=Math.floor(k/4/after.width);if(a<x||a>=rr||z<y||z>=b)outside++;if(a>=ax&&a<ar&&z>=ay&&z<ab)anchorChanged++;}assert.ok(changed.length);assert.equal(outside,0);assert.equal(anchorChanged,0);
 const png=after.toBuffer('image/png');await writeFile(outPath+'/fo14-p'+n+'-current-adjacent-source-caption.png',png,{flag:'wx'});
 reset();host.fillStyle='black';host.fillRect(ax,ay,1,1);assert.equal(await prepareReviewedVisiblePhotoCaption(args),null,'changed original visible anchor');
 reset();for(const [l,t,z,b] of row.candidateBoxes){host.fillStyle='black';host.fillRect(l,t,z-l,b-t);}assert.equal(await prepareReviewedVisiblePhotoCaption(args),null,'occupied candidate text region');
 reset();const item=raw.items[lines[0][0]],matrix=item.transform;item.transform=[...matrix];item.transform[4]+=1;assert.equal(await prepareReviewedVisiblePhotoCaption(args),null,'changed exact source geometry');item.transform=matrix;
 reset();assert.equal(await prepareReviewedVisiblePhotoCaption({...args,source:new Uint8Array([0])}),null,'different original bytes');assert.equal(await prepareReviewedVisiblePhotoCaption({...args,blocked:()=>true}),null,'owner blocked');live=false;assert.equal(await prepareReviewedVisiblePhotoCaption(args),null,'stale current owner');
 results.push({page:n,sourceSHA:ownership.sourceSHA,geometrySHA:ownership.geometrySHA,sourceOriginalSHA:row.before.sha,hostSHA:row.host.sha,captionBox:r.captionBox,sourceAnchor:r.sourceAnchor,sourceRawIndices:lines,source:'After',target:'清潔後',changed:changed.length,outside,anchorChanged,controlledLocalOutputSHA:H(png),paintAuthority:false,saveAuthority:false});page.cleanup();
 }}finally{await task.destroy();}
console.log(JSON.stringify({schema:'fo14-current-actual-native-caption-source-only-proof-v1',sourceRenders:0,originalCopiesRead:1,results},null,2));
