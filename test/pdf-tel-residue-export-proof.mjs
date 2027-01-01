import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas} from '@napi-rs/canvas';

const normalize=s=>s.normalize('NFC').replace(/\s/gu,'');
const expected=[
 '真空腔室預防保養流程：',
 '當已鬆動的沉積物開始堆積在腔室壁時，用 UltraSOLV® 無塵清潔海綿擦掉該區域的沉積物。',
 '重做步驟 4～9，刷洗腔室內壁總成其餘區域。視需要沖洗 UltraSOLV® 無塵清潔海綿，並清除 360 Grit 鑽石研磨墊（Diamond ScrubPAD）上的沉積物。'
];
async function reopen(bytes){
 const task=getDocument({data:new Uint8Array(bytes),verbosity:VerbosityLevel.ERRORS,useSystemFonts:false,disableFontFace:true,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
 try{
  const doc=await task.promise;assert.equal(doc.numPages,1);
  const page=await doc.getPage(1),viewport=page.getViewport({scale:1}),items=(await page.getTextContent()).items.filter(x=>typeof x.str==='string'&&x.str.trim());
  const canvas=createCanvas(Math.ceil(viewport.width),Math.ceil(viewport.height)),ctx=canvas.getContext('2d');
  await page.render({canvas,canvasContext:ctx,viewport,background:'white'}).promise;
  return {view:page.view,rotation:page.rotate,items,width:canvas.width,height:canvas.height,pixels:ctx.getImageData(0,0,canvas.width,canvas.height).data,viewport};
 }finally{await task.destroy();}
}

// The exact generated source has three text-only original rows. The saved
// representation may use a single visual page image, native carriers or
// local tiles. Require the independently reopened complete Chinese at the
// original row positions and real visible source-ink replacement, not an
// implementation-specific XObject count or identical translated pixels.
export async function proveResidueExport(sourceBytes,savedBytes){
 const source=await reopen(sourceBytes),saved=await reopen(savedBytes);
 assert.deepEqual(saved.view,source.view,'original page geometry is preserved');
 assert.equal(saved.rotation,source.rotation);
 assert.equal(source.items.length,expected.length,'the actual source fixture has three independent owners');
 assert.equal(saved.width,source.width);assert.equal(saved.height,source.height);
 const anchors=source.items.map(r=>r.transform[5]);assert.ok(anchors.every((y,i)=>Number.isFinite(y)&&(!i||y<anchors[i-1])));
 const cuts=[source.view[3],...anchors.slice(1).map((y,i)=>(anchors[i]+y)/2),source.view[1]],counts=[];
 for(let j=0;j<expected.length;j++){
  const [top,bottom]=[cuts[j],cuts[j+1]],rows=saved.items.filter(i=>i.transform[5]<=top&&i.transform[5]>bottom);
  assert.equal(normalize(rows.map(i=>i.str).join('')),normalize(expected[j]),'independent saved target must be complete and searchable in its original row region '+(j+1));
  let added=0,removed=0,changed=0;
  const t=Math.max(0,Math.floor(source.viewport.convertToViewportPoint(source.view[0],top)[1])),b=Math.min(source.height,Math.ceil(source.viewport.convertToViewportPoint(source.view[0],bottom)[1]));
  for(let y=t;y<b;y++)for(let x=0;x<source.width;x++){
   const k=(y*source.width+x)*4,a=source.pixels[k],v=saved.pixels[k];
   if(a!==v||source.pixels[k+1]!==saved.pixels[k+1]||source.pixels[k+2]!==saved.pixels[k+2])changed++;
   if(a<v)removed++;if(a>v)added++;
  }
  assert.ok(changed&&removed&&added,'visible source ink really changed to target ink in original row '+(j+1));counts.push({changed,removed,added});
 }
 assert.equal(normalize(saved.items.map(i=>i.str).join('')),normalize(expected.join('')),'no missing/duplicate text or foreign content; both printed product names, step interval and 360 Grit survive');
 // This specific source contains no other graphic owners. Preserve its
 // actual untouched top/bottom margins outside the independently reopened
 // source and target text extents. Do not demand pixel equality inside any
 // translated region or count fixed target ink pixels.
 const content=[...source.items,...saved.items];
 assert.ok(content.every(i=>Number.isFinite(i.height)&&i.height>0));
 const high=Math.max(...content.map(i=>i.transform[5]+i.height)),low=Math.min(...content.map(i=>i.transform[5]-i.height));
 const first=Math.floor(source.viewport.convertToViewportPoint(source.view[0],high)[1]),last=Math.ceil(source.viewport.convertToViewportPoint(source.view[0],low)[1]);
 for(let y=0;y<source.height;y++)if(y<first||y>=last){
  const start=y*source.width*4,end=start+source.width*4;
  assert.ok(source.pixels.subarray(start,end).every((v,k)=>v===saved.pixels[start+k]),'unrelated source margin stays unchanged');
 }
 return counts;
}
