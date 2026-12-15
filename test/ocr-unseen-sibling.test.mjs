import assert from 'node:assert/strict';
import {test} from 'node:test';
import {planUnseenSiblingCrops} from '../src/ocr-coverage.mjs';
const a={rect:{x:20,y:40,w:150,h:24},kind:'label',confidence:92};
const box={x0:25,y0:77,x1:109,y1:84};
function fixture({rows=[],labels=[a],partial=false,texture=false,multiple=false,rule=false}={}){
 return planUnseenSiblingCrops({labels,rows,width:400,height:250,textRegions:[],imageRegions:[{x:6,y:25,w:320,h:200}],readPixels(x,y,w,h){
  const paint=(xx,yy)=>(xx>=25&&xx<110&&((xx-25)%9)<5&&(yy>=77&&yy<=84||multiple&&yy>=91&&yy<=97))||(rule&&yy===75)||(partial&&xx===x&&yy>=78&&yy<=84);
  const d=new Uint8ClampedArray(w*h*4);
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
   const i=(yy*w+xx)*4,v=paint(xx+x,yy+y)?20:texture&&xx<5&&yy%3===0?201:252;
   d[i]=d[i+1]=d[i+2]=v;d[i+3]=255;
  }
  return d;
 }});
}
test('sample an unrecognized glyph-like sibling only in a short flat strip; re-OCR budget is at most two',()=>{
 const [c]=fixture();assert.ok(c);assert.ok(c.w<110&&c.h<20&&c.zoom<=4&&c.mode===7&&c.unseenSibling);
 assert.ok(c.x<box.x0&&c.x+c.w>=box.x1&&c.y<box.y0&&c.y+c.h>=box.y1);
 assert.ok(fixture({labels:Array.from({length:20},()=>a)}).length<=2);
 for(const opt of [{rows:[{bbox:box}]},{labels:[]},{partial:true},{texture:true},{multiple:true},{rule:true}])assert.deepEqual(fixture(opt),[],JSON.stringify(opt));
});
