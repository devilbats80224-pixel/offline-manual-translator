import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium,expect} from '@playwright/test';
import {concatTransformationMatrix,drawObject,PDFDocument,PDFRawStream,popGraphicsState,pushGraphicsState,rgb,StandardFonts} from 'pdf-lib';
import {zlibSync} from 'fflate';
import {makeWorkspace} from '../src/workspace.mjs';
import {openAdvanced} from './open-advanced.mjs';
const source='To adjust the zero point and level the plot, click on "Level", then observe.';
const W=34,H=28,origin=[140,100],scale=1.9,x=origin[0],y=origin[1];
const figure=[x,y,x+W*scale,y+H*scale];
const target=[x+2*scale,y+11*scale,x+31*scale,y+19*scale];
const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica);
for(const blocked of [false,true]){
 const p=doc.addPage([510,280]);
 p.drawText(source,{x:35,y:222,size:12,font});
 p.drawRectangle({x:270,y:75,width:130,height:90,color:rgb(.26,.51,.33)});
 const px=new Uint8Array(W*H*3).fill(241),block=(u,v,n)=>px.fill(n,3*(v*W+u),3*(v*W+u+1));
 for(let u=0;u<W;u++)block(u,23,250);
 const glyphs=['##...:##...:##...:##...:##...:##...:#####',
   '#####:##...:##...:####.:##...:##...:#####',
   '#...#:#...#:#...#:.#.#.:.#.#.:..#..:..#..'];
 for(const [i,g] of [0,1,2,1,0].entries())
  for(const [j,line] of glyphs[g].split(':').entries())for(const [k,char] of Array.from(line).entries()){
   if(char==='#'){block(2+i*6+k,9+j,0);if(j===6)block(2+i*6+k,16,0);}
  }
 if(blocked)block(5,2,0);
 const raw=PDFRawStream.of(doc.context.obj({Type:'XObject',Subtype:'Image',Width:W,Height:H,
  ColorSpace:'DeviceRGB',BitsPerComponent:8,Interpolate:false,Filter:'FlateDecode'}),zlibSync(px));
 const name=p.node.newXObject('Figure',doc.context.register(raw));
 p.pushOperators(pushGraphicsState(),concatTransformationMatrix(W*scale,0,0,H*scale,x,y),drawObject(name),popGraphicsState());
}
const bytes=Buffer.from(await doc.save()),name='synthetic-level-proof.pdf';
const fixture=await makeWorkspace([{
 file:new File([bytes],name,{type:'application/pdf'}),
 sections:[1,2].map(p=>({label:'PDF 第 '+p+' 頁',lines:[source],result:[source],review:false})),
 imageSections:[1,2].map(p=>({label:`PDF 第 ${p} 頁 · 圖片辨識待校（1 段）`,lines:['LEVEL'],result:['調平'],review:true,
  labelBoxes:[{i:0,box:target,figure}],imageReview:{images:1,labels:1,uncertain:0,untranslated:0}})),
}],'','auto');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
try{
 for(const [file,baseline] of [
   ...(process.env.PAPERFLOW_BASELINE_HTML?[[process.env.PAPERFLOW_BASELINE_HTML,true]]:[]),
   [process.env.PAPERFLOW_TEST_HTML??'dist/維修手冊_離線翻譯.html',false],
 ]){
 const c=await browser.newContext({offline:true,acceptDownloads:true,serviceWorkers:'block'});
 const outside=[];await c.route(/^https?:/u,r=>{outside.push(r.request().method());return r.abort();});
 const p=await c.newPage();
 await p.goto(pathToFileURL(resolve(file)).href,{timeout:55000});
 await (await openAdvanced(p,'workspace-open')).setInputFiles({name:'native-fixture.paperflow',mimeType:'application/octet-stream',buffer:Buffer.from(await fixture.arrayBuffer())});
 const status=()=>p.locator('#status').textContent();
 const ready=(id,n,needsImages)=>p.waitForFunction(([id,n,needsImages])=>{
  const el=document.getElementById(id);
  return el?.dataset.ready==='true'&&el.dataset.page===String(n)&&(!needsImages||el.dataset.imagesReady==='true');
 },[id,n,needsImages],{timeout:20000});
 const compare=async(before,after,pass)=>{
  const diff=await p.evaluate(([a,b,frame])=>{
   const l=document.getElementById(a),r=document.getElementById(b);
   if(l.width!==r.width||l.height!==r.height)return null;
   const x=l.getContext('2d').getImageData(0,0,l.width,l.height).data,y=r.getContext('2d').getImageData(0,0,r.width,r.height).data;
   const gx=l.width/510,gy=l.height/280;
   const [xl,xt,xr,xb]=[Math.floor(frame[0]*gx),Math.floor((280-frame[3])*gy),Math.ceil(frame[2]*gx),Math.ceil((280-frame[1])*gy)];
   let changes=0,outside=0;
   for(let i=0;i<x.length;i+=4)if(x[i]!==y[i]||x[i+1]!==y[i+1]||x[i+2]!==y[i+2]||x[i+3]!==y[i+3]){
    const u=(i/4)%l.width,v=Math.floor((i/4)/l.width);changes++;if(u<xl||u>=xr||v<xt||v>=xb)outside++;
   }
   return {changes,outside};
  },[before,after,figure]);
  if(pass===null)return diff;
  assert.ok(diff&&diff.outside===0&&(pass?diff.changes>100:diff.changes===0),JSON.stringify(diff));
  return diff;
 };
 try{
  await expect(p.locator('#count')).toHaveText('正文 2 / 2',{timeout:20000});
  await ready('pdf-compare-stage',1,true);
  if(!baseline)await expect(p.locator('#pdf-compare-stage')).toHaveAttribute('data-render-path','pdf');
  const preview=await compare('pdf-compare-before','pdf-compare-after',baseline?null:true);
  let previewHold=null;
  if(!baseline){
   await p.locator('#pdf-compare-page').selectOption('2');await ready('pdf-compare-stage',2,true);
   previewHold=await compare('pdf-compare-before','pdf-compare-after',false);
  }
  const [download]=await Promise.all([p.waitForEvent('download',{timeout:20000}),p.locator('#save').click()]);
  const output=await readFile(await download.path());assert.equal((await PDFDocument.load(output)).getPageCount(),2);
  await p.locator('#finished-pair summary').click();
  await p.locator('#pair-source').setInputFiles({name,mimeType:'application/pdf',buffer:bytes});
  await p.locator('#pair-translation').setInputFiles({name:'reopened.pdf',mimeType:'application/pdf',buffer:output});
  await p.locator('#pair-open').click();
  await expect(p.locator('#pair-stage')).toHaveAttribute('data-ready','true',{timeout:20000});
  const exported=await compare('pair-before','pair-after',baseline?null:true);
  if(baseline){
   const passes=d=>d&&d.outside===0&&d.changes>100;
   assert.ok(preview&&exported&&!passes(preview)&&!passes(exported),'the old bundle must fail both placement checks');
   console.log(JSON.stringify({baseline,preview,exported,outside:outside.length}));
   await c.close();continue;
  }
  await p.locator('#pair-page').selectOption('2');await expect(p.locator('#pair-status')).toContainText('第 2 頁，共 2 頁');
  const exportedHold=await compare('pair-before','pair-after',false);
  assert.deepEqual(outside,[]);
  console.log(JSON.stringify({preview,previewHold,exported,exportedHold,outside:outside.length}));
  await c.close();
 }catch(e){console.error('Native image regression: expected in-place change inside proved tile only, exact unchanged edge-ink control; first failure',JSON.stringify({status:await status(),preview:await p.locator('#pdf-compare-note').textContent(),count:await p.locator('#count').textContent()}));throw e;}
 }
}finally{await browser.close();}
