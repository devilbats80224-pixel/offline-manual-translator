import test from 'node:test';import assert from 'node:assert/strict';
import {selectReviewedArchiveSourceLiterals} from '../src/visual-draft-source-literals.mjs';
import {createHash} from 'node:crypto';
const hash=a=>a.repeat(64),edition=hash('a');
const frame={sourceSHA:edition,page:2,width:100,height:200,canvasWidth:200,canvasHeight:400,rotation:0,originalPNGSHA:hash('b'),pngSHA:hash('c'),rows:[{rowId:1,source:'English',translation:'譯文',boxes:[[10,20,80,40]]}]};
const size={x:0,y:0,width:100,height:200},sourcePage={ref:{objectNumber:7,generationNumber:0},getMediaBox:()=>size,getCropBox:()=>size,getRotation:()=>({angle:0}),doc:{getPageCount:()=>4,getPage:i=>i===1?sourcePage:null}};
const pin={schema:'reviewed-current-exact-archive-source-literal-v1',edition,page:2,geometry:[100,200,200,400,0],beforeSHA:frame.originalPNGSHA,afterSHA:frame.pngSHA,documentPageCount:4,sourceOnly:true,paintAuthority:false,saveAuthority:false,literals:[{sourceItemOrdinal:9,sourceItemSHA:createHash('sha256').update(JSON.stringify([9,'2',[80,5,85,15]])).digest('hex'),sourceText:'2',sourceRect:[80,5,85,15],pixelBox:[160,370,170,390],sourceCropRGBASHA:hash('e'),targetCropRGBASHA:hash('e'),changedPixels:0,sourceInk:10,targetInk:10}]};
const read=(pins=[pin],f=frame,p=sourcePage,current=()=>true)=>selectReviewedArchiveSourceLiterals({frame:f,sourcePage:p,sourceSHA:edition,current,pins});
test('exact unchanged source numeric carrier is selectable without painting or duplicating translated rows',()=>{
 assert.deepEqual(read(),[{rowId:'retained-literal:9',source:'2',translation:'2',boxes:[[160,370,170,390]]}]);
 assert.deepEqual(frame.rows,[{rowId:1,source:'English',translation:'譯文',boxes:[[10,20,80,40]]}]);
});
test('wrong source page, frame, geometry, crop, source item or overlapping row cannot create searchable original literal',()=>{
 for(const mutate of [p=>p.edition=hash('f'),p=>p.page=3,p=>p.beforeSHA=hash('f'),p=>p.afterSHA=hash('f'),p=>p.geometry[0]--,p=>p.documentPageCount++,p=>p.saveAuthority=true,p=>p.literals[0].sourceItemSHA='unknown',p=>p.literals[0].sourceText='water',p=>p.literals[0].sourceRect[0]--,p=>p.literals[0].pixelBox[0]--,p=>p.literals[0].targetCropRGBASHA=hash('f'),p=>p.literals[0].changedPixels=1,p=>p.literals[0].sourceInk=0,p=>p.literals[0].targetInk=0,p=>p.literals.push({...p.literals[0]})]){
  const p=structuredClone(pin);mutate(p);assert.deepEqual(read([p]),[]);
 }
 assert.deepEqual(read([pin,pin]),[]);assert.deepEqual(read([pin],{...frame,rows:[...frame.rows,{rowId:2,boxes:[[165,375,169,380]]}]}),[]);
 assert.deepEqual(read([pin],frame,sourcePage,()=>false),[]);
});

test('exact six independently observed current archive numeric crops and native page metadata replay without reading originals',async()=>{
 const {default:records}=await import('../src/current-reviewed-archive-source-literals.json',{with:{type:'json'}}),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}});
 const {readReviewedArchiveSourceLiterals}=await import('../src/visual-draft-source-literals.mjs'),{readEarlyBundledDraft,readBundledCompletedVisualFrame,readVerifiedInstalledVisualArchive}=await import('../src/reviewed-results-pack.mjs'),{PDFDocument}=await import('pdf-lib'),{default:mod}=await import('@pdf-lib/upng'),UPNG=mod.default??mod;
 const H=x=>createHash('sha256').update(x).digest('hex');
 const rgba=(bytes,w,h)=>{const q=UPNG.decode(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));assert.equal(q.width,w);assert.equal(q.height,h);const result=UPNG.toRGBA8(q);assert.equal(result.length,1);return new Uint8Array(result[0]);};
 const crop=(p,w,[l,t,r,b])=>{const out=new Uint8Array((r-l)*(b-t)*4);for(let y=t;y<b;y++)out.set(p.subarray((y*w+l)*4,(y*w+r)*4),(y-t)*(r-l)*4);return out;};
 assert.equal(records.length,6);assert.equal(new Set(records.map(r=>r.edition)).size,6);
 for(const record of records){
  const pack=packs.find(x=>x.rawSHA===record.edition),a=readEarlyBundledDraft({sha:record.edition,bytes:pack.rawBytes,recipe:pack.recipe}),page=record.page,body=a.body[page-1],image=a.images[page-1],f=await readBundledCompletedVisualFrame(a,page,{current:()=>true,body,image}),receipt=readVerifiedInstalledVisualArchive(f,{page,body,image});
  assert.ok(receipt?.current()&&f.current());assert.equal(H(f.before),record.beforeSHA);assert.equal(H(f.after),record.afterSHA);
  const [w,h,pw,ph,rotation]=record.geometry;assert.equal(f.width,pw);assert.equal(f.height,ph);
  const frame={page,width:w,height:h,rotation,canvasWidth:pw,canvasHeight:ph,sourceSHA:record.edition,originalPNGSHA:record.beforeSHA,pngSHA:record.afterSHA,rows:f.rows};
  // The actual original page's geometry is replayed in a synthetic object.
  // It does not authorize any arbitrary source or original PDF.
  const source=await PDFDocument.create();for(let i=0;i<record.documentPageCount;i++)source.addPage([w,h]);
  const selected=source.getPage(page-1),rows=readReviewedArchiveSourceLiterals({frame,sourcePage:selected,sourceSHA:record.edition,current:()=>true});assert.equal(rows.length,1);
  const pin=record.literals[0],src=crop(rgba(f.before,pw,ph),pw,pin.pixelBox),dst=crop(rgba(f.after,pw,ph),pw,pin.pixelBox);assert.equal(H(src),pin.sourceCropRGBASHA);assert.equal(H(dst),pin.targetCropRGBASHA);assert.deepEqual(src,dst);assert.equal(rows[0].translation,String(page));assert.ok(src.some(x=>x!==255));
  assert.deepEqual(readReviewedArchiveSourceLiterals({frame:{...frame,pngSHA:hash('f')},sourcePage:selected,sourceSHA:record.edition,current:()=>true}),[]);
 }
});
