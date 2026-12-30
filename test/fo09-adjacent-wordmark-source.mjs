import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {rasterBounds,namedUprightRasterPlacements} from '../src/pdf-image-bounds.mjs';
import {bindAdjacentWordmarkArtwork} from '../src/reviewed-adjacent-wordmark.mjs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
const bytes=await readFile(process.argv[2]),p=packs.find(x=>x.id==='foamtec-09'),source=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
assert.equal(createHash('sha256').update(bytes).digest('hex'),p.rawSHA);
const task=getDocument({data:new Uint8Array(bytes),verbosity:VerbosityLevel.ERRORS});try{
 const pdf=await task.promise,page=await pdf.getPage(1),list=await page.getOperatorList(),named=namedUprightRasterPlacements(list,OPS),raster=rasterBounds(list,OPS);
 assert.equal(named.length,1);const placement=named[0],raw=await new Promise(resolve=>(placement.name.startsWith('g_')?page.commonObjs:page.objs).get(placement.name,resolve));
 assert.equal(raw.ref,'40R');let live=true;
 const req={source,page:1,placement,rawImage:raw,raster,occupied:raster,current:()=>live};
 const proof=await bindAdjacentWordmarkArtwork(req);assert.ok(proof?.current());
 assert.deepEqual(proof.rows.map(r=>r.source),p.images[0].lines);
 assert.deepEqual(proof.rows.map(r=>r.translation),p.images[0].result);
 assert.equal(await bindAdjacentWordmarkArtwork({...req,rawImage:{...raw,ref:'41R'}}),null);
 live=false;assert.equal(proof.current(),false);
 console.log(JSON.stringify({sourceSHA:p.rawSHA,operator:placement.operatorIndex,sourceReference:raw.ref,sourceReadingRows:3,sourceOnly:true,renderedPages:0,OCR:0}));
}finally{await task.destroy();}
