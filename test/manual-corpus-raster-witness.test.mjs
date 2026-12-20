import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {PDFDocument,StandardFonts,rgb} from 'pdf-lib';
import {createCanvas} from '@napi-rs/canvas';
import {openManualPdf,manualCropSha,pageGeometry,renderReopenedPage} from '../scripts/manual-corpus-pixels.mjs';
const sha=b=>createHash('sha256').update(b).digest('hex');
const build='a'.repeat(40), id='synthetic-mixed', geometryBox=[0,0,612,792];
const native='Close the hatch.', figure='DO NOT OPEN THE RED COVER';
const bodyRect=[50,640,350,730], figureRect=[50,440,452,496];
const bodyEn={text:native,box:[57,691,220,721],confidence:0.99};
const bodyZh={text:'關上艙蓋。',box:[57,688,167,717],confidence:0.99};
const figureEn={text:figure,box:[55,449,450,489],confidence:0.99};
const figureZh={text:'請勿打開紅色外蓋。',box:[56,449,275,489],confidence:0.99};
const defs=[
 {id:'native-1',source:native,approvedReading:bodyZh.text,region:'body',rect:bodyRect},
 {id:'raster-1',source:figure,approvedReading:figureZh.text,region:'image',rect:figureRect},
];
const cli=resolve('scripts/verify-manual-corpus.mjs');
test('private raster witness prevents an unlisted mixed image label and visibly retained original English from passing CLI',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'manual-raster-gate-'));
 const out=join(dir,'assets');await mkdir(out);
 const scanRect=r=>[r[0]-8,r[1]-10,r[2]+8,r[3]+10];
 const zhBody=await readFile(new URL('./fixtures/manual-readback/native.png',import.meta.url));
 const zhFigure=await readFile(new URL('./fixtures/manual-readback/raster.png',import.meta.url));
 const c=createCanvas(780,90),g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.fillStyle='#111';g.font='39px sans-serif';g.fillText(figure,4,59);
 const enFigure=c.toBuffer('image/png');
 const files=[];
 try{
  async function specimen(which){
   const pdf=await PDFDocument.create(),p=pdf.addPage([612,792]),font=await pdf.embedFont(StandardFonts.Helvetica);
   const originalRetained=which==='retained'||which==='retinted';
   if(which==='source'||originalRetained){
    const shade=which==='retinted'?.39:.065;
    p.drawText(native,{x:60,y:697,size:20,font,color:rgb(shade,shade,shade)});
   }
   if(which!=='source'){
    const img=await pdf.embedPng(zhBody);
    p.drawImage(img,{x:58,y:originalRetained?651:687,width:130,height:29});
   }
   const img=await pdf.embedPng(which==='source'||which==='omitted'?enFigure:zhFigure);
   p.drawImage(img,{x:58,y:448,width:390,height:45});
   const bytes=Buffer.from(await pdf.save()), digest=sha(bytes);
   const file=openManualPdf(bytes);files.push(file);
   const page=await (await file.promise).getPage(1);
   const screen=await renderReopenedPage(page,page), png=screen.toBuffer('image/png');
   await writeFile(join(out,digest+'.pdf'),bytes);await writeFile(join(out,sha(png)+'.png'),png);
   return {page,screen,digest,png:sha(png)};
  }
  const src=await specimen('source'), omitted=await specimen('omitted'), retained=await specimen('retained'), retinted=await specimen('retinted'), good=await specimen('good');
  const geom=pageGeometry(src.page);
  const crop=(x,box)=>manualCropSha(x.screen,src.page,box);
  assert.equal(crop(src,figureRect),crop(omitted,figureRect));
  assert.equal(crop(src,[55,693,220,726]),crop(retained,[55,693,220,726]));
  assert.notEqual(crop(src,bodyRect),crop(retained,bodyRect));
  assert.notEqual(crop(src,[55,693,220,726]),crop(retinted,[55,693,220,726]));
  assert.deepEqual((await src.page.getTextContent()).items.map(x=>x.str),[native]);
  const sources=[{...bodyEn,id:'box-1',area:'page-text',owner:'native-1',state:'text'}, {...figureEn,id:'box-2',area:'page-text',owner:'raster-1',state:'text'}];
  const file=async(name,value)=>{
   const p=join(dir,name),b=Buffer.from(JSON.stringify(value));await writeFile(p,b);return {p,sha:sha(b)};
  };
  const catalog=await file('catalog',{cases:[{id,sourceSha:src.digest,pages:1}]});
  async function run(x, selected, {witnessMutate=()=>{},noWitness=false}={}){
   const surfaces=['translator','sop','export'];
   const slots=selected.map(i=>{const d=defs[i];return {...d,type:'translate',sourceCropSha:crop(src,d.rect),visibleCropSha:Object.fromEntries(surfaces.map(s=>[s,crop(x,d.rect)]))};});
   const rows=selected.map(i=>{const d=defs[i];return {id:d.id,page:1,reviewer:'proof-reviewer',reading:{text:d.approvedReading,verified:true},visible:surfaces.map(surface=>({surface,text:d.approvedReading,artifact:surface==='export'?x.digest:x.png,inPlace:true,clipped:false,reopened:true}))};});
   const inventory=await file('inventory',{translator:'implementation',inventoryReviewer:'source-auditor',documents:[{id,sourceSha:src.digest,inventory:[{page:1,geometry:geom,slots,regions:{body:'checked',image:slots.length===2?'checked':'none',table:'none'}}]}]});
   const proof=await file('proof',{build,documents:[{id,sourceSha:src.digest,rows}]});
   const p={page:1,geometry:geom,state:'reviewed',
    source:{artifact:src.digest,rasterSha:crop(src,geometryBox),scanBox:geometryBox,reviewer:'source-auditor',areas:[{id:'page-text',box:geometryBox,state:'reviewed-text'}],lines:structuredClone(sources)},
    outputs:rows.flatMap(row=>row.visible.map(v=>({surface:v.surface,slot:row.id,artifact:v.artifact,
      reviewer:'readback-reviewer',state:'reviewed',
      scanBox:scanRect(slots.find(s=>s.id===row.id).rect),scanSha:crop(x,scanRect(slots.find(s=>s.id===row.id).rect)),
      lines:row.id==='raster-1'?[figureZh]:(x===retained||x===retinted)?[bodyEn,{...bodyZh,box:[57,651,177,680]}]:[bodyZh]})))};
   const w={schema:1,build,reader:{engine:'synthetic-fixture',configSHA:'b'.repeat(64),languages:['zh-Hant','en-US']},documents:[{id,sourceSha:src.digest,pages:[p]}]};
   witnessMutate(w);
   const witness=await file('witness',w);
   const approval=await file('approval',{catalogSHA:catalog.sha,inventorySHA:inventory.sha,proofSHA:proof.sha,
    ...(noWitness?{}:{rasterWitnessSHA:witness.sha}),
    build,translator:'implementation',inventoryReviewer:'source-auditor',
    outputReviewers:['proof-reviewer'],readbackReviewers:['readback-reviewer']});
   const run=spawnSync(process.execPath,[cli,catalog.p,inventory.p,proof.p,approval.p,approval.sha,out,...(noWitness?[]:[witness.p])],{encoding:'utf8'});
   assert.equal(run.signal,null);assert.ok(run.stdout,run.stderr);
   const result=JSON.parse(run.stdout);assert.ok(!run.stdout.includes(figure)&&!run.stdout.includes(bodyZh.text));
   return {exit:run.status,...result};
  }
  const checks=[
   [await run(omitted,[0]),'source-raster-unowned'],
   [await run(retained,[0,1]),'visible-source-residual'],
   [await run(retinted,[0,1]),'visible-source-residual'],
   [await run(retained,[0,1],{witnessMutate:w=>{for(const x of w.documents[0].pages[0].outputs)if(x.slot==='native-1')x.lines=[{...bodyZh,box:[57,651,177,680]}];}}),'visible-source-residual'],
   [await run(good,[0,1],{witnessMutate:w=>w.documents[0].pages[0].source.areas[0].box=[0,500,612,792]}),'source-raster-unverified'],
   [await run(good,[0,1],{noWitness:true}),'source-raster-unverified'],
   [await run(good,[0,1],{witnessMutate:w=>w.documents[0].pages[0].source.lines[1].state='uncertain'}),'source-raster-unverified'],
   [await run(good,[0,1],{witnessMutate:w=>w.documents[0].pages[0].outputs[0].lines=[]}),'visible-target-unverified'],
   [await run(good,[0,1],{witnessMutate:w=>w.documents[0].pages[0].outputs[0].artifact='e'.repeat(64)}),'visible-readback-unverified'],
  ];
  for(const [result,reason] of checks){assert.equal(result.exit,1,JSON.stringify(result));assert.ok(result.failures.some(f=>f.code===reason),JSON.stringify(result));}
  const accepted=await run(good,[0,1]);assert.equal(accepted.exit,0,JSON.stringify(accepted));assert.equal(accepted.rows,2);
 }finally{await Promise.allSettled(files.map(x=>x.destroy()));await rm(dir,{recursive:true,force:true});}
});

test('typed stock code and units survive grouped source and output; a split or uncertain original still fails',async()=>{
 const {indexRasterWitness,rasterWitnessForPage,visualWitnessIssue}=await import('../scripts/manual-corpus-raster-witness.mjs');
 const hash=x=>x.repeat(64);
 const geometry={view:geometryBox,rotation:0,userUnit:1};
 const slot={id:'mixed',source:'Use HT4513PD-10-1 at 5 mm. Remove all residue.',type:'translate',protected:['HT4513PD-10-1','5 mm'],
  typedLiterals:[{text:'HT4513PD-10-1',kind:'part-number'},{text:'5 mm',kind:'number-unit'}],rect:[50,600,440,665]};
 const approval={build,translator:'writer',inventoryReviewer:'auditor',readbackReviewers:['checker']};
 const item={surface:'export',artifact:hash('d'),text:'在 5 mm 處使用 HT4513PD-10-1。清除所有殘留物。'};
 const rows=[
  {id:'first',area:'main',owner:'mixed',state:'text',text:'Use HT4513PD-10-1 at 5 mm.',confidence:.99,box:[58,639,400,658]},
  {id:'second',area:'main',owner:'mixed',state:'text',text:'Remove all residue.',confidence:.99,box:[58,612,390,630]},
 ];
 const lines=[
  {text:'在 5 mm 處使用 HT4513PD-10-1。',confidence:.99,box:[58,639,400,658]},
  {text:'清除所有殘留物。',confidence:.99,box:[58,612,390,630]},
 ];
 const doc={id,sourceSha:hash('e')}, p={page:1,geometry,slots:[slot]};
 const witness={schema:1,build,reader:{engine:'independent-fixture',configSHA:hash('f'),languages:['zh-Hant','en-US']},
  documents:[{...doc,pages:[{page:1,geometry,state:'reviewed',source:{artifact:doc.sourceSha,rasterSha:hash('b'),
   reviewer:'auditor',scanBox:geometryBox,areas:[{id:'main',box:geometryBox,state:'reviewed-text'}],lines:rows},
   outputs:[{...item,slot:slot.id,state:'reviewed',reviewer:'checker',scanBox:[42,590,448,675],scanSha:hash('c'),lines}]}]}]};
 const page=()=>rasterWitnessForPage(indexRasterWitness(witness,approval),doc,p,()=>hash('b'));
 const issue=()=>visualWitnessIssue(page(),slot,item,()=>hash('c'),()=>hash('b'));
 assert.equal(issue(),null);
 lines[0].text=lines[0].text.replace('5 mm','5mm');
 assert.equal(issue(),'visible-target-unverified');
 lines[0].text='在 5 mm 處使用 HT4513PD-10-1。';
 lines[1].confidence=.7;assert.equal(issue(),'visible-target-unverified');
 lines[1].confidence=.99;
 lines.push({text:'Remove all',confidence:.6,box:[58,605,155,615]},{text:'residue.',confidence:.55,box:[58,594,115,604]});
 assert.equal(issue(),'visible-source-residual');
 lines.splice(2,2);
 slot.typedLiterals[0].kind='fixed-term';
 assert.equal(page().issue,'source-raster-unverified');
 slot.typedLiterals[0].kind='part-number';
 rows[0].text='Use HT4513PD-10-1 at 5 nm.';
 assert.notEqual(page().issue,null);
});
