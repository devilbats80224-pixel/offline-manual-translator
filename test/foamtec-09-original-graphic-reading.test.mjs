import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import evidence from '../src/foamtec-09-original-graphic-source-evidence.json' with {type:'json'};
import {adjacentWordmarkDimensions,adjacentWordmarkRows} from '../src/reviewed-adjacent-wordmark.mjs';
import {validateInstalledVisualSourceReview} from '../src/reviewed-results-pack.mjs';
const H=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
test('Fo09: actual original owner review retires native OCR contamination, not native body or genuine logo',()=>{
 const p=packs.find(p=>p.id==='foamtec-09'),a=p.sourceVisualReviewAmendment;
 assert.ok(validateInstalledVisualSourceReview(p));
 assert.equal(a.sourceEvidenceSHA,H(evidence));
 assert.deepEqual(evidence.map(x=>x.objects.length),[1,5,0]);
 assert.equal(evidence[2].paths.length,18);
 assert.ok(evidence[2].paths.every(x=>x.type==='f'&&x.extent[3]-x.extent[1]<1.3&&x.extent[2]-x.extent[0]>30));
 assert.deepEqual(p.images.map(x=>x.imageReview.labels),[3,0,0]);
 assert.deepEqual(p.images.map(x=>x.imageReview.nativeDuplicate),[8,11,6]);
 assert.deepEqual(p.images.map(x=>x.imageReview.unplaced),[3,0,0]);
 assert.equal(adjacentWordmarkDimensions(517,254),true);
 assert.deepEqual(p.images[0].lines,adjacentWordmarkRows.map(x=>x.source));
 assert.deepEqual(p.images[0].result,adjacentWordmarkRows.map(x=>x.translation));
 assert.equal(a.pages[0].oldImageReceipt.result[0],'豐美國際（Foamtec International）｜Wilshire 污染管制部｜專做關鍵表面清潔');
 assert.ok(p.body[2].result[20].includes('扇形區域'));
 assert.ok(a.pages.every((r,i)=>H(p.body[i].lines)===evidence[i].nativeSourceSHA&&r.oldImageReceiptSHA===H(r.oldImageReceipt)));
 assert.equal(a.paintAuthority,false);assert.equal(a.saveAuthority,false);assert.equal(a.semanticApproved,false);
 for(const mutate of [x=>x.images[1].imageReview.graphicSourceUnknown=1,x=>x.sourceVisualReviewAmendment.pages[2].rows[5].native[0].sourceSHA='0'.repeat(64),x=>x.body[2].lines[20]='modified source',x=>x.sourceVisualReviewAmendment.pages[1].sourceXObjects[0].rgbaSHA='0'.repeat(64)]){
  const x=structuredClone(p);mutate(x);assert.equal(validateInstalledVisualSourceReview(x),false);
 }
});
