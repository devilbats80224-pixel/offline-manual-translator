import test from 'node:test';
import assert from 'node:assert/strict';
import {sfntGlyphAdvance,projectSignedFace} from './signed-noto-tc-font.mjs';
test('projector captures child stderr and returns only a closed refusal',()=>{
 const raw='invented-private-output-marker',write=process.stderr.write,echo=[];
 process.stderr.write=function(chunk){echo.push(String(chunk));return true;};
 try{
  const refused=projectSignedFace(['-c','import sys;sys.stderr.write("'+raw+'");sys.exit(7)']);
  assert.deepEqual(refused,{ok:false,held:'projection-process'});
  const held=projectSignedFace(['-c','import sys;sys.stderr.write("signed TC face proof held: project-face\\n");sys.exit(1)']);
  assert.deepEqual(held,{ok:false,held:'projection-project-face'});
  const success=projectSignedFace(['-c','print("invented-receipt")']);assert.deepEqual(success,{ok:true,receipt:'invented-receipt\n'});
 }finally{process.stderr.write=write;}
 assert.deepEqual(echo,[]);
});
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


test('explicit signed Serif TC Regular/Bold separate exact aliases, no fallback or wrong receipt',async()=>{
 const {attestSignedNotoTc,signedFaceProjectionHeld}=await import('./signed-noto-tc-font.mjs');
 for(const s of ['package-member','installed-member','project-face','write-face','readback-face'])assert.equal(signedFaceProjectionHeld('signed TC face proof held: '+s+'\n'),'projection-'+s);
 for(const raw of ['raw path','signed TC face proof held: unknown','signed TC face proof held: project-face\nraw path',null])assert.equal(signedFaceProjectionHeld(raw),'projection-process');
 const {mkdtemp,writeFile,rm}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),path=await import('node:path');
 const dir=await mkdtemp(path.join(process.cwd(),'.signed-serif-test-'));
 try{
  const bytes=fixture(),fontPath=path.join(dir,'test.otf'),receiptPath=path.join(dir,'receipt.json');await writeFile(fontPath,bytes);
  const base={packageSHA:'7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c',faceSHA:createHash('sha256').update(bytes).digest('hex'),family:'Noto Serif CJK TC',sameTables:true};
  for(const style of ['Regular','Bold']){
   const alias='PokadotVerifiedNotoSerifTc'+(style==='Bold'?'Bold':''),prefix=style==='Bold'?'bold ':'',receipt={...base,style,weightClass:style==='Bold'?700:400};
   const releaseError=Error('controlled release failure');
   const run=async({changed={},family='Serif',fallback=false,explicitFallback=false,pixels=false,foreignAlias=false,partialRegistration=false,expectedHeld=null,expectedSides=null,observerThrows=false,releaseThrows=false,postSuccessAssertionFails=false}={})=>{
    const traces=[],details=[];
    await writeFile(receiptPath,JSON.stringify({...receipt,...changed}));
    const registered=new Set(foreignAlias?[alias]:[]),calls=[],GlobalFonts={has:s=>registered.has(s),register:(b,s)=>{assert.deepEqual(b,bytes);if(partialRegistration&&s===receipt.family)return null;registered.add(s);return s;},remove:s=>{registered.delete(s);if(releaseThrows&&s===alias)throw releaseError;}};
    const canvas=()=>({getContext:()=>({font:'',fillText(){},measureText(){calls.push(this.font);const width=(this.font.includes('serif')&&fallback||this.font.includes(alias)&&explicitFallback)?29:30.4;return {width,actualBoundingBoxRight:width};},getImageData(){return {data:new Uint8ClampedArray([this.font.includes('serif')&&pixels?1:0,0,0,255])};}})});
    try{let result;try{result=await attestSignedNotoTc({fontPath,receiptPath,target:'一',GlobalFonts,canvas,style,family,onStage:(s,detail)=>{traces.push(s);if(detail)details.push(detail);if(observerThrows)throw Error('observer');}});}catch(e){if(expectedHeld)return {held:true};throw e;}result.release();
     assert.ok(calls.includes(prefix+'32px "'+alias+'"'));assert.ok(calls.includes(prefix+'32px "Noto Serif CJK TC",serif'));assert.equal(result.receipt.family,postSuccessAssertionFails?'invented foreign family':receipt.family,'controlled post-success assertion');return result;
    }finally{assert.equal(registered.size,foreignAlias?1:0);if(expectedHeld)assert.equal(traces.at(-1),expectedHeld);
     if(expectedSides)assert.deepEqual(details,[{style,family:'Serif',glyphCount:1,explicitRequested:style==='Bold'?'explicit-bold':'explicit-regular',stackRequested:'serif-canonical',resolvedFace:'unknown',explicit:{mismatches:expectedSides[0],maxError:expectedSides[0]?1.4:0,capped:false},stack:{mismatches:expectedSides[1],maxError:expectedSides[1]?1.4:0,capped:false}}]);else assert.deepEqual(details,[]);
    }
   };
   assert.equal((await run({observerThrows:true,expectedHeld:'face-pixel-parity'})).receipt.exactStackPixels,true);
   await assert.rejects(run({releaseThrows:true,expectedHeld:'face-pixel-parity'}),e=>e===releaseError);
   await assert.rejects(run({postSuccessAssertionFails:true,expectedHeld:'face-pixel-parity'}),e=>e.code==='ERR_ASSERTION'&&e.message.includes('controlled post-success assertion'));
   for(const opts of [{changed:{family:'Noto Sans CJK TC'},expectedHeld:'face-pin'},{changed:{style:style==='Bold'?'Regular':'Bold'},expectedHeld:'face-pin'},{changed:{weightClass:style==='Bold'?400:700},expectedHeld:'face-pin'},{changed:{faceSHA:'0'.repeat(64)},expectedHeld:'face-pin'},{family:'Unknown',expectedHeld:'face-role'},{fallback:true,expectedHeld:'face-advance-parity',expectedSides:[0,1]},{explicitFallback:true,expectedHeld:'face-advance-parity',expectedSides:[1,0]},{fallback:true,explicitFallback:true,expectedHeld:'face-advance-parity',expectedSides:[1,1]},{pixels:true,expectedHeld:'face-pixel-parity'},{foreignAlias:true,expectedHeld:'face-foreign-alias'},{partialRegistration:true,expectedHeld:'face-register-family'}])assert.equal((await run(opts)).held,true);
  }
 }finally{await rm(dir,{recursive:true,force:false});}
});

test('Serif fit binds metric bytes to the returned attested face and releases every acquired handle on failure',async()=>{
 const {retainAttestedSerifFace,releaseAttestedSerifFaces}=await import('./signed-noto-tc-font.mjs'),faces=[],released=[],error=Error('first release error');
 const make=(style,throws=false)=>({receipt:{faceSHA:'a'.repeat(64),family:'Noto Serif CJK TC',style,exactMetrics:true,exactStackPixels:true},release:()=>{released.push(style);if(throws)throw error;}});
 const bytes=Uint8Array.of(1,2,3);assert.throws(()=>retainAttestedSerifFace(faces,{style:'Regular',font:make('Regular'),bytes,glyphs:['A']}));assert.equal(faces.length,1);assert.equal(faces[0].advances,null);
 assert.throws(()=>retainAttestedSerifFace(faces,{style:'Bold',font:make('Bold',true),bytes,glyphs:['B']}));assert.equal(faces.length,2);assert.throws(()=>releaseAttestedSerifFaces(faces),e=>e===error);assert.deepEqual(released,['Bold','Regular']);assert.equal(faces.length,0);releaseAttestedSerifFaces(faces);
});

test('actual signed Serif attester attempts both owned alias removals even when the first throws',async()=>{
 const {attestSignedNotoTc}=await import('./signed-noto-tc-font.mjs'),{mkdtemp,writeFile,rm}=await import('node:fs/promises'),{createHash}=await import('node:crypto'),path=await import('node:path');
 const dir=await mkdtemp(path.join(process.cwd(),'.signed-serif-release-test-'));
 try{
  const bytes=fixture(),fontPath=path.join(dir,'test.otf'),receiptPath=path.join(dir,'receipt.json'),alias='PokadotVerifiedNotoSerifTc',family='Noto Serif CJK TC',error=Error('explicit alias removal failed');
  await writeFile(fontPath,bytes);await writeFile(receiptPath,JSON.stringify({packageSHA:'7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c',faceSHA:createHash('sha256').update(bytes).digest('hex'),family,style:'Regular',weightClass:400,sameTables:true}));
  for(const drift of [false,true]){
   const registered=new Set(['Foreign']),removed=[],GlobalFonts={has:s=>registered.has(s),register:(b,s)=>{registered.add(s);return s;},remove:s=>{removed.push(s);if(s===alias)throw error;registered.delete(s);}};
   const canvas=()=>({getContext:()=>({font:'',fillText(){},measureText(){const width=drift?29:30.4;return {width,actualBoundingBoxRight:width};},getImageData:()=>({data:new Uint8ClampedArray([0,0,0,255])})})});
   if(drift)await assert.rejects(attestSignedNotoTc({fontPath,receiptPath,target:'一',GlobalFonts,canvas,family:'Serif'}),e=>e!==error);
   else{const result=await attestSignedNotoTc({fontPath,receiptPath,target:'一',GlobalFonts,canvas,family:'Serif'});assert.throws(()=>result.release(),e=>e===error);result.release();}
   assert.deepEqual(removed,[alias,family]);assert.deepEqual([...registered],['Foreign',alias]);
  }
 }finally{await rm(dir,{recursive:true,force:false});}
});
