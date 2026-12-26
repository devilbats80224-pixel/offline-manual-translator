// Test/build-time only: exact, unhinted Type2 path extraction from the
// signed SFNT. The pinned PDF.js parser supplies the existing CFF interpreter;
// a lossless integer recorder avoids host-native hinting and float16 paths.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {sfntGlyphIdentity} from './signed-noto-tc-font.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),req=createRequire(import.meta.url),workerSHA='8336aabf764cb08c818555a2fd2545e4fed10837146de927564875c93b3c4f83';
export const rawCffParserSHA=workerSHA;
let parser;
async function rawParser(){
 if(!parser)parser=(async()=>{
  const bytes=await readFile(req.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs'));
  assert.equal(H(bytes),workerSHA,'exact pinned PDF.js CFF implementation');
  const src=Buffer.concat([bytes,Buffer.from('\nexport {CFFParser,Stream,Type2Compiled,parseCmap,lookupCmap,DrawOPS,compileCharString};\n')]);
  const prior=Object.getOwnPropertyDescriptor(globalThis,'pdfjsWorker');
  try{return await import('data:text/javascript;base64,'+src.toString('base64'));}catch{throw Error('pinned CFF parser load failed');}
  finally{if(prior)Object.defineProperty(globalThis,'pdfjsWorker',prior);else delete globalThis.pdfjsWorker;}
 })();
 return parser;
}
function tables(font){
 assert.ok(Buffer.isBuffer(font)&&font.length<=32*1024*1024&&font.toString('ascii',0,4)==='OTTO');
 const count=font.readUInt16BE(4),out=new Map();assert.ok(count>=1&&count<=128);
 for(let i=0;i<count;i++){const p=12+16*i,k=font.toString('ascii',p,p+4),o=font.readUInt32BE(p+8),n=font.readUInt32BE(p+12);assert.ok(!out.has(k)&&o+n<=font.length);out.set(k,{offset:o,length:n,bytes:font.subarray(o,o+n)});}
 for(const k of ['CFF ','head','cmap','maxp','hmtx','hhea'])assert.ok(out.has(k));return out;
}
function decimal(n,d){
 assert.ok(d>0n);const sign=n<0n?'-':'';if(n<0n)n=-n;
 let text=sign+String(n/d),r=n%d;if(!r)return text;
 text+='.';for(let i=0;i<24&&r;i++){r*=10n;text+=String(r/d);r%=d;}assert.equal(r,0n,'nonterminating glyph coordinate');return text;
}
const expectedArity=[2,2,6,4,0];
function vectorRecorder(ops,basis,units){
 assert.ok(Number.isSafeInteger(units)&&units>0&&[basis.x,basis.y,basis.size].every(Number.isSafeInteger)&&basis.size>0);
 const out=[],stack=[];let tx=0,ty=0,started=false,drew=false,count=0;
 const coordinate=(v,axis)=>{const q=(v+(axis?ty:tx))*65536;assert.ok(Number.isSafeInteger(q)&&Math.abs(q)<1e12);const d=65536n*BigInt(units),n=BigInt(axis?basis.y:basis.x)*d+BigInt(q)*BigInt(axis?-basis.size:basis.size);return decimal(n,d);};
 const close=()=>{if(started){assert.ok(drew,'empty contour');out.push('Z');started=false;drew=false;}};
 return {add(op,args){
  assert.ok(++count<=512&&[ops.moveTo,ops.lineTo,ops.curveTo].includes(op)&&Array.isArray(args)&&args.length===expectedArity[op]);
  if(op===ops.moveTo){close();started=true;}else {assert.ok(started);drew=true;}
  out.push(op===ops.moveTo?'M':op===ops.lineTo?'L':'C',...args.map((n,i)=>coordinate(n,i%2)));
 },save(){assert.ok(stack.length<8);stack.push([tx,ty]);},translate(x,y){assert.ok(stack.length&&Number.isFinite(x)&&Number.isFinite(y));tx+=x;ty+=y;},restore(){assert.ok(stack.length);[tx,ty]=stack.pop();},finish(){close();assert.equal(stack.length,0);assert.equal(tx,0);assert.equal(ty,0);const path=out.join(' ');assert.ok(path.length<=16384);return path;}};
}
// Deterministic source contour primitive available for synthetic regression.
export async function rawType2TestOutline(code,basis={x:20,y:100,size:100},units=1000){
 const {DrawOPS,compileCharString}=await rawParser(),r=vectorRecorder(DrawOPS,basis,units);
 compileCharString(new Uint8Array(code),r,{subrs:[],gsubrs:[],isCFFCIDFont:false},1);return r.finish();
}
export async function rawCffOutlines(font,glyphs,basis={x:20,y:100,size:100}){
 const {CFFParser,Stream,Type2Compiled,parseCmap,lookupCmap,DrawOPS}=await rawParser(),ts=tables(font),units=ts.get('head').bytes.readUInt16BE(18),matrix=[1/units,0,0,1/units,0,0],properties={};
 const raw=ts.get('CFF ').bytes,cff=new CFFParser(new Stream(new Uint8Array(raw)),properties,false).parse();
 assert.deepEqual(properties.fontMatrix,matrix,'CFF top font matrix must match SFNT units');assert.equal(cff.charStrings.count,ts.get('maxp').bytes.readUInt16BE(4));
 const cmapTable=ts.get('cmap'),all=new Uint8Array(font),cmap=parseCmap(all,cmapTable.offset,cmapTable.offset+cmapTable.length);
 const compiled=new Type2Compiled({glyphs:cff.charStrings.objects,subrs:cff.topDict.privateDict?.subrsIndex?.objects,gsubrs:cff.globalSubrIndex?.objects,isCFFCIDFont:cff.isCIDFont,fdSelect:cff.fdSelect,fdArray:cff.fdArray},cmap,matrix);
 return glyphs.map(glyph=>{const identity=sfntGlyphIdentity(font,glyph);assert.ok(identity&&identity.glyphId>0);assert.equal(lookupCmap(cmap,glyph).glyphId,identity.glyphId);
  if(cff.isCIDFont){const fd=cff.fdArray[cff.fdSelect.getFDIndex(identity.glyphId)];assert.ok(fd);if(fd.hasName('FontMatrix'))assert.deepEqual(fd.getByName('FontMatrix'),[1,0,0,1,0,0],'unexpected per-glyph font matrix');}
  const rawGlyph=compiled.glyphs[identity.glyphId];assert.ok(rawGlyph?.length);
  const recorder=vectorRecorder(DrawOPS,basis,units);compiled.compileGlyphImpl(rawGlyph,recorder,identity.glyphId);
  const path=recorder.finish();assert.equal(path.length===0,glyph===' ');return {glyph,advance:identity.advance,pathSHA:H(path),path};
 });
}
