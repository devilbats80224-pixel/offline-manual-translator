import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {PDFDocument,StandardFonts,degrees,rgb} from 'pdf-lib';
import {manualCropSha,openManualPdf,pageGeometry,renderReopenedPage} from '../scripts/manual-corpus-pixels.mjs';

const build='a'.repeat(40), digest=b=>createHash('sha256').update(b).digest('hex');
const rows=[
 {id:'first',source:'Check the display',approvedReading:'確認顯示畫面',rect:[35,175,181,196]},
 {id:'second',source:'Inspect the frame',approvedReading:'檢查外框',rect:[35,120,181,141]},
].map(x=>({...x,region:'body',type:'translate'}));
async function fixture(lines,rotation,isExport){
 const pdf=await PDFDocument.create(),page=pdf.addPage([320,240]);
 page.setRotation(degrees(rotation));
 const font=await pdf.embedFont(StandardFonts.Helvetica);
 for(const [i,line] of lines.entries()){
  const y=180-i*55;
  if(isExport)page.drawRectangle({x:40,y:y-1,width:100,height:9,color:rgb(0,.3,.4)});
  else page.drawText(line.source,{x:40,y,font,size:12});
 }
 return Buffer.from(await pdf.save());
}
async function run({lines=rows,slots=rows,rotation=0}={}){
 const dir=mkdtempSync(join(tmpdir(),'manual-native-test-'));
 const store=(name,bytes)=>{writeFileSync(join(dir,name),bytes);return digest(bytes);};
 let tasks=[];
 try{
  const source=await fixture(lines,rotation,false),exported=await fixture(lines,rotation,true);
  const sourceSha=digest(source),exportSha=digest(exported);
  store(sourceSha+'.pdf',source);store(exportSha+'.pdf',exported);
  const a=openManualPdf(source),b=openManualPdf(exported);tasks=[a,b];
  const sourcePage=await (await a.promise).getPage(1),endPage=await(await b.promise).getPage(1);
  const original=await renderReopenedPage(sourcePage,sourcePage),translated=await renderReopenedPage(endPage,sourcePage);
  const png=translated.toBuffer('image/png'),previewSha=digest(png);store(previewSha+'.png',png);
  const surfaces=['translator','sop','export'];
  const inventorySlots=slots.map(slot=>({...slot,sourceCropSha:manualCropSha(original,sourcePage,slot.rect),
   visibleCropSha:Object.fromEntries(surfaces.map(surface=>[surface,manualCropSha(translated,sourcePage,slot.rect)]))}));
  const d={id:'native-fixture',sourceSha,pages:1};
  const catalog={cases:[d]},inventory={translator:'writer',inventoryReviewer:'source-reviewer',documents:[{...d,inventory:[
   {page:1,geometry:pageGeometry(sourcePage),slots:inventorySlots,regions:{body:'checked',table:'none',image:'none'}},
  ]}]};
  const proof={build,documents:[{...d,rows:slots.map(slot=>({page:1,id:slot.id,reviewer:'output-reviewer',reading:{text:slot.approvedReading,verified:true},
   visible:surfaces.map(surface=>({surface,text:slot.approvedReading,artifact:surface==='export'?exportSha:previewSha,reopened:surface==='export',inPlace:true,clipped:false})),
  }))}]};
  const write=(k,t)=>store(k+'.json',Buffer.from(JSON.stringify(t)));
  const approvalSHA=write('approval',{catalogSHA:write('catalog',catalog),inventorySHA:write('inventory',inventory),proofSHA:write('proof',proof),
   build,translator:'writer',inventoryReviewer:'source-reviewer',outputReviewers:['output-reviewer']});
  return spawnSync(process.execPath,['scripts/verify-manual-corpus.mjs',...['catalog','inventory','proof','approval'].map(k=>join(dir,k+'.json')),approvalSHA,dir],{encoding:'utf8'});
 }finally{await Promise.allSettled(tasks.map(x=>x.destroy()));rmSync(dir,{recursive:true,force:true});}
}
test('a matching crop cannot excuse an unlisted second native line',async()=>{
 const hidden=await run({slots:[rows[0]]});
 assert.equal(hidden.status,1,hidden.stdout+hidden.stderr);
 assert.ok(JSON.parse(hidden.stdout).failures.some(f=>f.code==='source-native-text-unowned'&&f.page===1));
 assert.doesNotMatch(hidden.stdout,/Inspect the frame/u);
});
function assertNativeAcceptedButUnwitnessed(result){
 assert.equal(result.status,1,result.stdout+result.stderr);
 const issues=JSON.parse(result.stdout).failures;
 assert.ok(issues.some(f=>f.code==='source-raster-unverified'));
 assert.ok(!issues.some(f=>f.code.startsWith('source-native-')||f.code==='artifact-placement-mismatch'));
}
test('two covered lines, one covered line and a rotated source satisfy native ownership, but still need readback',async()=>{
 for(const scenario of [{},{lines:[rows[0]],slots:[rows[0]]},{rotation:90}]){
  const yes=await run(scenario);
  assertNativeAcceptedButUnwitnessed(yes);
 }
});

test('native ownership accepts grouped boxes and adjacent rectangles but rejects a gap in a run',async()=>{
 const grouped={...rows[0],source:'Check the display then inspect the frame',rect:[35,120,181,196]};
 const g=await run({slots:[grouped]});
 assertNativeAcceptedButUnwitnessed(g);
 const left={...rows[0],source:'Check the',rect:[35,175,85,196]};
 const right={...rows[0],id:'right',source:'display',approvedReading:'顯示畫面',rect:[85.2,175,181,196]};
 const a=await run({lines:[rows[0]],slots:[left,right]});
 assertNativeAcceptedButUnwitnessed(a);
 const gap=await run({lines:[rows[0]],slots:[left,{...right,rect:[88,175,181,196]}]});
 assert.equal(gap.status,1,gap.stdout+gap.stderr);
 assert.ok(JSON.parse(gap.stdout).failures.some(f=>f.code==='source-native-text-unowned'&&f.page===1));
});

test('visible but unpositionable native content is a hold, not an empty page',async()=>{
 const {nativeCorpusCoverage}=await import('../scripts/manual-corpus-native-coverage.mjs');
 const view=[0,0,320,240],rects=[[0,0,320,240]];
 const item={str:'synthetic native text',width:120,height:12,transform:[12,0,0,12,40,180],fontName:'fixture'};
 assert.equal(nativeCorpusCoverage({items:[item],styles:{}},view,rects),'source-native-geometry-unverified');
 assert.equal(nativeCorpusCoverage({items:[{...item,str:' \t'}],styles:{}},view,rects),null);
 assert.equal(nativeCorpusCoverage({items:[item],styles:{fixture:{vertical:true,ascent:.9,descent:-.2}}},view,rects),'source-native-geometry-unverified');
});
