// Run on the exact reviewed candidate's hosted Linux font lane after the
// authenticated Noto CJK package and the exact TC face projection. No local
// render or browser. A physical refusal remains RED, never source-only green.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as canvas,GlobalFonts} from '@napi-rs/canvas';
import {readActualDisjointFit} from './native-fit-disjoint-source-fixture.mjs';
import {prepareNativeFitDisjointSource} from '../src/native-fit-disjoint-source.mjs';
import {prepareNativeFitDisjointReplacement,minimalMeasuredNativeFitScope} from '../src/pdf-native-display-replacement.mjs';
import {attestSignedNotoTc} from './signed-noto-tc-font.mjs';
let stage='signed-font-source',metrics=null,font=null;
try{
 const raw=await readActualDisjointFit(process.argv[2]);
 const input={...raw,open:data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:true,isEvalSupported:false})},plan=await prepareNativeFitDisjointSource(input);assert.ok(plan);
 assert.equal(plan.traits.bold,false);assert.equal(plan.traits.italic,false);
 stage='exact-tc-face-attestation';
 assert.ok(process.argv[3]&&process.argv[4]);
 font=await attestSignedNotoTc({fontPath:process.argv[3],receiptPath:process.argv[4],target:input.target,GlobalFonts,canvas});
 const c=canvas(8,8),g=c.getContext('2d');g.font='32px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
 const m=g.measureText(input.target),available=Math.floor((plan.placementScope[2]-plan.placementScope[0])*4)-2-(plan.placement.x-plan.placementScope[0])*4;
 const carrier=Array.from(input.target).reduce((n,ch)=>n+Math.round(g.measureText(ch).width/32*1000),0)*32/1000;
 metrics={glyphs:Array.from(input.target).length,points:8,requiredPx:Math.max(m.width,m.actualBoundingBoxRight,carrier),normalAvailablePx:available,leftBearingPx:m.actualBoundingBoxLeft};
 assert.ok(Object.values(metrics).every(Number.isFinite));
 stage='actual-native-carrier-floor';
 assert.ok(metrics.requiredPx>available,'old relative cap must genuinely refuse the exact selected signed face');
 const scope=minimalMeasuredNativeFitScope(plan,metrics);assert.ok(scope,'signed font does not fit within separately bounded source fence');
 assert.ok(scope[2]>plan.placementScope[2]&&scope[2]<=plan.measuredFenceScope[2]);
 const createCanvas=(w,h)=>{const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;};
 const result=await prepareNativeFitDisjointReplacement({...input,createCanvas,onStage:s=>{stage=s;}});
 assert.ok(result,'native omission/visible/independent physical and carrier proof required');
 assert.equal(result.binding.sourceSHA,plan.sourceSHA);assert.equal(result.binding.targetSHA,plan.targetSHA);
 assert.deepEqual(result.binding.scopes,[scope]);assert.equal(result.binding.measuredFenceUsed,true);assert.equal(result.binding.requiredPx,metrics.requiredPx);
 assert.deepEqual(result.binding.changes.map(q=>q.scale),[1,1.5]);
 assert.ok(result.binding.changes.every(q=>[q.removed,q.written,q.finalDelta].every(a=>a.length===1&&a[0]>=20)));
 console.log(JSON.stringify({stage,metrics,font:font.receipt,sourceSHA:plan.sourceSHA,targetSHA:plan.targetSHA,physicalProof:true,sha:result.binding.sha}));
}catch{console.error(JSON.stringify({stage,metrics,font:font?.receipt??null,physicalProof:false,result:'held'}));process.exitCode=1;}
finally{font?.release();}
