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

// Exercise actual attestation entrypoint with a controlled SFNT/font adapter.
// For bold, the regular alias deliberately has different advances: the
// original erroneous explicit alias is RED, correct bold alias is GREEN.
test('selected signed Bold uses its own explicit variant alias and actual stack without relaxing advance parity',async()=>{
 const {attestSignedNotoTc}=await import('./signed-noto-tc-font.mjs');
 const {mkdtemp,writeFile,rm}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),path=await import('node:path');
 const dir=await mkdtemp(path.join(process.cwd(),'.signed-font-adapter-test-'));
 try{
  const bytes=fixture(),fontPath=path.join(dir,'test.otf'),receiptPath=path.join(dir,'receipt.json');
  await writeFile(fontPath,bytes);await writeFile(receiptPath,JSON.stringify({packageSHA:'7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c',faceSHA:createHash('sha256').update(bytes).digest('hex'),family:'Noto Sans CJK TC',style:'Bold',weightClass:700,sameTables:true}));
  const run=async({stackDrift=0,explicitDrift=0}={})=>{
   const registered=new Set(),calls=[],GlobalFonts={has:s=>registered.has(s),register:(b,s)=>{registered.add(s);return s;},remove:s=>registered.delete(s)};
   const canvas=()=>({getContext:()=>({font:'',fillText(){},measureText(){calls.push(this.font);const width=this.font.includes('"PokadotVerifiedNotoTcBold"')?30.4+explicitDrift:this.font.includes('"PokadotVerifiedNotoTc"')?26:30.4+stackDrift;return {width,actualBoundingBoxRight:width};},getImageData:()=>({data:new Uint8ClampedArray([0,0,0,255])})})});
   const result=await attestSignedNotoTc({fontPath,receiptPath,target:'一',GlobalFonts,canvas,style:'Bold'});result.release();
   assert.ok(calls.some(s=>s==='bold 32px "PokadotVerifiedNotoTcBold"'));assert.ok(calls.some(s=>s.startsWith('bold 32px "PingFang TC"')));assert.equal(registered.size,0);return result;
  };
  assert.equal((await run()).receipt.exactMetrics,true);
  await assert.rejects(run({stackDrift:.031}));
  await assert.rejects(run({explicitDrift:.031}));
 }finally{await rm(dir,{recursive:true,force:false});}
});
