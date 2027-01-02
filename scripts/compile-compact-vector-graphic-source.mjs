// Recompile exact derived graphic source role only from already independently
// verified local source-review authorities; no original PDF or page pixels.
import {writeFile} from 'node:fs/promises';
import {compileCurrentRetainedVectorGraphicSource} from '../src/fresh-reviewed-graphic-source.mjs';
import {hasReviewedVectorWordmark} from '../src/reviewed-vector-wordmark-caption.mjs';
import manifest from '../src/public-manual-source-manifest.json' with {type:'json'};
const entries=[];
for(const doc of manifest.rows)for(let p=1;p<=doc.pages;p++)if(hasReviewedVectorWordmark(doc.sha256,p)){const q=compileCurrentRetainedVectorGraphicSource(doc.sha256,p);if(q)entries.push(q);}
if(!entries.length)throw Error('No independently current exact source role found');
const out={schema:'compact-approved-vector-wordmark-original-role-v1',sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,entries};
await writeFile(new URL('../src/compact-reviewed-vector-wordmark-source.json',import.meta.url),JSON.stringify(out)+'\n');
console.log(JSON.stringify({entries:entries.length,owners:entries.reduce((n,e)=>n+e.sourceOwners.length,0),approved:entries.reduce((n,e)=>n+e.rows.length,0),nativeOverlaps:entries.reduce((n,e)=>n+e.nativeOverlap.length,0),sourceOnly:true}));
