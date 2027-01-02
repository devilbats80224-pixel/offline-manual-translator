import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {installFormatAutoLifecycleWitness} from './format-auto-lifecycle-witness.mjs';

test('passive format observer delegates exact requests/results and emits bounded typed lifecycle only',()=>{
 let time=0,scheduled,cleared=false;
 const observed=[];
 class Worker{
  constructor(...args){this.args=args;this.listeners=new Map();}
  postMessage(...args){observed.push(args);return 'native-post';}
  terminate(){return 'native-close';}
  addEventListener(type,fn){const all=this.listeners.get(type)??[];all.push(fn);this.listeners.set(type,all);}
  emit(type,data){for(const fn of this.listeners.get(type)??[])fn({data});}
 }
 const raster={};
 class CanvasRenderingContext2D{
  drawImage(...args){assert.equal(args[0],raster);return 'native-draw';}
  getImageData(){return raster;}
 }
 const status={textContent:'讀取 synthetic-foreign-source.docx…',dataset:{}},stop={disabled:true},progress={dataset:{}};
 const tabs=[{dataset:{stage:'pending'}},{dataset:{stage:'pending'}}];
 const document={getElementById:k=>({status,stop,progress})[k],querySelectorAll:()=>tabs};
 const ctx=vm.createContext({performance:{now:()=>time},Worker,CanvasRenderingContext2D,document,setInterval:fn=>(scheduled=fn,1),clearInterval:id=>{assert.equal(id,1);cleared=true;}});
 vm.runInContext('('+installFormatAutoLifecycleWitness.toString()+')()',ctx);
 scheduled();
 const w=new ctx.Worker('blob:synthetic-foreign-source',{name:'synthetic-foreign-source'});
 const transfer=[{}],msg={action:'load',jobId:'synthetic-foreign-id',payload:'synthetic-foreign-source'};
 assert.equal(w.postMessage(msg,transfer),'native-post');assert.equal(observed[0][0],msg);assert.equal(observed[0][1],transfer);
 time=100;
 w.emit('message',{action:'load',jobId:msg.jobId,status:'progress',data:'synthetic-foreign-source'});
 w.emit('message',{action:'load',jobId:msg.jobId,status:'resolve'});
 w.postMessage({action:'setParameters',jobId:'params'});
 w.emit('message',{action:'setParameters',jobId:'params',status:'resolve'});
 w.postMessage({action:'recognize',jobId:'recognize'});
 time=500;
 w.emit('message',{action:'recognize',jobId:'recognize',status:'progress'});
 w.emit('message',{action:'recognize',jobId:'foreign',status:'resolve'});
 w.postMessage({type:'prepare',id:1});w.emit('message',{type:'result',id:1});
 w.postMessage({type:'translate',id:2,text:'synthetic-foreign-source'});
 w.emit('message',{type:'result',id:2,error:'synthetic-foreign-error'});
 w.postMessage({action:'GetPage',callbackId:3});w.emit('message',{callback:1,callbackId:3});
 w.postMessage({kind:'scoped-review',nonce:'synthetic-foreign-nonce'});
 const c=new ctx.CanvasRenderingContext2D();assert.equal(c.drawImage(raster),'native-draw');assert.equal(c.getImageData(),raster);
 status.textContent='正在處理圖片：已整理 1 / 2 頁。';stop.disabled=false;tabs[0].dataset.stage='ready';
 tabs[1].dataset.postBodyAftercare=JSON.stringify({contextualFlushStartMs:110,contextualFlushMs:140,bodyLearningStartMs:250,figureConsumeStartMs:140,figureConsumeMs:340,foreign:'synthetic-foreign-source',bad:800000});
 scheduled();
 time=800;w.emit('error');assert.equal(w.terminate(),'native-close');
 const raw=JSON.stringify(ctx.__formatAutoLifecycleWitness()),v=JSON.parse(raw);
 assert.equal(cleared,true);assert.doesNotMatch(raw,/synthetic-foreign/u);
 assert.equal(v.elapsedMs,800);assert.equal(v.maxSampleGapMs,500);assert.equal(v.workers,1);assert.equal(v.errors,1);assert.equal(v.terminated,1);
 assert.deepEqual(v.operations['ocr-load'],{posts:1,replies:1,rejected:0,progress:1,lastPostAgeMs:800,lastReplyAgeMs:700,lastProgressAgeMs:700});
 assert.equal(v.operations['ocr-recognize'].posts,1);assert.equal(v.operations['ocr-recognize'].replies,0);
 assert.equal(v.operations['ocr-recognize'].lastProgressAgeMs,300);
 assert.equal(v.operations['translation-inference'].rejected,1);assert.equal(v.operations['pdf-page'].replies,1);
 assert.equal(v.operations['native-scoped'].posts,1);assert.equal(v.operations['canvas-draw'].replies,1);assert.equal(v.operations['canvas-read'].replies,1);
 assert.deepEqual(v.timeline.map(x=>[x.phase,x.imagePage,x.imageTotal,x.queue]),[['source-read',null,null,['pending','pending']],['image-collected',1,2,['ready','pending']]]);
 assert.deepEqual(v.timeline.at(-1).aftercare,[{index:1,contextualFlushStartMs:110,contextualFlushMs:140,bodyLearningStartMs:250,figureConsumeStartMs:140,figureConsumeMs:340}]);
});

test('unrecognized messages, arbitrary status and oversized state never enter typed witness',()=>{
 let tick;
 const ctx=vm.createContext({
  performance:{now:()=>10},
  document:{getElementById:()=>({textContent:'sensitive-text',dataset:{ocrPhase0:'[\"sensitive-text\",2,0,0,0,0]'}}),querySelectorAll:()=>[]},
  setInterval:fn=>(tick=fn,1),clearInterval:()=>{},
 });
 vm.runInContext('('+installFormatAutoLifecycleWitness.toString()+')()',ctx);tick();
 const raw=JSON.stringify(ctx.__formatAutoLifecycleWitness());
 assert.doesNotMatch(raw,/sensitive-text/u);assert.equal(JSON.parse(raw).timeline[0].phase,'other');
});
