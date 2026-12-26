// Only existing signed font package and exact source fixture, no raw output.
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createCanvas as canvas,GlobalFonts} from '@napi-rs/canvas';
import {prepareExactEmbeddedNativeFonts} from './native-role-embedded-fonts.mjs';
import {attestSignedNotoTc} from './signed-noto-tc-font.mjs';
import {reviewedLogicalRolePins,reviewedLogicalRoleTargets} from '../src/logical-role-source-pins.mjs';
import {classifyNativeLogicalRolePaintInputs,prepareReviewedLogicalRolePageOmission} from '../src/native-logical-role-page-omission.mjs';
import {prepareReviewedLogicalRolePhysicalCandidate} from '../src/native-logical-role-physical-candidate.mjs';
export async function withNativeLogicalRoleHostedPhysical(run){
 assert.equal(process.env.NATIVE_LOGICAL_ROLE_HOSTED_PHYSICAL,'1');
 assert.ok(process.env.RUNNER_TEMP);
 const temp=await mkdtemp(path.join(process.env.RUNNER_TEMP,'native-role-font-'));const fonts=[];
 const counts={pages:0,rows:0,provedRows:0,heldRows:0,styleReadyRows:0,styleHeldRows:0,subsetPages:0,heldStages:{},embeddedFonts:{registered:0,comparedGlyphs:0,unboundBefore:0},exterior:{}};
 try{
  const chars=[...new Set(reviewedLogicalRolePins.filter(p=>p.members.length===1).flatMap(p=>[...reviewedLogicalRoleTargets[p.targetSHA]]))].join('');
  for(const style of ['Regular','Bold']){
   const fontPath=path.join(temp,'tc-'+style+'.otf'),receiptPath=path.join(temp,'face-'+style+'.json');
   const receipt=execFileSync('python3',['-B',fileURLToPath(new URL('./signed-noto-tc-face.py',import.meta.url)),path.join(process.env.RUNNER_TEMP,'ubuntu-cjk-font/font.deb'),fontPath,style],{encoding:'utf8',timeout:30000});
   await writeFile(receiptPath,receipt,{flag:'wx',mode:0o600});
   fonts.push(await attestSignedNotoTc({fontPath,receiptPath,target:chars,GlobalFonts,canvas,style}));
  }
  const createCanvas=(w,h)=>{const c=canvas(w,h);c.toBlob=f=>void c.encode('png').then(b=>f(new Blob([b],{type:'image/png'})));return c;};
  const source=await run({physicalCandidate:async a=>{
   counts.pages++;counts.rows+=a.ordinals.length;let stage='initial',detail;
   const open=(data,extra)=>a.open(data,{...extra,useSystemFonts:true,standardFontDataUrl:fileURLToPath(new URL('../node_modules/pdfjs-dist/standard_fonts/',import.meta.url))});
   const scope=await classifyNativeLogicalRolePaintInputs(a.omission,a.source,(b,extra)=>open(b,{...extra,disableFontFace:true}),a.OPS);
   assert.ok(scope);assert.deepEqual([...scope.eligible,...scope.held].sort((x,y)=>x-y),a.ordinals);
   counts.styleReadyRows+=scope.eligible.length;counts.styleHeldRows+=scope.held.length;counts.heldRows+=scope.held.length;
   if(scope.held.length)counts.heldStages['source-mixed-style-held']=(counts.heldStages['source-mixed-style-held']??0)+scope.held.length;
   if(!scope.eligible.length)return;
   // Never paint a whole-page omission if any selected member remains
   // held. In two mixed pages, produce a new exact omission of only the
   // independently uniform members, preserving the untouched mixed Note.
   let omission=a.omission;
   if(scope.held.length){counts.subsetPages++;omission=await prepareReviewedLogicalRolePageOmission({source:a.source,sourceSha:a.omission.binding.sourceSha,pageNumber:a.pageNumber,ordinals:scope.eligible,open:(b)=>open(b,{disableFontFace:true}),OPS:a.OPS,current:()=>true});assert.ok(omission);}
   let fontCustodyHealthy=true;
   const prepareDefaultFonts=async(page,onRefusal)=>{
    const p=await prepareExactEmbeddedNativeFonts({page,OPS:a.OPS,GlobalFonts,canvas,onRefusal:reason=>{if(reason==='font-release')fontCustodyHealthy=false;onRefusal(reason);}});
    if(!p)return null;
    for(const k of Object.keys(counts.embeddedFonts))counts.embeddedFonts[k]+=p.stats[k];
    return {stats:p.stats,release:()=>{let ok=false;try{ok=p.release();}finally{if(!ok)fontCustodyHealthy=false;}return ok;}};
   };
   const candidate=await prepareReviewedLogicalRolePhysicalCandidate({...a,omission,open,createCanvas,prepareDefaultFonts,onStage:(s,d)=>{stage=s;detail=d;}});
   assert.ok(fontCustodyHealthy,'embedded renderer font release must be exact');
   if(!candidate){counts.heldRows+=scope.eligible.length;counts.heldStages[stage]=(counts.heldStages[stage]??0)+scope.eligible.length;
    if(detail&&/^independent-(default|outline)-pixel-(1|1\.5)-exterior-(source|target|carrier|multiple)$/u.test(stage)){
     const aggregate=counts.exterior[stage]??={pages:0,source:{exterior:0,protectedPixels:0,maxDistance:0},target:{exterior:0,protectedPixels:0,maxDistance:0},carrier:{exterior:0,protectedPixels:0,maxDistance:0}};
     aggregate.pages++;
     for(const name of ['source','target','carrier']){
      const row=detail[name];assert.ok(row&&[row.exterior,row.protectedPixels,row.maxDistance].every(x=>Number.isSafeInteger(x)&&x>=0));
      aggregate[name].exterior+=row.exterior;aggregate[name].protectedPixels+=row.protectedPixels;aggregate[name].maxDistance=Math.max(aggregate[name].maxDistance,row.maxDistance);
     }
    }
    return;}
   assert.equal(candidate.binding.physicalAcceptance,'held-until-host-save');assert.equal(candidate.binding.paintAuthority,false);
   assert.deepEqual(candidate.binding.ordinals,scope.eligible);assert.deepEqual(candidate.binding.pixels.map(p=>[p.mode,p.scale]),[['default',1],['default',1.5],['outline',1],['outline',1.5]]);
   counts.provedRows+=scope.eligible.length;
  }});
  assert.equal(counts.pages,9);assert.equal(counts.rows,13);assert.equal(counts.styleReadyRows,10);assert.equal(counts.styleHeldRows,3);assert.equal(counts.subsetPages,2);assert.equal(counts.provedRows+counts.heldRows,13);
  console.log(JSON.stringify({stage:'native-logical-role-hosted-physical',fonts:fonts.map(f=>f.receipt),...counts,saveAcceptance:'held'}));
  // A source-only/held result never satisfies a physical candidate gate.
  assert.ok(counts.provedRows>0,'at least one exact reviewed actual native target carrier must independently pass');
  return source;
 }finally{for(const f of fonts.toReversed())f.release();await rm(temp,{recursive:true,force:false});}
}
