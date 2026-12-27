// Hosted diagnostic only. Verify exact selected face and per-glyph advances
// from its SFNT tables, not just the presence of another system CJK family.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const H=b=>createHash('sha256').update(b).digest('hex');
const variants=Object.freeze({
 Sans:Object.freeze({family:'Noto Sans CJK TC',alias:'PokadotVerifiedNotoTc',stack:'"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif'}),
 Serif:Object.freeze({family:'Noto Serif CJK TC',alias:'PokadotVerifiedNotoSerifTc',stack:'"Noto Serif CJK TC",serif'})
});
import {sfntGlyphIdentity,sfntGlyphAdvance} from './sfnt-glyph-advance.mjs';
export {sfntGlyphIdentity,sfntGlyphAdvance};
const projectionStages=new Set(['package-member','installed-member','project-face','write-face','readback-face']);
export function signedFaceProjectionHeld(stderr){
 const s=typeof stderr==='string'?stderr:Buffer.isBuffer(stderr)?stderr.toString('utf8'):'';
 const m=/^signed TC face proof held: ([a-z-]+)\r?\n?$/u.exec(s);return m&&projectionStages.has(m[1])?'projection-'+m[1]:'projection-process';
}
// Explicit pipes suppress execFileSync's automatic stderr echo. Never expose
// the raw child error or its stdout/stderr on refusal.
export function projectSignedFace(args){
 try{return {ok:true,receipt:execFileSync('python3',args,{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe'],maxBuffer:1024*1024})};}
 catch(e){return {ok:false,held:signedFaceProjectionHeld(e?.stderr)};}
}
export async function attestSignedNotoTc({fontPath,receiptPath,target,GlobalFonts,canvas,style='Regular',family:familyKey='Sans',onStage}){
 const observe=(stage,detail)=>{try{onStage?.(stage,detail);}catch{}};
 observe('face-role');
 assert.ok(style==='Regular'||style==='Bold');
 assert.ok(familyKey==='Sans'||familyKey==='Serif');
 const {family,alias,stack}=variants[familyKey];
 const variantAlias=style==='Bold'?alias+'Bold':alias,fontPrefix=style==='Bold'?'bold ':'';

 observe('face-read');const bytes=await readFile(fontPath),receipt=JSON.parse(await readFile(receiptPath,'utf8'));
 observe('face-pin');assert.equal(receipt.packageSHA,'7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c');
 assert.equal(receipt.faceSHA,H(bytes));assert.equal(receipt.family,family);assert.equal(receipt.style,style);if(familyKey==='Serif'||style==='Bold')assert.equal(receipt.weightClass,style==='Bold'?700:400);assert.equal(receipt.sameTables,true);
 observe('face-foreign-alias');assert.ok(!GlobalFonts.has('PingFang TC')&&!GlobalFonts.has('Microsoft JhengHei'));
 if(familyKey==='Serif')assert.ok(!GlobalFonts.has(variantAlias),'foreign explicit serif alias');
 let a,b;
 const release=()=>{const owned=[...new Set([a,b].filter(Boolean))];a=b=null;let first=null;for(const handle of owned){try{GlobalFonts.remove(handle);}catch(e){first??=e;}}if(first)throw first;};
 try{
  observe('face-register-explicit');a=GlobalFonts.register(bytes,variantAlias);assert.ok(a&&GlobalFonts.has(variantAlias));
  observe('face-register-family');b=GlobalFonts.register(bytes,family);assert.ok(b&&GlobalFonts.has(family));
  observe('face-sfnt-advance');const expected=Array.from(target,ch=>sfntGlyphAdvance(bytes,ch));assert.ok(expected.every(x=>Number.isFinite(x)&&x>0));
  const capture=f=>{
   const c=canvas(512,64),g=c.getContext('2d');g.font=fontPrefix+'32px '+f;g.fillStyle='#000';g.textBaseline='alphabetic';
   const advances=Array.from(target,ch=>g.measureText(ch).width),m=g.measureText(target);g.fillText(target,4,48);
   return {advances,width:m.width,right:m.actualBoundingBoxRight,pixels:g.getImageData(0,0,512,64).data};
  };
  observe('face-canvas-explicit');const explicit=capture('"'+variantAlias+'"');observe('face-canvas-stack');const actual=capture(stack);
  const metricStats=values=>{
   const errors=expected.map((v,i)=>Math.abs(values[i]-32*v));
   return {mismatches:errors.filter(v=>!Number.isFinite(v)||v>=.03).length,maxError:errors.every(Number.isFinite)?Math.max(...errors):null};
  };
  observe('face-advance-parity');const explicitStats=metricStats(explicit.advances),stackStats=metricStats(actual.advances);
  // This reports the requested routes, never a guessed resolved font. Reuse
  // already measured aggregate stats; no glyph, text, bytes, path or pixels.
  if(explicitStats.mismatches||stackStats.mismatches){
   const bounded=s=>Object.freeze({mismatches:s.mismatches,maxError:typeof s.maxError==='number'&&Number.isFinite(s.maxError)?Math.round(Math.min(4096,s.maxError)*1000000)/1000000:null,capped:typeof s.maxError==='number'&&s.maxError>4096});
   if(expected.length<=4096)observe('face-advance-parity',Object.freeze({style,family:familyKey,glyphCount:expected.length,explicitRequested:style==='Bold'?'explicit-bold':'explicit-regular',stackRequested:familyKey==='Serif'?'serif-canonical':'sans-canonical',resolvedFace:'unknown',explicit:bounded(explicitStats),stack:bounded(stackStats)}));
  }
  assert.ok(expected.every((v,i)=>Math.abs(explicit.advances[i]-32*v)<.03&&Math.abs(actual.advances[i]-32*v)<.03),
   JSON.stringify({stage:'signed-tc-advance-parity',style,glyphCount:expected.length,explicit:explicitStats,stack:stackStats,threshold:.03}));
  observe('face-metric-parity');assert.deepEqual(explicit.advances,actual.advances);assert.equal(explicit.width,actual.width);assert.equal(explicit.right,actual.right);
  observe('face-pixel-parity');assert.ok(explicit.pixels.some((v,i)=>i%4===3&&v>0));assert.ok(explicit.pixels.every((v,i)=>v===actual.pixels[i]));
  return {receipt:{faceSHA:receipt.faceSHA,collectionSHA:receipt.collectionSHA,faceIndex:receipt.faceIndex,family,style,selectedGlyphs:expected.length,exactMetrics:true,exactStackPixels:true},release};
 }catch(e){try{release();}catch{/* preserve the original attestation failure after both removals were attempted */}throw e;}
}

// Register custody of a newly returned attestation before any subsequent
// assertion can throw. The metric bytes must independently match that exact
// attested face (the attester reads its own file), not merely the same path.
export function retainAttestedSerifFace(faces,{style,font,bytes,glyphs}){
 const record={style,font,advances:null};faces.push(record);
 assert.equal(H(bytes),font.receipt.faceSHA);assert.equal(font.receipt.family,'Noto Serif CJK TC');assert.equal(font.receipt.style,style);assert.equal(font.receipt.exactMetrics,true);assert.equal(font.receipt.exactStackPixels,true);
 const advances=new Map(glyphs.map(ch=>[ch,sfntGlyphAdvance(bytes,ch)]));assert.ok([...advances.values()].every(v=>Number.isFinite(v)&&v>0));record.advances=advances;return record;
}
export function releaseAttestedSerifFaces(faces){
 let first=null;
 while(faces.length){const f=faces.pop();try{f.font.release();}catch(e){first??=e;}}
 if(first)throw first;
}
