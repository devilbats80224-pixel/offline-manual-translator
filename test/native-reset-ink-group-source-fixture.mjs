// Actual original source-only regression. Ink, target fit, and Save still
// require the independent physical renderer; these hashes grant no paint.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {planNeutralNativeInk} from '../src/pdf-native-neutral-ink.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const cases=[
 ['foamtec-13','fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899',1,4,'d2d8bef7c963d807cb488431515407774cd0da5153209aa88b7fa63085da3973',[55,59]],
 ['kla-arizona-p15','762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',8,15,'04695bf9cb191e6df264838b5153a03dcb33cbaaf9512707d9a0aca0c361628f',null],
];
export async function verifyNativeResetInkGroupSource(root){
 let admitted=0,held=0;
 for(const [name,edition,p,ordinal,sourceSHA,expected] of cases){
  const file=path.join(root,'fixtures',name+'.pdf');assert.equal(await realpath(file),file);
  const bytes=await readFile(file);assert.equal(H(bytes),edition);
  const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
  try{const doc=await task.promise,pg=await doc.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),pv=pg.getViewport({scale:2.7});
   const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
   const u=section.units[ordinal-1];assert.equal(H(u.orig),sourceSHA);assert.equal(u.boxes.length,1);
   const box=u.boxes[0];assert.equal(box.styleRuns.length,1);assert.equal(box.styleRuns[0].text,u.orig);
   const low=box.y-box.h*.22,high=low+Math.ceil(box.h*1.12*2.7)/2.7,[l,t]=pv.convertToViewportPoint(box.x,high),[r,b]=pv.convertToViewportPoint(box.x+box.w+.4,low);
   const cfg={source:u.orig,box,items:raw.items,list,ops:OPS,viewport:pv,probe:[Math.floor(l),Math.floor(t),Math.ceil(r)-Math.floor(l),Math.ceil(b)-Math.floor(t)],top:t,bottom:b,width:Math.ceil(pv.width),height:Math.ceil(pv.height)};
   const plan=planNeutralNativeInk(cfg);
   if(expected){assert.ok(plan);assert.deepEqual(list.fnArray.map((_,i)=>i).filter(i=>!plan.filter(i,list)),expected);assert.equal(plan.selected(),true);admitted++;
    // Preserve the original glyph transcript, but drift one exact reset.
    const changed=structuredClone(list);changed.argsArray[expected[1]-1][0][4]+=1;
    const foreign=planNeutralNativeInk(cfg);assert.equal(foreign.filter(expected[0],list),false);assert.equal(foreign.filter(expected[1],changed),true);assert.equal(foreign.selected(),false);
   }else{assert.equal(plan,null,'clip/path-separated native shows stay held');held++;}
  }finally{await task.destroy();}
 }
 return {admitted,held,sourceOnly:true,actualInk:false,actualPaint:false};
}
