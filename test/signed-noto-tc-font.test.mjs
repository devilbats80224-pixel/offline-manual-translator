import test from 'node:test';
import assert from 'node:assert/strict';
import {sfntGlyphAdvance} from './signed-noto-tc-font.mjs';
function fixture(glyph=1){
 const head=Buffer.alloc(54),hhea=Buffer.alloc(36),maxp=Buffer.alloc(6),hmtx=Buffer.alloc(8),cmap=Buffer.alloc(40);
 head.writeUInt16BE(1000,18);hhea.writeUInt16BE(2,34);maxp.writeUInt16BE(2,4);
 hmtx.writeUInt16BE(1000,0);hmtx.writeUInt16BE(950,4);
 cmap.writeUInt16BE(1,2);cmap.writeUInt16BE(3,4);cmap.writeUInt16BE(10,6);cmap.writeUInt32BE(12,8);
 cmap.writeUInt16BE(12,12);cmap.writeUInt32BE(28,16);cmap.writeUInt32BE(1,24);
 cmap.writeUInt32BE(0x4e00,28);cmap.writeUInt32BE(0x4e00,32);cmap.writeUInt32BE(glyph,36);
 const tables={head,hhea,maxp,hmtx,cmap},names=Object.keys(tables),out=Buffer.alloc(12+16*names.length+Object.values(tables).reduce((n,b)=>n+b.length,0));
 out.writeUInt16BE(names.length,4);let at=12+16*names.length;
 for(const [i,k] of names.entries()){const p=12+16*i,b=tables[k];out.write(k,p,'ascii');out.writeUInt32BE(at,p+8);out.writeUInt32BE(b.length,p+12);b.copy(out,at);at+=b.length;}
 return out;
}
test('exact selected cmap glyph and hmtx advance required',()=>{
 assert.equal(sfntGlyphAdvance(fixture(),'一'),.95);
 assert.equal(sfntGlyphAdvance(fixture(),'二'),null);
 assert.equal(sfntGlyphAdvance(fixture(0),'一'),null);
 assert.equal(sfntGlyphAdvance(fixture(9),'一'),null);
 assert.equal(sfntGlyphAdvance(Buffer.alloc(3),'一'),null);
});
