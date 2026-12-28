// Real currently mounted PDF—not a second document or a new model run.
// Guide screenshots remain the original verified capture; this checks that
// the depicted controls still exist, are actually hit-testable and responsive.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
export async function assertCurrentPdfGuideControls(page){
 const prior=page.viewportSize(),details=page.locator('#preview-more'),wasOpen=await details.evaluate(d=>d.open);
 try{
  if(!wasOpen)await details.locator('summary').click();
  for(const viewport of [{width:1280,height:840},{width:390,height:844}]){
   await page.setViewportSize(viewport);
   const hidden=await page.evaluate(()=>['office-compare','office-compare-open'].every(id=>{const n=document.getElementById(id);return n===null||n.hidden&&getComputedStyle(n).display==='none';}));
   assert.equal(hidden,true,'PDF guide must not display Office-only controls');
   for(const id of ['#pdf-compare-page','#pdf-compare-range','#region-mode','#pdf-compare-close','#save']){
    const n=page.locator(id);await n.scrollIntoViewIfNeeded();
    assert.equal(await n.evaluate(el=>{const r=el.getBoundingClientRect(),p=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&(p===el||el.contains(p));}),true,'Actual visible guide control '+id+' at '+viewport.width);
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'PDF guide must fit current device width');
   const png=await page.screenshot({scale:'css'});assert.ok(png.length>1000&&png.readUInt32BE(16)===viewport.width&&png.readUInt32BE(20)===viewport.height);
   console.log(JSON.stringify({guideCurrentPdfCompatibility:{viewport,controls:5,officeHidden:true,actualScreenshotSHA:createHash('sha256').update(png).digest('hex')}}));
  }
 }finally{
  if(prior)await page.setViewportSize(prior);
  if(!wasOpen&&await details.evaluate(d=>d.open))await details.locator('summary').click();
  await page.locator('#pdf-compare-stage[data-page="1"][data-ready="true"][data-images-ready="true"]').waitFor({timeout:12000});
 }
}
