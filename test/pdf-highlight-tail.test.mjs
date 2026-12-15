import test from 'node:test';
import assert from 'node:assert/strict';
import * as style from '../src/pdf-style.mjs';
const yellow={ink:'#ffff00',box:[234,232.56,501.78,247.02]};
test('shorten the old yellow tail without erasing a diagram mark next to the translated text',()=>{
 const foreignRight=380.67;
 const candidate=style.pdfClearHighlightTail?.(yellow,378.08,m=>m.box[0]-.2>foreignRight);
 assert.ok(candidate,'proved-safe right tail should still be correctable');
 assert.ok(candidate.box[0]>foreignRight+.2&&candidate.box[0]<385);
 assert.deepEqual(candidate.box.slice(1),yellow.box.slice(1));
 assert.equal(candidate.ink,yellow.ink);
});
test('keep original geometry when all candidate tails contain graphics or the translation reaches the end',()=>{
 assert.equal(style.pdfClearHighlightTail?.(yellow,378,()=>false),null);
 assert.equal(style.pdfClearHighlightTail?.(yellow,499,()=>true),null);
});
