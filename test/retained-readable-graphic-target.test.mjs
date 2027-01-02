import test from 'node:test';import assert from 'node:assert/strict';import {createCanvas,ImageData} from '@napi-rs/canvas';
import {proveOwnedGraphicMaskForPreview,composeOwnedTightGraphicTarget} from '../src/ocr-flat-label-layout.mjs';
test('retained exact word allows readable native-image target without treating pale neutral paper as foreign arrow ink',()=>{
 const saved=globalThis.ImageData;globalThis.ImageData=ImageData;
 try{const width=62,height=32,c=createCanvas(width,height),g=c.getContext('2d'),pixels=new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){const n=(y*width+x)*4,v=x>3&&x<43&&y>3&&y<25?248+(x+y)%8:255;pixels.set([v,v,v,255],n);}
  g.putImageData(new ImageData(pixels,width,height),0,0);g.font='15px Arial';g.fillStyle='#202020';g.fillText('UNIT',7,21);g.fillStyle='#d00000';g.fillRect(51,4,3,20);
  const args={pixels:g.getImageData(0,0,width,height).data,width,height,frame:[2,2,58,28],source:[4,4,45,25],words:[[4,4,45,25]]};
  const old=proveOwnedGraphicMaskForPreview(args).value,now=proveOwnedGraphicMaskForPreview({...args,paperWordFit:true}).value;
  assert.ok(old?.mode==='varied'&&now?.paperWordFit===true&&now.available.reduce((n,x)=>n+x,0)>old.available.reduce((n,x)=>n+x,0));
  const oldTarget=composeOwnedTightGraphicTarget({host:old,translation:'單元',createCanvas,current:()=>true}),target=composeOwnedTightGraphicTarget({host:now,translation:'單元',createCanvas,current:()=>true});assert.ok(oldTarget&&target&&target.size>oldTarget.size&&target.lines.join('')==='單元');const strong=p=>p.reduce((n,x,i)=>n+(i%4===0&&x<80),0);assert.ok(strong(target.pixels)>strong(oldTarget.pixels));
  const disabled=composeOwnedTightGraphicTarget({host:now,translation:'單元',createCanvas,current:()=>true,disabledControl:true});assert.ok(disabled&&disabled.lines.join('')==='單元'&&disabled.targetInk>0);assert.ok(strong(disabled.pixels)<strong(target.pixels),'disabled role never gets the prior active dark glyph');
  for(let j=0;j<now.available.length;j++)if(!now.available[j]){assert.deepEqual(target.pixels.slice(j*4,j*4+4),now.original.slice(j*4,j*4+4));assert.deepEqual(disabled.pixels.slice(j*4,j*4+4),now.original.slice(j*4,j*4+4));}
  for(let yy=4;yy<24;yy++)for(let xx=51;xx<54;xx++){const j=((yy-2)*now.w+xx-2)*4;assert.deepEqual(Array.from(target.pixels.slice(j,j+4)),[208,0,0,255]);}
 }finally{if(saved===undefined)delete globalThis.ImageData;else globalThis.ImageData=saved;}
});
