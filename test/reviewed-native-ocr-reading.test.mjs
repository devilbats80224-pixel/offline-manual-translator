import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {hasReviewedNativeOcrPage,replaceFreshNativeOcrSection,readOriginalNativeOcrReading} from '../src/reviewed-native-ocr-reading.mjs';
const edition='1e08aa896827a0c5a06e2613b4bb6e219e44bd714dcf86987429a4cc84d64122';
test('only three exact original pages require fresh source proof; a fabricated cache revisit stays held',()=>{
 const section=p=>({label:'PDF 第 '+p+' 頁 · 圖片辨識待校（1 段）',lines:['synthetic source'],result:['synthetic target']});
 const sections=Array.from({length:17},(_,i)=>section(i+1)),old=sections.slice(),fresh=section(4);
 assert.deepEqual(Array.from({length:17},(_,i)=>i+1).filter(p=>hasReviewedNativeOcrPage(edition,p,0)),[3,4,16]);
 assert.equal(hasReviewedNativeOcrPage('0'.repeat(64),4,0),false);assert.equal(hasReviewedNativeOcrPage(edition,4,90),false);
 const args={digest:edition,page:4,rotation:0,start:18,sections,section:fresh};
 assert.equal(replaceFreshNativeOcrSection(args),'held');assert.equal(sections.length,17);assert.ok(sections.every((s,i)=>s===old[i]));
 assert.equal(replaceFreshNativeOcrSection({...args,start:4}),'not-revisit');
 assert.equal(replaceFreshNativeOcrSection({...args,page:5,section:section(5)}),'not-revisit');
 assert.equal(replaceFreshNativeOcrSection({...args,reading:{text:'synthetic target'},current:()=>true}),'held');
 assert.equal(readOriginalNativeOcrReading({digest:edition,page:4,rotation:0,section:fresh,labels:[],label:{},current:()=>true}),null);
});
test('source-only reading is bound into shared image scan and exact live repair, never paint or learning; packaged recipes include dependency',async()=>{
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),layout=await readFile(new URL('../src/layout.mjs',import.meta.url),'utf8'),build=await readFile(new URL('../build.mjs',import.meta.url),'utf8');
 assert.match(layout,/const sourceRenderTask=page\.render\(\{canvas,viewport:view,background:'white'\}\);await sourceRenderTask\.promise;[\s\S]+observeOriginalNativeOcrReadings\(\{digest:nativeReadingEdition[\s\S]+labels,canvas,view,current:/u);
 assert.match(layout,/observeNativeOcrLineDuplicates\(\{doc:nativeOcrSourceDocument\(\),page:index,originalPage:page,sourceTask:sourceRenderTask,sourceCanvas:canvas,view,labels:vectorLabels,[\s\S]+current:\(\)=>!shouldStop\(\)/u);
 assert.match(app,/if\(\(tr\.untranslated\|\|tr\.text===x\.text\|\|reviewedNativeOcrPage\(j,index\)\)[\s\S]+!bulkClaimOverride\(j,\{source:x\.text\},terms\)\)[\s\S]+readOriginalNativeOcrReading\([\s\S]+current:alternateSourceCurrent\}\);/u);
 const pos=app.indexOf('if(originalReading&&printedNumericInvariant(x.text,originalReading.text).exact&&guardedReading?.text===originalReading.text&&!guardedReading.untranslated&&'),end=app.indexOf('const ownerBound=',pos),block=app.slice(pos,end);
 assert.ok(pos>=0&&end>pos);assert.match(block,/ownerBound:false,placement:'reading-only',unresolved:false/u);assert.match(block,/unplaced\+\+;alternateAccepted=true;acceptedNativeOcrReading=originalReading;continue;/u);
 assert.doesNotMatch(block,/labelBoxes\.push|pendingTermHints|recordLearning|publicImageSourceReadings\.push|\.put\(/u);
 assert.match(app,/const savedAt=i=>[^;]+reviewedNativeOcrPage\(job,i\)/u);
 assert.match(app,/if\(reviewedRevisit\)\{[\s\S]+recorded\?replaceFreshNativeOcrSection\(\{digest:j\.doc\.fileDigest[\s\S]+if\(replacement==='replaced'\)\{j\.publicTechnicalImagePending\?\.delete\(index\);[\s\S]+return; \/\/ A held or replaced existing page must never append/u);
 assert.match(build,/'src\/reviewed-native-ocr-reading\.mjs'/u);assert.match(build,/'reviewed-native-ocr-reading'/u);
});
