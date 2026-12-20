import test from 'node:test';
import assert from 'node:assert/strict';
import {pdfNativeBoundSkuInkSplit} from '../src/pdf-style.mjs';
const run={text:'ZX3895 Sponge',x:70,w:87};
const proof={code:'ZX3895',baseY:80,provenCombined:true,knockoutPad:1,mark:{pathIndex:3,ink:'#0070c0',box:[70,78,108,79],boundSku:{code:'ZX3895',baseY:80}}};
test('only a unique exact native knockout-proved SKU prefix owns a separate ink strip',()=>{
 assert.deepEqual(pdfNativeBoundSkuInkSplit(run,80,[proof]),{code:'ZX3895',tail:'Sponge',split:108,ink:'#0070c0'});
});
test('do not borrow color from changed part, run, baseline or mark, or from unresolved/removable-only marks',()=>{
 for(const [r,y,m] of [
  [{...run,text:'ZX3895-2 Sponge'},80,[proof]],
  [{...run,text:'Other ZX3895 Sponge'},80,[proof]],
  [{...run,text:'ZX3895 15 Sponge'},80,[proof]],
  [{...run,text:'ZX3895 Swab'},80,[proof]],
  [{...run,text:'ZX3895 Sponge or Wipe'},80,[proof]],
  [run,81,[proof]], [run,80,[proof,proof]], [run,80,[{...proof,knockoutPad:null}]],
  [run,80,[{...proof,mark:{...proof.mark,box:[72,78,110,79]}}]],
  [run,80,[{...proof,mark:{...proof.mark,box:[70,78,158,79]}}]],
  [run,80,[{...proof,mark:{...proof.mark,pathIndex:null}}]],
  [run,80,[{...proof,mark:{...proof.mark,boundSku:{...proof.mark.boundSku,code:'ZX3894'}}}]],
 ]) assert.equal(pdfNativeBoundSkuInkSplit(r,y,m),null);
});
