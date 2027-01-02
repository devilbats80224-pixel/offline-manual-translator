import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';import packs from '../src/public-draft-result-pack.json' with {type:'json'};
import {verifiedPublicFilenameFooterLiteral} from '../src/native-filename-footer.mjs';import {printedLiteralPolicy} from '../src/printed-literal-policy.mjs';
test('actual WXP retained filename row stays original on seven pages; old unresolved flag uses live footer guard',async()=>{
 const p=packs.find(x=>x.id==='amat-wxp-wxz-correct'),s='AMAT WxP Chamber PM 022511.docx';
 const app=await readFile(new URL('../src/app.mjs',import.meta.url),'utf8'),start=app.indexOf('if(unresolved[k]&&recorded===u.text){const literal=printedLiteralPolicy'),end=app.indexOf('if(special?.primaryOnly)',start);assert.ok(start>=0&&end>start);
 const read=new Function('scope','printedLiteralPolicy','currentFilenameFooter','const {j,u,context,k,termMap,correctionSet,unresolved,recorded}=scope;'+app.slice(start,end)+'return unresolved[k];');
 for(let page=1;page<=p.pages;page++){
  const section=p.nativeSkeleton[page-1],b=p.body[page-1],k=b.lines.indexOf(s),u=section.units[k],context={documentDigest:p.rawSHA,sourcePage:page,sourceOrdinal:k,nativePageLines:b.lines,nativePageUnits:section.units,nativePageRotation:section.view.rotation,nativePageView:section.view};
  assert.ok(b.unresolved[k]);assert.equal(b.result[k],s);assert.equal(verifiedPublicFilenameFooterLiteral(s,context),true);
  const make=()=>({j:{},u,context,k,termMap:new Map(),correctionSet:[],unresolved:[...b.unresolved],recorded:s});
  assert.equal(read(make(),printedLiteralPolicy,()=>verifiedPublicFilenameFooterLiteral(s,context)),false);
  assert.equal(read(make(),printedLiteralPolicy,()=>false),true,'stale/override guard cannot clear old unresolved');
  const changed={...context,nativePageLines:b.lines.map((v,i)=>i===k-1?'Unrelated':v)};
  assert.equal(read({...make(),context:changed},printedLiteralPolicy,()=>true),true,'foreign source must remain unresolved');
 }
});
