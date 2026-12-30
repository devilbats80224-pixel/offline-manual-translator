import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {fileURLToPath,pathToFileURL} from 'node:url';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {rasterBounds,namedUprightRasterPlacements,captureSourceTextGeometry,previewTextBox} from '../src/pdf-image-bounds.mjs';
import {pdfVectorMarks} from '../src/pdf-style.mjs';
import {bindAdjacentWordmarkArtwork,planAdjacentWordmarkCaption} from '../src/reviewed-adjacent-wordmark.mjs';
import {findCaptionSpace} from '../src/supply-labels.mjs';
import {scopedCjkGlyphCoverage} from '../src/pdf-native-chinese-carrier.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
export async function verifyFo11AdjacentWordmarkActual({source,page,list,raw,annotations,before,host,viewport}){
 const sourceBuffer=source instanceof ArrayBuffer?source:source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength),edition=hash(Buffer.from(sourceBuffer));
 assert.equal(edition,'055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39');
 assert.equal(page.rotate,0);const [placement]=namedUprightRasterPlacements(list,OPS);assert.equal(placement.width,352);assert.equal(placement.height,174);
 const rawImage=await new Promise(resolve=>page.objs.get(placement.name,resolve));assert.equal(rawImage.ref,'186R');
 const raster=rasterBounds(list,OPS),occupied=[...raster,...captureSourceTextGeometry(raw.items).map(previewTextBox),...pdfVectorMarks(list,OPS).map(q=>q.box),...annotations.map(a=>a.rect).filter(a=>Array.isArray(a)&&a.length===4)];
 assert.equal(raster.length,1);assert.equal(findCaptionSpace(placement.anchor,occupied,page.view,45),null,'actual below caption is obstructed by source rule and native title');
 let current=true;const args={source:sourceBuffer,page:1,placement,rawImage,raster,occupied,current:()=>current};
 const proof=await bindAdjacentWordmarkArtwork(args);assert.ok(proof?.current(),'genuine original Fo11 wordmark asset');
 const cv=viewport,W=before.width,H=before.height,g=host;
 assert.equal(W,Math.ceil(cv.width));assert.equal(H,Math.ceil(cv.height));assert.equal(g.canvas.width,W);assert.equal(g.canvas.height,H);assert.notEqual(before,g.canvas);
 const original=g.getImageData(0,0,W,H).data,family='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
 const measure=(text,size)=>{g.font='bold '+size+'px '+family;return g.measureText(text);};
 const fit=planAdjacentWordmarkCaption({proof,occupied,pageBounds:page.view,measure});assert.ok(fit,'real adjacent candidate despite blocked below');
 const [l,b,r,t]=fit.box,[x0,y0,x1,y1]=[Math.floor(cv.convertToViewportPoint(l,t)[0]),Math.floor(cv.convertToViewportPoint(l,t)[1]),Math.ceil(cv.convertToViewportPoint(r,b)[0]),Math.ceil(cv.convertToViewportPoint(r,b)[1])];
 assert.ok(before.getContext('2d').getImageData(x0,y0,x1-x0,y1-y0).data.every(n=>n===255),'actual source pixels all white');assert.ok(g.getImageData(x0,y0,x1-x0,y1-y0).data.every(n=>n===255),'current host pixels all white');
 assert.ok(scopedCjkGlyphCoverage(createCanvas),'actual CJK glyphs not missing fallback');const scale=3,c=createCanvas(Math.ceil((r-l)*scale),Math.ceil((t-b)*scale)),cg=c.getContext('2d');cg.font='bold '+fit.size*scale+'px '+family;cg.textAlign='center';cg.textBaseline='middle';
 for(const [i,row] of fit.rows.entries()){cg.fillStyle=row.ink;cg.fillText(row.translation,c.width/2,c.height*(i+.5)/fit.rows.length);}
 const alpha=cg.getImageData(0,0,c.width,c.height).data;const linePixels=fit.rows.map((_,i)=>{let count=0;for(let y=Math.floor(i*c.height/3);y<Math.floor((i+1)*c.height/3);y++)for(let x=0;x<c.width;x++)if(alpha[(y*c.width+x)*4+3])count++;return count;});assert.ok(linePixels.every(n=>n>=50));
 g.drawImage(c,x0,y0,x1-x0,y1-y0);const after=g.getImageData(0,0,W,H).data;let changed=0,outside=0;for(let i=0;i<after.length;i+=4)if(after.subarray(i,i+4).some((v,j)=>v!==original[i+j])){changed++;const x=i/4%W,y=Math.floor(i/4/W);if(x<x0||x>=x1||y<y0||y>=y1)outside++;}
 assert.ok(changed>100);assert.equal(outside,0);assert.deepEqual(fit.rows.map(r=>r.translation),['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);assert.equal(await bindAdjacentWordmarkArtwork({...args,rawImage:{...rawImage,ref:'185R'}}),null);current=false;assert.equal(proof.current(),false);
 return {edition,anchor:placement.anchor,ref:rawImage.ref,captionBox:fit.box,pixelBox:[x0,y0,x1,y1],fontPoints:fit.size,linePixels,changed,outside,pageRenders:0,ocrCalls:0};
}
// Standalone retained original: one current source parser, no page renders.
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [path,retained]=process.argv.slice(2),bytes=await readFile(path),source=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
 const task=getDocument({data:new Uint8Array(source.slice(0)),disableFontFace:false,fontExtraProperties:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 try{
  const pdf=await task.promise;assert.equal(pdf.numPages,1);const page=await pdf.getPage(1),[list,raw,annotations]=await Promise.all([page.getOperatorList(),page.getTextContent(),page.getAnnotations({intent:'any'})]);
  const viewport=page.getViewport({scale:1200/page.getViewport({scale:1}).height}),img=await loadImage(await readFile(retained)),W=img.width,H=img.height;assert.equal(hash(await readFile(retained)),'91b4efd2d23e0eaf6befb96aeba00c3307a5abaf424f3c8593f5ac8f65a2a2ba');
  const before=createCanvas(W,H),after=createCanvas(W,H),host=after.getContext('2d');before.getContext('2d').drawImage(img,0,0);host.drawImage(before,0,0);
  console.log(JSON.stringify(await verifyFo11AdjacentWordmarkActual({source,page,list,raw,annotations,before,host,viewport})));
 }finally{await task.destroy();}
}
