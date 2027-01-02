// Private source-metadata compiler; never copies archived page/PDF/PNG or body/old OCR text.
import fs from 'node:fs';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {validateInstalledVisualSourceReview} from '../src/reviewed-results-pack.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {boundedSourceSHA256 as H} from '../src/bounded-source-sha.mjs';
import a1 from '../src/current-photo-source-reading-a1.json' with{type:'json'};
import a2 from '../src/current-photo-source-reading-a1-second.json' with{type:'json'};
import a3 from '../src/current-photo-source-reading-a1-third.json' with{type:'json'};
const newer=[...a1.entries,...a2.entries,...a3.entries];
const sha=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
const entries=[],held=[];
for(const p of packs.filter(p=>p.sourceVisualReviewAmendment)){
 const a=p.sourceVisualReviewAmendment;if(!validateInstalledVisualSourceReview(p)){held.push({edition:p.rawSHA,reason:'source-review-not-current'});continue;}
 for(const x of a.pages){
  const page=x.page,v=p.nativeSkeleton[page-1].view,why=reason=>held.push({edition:p.rawSHA,page,reason});
  if(!x.sourceXObjects.length){why('zero-raster-distinct-vector-proof');continue;}
  if(newer.some(e=>e.edition===p.rawSHA&&e.page===page&&(Array.isArray(e.sourceReviewEvidence?.sourceGraphicRows)||sha(e.sourceReviewEvidence?.currentUILocalizationSHA)))){why('newer-independent-source-roster-already-active');continue;}
  if(v.rotation!==0||v.userUnit!==1||v.viewBox[0]!==0||v.viewBox[1]!==0||v.viewBox[2]!==v.width||v.viewBox[3]!==v.height){why('source-coordinate-role-not-bound');continue;}
  // Explicit original independent review classifies each unreadable photo.
  // Ambiguous unreadability is never inferred from an OCR failure.
  const unreadable=x.remainingUncertain;
  if(unreadable.some(o=>!/(?:unreadable|not reliably legible|no reliable transcription|not a reliable independent reading|partially hidden)/iu.test(o.reason))){why('unclassified-source-uncertainty');continue;}
  const rows=x.sourceVisualReadings.map(r=>{const q=readAcceptedPageAssociation({edition:p.rawSHA,page,kind:'image',source:r.source}),s=readPositiveApprovedSense(r.source,{edition:p.rawSHA,page,kind:'image'});return q?.translation===r.target&&s?.scope==='exact-source-origin'&&s.targetSHA===q.targetSHA&&[q.sourceSHA,q.targetSHA,q.evidenceSHA].every(sha)?{source:r.source,target:r.target,sourceSHA:q.sourceSHA,targetSHA:q.targetSHA,evidenceSHA:q.evidenceSHA,ownerRGBA:r.imageRGBA_SHA}:null;});
  if(rows.some(r=>!r)){why('current-source-target-not-independently-approved');continue;}
  const owners=x.sourceXObjects.flatMap(o=>o.topBasedPageRects.map(b=>({xref:o.xref,width:o.size[0],height:o.size[1],rgbaSHA:o.rgbaSHA,box:[b[0],v.height-b[3],b[2],v.height-b[1]],role:unreadable.some(u=>u.xref===o.xref)?'original-source-unreadable-preserve':rows.some(r=>r.ownerRGBA===o.rgbaSHA)?'original-readable-graphic-preserve':'original-graphic-no-independent-readable-text-preserve'})));
  if(owners.length!==p.images[page-1].imageReview.images||new Set(owners.map(o=>JSON.stringify([o.width,o.height,o.box]))).size!==owners.length){why('source-owner-roster-not-unique');continue;}
  const duplicateRows=[...new Map(x.rows.flatMap(r=>r.state==='native-reference-ocr-retired'?r.native.map(n=>[n.ordinal,{ordinal:n.ordinal,sourceSHA:n.sourceSHA}]):[])).values()];
  entries.push({edition:p.rawSHA,page,sourceBytes:p.rawBytes,pageCount:p.pages,viewBox:v.viewBox,rotation:v.rotation,userUnit:v.userUnit,sourceReviewSHA:H(JSON.stringify(x)),sourceEvidenceSHA:a.sourceEvidenceSHA,sourceCaptureSHA:a.sourceCaptureSHA,owners,rows,duplicateRows});
 }
}
const out={schema:'compact-current-original-reviewed-graphic-roster-v1',sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,entries};
fs.writeFileSync(new URL('../src/compact-reviewed-original-graphic-rosters.json',import.meta.url),JSON.stringify(out)+'\n');
console.log(JSON.stringify({entries:entries.map(e=>({edition:e.edition,page:e.page,owners:e.owners.length,rows:e.rows.length,unreadable:e.owners.filter(o=>o.role==='original-source-unreadable-preserve').length})),held},null,2));
