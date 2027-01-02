// Exact previously false RPS23 conflict owners, not a new translation or a
// blanket exemption for any SKU. Reuse already extracted current pages.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readRpsMaintenanceBody} from '../src/rps-maintenance-body.mjs';
import {deriveConsumableTerms,catalogConflict} from '../src/document-consumables.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {resolveScopedLexicalTerms,scopedLexicalConflict} from '../src/scoped-lexical-resolution.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from '../src/reviewed-accepted-page-associations.mjs';
import {verifiedPublicSource} from '../src/verified-public-query.mjs';
import {reviewedCorpusTerms} from '../src/verified-corpus-terms.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {parseGlossary,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
export const resolvedRpsEdition='fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899';
const pins=[
 [3,'3a8b307c5b5f80fa4333a11fcb0c4941f1be33745a2589555b751bf6df52c5fa','0a1ba09724ac2ff91ebb756ed70c98984cdf2f9d9e81ca0edf6a35db9140e9d5','ca6d1cfee3d40f59e3a8801ebaa4663d3aedf418d6ed69fcf1406407ff1cb08f',/頂部入口.*電漿點火頭/u],
 [4,'969dacf5ba2845857bd176de58a1ed3c1a6830537bdfee6c56d3544654a8ce48','10955dc7aff8d0b6e831dacb617008e5ce1e2a2a1a46450cce97a5210af18190','7292e9dec8f0a206f765d65c21916922acf57ca2282a28f10e44ea4af827a147',/從 RPS 模組下方操作.*可彎式清潔棉棒.*出口內部/u],
 [5,'5cc9fb20044ed30eaf4e6fe237ec28225aabb25104eccfb5399ba6c0b022b0e6','b2bdd16a28281dbaa621907a490f2b39410299ba28cdc705811b5315d7c18e34','ea015e9d3eddba71ccb9187a652bea4782aafd72793c79068deca8b40cd1be28',/MiraWIPE® 帶繩高纖無塵布.*最後一道清潔/u]
];
export async function verifyResolvedRpsContext({edition,sections}){
 assert.equal(edition,resolvedRpsEdition);assert.equal(sections.length,6);
 const profile=detectDocumentProfile(sections),terms=parseGlossary(defaultTerms(profile)),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]),resolved=resolveScopedLexicalTerms({defaults:terms,current:terms,catalogue,reviewed:reviewedCorpusTerms(sections,edition),reviewedAuthoritative:!!verifiedPublicSource(edition)});
 let provider=0;const targets=[];
 for(const [page,sourceSHA,targetSHA,evidenceSHA,meaning] of pins){
  const section=sections[page-1],selected=section.units.filter(u=>H(u.orig)===sourceSHA);assert.equal(selected.length,1);const source=selected[0].orig,lines=section.units.map(u=>u.orig),index=lines.indexOf(source);
  assert.equal(catalogConflict(source,catalogue),null);assert.equal(scopedLexicalConflict(source,resolved),null);
  assert.equal(catalogue.has('rps23'),false,'kit token cannot become an independent consumable candidate');
  const native=readRpsMaintenanceBody(source,lines),positive=readPositiveApprovedSense(source,{edition,page,kind:'body'}),exact=readAcceptedPageAssociation({edition,page,kind:'body',source});
  assert.equal(native?.conflict,false);assert.equal(H(native.text),targetSHA);assert.match(native.text,meaning);assert.equal(positive?.scope,'exact-source-origin');assert.equal(positive.targetSHA,targetSHA);assert.equal(exact?.evidenceSHA,evidenceSHA);assert.equal(exact.translation,native.text);
  const draft=await renderText(source,resolved.terms,async()=>{provider++;throw Error('approved RPS source should not infer');},{maintenanceContext:true,documentMaintenanceContext:true,nativePageLines:lines,documentDigest:edition,sourcePage:page});
  assert.equal(draft.text,native.text);assert.equal(!!draft.issue,false);assert.equal(!!draft.untranslated,false);targets.push(targetSHA);
  const noHeading=lines.slice();noHeading[index-1]='Unrelated printed heading';assert.equal(readRpsMaintenanceBody(source,noHeading),null);
  const restricted=lines.slice();restricted[index+1]='Do not wipe the RPS inlet or use the MiraWIPE string.';assert.equal(readRpsMaintenanceBody(source,restricted)?.conflict,true);
  assert.equal(readAcceptedPageAssociation({edition:'0'.repeat(64),page,kind:'body',source}),null);assert.equal(readAcceptedPageAssociation({edition,page:99,kind:'body',source}),null);assert.equal(readAcceptedPageAssociation({edition,page,kind:'body',source:source+'!'}),null);
 }
 assert.equal(new Set(targets).size,3);assert.equal(provider,0);
 // A genuine contradictory standalone SKU remains a source conflict. Only
 // exact recognized composite source roles relinquish this old false hold.
 const genuine=deriveConsumableTerms([{units:[{text:'Foamtec International'},{text:'HT7654 MiraWIPE®'},{text:'HT7654 UltraSOLV® Sponge'}]}]);
 assert.equal(genuine.conflicts.has('ht7654'),true);assert.equal(genuine.has('ht7654'),false);assert.equal(catalogConflict('Use HT7654',genuine),'HT7654');
 return {owners:3,provider,wrongScopeNegatives:9,contextNegatives:6,genuineConflict:1};
}
