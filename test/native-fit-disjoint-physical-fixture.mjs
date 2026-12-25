// Run only on the exact reviewed candidate's hosted Chromium/Linux font
// lane after the already authenticated Noto CJK package install. A physical
// refusal fails the experiment; source-only success cannot turn it green.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {createCanvas as canvas,GlobalFonts} from '@napi-rs/canvas';
import {readActualDisjointFit} from './native-fit-disjoint-source-fixture.mjs';
import {prepareNativeFitDisjointSource} from '../src/native-fit-disjoint-source.mjs';
import {prepareNativeFitDisjointReplacement} from '../src/pdf-native-display-replacement.mjs';
let stage='signed-font-source',metrics=null;
try{
 const raw=await readActualDisjointFit(process.argv[2]);
 const input={...raw,open:data=>getDocument({data,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url)),disableFontFace:true,useSystemFonts:true,isEvalSupported:false})},plan=await prepareNativeFitDisjointSource(input);assert.ok(plan);
 // Same optical scale, font family, exact glyph count and 8pt floor as
 // the existing native carrier. No additional fonts or lower point size.
 const c=canvas(8,8),g=c.getContext('2d');g.font=(plan.traits.italic?'italic ':'')+(plan.traits.bold?'bold ':'')+'32px "PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
 const m=g.measureText(input.target),available=Math.floor((plan.placementScope[2]-plan.placementScope[0])*4)-2-(plan.placement.x-plan.placementScope[0])*4;
 const carrier=Array.from(input.target).reduce((n,ch)=>n+Math.round(g.measureText(ch).width/32*1000),0)*32/1000;
 metrics={glyphs:Array.from(input.target).length,points:8,requiredPx:Math.max(m.width,m.actualBoundingBoxRight,carrier),availablePx:available,leftBearingPx:m.actualBoundingBoxLeft};
 assert.ok(GlobalFonts.has('Noto Sans CJK TC'),'authenticated hosted font absent');
 assert.ok(Object.values(metrics).every(Number.isFinite));
 stage='actual-native-carrier-floor';
 assert.ok(metrics.requiredPx<=available,'signed font does not fit the exact source interval at existing native floor');
 const createCanvas=(w,h)=>{const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;};
 const result=await prepareNativeFitDisjointReplacement({...input,createCanvas,onStage:s=>{stage=s;}});
 assert.ok(result,'native omission/visible/independent physical and carrier proof required');
 assert.equal(result.binding.sourceSHA,plan.sourceSHA);assert.equal(result.binding.targetSHA,plan.targetSHA);
 assert.deepEqual(result.binding.scopes,[plan.placementScope]);
 assert.deepEqual(result.binding.changes.map(q=>q.scale),[1,1.5]);
 assert.ok(result.binding.changes.every(q=>[q.removed,q.written,q.finalDelta].every(a=>a.length===1&&a[0]>=20)));
 console.log(JSON.stringify({stage,metrics,sourceSHA:plan.sourceSHA,targetSHA:plan.targetSHA,physicalProof:true,sha:result.binding.sha}));
}catch{console.error(JSON.stringify({stage,metrics,physicalProof:false,result:'held'}));process.exitCode=1;}
