import assert from 'node:assert/strict';
import test from 'node:test';
import {createCanvas} from '@napi-rs/canvas';
import {PDFDocument,PDFName,PDFRawStream,decodePDFRawStream,rgb,StandardFonts} from 'pdf-lib';
import {getDocument,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {encodeNativeStraightAlphaPng} from '../src/native-straight-alpha-png.mjs';
import {readReviewedSingletonPageAtScale,readReviewedSingletonHostPageAtScale} from '../src/pdf-native-display-replacement.mjs';
import {proveNativeLogicalRoleSourceInkRenderScale} from '../src/native-paragraph-physical-runtime.mjs';
const ink='#2c2e35',color=[44,46,53],N=PDFName.of;
const open=(bytes,disableFontFace)=>getDocument({data:bytes,disableFontFace,useSystemFonts:true,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
async function embed(png,placement={x:24.25,y:27.5,width:160,height:16}){
 const d=await PDFDocument.create(),page=d.addPage([220,70]);let ref;
 if(png){const image=await d.embedPng(png);ref=image.ref;page.drawImage(image,placement);}
 return {bytes:await d.save({useObjectStreams:false}),ref};
}
async function decoded(bytes,ref){
 const d=await PDFDocument.load(bytes),image=d.context.lookup(ref);assert.ok(image instanceof PDFRawStream);
 const alpha=d.context.lookup(image.dict.get(N('SMask')));assert.ok(alpha instanceof PDFRawStream);
 return {rgb:decodePDFRawStream(image).decode(),alpha:decodePDFRawStream(alpha).decode()};
}
function glyph(){
 const width=640,height=64,c=createCanvas(width,height),g=c.getContext('2d',{willReadFrequently:true});
 g.font='48px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';g.fillStyle=ink;g.textBaseline='alphabetic';g.fillText('受控字形測試',12,48);
 const rgba=g.getImageData(0,0,width,height).data;return {width,height,c,rgba};
}
test('source-free strict straight-alpha renderer mixture witness',async()=>{
 const {width,height,c,rgba}=glyph();try{
 const target=await embed(await encodeNativeStraightAlphaPng({rgba,width,height,ink})),black=await embed(await encodeNativeStraightAlphaPng({rgba,width,height,ink:'#000000'})),clean=await embed(null);
 const originalDoc=await PDFDocument.create(),page=originalDoc.addPage([220,70]),font=await originalDoc.embedFont(StandardFonts.Helvetica);
 page.drawText('Original source',{x:30,y:31,size:11,font,color:rgb(...color.map(v=>v/255))});
 const original=await originalDoc.save({useObjectStreams:false});
 const pages=[];for(const b of [original,clean.bytes,target.bytes,target.bytes,black.bytes])pages.push(await readReviewedSingletonPageAtScale(bytes=>open(bytes,true),b,1,createCanvas,undefined,5));
 assert.ok(pages.every(Boolean));const frames=pages.map(p=>p.renders[0]);const [o,z,e,f,m]=frames.map(p=>p.pixels);assert.ok(e.length===m.length&&e.length===f.length);
 const stages=[],result=proveNativeLogicalRoleSourceInkRenderScale({original:frames[0],clean:frames[1],expected:frames[2],candidate:frames[3],scopes:[[20,25,188,48]],used:[true],protectedSource:[]},[ink],s=>stages.push(s));
 let mismatches=0,first=null,maskChanged=0,deltaMismatch=0,maxMixtureError=0,maxMaskError=0,opaque=true,exact=true,cleanWhite=true,maskNeutral=true;
 for(let k=0;k<e.length;k+=4){opaque=opaque&&[o,z,e,f,m].every(p=>p[k+3]===255);exact=exact&&[0,1,2,3].every(i=>e[k+i]===f[k+i]);const changed=[0,1,2].some(i=>e[k+i]!==z[k+i]),mc=[0,1,2].some(i=>m[k+i]!==z[k+i]);if(mc)maskChanged++;if(changed!==mc)deltaMismatch++;if(!changed)continue;cleanWhite=cleanWhite&&[0,1,2].every(i=>z[k+i]===255);maskNeutral=maskNeutral&&m[k]===m[k+1]&&m[k]===m[k+2];const rgb=[e[k],e[k+1],e[k+2]],mask=[m[k],m[k+1],m[k+2]],a=rgb.map((v,i)=>(255-v)/(255-color[i])),mean=a.reduce((x,y)=>x+y,0)/3,err=Math.max(...rgb.map((v,i)=>Math.abs(v-(255-(255-color[i])*mean)))),maskErr=Math.max(...rgb.map((v,i)=>Math.abs(v-(255-(255-color[i])*(1-mask[i]/255)))));maxMixtureError=Math.max(maxMixtureError,err);maxMaskError=Math.max(maxMaskError,maskErr);if(!(mean>0&&mean<=1&&err<=1)){mismatches++;if(!first)first={rgb,mask,mean,err,maskErr};}}
 console.log('SYNTHETIC_STRAIGHT_ALPHA_WITNESS '+JSON.stringify({mode:'outline',scale:5,result:!!result,reason:stages.at(-1)??null,mismatches,first,maskChanged,deltaMismatch,maxMixtureError,maxMaskError,opaque,exact,cleanWhite,maskNeutral}));
 assert.ok(opaque&&exact&&cleanWhite&&maskNeutral&&maskChanged>0,'actual same-alpha independently rendered source guard');
 }finally{c.width=c.height=1;}
});
