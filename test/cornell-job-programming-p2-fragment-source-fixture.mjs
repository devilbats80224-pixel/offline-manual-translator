// Verify the actual public Cornell screenshot without full-page rendering or OCR.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {namedUprightRasterPlacements} from '../src/pdf-image-bounds.mjs';
import {prepareExactGraphicFragmentLease,validateExactGraphicFragmentAsset} from '../src/exact-graphic-fragment-intake.mjs';
import claims from '../src/public-graphic-fragment-catalog.json' with {type:'json'};
import {projectCurrentSourceScreenToolbar} from '../src/current-source-screen-toolbar.mjs';
import pack from '../src/public-draft-result-pack.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
export async function verifyCornellConfigurationSource(source){
 const edition=H(source);
 assert.equal(edition,'4f74d88ed8030adbb936d67c044069529dcc050c03f96acb92bef320d00b4e5f');
 const prior=pack.find(x=>x.rawSHA===edition),expected=[[1,12,17],[2,15,22],[3,9,10],[5,5,11],[6,1,8],[7,4,13],[8,1,8],[12,11,21],[13,10,16],[14,13,18]],results=[];
 const task=getDocument({data:new Uint8Array(source),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 try{
  const doc=await task.promise;
  for(const [page,groups,fragments] of expected){
   const selected=claims.filter(x=>x.edition===edition&&x.page===page);assert.ok(selected.length);
   const section=structuredClone(projectCurrentSourceScreenToolbar(prior)[page-1]),originalPage=await doc.getPage(page),operatorList=await originalPage.getOperatorList(),owners=namedUprightRasterPlacements(operatorList,OPS);
   assert.equal(owners.length,selected.length);
   const artwork={read:(pool,name)=>new Promise(resolve=>pool.get(name,resolve))};
   for(const claim of selected){
    const owner=owners.find(o=>o.operatorIndex===claim.operatorIndex);
    assert.ok(owner);const image=await artwork.read(owner.name.startsWith('g_')?originalPage.commonObjs:originalPage.objs,owner.name);
    assert.equal(image.data.length,claim.width*claim.height*3);const pixels=new Uint8Array(claim.width*claim.height*4);
    for(let i=0,j=0;i<image.data.length;i+=3,j+=4){pixels.set(image.data.subarray(i,i+3),j);pixels[j+3]=255;}
    assert.equal(H(pixels),claim.rawImageSHA);assert.equal(await validateExactGraphicFragmentAsset(claim,section,pixels),true);
    const changed=pixels.slice();changed[0]^=1;assert.equal(await validateExactGraphicFragmentAsset(claim,section,changed),false);
   }
   const args={edition,page,originalPage,operatorList,OPS,artwork,section,current:()=>true},lease=await prepareExactGraphicFragmentLease(args);
   assert.ok(lease?.current());assert.equal(lease.rows.length,fragments);assert.equal(selected.reduce((n,c)=>n+c.groups.length,0),groups);assert.equal(lease.paintAuthority,false);assert.equal(lease.saveAuthority,false);
   if(page===2){const toolbar=lease.rows.filter(r=>r.ordinal===1);assert.equal(toolbar.length,6);assert.deepEqual(toolbar.filter(r=>r.controlRole==='disabled-stippled').map(r=>r.source),['Stop']);assert.ok(toolbar.every(r=>r.words.length===1));
    const drift=structuredClone(section),held=selected[0].groups.find(g=>g.ordinal!==1);drift.result[held.ordinal]+='修改';
    const partial=await prepareExactGraphicFragmentLease({...args,section:drift});
    assert.ok(partial?.current());assert.equal(partial.rows.length,fragments-held.fragments.length);
    assert.ok(partial.rows.every(r=>r.ordinal!==held.ordinal));assert.ok(partial.rows.filter(r=>r.ordinal===1).every(r=>r.neighbors.length>=fragments-1));
   }
   if(selected.length>1){
    assert.equal(new Set(lease.rows.map(r=>JSON.stringify(r.figure))).size,2);
    const withheld=owners.find(o=>o.operatorIndex===selected[1].operatorIndex);
    const partial=await prepareExactGraphicFragmentLease({...args,artwork:{read:(pool,name)=>name===withheld.name?null:artwork.read(pool,name)}});
    assert.ok(partial?.current());assert.equal(partial.rows.length,selected[0].groups.flatMap(g=>g.fragments).length);
    assert.ok(partial.rows.every(r=>r.neighbors.some(n=>JSON.stringify(n)===JSON.stringify(withheld.anchor))));
   }
   const ordinal=selected[0].groups[0].ordinal,original=section.result[ordinal];section.result[ordinal]+='錯誤';assert.equal(lease.current(),false);section.result[ordinal]=original;assert.equal(lease.current(),false);
   assert.equal(await prepareExactGraphicFragmentLease({...args,edition:'0'.repeat(64)}),null);
   results.push({page,groups,fragments});originalPage.cleanup();
  }
  return {edition,results,sourceOnly:true,paintAuthority:false,saveAuthority:false};
 }finally{await task.destroy();}
}
if(process.argv[2])console.log(JSON.stringify(await verifyCornellConfigurationSource(await readFile(process.argv[2]))));
