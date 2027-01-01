import {atomicPrimaryHostRasterEvidence,atomicPrimaryHostStage} from '../src/pdf-native-atomic-primary-wire.mjs';

// Failure-only projection for the existing RIT actual renderer assertion.
// No source, pixel values, arbitrary diagnostic text or additional acceptance.
export function atomicIndependentRasterFailure(diagnostic){
 const hostStage=atomicPrimaryHostStage(diagnostic?.hostStage);
 const failure=(reason,details={})=>({case:'atomic-independent-renderer-exterior',page:7,expected:'host-proved; both existing independent renderer scales with protected exterior',actual:{reason,hostStage,...details}});
 if(!diagnostic||typeof diagnostic!=='object')return failure('diagnostic-missing');
 if(diagnostic.hostStage==null)return failure('host-stage-missing');
 if(diagnostic.hostStage!=='host-proved')return failure('host-stage-not-proved');
 if(diagnostic.rasterEvidence==null)return failure('raster-evidence-missing');
 const evidence=atomicPrimaryHostRasterEvidence(diagnostic.rasterEvidence);
 if(!evidence)return failure('raster-evidence-invalid');
 for(const [i,r] of evidence.entries()){
  const {state,outside,shared}=r.defaultCandidate,detail={scale:r.scale,state,outside,shared};
  if(shared!==0)return failure('candidate-shared',detail);
  if(state==='pass'&&outside===0)continue;
  if(r.sourceRemoval?.unexplainedExterior===0&&outside===r.sourceRemoval.fringe.reduce((a,b)=>a+b,0)&&(i===0||outside===0))continue;
  return failure(outside?'candidate-exterior-unproved':state==='ink-count'?'candidate-ink-unproved':'candidate-shape-unproved',detail);
 }
 return null;
}
