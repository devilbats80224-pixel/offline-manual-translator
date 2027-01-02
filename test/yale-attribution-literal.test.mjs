import test from 'node:test';import assert from 'node:assert/strict';import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {readEarlyBundledDraft} from '../src/reviewed-results-pack.mjs';
import {verifiedInstitutionHeaderLiteral,printedLiteralPolicy} from '../src/printed-literal-policy.mjs';import {renderText} from '../src/core.mjs';
test('Yale exact original attribution owners preserve personal names, not unrelated prose or arbitrary capitalization',async()=>{
 const p=packs.find(x=>x.id==='yale-kla-p7'),lines=p.nativeSkeleton[0].units.map(u=>u.orig),old=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body[0],base={documentDigest:p.rawSHA,sourcePage:1,nativePageLines:lines};
 for(const n of [7,18,20,21]){const s=lines[n],ctx={...base,sourceOrdinal:n};assert.equal(old.result[n],s);assert(verifiedInstitutionHeaderLiteral(s,ctx));assert.equal(printedLiteralPolicy(s,ctx).approved,true);assert.deepEqual(await renderText(s,new Map(),()=>{throw Error('must not infer author identity');},ctx),{text:s,caution:false,review:false});for(const bad of [{...ctx,sourcePage:2},{...ctx,documentDigest:'f'.repeat(64)},{...ctx,sourceOrdinal:0},{...ctx,nativePageLines:lines.map((x,i)=>i===0?'changed':x)}])assert.equal(verifiedInstitutionHeaderLiteral(s,bad),false);}
 assert.equal(verifiedInstitutionHeaderLiteral(lines[19],{...base,sourceOrdinal:19}),false);
});
test('Yale independently repeated page2 author identity is the same person, not a new inferred Chinese name',async()=>{
 const p=packs.find(x=>x.id==='yale-kla-p7'),lines=p.nativeSkeleton[1].units.map(u=>u.orig),old=readEarlyBundledDraft({sha:p.rawSHA,bytes:p.rawBytes,recipe:p.recipe}).body[1],ctx={documentDigest:p.rawSHA,sourcePage:2,nativePageLines:lines,sourceOrdinal:7},s=lines[7];
 assert.equal(old.result[7],s);assert(verifiedInstitutionHeaderLiteral(s,ctx));assert.equal(printedLiteralPolicy(s,ctx).approved,true);assert.deepEqual(await renderText(s,new Map(),()=>{throw Error('must not infer author identity');},ctx),{text:s,caution:false,review:false});
 for(const bad of [{...ctx,sourcePage:1},{...ctx,sourcePage:3},{...ctx,sourceOrdinal:6},{...ctx,documentDigest:'f'.repeat(64)},{...ctx,nativePageLines:[...lines.slice(0,-1),'changed']}])assert.equal(verifiedInstitutionHeaderLiteral(s,bad),false);
});
