import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import {join} from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {readCanonicalReviewedImageOwnerBatch,exactReviewedImageOwnerClaim} from '../src/reviewed-image-owner-canonical.mjs';
import {publicImageReadingCatalog} from '../src/public-technical-image-reading-catalog.mjs';
const claims=publicImageReadingCatalog.filter(c=>c.photoAdjacentReading===true);assert.equal(claims.length,5);
for(const c of claims.filter(c=>!process.argv[3]||c.document===process.argv[3])){
 const source=new Uint8Array(await readFile(join(process.argv[2],c.document+'.pdf')));
 const records=await readCanonicalReviewedImageOwnerBatch({source,edition:c.edition,OPS,open:(data,options)=>getDocument({data,...options,verbosity:VerbosityLevel.ERRORS})});
 assert.equal(records.filter(r=>exactReviewedImageOwnerClaim(r,c)).length,1);
 assert.equal(records.some(r=>exactReviewedImageOwnerClaim(r,{...c,regionRGBAsha:'0'.repeat(64)})),false);
 console.log(JSON.stringify({document:c.document,page:c.page,source:c.source,target:c.target,operator:c.operatorIndex,sourceOnly:true,renderedPages:0,OCR:0}));
}
