import {readFileSync as read} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {acceptedFullSopOpen,fullSopNavigation} from '../src/sop-full-handoff.mjs';
import {localFullSopBundle} from '../scripts/stage-pages.mjs';
const source=read(new URL('../src/app.mjs',import.meta.url),'utf8');
const fn=(name,after)=>source.slice(source.indexOf('function '+name+'('),source.indexOf(after,source.indexOf('function '+name+'(')));
const origin='https://devilbats80224-pixel.github.io',box={x:.2,y:.3,w:.1,h:.08};
const nonce='a'.repeat(32),id='b'.repeat(32);
test('synthetic File capability follows verified SOP page into existing ROI source→OCR→translation function',async()=>{
 const file=new File(['%PDF- synthetic'],'synthetic.pdf',{type:'application/pdf'});
 const parent={location:{origin,pathname:'/sop-browser/index.html'}};
 const caps={origin,parent,nonce,localOnly:true}, message={origin,source:parent,ports:[{postMessage(){}}],data:{type:'sop:full-open:v1',nonce,id,page:3,file}};
 assert.equal(await acceptedFullSopOpen(message,caps),true);
 assert.equal(await acceptedFullSopOpen({...message,origin:'https://evil.invalid'},caps),false);
 assert.equal(await acceptedFullSopOpen({...message,source:{}},caps),false);
 const page=fullSopNavigation({type:'sop:full-page:v1',id,page:3},id,4);
 assert.equal(fullSopNavigation({type:'sop:full-page:v1',id:'c'.repeat(32),page:3},id,4),0);
 const crop={width:200,height:100}, job={file,doc:{regionCanvas:async (got,b)=>{assert.equal(got,page);assert.equal(b,box);assert.equal(job.file,file);return crop;}}};
 const controls={'pdf-compare-page':{value:String(page)},'region-source':{},'region-translation':{},'region-status':{}};
 let reads=0,closes=0;
 const ctx={__LITE__:false,compareJob:job,compareTicket:1,regionBusy:false,repairDraft:null,$:k=>controls[k],setButtons(){},prepareEngine:async()=>true,openOCR:async()=>({recognize:async c=>{assert.equal(c,crop);reads++;return [{text:'Clean chamber',confidence:95}];},close:async()=>{closes++;}}),renderPatch:async(s,j)=>{assert.equal(s,'Clean chamber');assert.equal(j,job);return {translation:'清潔腔室'};}};
 await runInNewContext('async '+fn('recognizeRegion',"$('region-translate').onclick")+'; recognizeRegion(box)',{...ctx,box});
 assert.equal(controls['region-translation'].value,'清潔腔室');
 assert.equal(reads,1);assert.equal(closes,1);assert.equal(crop.width,0);
});
test('full shell requires an offline connect boundary',()=>{
 const html=localFullSopBundle('<html lang="zh"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src https://example.invalid;"></html>');
 assert.match(html,/data-sop-full-bridge="v1"/u);
 assert.match(html,/connect-src blob: data:;/u);
 assert.doesNotMatch(html,/example\.invalid/u);
});
test('SOP crop text cannot persist even if standalone write preference is on',()=>{
 let writes=0;
 const ctx={fullSopOffline:true,corrections:[],memoryOption:{checkbox:{checked:true}},localCache:{clear(){}},refreshMemory(){},localStorage:{setItem(){writes++;}},memoryKey:'test',serializeCorrections:()=>''};
 runInNewContext(fn('saveCorrections', 'memoryOption.checkbox.onchange')+'; saveCorrections(["private crop"])',ctx);
 assert.equal(writes,0);
});
