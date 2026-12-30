// Source-only actual publisher originals; never render a page or OCR.
import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {join} from 'node:path';import {createHash} from 'node:crypto';
import {PDFDocument,PDFName} from 'pdf-lib';
import {bindAdjacentWordmarkArtwork} from '../src/reviewed-adjacent-wordmark.mjs';
import catalogue from '../src/public-embedded-image-draft-catalog.json' with {type:'json'};
const base=process.argv[2];assert.ok(base,'exact public source directory required');
const ids=[['foamtec-02',518,252,56,'37e3126ad9bf1930b0c04cae43a51843214d2baf06318354577f169f0e8ddfdf'],['foamtec-03',353,173,794,'75ffb9e24862ab61d3fa01c21b4549c8fcb50a097f19a0380807ddb155d3bcdb'],['foamtec-05',614,154,56,'019e4512b8044741dfb1f0d8999ffa47664db0f4a748e119ace2a4e44de22860'],
 ['foamtec-01',407,200,676,'2375083be9efa509b88b35687f02b94ad0afc9d722980393f8c33283cef14f89'],['foamtec-17',472,229,581,'f67779182349903d245684b580ab34b03baebbcb4bdace0771d0367852abcc1c'],['foamtec-19',353,174,93,'03a469a5e4a26eb175d89ae7418ed0801656313c1fd995ff4e7a7696683b6831'],['foamtec-21',469,230,117,'6338531a4770d71143028c9949ad8b96e1c84671a62ed264b3b15a83ce2f2cb6'],['foamtec-22',497,242,77,'69180eb40da38f4dd8a72a6f5190f950211ca16fe5d7c22fed31d6f2ef6e02f7'],
 ['foamtec-23',518,252,93,'37e3126ad9bf1930b0c04cae43a51843214d2baf06318354577f169f0e8ddfdf'],['foamtec-28',518,252,63,'37e3126ad9bf1930b0c04cae43a51843214d2baf06318354577f169f0e8ddfdf'],['foamtec-34',518,252,93,'37e3126ad9bf1930b0c04cae43a51843214d2baf06318354577f169f0e8ddfdf']];
const hash=b=>createHash('sha256').update(b).digest('hex'),N=PDFName.of;
for(const [id,width,height,ref,rawSHA] of ids){
 const bytes=await readFile(join(base,id+'.pdf')),source=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),edition=hash(bytes),cat=catalogue.pages.find(p=>p.id===id&&p.edition===edition&&p.page===1);assert.ok(cat);
 const original=await PDFDocument.load(source,{updateMetadata:false}),parent=original.getPage(0).node.Resources().lookup(N('XObject')),key=parent.keys().find(k=>String(parent.get(k))===ref+' 0 R');assert.ok(key);
 assert.equal(hash(parent.lookup(key).getContents()),rawSHA);
 const owner=cat.sourceOwners.find(o=>o.key.startsWith('rgba:'+width+'x'+height+':')),raster=cat.sourceOwners.map(o=>o.box);
 assert.ok(owner);let live=true;const req={source,page:1,placement:{anchor:owner.box,width,height,operatorIndex:owner.operatorIndex},rawImage:{width,height,ref:ref+'R'},raster,occupied:raster,current:()=>live};
 const proof=await bindAdjacentWordmarkArtwork(req);assert.ok(proof?.current());assert.deepEqual(proof.rows.map(r=>r.translation),['豐美國際','Wilshire 污染管制部','清潔關鍵表面']);assert.equal(await bindAdjacentWordmarkArtwork({...req,rawImage:{...req.rawImage,ref:(ref+1)+'R'}}),null);live=false;assert.equal(proof.current(),false);
 console.log(id,edition.slice(0,8),rawSHA,owner.operatorIndex,'exact original artwork, page render=0/OCR=0');
}
