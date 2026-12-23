import test from 'node:test';
import assert from 'node:assert/strict';
import * as engine from '../src/ocr-engine.mjs';

function fixture(){
 const calls=[],rows=[];let current,failSet=false,failRead=false;
 const worker={
  async setParameters(p){
   calls.push(['set',p]);
   if(failSet){failSet=false;throw Error('parameter failure');}
   current=p.tessedit_pageseg_mode;
  },
  async recognize(canvas,opts,output){
   calls.push(['read',canvas,opts,output,current]);
   if(failRead){failRead=false;throw Error('recognition failure');}
   const row={text:'page '+canvas.page+' crop '+canvas.crop+' mode '+current,confidence:97};
   rows.push(row);
   return {data:{blocks:[{paragraphs:[{lines:[row]}]}]}};
  }
 };
 return {worker,calls,rows,failSet:()=>{failSet=true;},failRead:()=>{failRead=true;}};
}
test('every OCR page and crop returns the same rows while repeating a mode no longer sends a redundant worker RPC',async()=>{
 const actual=fixture(),previous=fixture(),bound=engine.createModeBoundOCRRecognition(actual.worker);
 const plan=[11,11,11,7,7,11,11,7,11,11,11];
 const results=[],oldResults=[];
 for(let i=0;i<plan.length;i++){
  const canvas={page:Math.floor(i/3)+1,crop:i%3},mode=plan[i];
  await previous.worker.setParameters({tessedit_pageseg_mode:mode});
  const old=await previous.worker.recognize(canvas,undefined,{blocks:true,text:false});
  oldResults.push(old.data.blocks.flatMap(b=>b.paragraphs.flatMap(p=>p.lines)));
  results.push(await bound.recognize(canvas,mode));
 }
 assert.deepEqual(results,oldResults);
 assert.deepEqual(actual.calls.filter(c=>c[0]==='read'),previous.calls.filter(c=>c[0]==='read'));
 assert.deepEqual(actual.calls.filter(c=>c[0]==='set').map(c=>c[1].tessedit_pageseg_mode),[11,7,11,7,11]);
 assert.equal(previous.calls.filter(c=>c[0]==='set').length,11);
});
test('mode change failures invalidate the cached mode; close and new worker cannot reuse an old mode',async()=>{
 const a=fixture(),bound=engine.createModeBoundOCRRecognition(a.worker),canvas={page:1,crop:0};
 await bound.recognize(canvas,11);
 a.failSet();await assert.rejects(bound.recognize(canvas,7),/parameter failure/);
 await bound.recognize(canvas,11);
 a.failRead();await assert.rejects(bound.recognize(canvas,11),/recognition failure/);
 await bound.recognize(canvas,11);
 assert.deepEqual(a.calls.filter(c=>c[0]==='set').map(c=>c[1].tessedit_pageseg_mode),[11,7,11,11]);
 bound.close();await assert.rejects(bound.recognize(canvas,11),/closed/);
 const b=fixture(),next=engine.createModeBoundOCRRecognition(b.worker);
 await next.recognize(canvas,11);
 assert.deepEqual(b.calls.map(c=>c[0]),['set','read']);
});
test('a second in-flight operation cannot overwrite the current worker mode; closing during a pending set prevents recognition',async()=>{
 let release,sets=0,reads=0;
 const pending=new Promise(r=>{release=r;});
 const bound=engine.createModeBoundOCRRecognition({
  setParameters(){sets++;return pending;},async recognize(){reads++;return {data:{blocks:[]}};}
 });
 const current=bound.recognize({},11);
 await assert.rejects(bound.recognize({},7),/busy/);
 bound.close();release();
 await assert.rejects(current,/closed/);
 assert.deepEqual([sets,reads],[1,0]);
});
