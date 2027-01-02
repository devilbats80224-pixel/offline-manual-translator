import {currentFo13FigureWholeSource} from './current-fo13-figure-source.mjs';
// Existing independently reviewed public source readings only. No original
// manual text is bundled: the exact source is reconstructed from live native
// glyph members under a full-edition, raw-page and native-geometry digest.
// This proof is reading-only; never an owner, placement or learning grant.
import {readReticleUnloadUiPair,readReticleUnloadUiWhole} from './publisher-equipment-ui-relations.mjs';
import catalog from './public-reconstructed-body-catalog.json' with {type:'json'};
import reviewedComplete from './reviewed-complete-native-source-groups.json' with {type:'json'};
import {recoverInterleavedDurationReading} from './native-interleaved-duration-reading.mjs';
import {nativeRepeatedBomGlyphs} from './pdf-interleaved-bom.mjs';
import {nativeItemOwnershipForPage} from './native-item-ownership.mjs';
import {readNativeRecoveredLegacyOwnerMap} from './native-page-text.mjs';
import {readNitrideResidueExplanation} from './narrative-zh.mjs';
import {readCurrentApprovedNativeWholeGroups} from './approved-native-group-source.mjs';
import {nativeItemOwnershipForDocument,nativeOwnedPrimaryLineIndicesForDocument} from './native-item-ownership.mjs';
import {nativeRaisedDegreeGroups} from './native-raised-degree-groups.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {admitsDomainSentence} from './domain-candidate-admission.mjs';
import {acceptsApprovedBrandText} from './approved-consumable-brands.mjs';
import {acceptsApprovedEtchText} from './etch-equipment-terms.mjs';
import {printedNumericInvariant,printedNumericTokens} from './printed-literal-policy.mjs';
import {translationIssues} from './translation-quality.mjs';
import {captureAutomaticSourceGraph,detectAutomaticMemoryScopeForDocument} from './automatic-translation-memory.mjs';
import {detectDocumentProfile} from './document-profile.mjs';
import {conditionScreen,exactBrandOrder} from './whole-source-operational-screen.mjs';
import {singleReadingPins,reviewedReadingTargets} from './reviewed-reconstructed-reading-pins.mjs';
import {recoveredMaintenanceReading} from './recovered-maintenance-reading.mjs';
import {projectRequiredTerminology} from './required-chamber-terminology.mjs';
import {readClosedReviewedFragmentRole} from './native-reviewed-closed-fragment-role.mjs';
import {readAcceptedPageAssociation,readPositiveApprovedSense} from './reviewed-accepted-page-associations.mjs';
const freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
freeze(catalog);
freeze(reviewedComplete);
const byPage=new Map(catalog.map(g=>[g.edition+':'+g.page,g]));
const reviewedByPage=new Map(reviewedComplete.pages.map(g=>[g.edition+':'+g.page,g]));

// Distinct exact native grouping shapes may coexist for the same original
// page. A variant shares the original raw and font identity, but its live
// native shape selects only its own independently reviewed whole members.
// This pure metadata selection grants no source, placement or store proof.
export function selectReviewedNativeShapeVariant(prior,variants,shape){
 try{
  if(!prior||!Array.isArray(variants)||!shape||shape.nativeSHA===prior.nativeSHA||
     shape.rawSHA!==prior.rawSHA||shape.fontPartitionSHA!==prior.fontPartitionSHA)return null;
  const hits=variants.filter(v=>v?.edition===prior.edition&&v.page===prior.page&&v.nativeSHA===shape.nativeSHA);
  if(hits.length!==1)return null;
  const v=hits[0],keys=['edition','page','pageCount','rotation','rawCount','rawSHA','fontPartitionSHA'];
  return keys.every(k=>own(v,k)&&v[k]===prior[k])&&own(v,'nativeSHA')&&/^[0-9a-f]{64}$/u.test(v.nativeSHA)&&
    dense(v.groups,20)&&v.groups.length?v:null;
 }catch{return null;}
}

const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
const shaText=text=>digest(new TextEncoder().encode(text));
const own=(x,k)=>{const d=Object.getOwnPropertyDescriptor(x,k);return !!d&&Object.hasOwn(d,'value');};
const finite=n=>typeof n==='number'&&Number.isFinite(n);
function dense(a,max){if(!Array.isArray(a)||a.length>max||Reflect.ownKeys(a).length!==a.length+1)return false;for(let i=0;i<a.length;i++)if(!own(a,String(i)))return false;return true;}
// Semantic screening only, after the caller's existing exact raw-page,
// geometry, font and owner checks. A historical native extraction can
// contain a proven damaged ligature; only the already-reviewed source pin
// and exact historical target may recover its semantic source for QA.
// No source text, native ownership, target or paint authority is changed.
export function legacyPrimaryConditionSource({edition,page,ordinal,source,target}={}){
 try{
  if(typeof source!=='string'||typeof target!=='string')return null;
  if(!source.includes('\ufffd'))return source;
  if(source.split('\ufffd').length!==2)return null;
  const sourceSHA=boundedSourceSHA256(source),targetSHA=boundedSourceSHA256(target),g=byPage.get(edition+':'+page);
  const historical=g?.legacyCompletePrimary?.filter(pin=>g.members[pin.member]?.index===ordinal&&pin.sourceSHA===sourceSHA&&pin.targetSHA===targetSHA);
  if(historical?.length!==1)return null;
  const pins=singleReadingPins.filter(r=>r[0]===edition&&r[1]===page&&r[2]===ordinal&&r[3]===sourceSHA);
  if(pins.length!==1)return null;
  const pin=pins[0],logical=['ff','fi','fl','ffi','ffl','tt'].map(x=>source.replace('\ufffd',x)).filter(x=>boundedSourceSHA256(x)===pin[4]);
  if(logical.length!==1)return null;
  const previous=reviewedReadingTargets[pin[5]];
  if(!previous||boundedSourceSHA256(previous)!==pin[5]||recoveredMaintenanceReading(logical[0])?.text!==previous)return null;
  return logical[0];
 }catch{return null;}
}

export const publicReconstructedBodyPages=Object.freeze([...catalog,...reviewedComplete.pages.filter(g=>!byPage.has(g.edition+':'+g.page))].map(({edition,page,pageCount,rotation,rawCount})=>Object.freeze({edition,page,pageCount,rotation,rawCount})));
function snapshot(raw,section){
 if(!raw||!own(raw,'items')||!dense(raw.items,1500)||!section||!['p','view','units'].every(k=>own(section,k))||!own(section.view,'rotation')||!dense(section.units,1500))return null;
 const items=raw.items,units=section.units,rawRows=[],nativeRows=[],transforms=[],boxes=[];
 for(const u of items){
  if(!u||!['str','dir','transform','width','height','hasEOL'].every(k=>own(u,k))||typeof u.str!=='string'||typeof u.dir!=='string'||!dense(u.transform,6)||u.transform.length!==6||!u.transform.every(finite)||!finite(u.width)||!finite(u.height)||typeof u.hasEOL!=='boolean')return null;
  transforms.push(u.transform);rawRows.push([u.str,u.dir,u.transform.slice(),u.width,u.height,u.hasEOL]);
 }
 for(const u of units){
  if(!u||!['text','orig','boxes'].every(k=>own(u,k))||typeof u.text!=='string'||u.orig!==u.text||!dense(u.boxes,20)||!u.boxes.length)return null;
  const row=[];boxes.push(u.boxes);
  for(const b of u.boxes){
   if(!b||!['x','y','w','h'].every(k=>own(b,k)&&finite(b[k]))||Object.hasOwn(b,'noOverlay')&&(!own(b,'noOverlay')||typeof b.noOverlay!=='boolean'))return null;
   row.push([b.x,b.y,b.w,b.h,b.noOverlay===true]);
  }
  nativeRows.push([u.text,u.orig,row]);
 }
 return {raw,section,items,units,view:section.view,p:section.p,rotation:section.view.rotation,itemRefs:items.slice(),unitRefs:units.slice(),transforms,boxes,boxRefs:boxes.map(b=>b.slice()),rawRows,nativeRows,rawShape:JSON.stringify(rawRows),nativeShape:JSON.stringify([section.p,section.view.rotation,nativeRows])};
}
const equalRefs=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function live(s){
 try{const n=snapshot(s.raw,s.section);return !!n&&n.items===s.items&&n.units===s.units&&n.view===s.view&&n.p===s.p&&n.rotation===s.rotation&&n.rawShape===s.rawShape&&n.nativeShape===s.nativeShape&&equalRefs(n.itemRefs,s.itemRefs)&&equalRefs(n.unitRefs,s.unitRefs)&&equalRefs(n.transforms,s.transforms)&&equalRefs(n.boxes,s.boxes)&&n.boxRefs.every((b,i)=>equalRefs(b,s.boxRefs[i]));}catch{return false;}
}
// Explicit multi-member, source-reading-only page format. Each complete
// joined clause must own its distinct consecutive native members; the exact
// union of changed members is the affected list. Retained singleton readings
// may keep the existing exact old target hash, but never grant authority to
// another group or to an overlapping row. Legacy primary/raw formats keep
// their original validator unchanged.
function nativeReadingPartition(g,rows){
 if(g.nativeGroups!==true||Object.hasOwn(g,'primaryGroups')||!dense(g.members,20)||!g.members.length||!dense(g.affected,100)||!g.affected.length)return false;
 const affected=g.affected.map(x=>x?.index);
 if(affected.some((i,k)=>!Number.isSafeInteger(i)||!rows[i]||k>0&&i<=affected[k-1]))return false;
 const owned=[];let last=-1;
 for(const m of g.members){
  if(!m||Object.hasOwn(m,'indices')||Object.hasOwn(m,'slices'))return false;
  const joined=Object.hasOwn(m,'nativeIndices'),single=Number.isInteger(m.index);
  if(joined===single||Object.hasOwn(m,'index')!==single)return false;
  const indices=joined?m.nativeIndices:[m.index];
  if(!dense(indices,20)||indices.length<(joined?2:1)||indices.some((i,k)=>!Number.isSafeInteger(i)||!rows[i]||i<=last||k>0&&i!==indices[k-1]+1))return false;
  last=indices.at(-1);
  if(m.targetSHA===null){
   if(joined||typeof m.retainTargetSHA!=='string'||Object.hasOwn(m,'target')||affected.includes(indices[0]))return false;
  }else{
   if(typeof m.target!=='string'||typeof m.targetSHA!=='string'||Object.hasOwn(m,'retainTargetSHA')||indices.some(i=>!affected.includes(i)))return false;
   owned.push(...indices);
  }
 }
 return equalRefs(owned,affected);
}
// Fo11 already has two independently placed BOM primary groups. This
// supplemental reading does not participate in those groups or grant any
// new paint. A printed raised degree is projected only for comparison:
// retain all original native source bytes and the literal source display.
async function exactFo11DegreeSupplement(g,s,current){
 const q=g.supplementalNativeGroup,indices=[9,10,11,12,13];
 if(g.edition!=='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39'||g.page!==1||g.pageCount!==1||
    g.nativeGroups===true||g.members.length!==2||g.primaryGroups?.length!==2||
    !equalRefs(g.affected.map(r=>r.index),[17,18,19,20,21,22])||!q||
    Reflect.ownKeys(q).length!==5||!['affected','sourceSHA','projectedSourceSHA','targetSHA','target'].every(k=>own(q,k))||
    !dense(q.affected,5)||q.affected.some(r=>!r||Reflect.ownKeys(r).length!==2||!own(r,'index')||!own(r,'sourceSHA'))||!equalRefs(q.affected.map(r=>r.index),indices)||
    q.sourceSHA!=='22623f38ad925d8f019cd76221c054e1f577ed335683721c3be3b1c3bb5a814b'||
    q.projectedSourceSHA!=='c43df67eabec0d5a4a0ac78e8593fe7bb92cc4455988a65f5b67b52f1150cf1c'||
    q.targetSHA!=='8cfb5ce7b339e04d83531b854769a2551215631c45c28cc13b23a489c079f592'||typeof q.target!=='string')return null;
 const rawHashes=['446717374e71b6da6cdc825b291eea2ea8202b07a6c5471340c10b0f22c49399','4b8987597a2ee0f16a0765e80932afd5bf8bc5db0d7ebd408a5be80dda5798e6','6dae0b40514dada44b2557effa1189ac709b53b0b455a2a8ecd95fe65d27ed5f'];
 const [base,raised,suffix]=s.rawRows.slice(42,45);
 if(!base||!raised||!suffix||!base[0].endsWith('65')||raised[0]!=='o'||suffix[0]!=='C,'||
    base[2][0]!==suffix[2][0]||raised[2][0]>=base[2][0]||raised[2][5]<=base[2][5]||suffix[2][5]!==base[2][5]||
    Math.abs(base[2][4]+base[3]-raised[2][4])>=.2||Math.abs(raised[2][4]+raised[3]-suffix[2][4])>=.2)return null;
 for(const [i,row] of [base,raised,suffix].entries())if(await shaText(JSON.stringify(row))!==rawHashes[i]||!current())return null;
 const pieces=[];
 for(const r of q.affected){
  const row=s.nativeRows[r.index];
  if(!row||Reflect.ownKeys(r).length!==2||!own(r,'index')||!own(r,'sourceSHA')||await shaText(row[0])!==r.sourceSHA||!current())return null;
  pieces.push(row[0]);
 }
 if(!pieces[1].endsWith('65')||pieces[2]!=='o'||pieces[3]!=='C,')return null;
 const source=pieces.join(' '),projected=[pieces[0],pieces[1]+'°'+pieces[3],pieces[4]].join(' ');
 if(await shaText(source)!==q.sourceSHA||!current()||await shaText(projected)!==q.projectedSourceSHA||!current()||
    await shaText(q.target)!==q.targetSHA||!current()||!printedNumericInvariant(projected,q.target).exact||
    translationIssues(projected,q.target,true).length)return null;
 return {reading:Object.freeze({source,sourceSHA:q.sourceSHA,target:q.target,targetSHA:q.targetSHA,retainTargetSHA:null,index:null,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false}),affected:q.affected};
}
// The RIT reference list prints the PAS 5500 model suffix /300 in the
// last of six publication titles, not a physical measurement or compound
// unit. Only this exact source/geometry and reviewed target can use the
// role projection; preserve all original numeric spelling and order.
const ritReferenceEdition='311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9';
async function exactRitReferenceModelSuffix(g,s,current){
 const r=g.members?.[0],p=g.primaryGroups?.[0];
 if(g.referenceModelSuffix!==true||g.edition!==ritReferenceEdition||g.page!==1||g.pageCount!==11||g.nativeGroups===true||
    g.members.length!==1||g.primaryGroups.length!==1||g.affected.length!==1||g.affected[0].index!==13||
    !r||r.index!==13||p?.member!==0||p.rows?.length!==1||p.rows[0].index!==13||
    r.sourceSHA!=='147cab704a7cc7f2e82b11f6d0210fcba7fd9abcb7b08df26957c17c0e475fa9'||
    r.targetSHA!=='30073f94c0e75cfb50d28dbf0c482c7d61b45d75a3bc65f3385f69fb47f984be'||typeof r.target!=='string')return false;
 const titleHashes=['af7fad15382b7f70202466ffa5ee7811e63617ba9db7d32accf591590915521b','873644478dd88c0f9e3b76e970d1e8afd906ebc908336a23b0d4768a4b36f40f','bad7a20f1bb32e182dd3ab94acc1a0d943414886f8bc4aaa9e215a0f394c90ed','f39156f48d053fa0a7c014d75d900adc2ceb8f6a04eff1ca50fb877254363f56','4024ad76f87746785b9a19fb0c14cf16c3f9ecb3d3a6ed70b50275590e9bb685','2d1a1740e1b878ccf8fe93e397b94078edcb1130a603bb52ef1eb0e2b7bc7ac2'];
 const titles=s.rawRows.slice(46,52),source=s.nativeRows[13]?.[0],target=r.target;
 if(titles.length!==6||typeof source!=='string'||titles.slice(0,5).some(t=>t[0].includes('/300'))||!titles[5][0].includes('/300')||
    titles.some((t,i)=>i&&(t[2][4]!==titles[0][2][4]||t[2][5]>=titles[i-1][2][5]))||
    titles.map(t=>t[0]).join(' ').replace(/\s+/g,' ').trim()!==source||
    (source.match(/\/300/g)||[]).length!==1||(target.match(/\/300/g)||[]).length!==1||
    (source.match(/PAS 5500/g)||[]).length!==4||(target.match(/PAS 5500/g)||[]).length!==4||
    !equalRefs(printedNumericTokens(source),['5500','5500','5500','5500','300'])||
    !equalRefs(printedNumericTokens(target),printedNumericTokens(source)))return false;
 for(const [i,t] of titles.entries())if(await shaText(JSON.stringify(t))!==titleHashes[i]||!current())return false;
 const sourceRole=source.replace('/300','MODEL-SUFFIX'),targetRole=target.replace('/300','MODEL-SUFFIX');
 return await shaText(source)===r.sourceSHA&&current()&&await shaText(target)===r.targetSHA&&current()&&
  await shaText(sourceRole)==='2a1b2d0c75837cabbe4e8ff044092f8d8035657d192ae4e75d4d528164a46b33'&&current()&&
  await shaText(targetRole)==='1b2fd0e7f0fc1d87a91ca0e8b925856948051062406bdca63ae1fa37ac42a36b'&&current()&&
  printedNumericInvariant(sourceRole,targetRole).exact&&!translationIssues(source,target,true).length;
}
// Exact two raised-degree source readings in the RIT TEOS edition. The
// glyph remains the original source letter in the displayed reading; only
// the numeric comparison sees the independently proved raised °C role.
const teosDegreeEdition='5b3e3c74885d505247a36a98916158e555458e61ebc71aae0d40313e8023fbe7';
const teosDegreeSpecs=freeze({
 2:{indices:[7,8,9],temperature:'390',rawStart:21,rawHashes:['df3d12c3f1610f92bac1c359d5b79d38cdebdedcbb25996a251a65d9e70f676d','5fdecb9c433a1b64e2df3bf2e2f86b8b16d9c3c2936872422b52b8b3514e155d','8198f228a4b84ab84ba4869b1f73f00c9452a9e3d84dc3f9919125faedfd8cb1'],sourceSHA:'e80cb169631ad815f19898bce54dcee39c46a4dd334ef503032b63597e96cbc9',targetSHA:'548d4f60647554dc09930e92d96dd4c8bf7e15c3d1194d3841fa40ecbd7c70c1',dependentFragmentTargetSHAs:['3705f72c84f813c6897524494682696e48afca1248dff24c08647eb94f5ab06b','1ee6c7edad9ee3b7ce8c5acfd82e52ab6afad2c5178539e7ce49760567494905','425598aaeac3e65ee606df290887f69b24dd068b28e5f38a687d51d697807f56'],projectedSourceSHA:'77409d63ff2b1f4e7743157bd0d1fad4b9c7de7f5a0ba8c221a1f810675b865e'},
 5:{indices:[14,15,16,17],temperature:'38',rawStart:68,rawHashes:['cdc0cb663ac6a605de82e16ac3aa93c8ae5803a73f82676dbfcecb935ad7f411','6df11566e9ccd8018845683cb126ed3823c7c5d2226c6ed7fec27a8f1b7441e9','33a8a9d41551ef39cd36f0d7e86e9da6fee00419baafae2fd94b75dd438750c7'],sourceSHA:'af515f0b4db8d1e906a13cdb1ab895135f4cccf42c2433d1f061c4cec3b24e8d',targetSHA:'6e3dded45458c89b5f4275d810931547ff2c5424600ed25ef7cd6a2121cda547',dependentFragmentTargetSHAs:['e4fada735b8bf29b86d736e617e8f269390dbbb45f710aefeb965ea18c562664','1ee6c7edad9ee3b7ce8c5acfd82e52ab6afad2c5178539e7ce49760567494905','0e66e2d47d3fc12321f0ceb5a5f74faa4d46f972e3b52249db11ab3938afedef','8f9bb6135cb5ad3420334cc44d8ee08dca21fdae53da3101c14cf4aed342fa18'],projectedSourceSHA:'5d8b5147d14db415083978cfd2a8dc04a3d98c6fe8ad7265e7b2107b27f0b99f'}
});
async function exactTeosRaisedDegreeGroup(g,s,current){
 const e=teosDegreeSpecs[g.page],m=g.members?.[0];
 if(g.raisedDegreeNativeGroup!==true||g.edition!==teosDegreeEdition||g.pageCount!==8||!e||g.nativeGroups!==true||Object.hasOwn(g,'primaryGroups')||
    g.members.length!==1||!m||!equalRefs(m.nativeIndices??[],e.indices)||!equalRefs(g.affected.map(r=>r.index),e.indices)||
    m.sourceSHA!==e.sourceSHA||m.targetSHA!==e.targetSHA||typeof m.target!=='string')return false;
 const raw=s.rawRows.slice(e.rawStart,e.rawStart+3),[base,raised,suffix]=raw;
 if(raw.length!==3||!base[0].endsWith(e.temperature)||raised[0]!=='o'||!suffix[0].startsWith('C.')||
    raised[2][0]>=base[2][0]||raised[2][5]<=base[2][5]||Math.abs(suffix[2][5]-base[2][5])>=.001||
    Math.abs(base[2][4]+base[3]-raised[2][4])>=.2||Math.abs(raised[2][4]+raised[3]-suffix[2][4])>=.2)return false;
 for(const [i,r] of raw.entries())if(await shaText(JSON.stringify(r))!==e.rawHashes[i]||!current())return false;
 const pieces=e.indices.map(i=>s.nativeRows[i]?.[0]);
 if(pieces.some(x=>typeof x!=='string')||!pieces[0].endsWith(e.temperature)||pieces[1]!=='o'||!pieces[2].startsWith('C.'))return false;
 const source=pieces.join(' '),projected=[pieces[0]+'°'+pieces[2],...pieces.slice(3)].join(' ');
 return await shaText(source)===e.sourceSHA&&current()&&await shaText(projected)===e.projectedSourceSHA&&current()&&
  await shaText(m.target)===e.targetSHA&&current()&&printedNumericInvariant(projected,m.target).exact&&!translationIssues(projected,m.target,true).length;
}
// Repeated exact Fo14 final-wipe conditions. Four pages already carry
// original primary caption readings. Their original identities and primary
// membership are never changed; append only a disjoint complete source
// reading after validating the existing primary group normally.
const fo14FinalWipeEdition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7';
const fo14FinalWipeSpecs=freeze({
 4:{indices:[12],sourceSHA:'cc7a6b987ffa3f5789da144e7661b6ba03e615697ebb96ad1f70a6d9590f81b6',targetSHA:'ca6a7a9fdcac095dc1619742dd3234f6bfba013b3bcea585e37358ab4713ed87'},
 5:{indices:[6,7],primary:12,sourceSHA:'fde5ff875d29df5aa27532de9b9f587aeda07fb3e5b913a7e1236640a5fe4614',targetSHA:'4668b9b24b45f96e926a57649878fd7516a167e3e3242e5341b5790c16e2ccce'},
 6:{indices:[6],primary:10,sourceSHA:'cb8026669cdc17a6051e868de504d1deb23df5e25785bb0a12a868412a60be80',targetSHA:'aff10e31b9f98c3cc14cd8d62a60bf42d48040a8d7f7473b0d02d3da089d0e72'},
 7:{indices:[6,7],primary:10,sourceSHA:'2c77c3ad6bfa0f9247a4e092dbccc4a5ae67e1fec1c8efda1c679fbb64b46fa6',targetSHA:'b78daeb61671e1d03537f3763de24b6098a6b2e499f657d0ba29bc1a878a9d88'},
 8:{indices:[7,8],primary:18,sourceSHA:'1f24508bdd271ec214310d11a2795b0ce369f40b91422cca911898b903dd5688',targetSHA:'0ca123d6751650a6319b1f6021d974b4418405f7cb6fd000c200430eb7150b8f'}
});
async function exactFo14FinalWipe(g,s,current){
 const e=fo14FinalWipeSpecs[g.page],standalone=g.page===4,q=standalone?g.members?.[0]:g.finalWipeSupplement,affected=standalone?g.affected:q?.affected;
 if(g.edition!==fo14FinalWipeEdition||!e||!q||!dense(affected,e.indices.length)||affected.length!==e.indices.length||
    affected.some(r=>!r||Reflect.ownKeys(r).length!==2||!own(r,'index')||!own(r,'sourceSHA'))||!equalRefs(affected.map(r=>r.index),e.indices)||
    q.sourceSHA!==e.sourceSHA||q.targetSHA!==e.targetSHA||typeof q.target!=='string')return null;
 if(standalone?(g.finalWipeReview!==true||g.nativeGroups!==true||Object.hasOwn(g,'primaryGroups')||g.members.length!==1||q.index!==12):
    (g.nativeGroups===true||Object.hasOwn(g,'finalWipeReview')||g.members.length!==1||g.primaryGroups?.length!==1||g.affected.length!==1||g.affected[0].index!==e.primary||g.primaryGroups[0].member!==0||g.primaryGroups[0].rows?.length!==1||g.primaryGroups[0].rows[0].index!==e.primary||
     Reflect.ownKeys(q).length!==4||!['affected','sourceSHA','targetSHA','target'].every(k=>own(q,k))))return null;
 const pieces=[];
 for(const r of affected){const row=s.nativeRows[r.index];if(!row||await shaText(row[0])!==r.sourceSHA||!current())return null;pieces.push(row[0]);}
 const source=pieces.join(' ');
 if(await shaText(source)!==e.sourceSHA||!current()||await shaText(q.target)!==e.targetSHA||!current()||
    !source.includes('HT5790S-EHS MiraSAT™ MiraWIPE®')||!q.target.includes('HT5790S-EHS MiraSAT™ MiraWIPE®')||
    !source.includes('no visible residue')||!q.target.includes('直到擦拭布上沒有可見殘留物')||
    !printedNumericInvariant(source,q.target).exact||translationIssues(source,q.target,true).length)return null;
 return {reading:Object.freeze({source,sourceSHA:q.sourceSHA,target:q.target,targetSHA:q.targetSHA,retainTargetSHA:null,index:null,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false}),affected};
}
// This supplemental complete procedure is independent of the two exact
// original BOM primary groups. It never changes their member numbering.
async function exactFo11WipeSupplement(g,s,current){
 const q=g.fo11WipeSupplement,i=15;
 if(g.edition!=='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39'||g.page!==1||
    !q||Reflect.ownKeys(q).length!==4||!['affected','sourceSHA','targetSHA','target'].every(k=>own(q,k))||
    q.sourceSHA!=='ad9e3fbf6daa2bef40f477c544678cda19411b52dd55ff601231d0dfff5049c1'||
    q.targetSHA!=='b2df8c49a4eb128605113f7ab0037b5bbe5df458482d89c3c32b53cf030dd4af'||
    !dense(q.affected,1)||q.affected.length!==1||!q.affected[0]||Reflect.ownKeys(q.affected[0]).length!==2||!own(q.affected[0],'index')||!own(q.affected[0],'sourceSHA')||q.affected[0].index!==i||q.affected[0].sourceSHA!==q.sourceSHA||
    g.affected.some(r=>r.index===i)||g.primaryGroups?.length!==2||!s.nativeRows[i]||
    await shaText(s.nativeRows[i][0])!==q.sourceSHA||!current()||typeof q.target!=='string'||
    await shaText(q.target)!==q.targetSHA||!current()||!printedNumericInvariant(s.nativeRows[i][0],q.target).exact||translationIssues(s.nativeRows[i][0],q.target,true).length)return null;
 return {reading:Object.freeze({source:s.nativeRows[i][0],sourceSHA:q.sourceSHA,target:q.target,targetSHA:q.targetSHA,retainTargetSHA:null,index:i,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false}),affected:q.affected};
}
// This exact AMAT page already has two legacy source-only readings,
// including one intentionally retained outside its affected list. Do not
// rewrite that legacy membership or turn any row into a primary reading.
const amatScrubPins=freeze([[5,"64b8f1892802075d38d1aa3af25eb324d5cb882ae67aa7cd2d666bc55f0664b6","ead66bd5011939ae6294036dd7f900f5d8d0d84b3d36be90609de74e578fde45"],[7,"6545d82c68a391ff0123fd4b6c13bf010c451f7b31271294cf5979a50c9c34fb","30274b3a51dd73debf79e2a89c057d08815a2839484af793e6917d8d28be0d5a"],[13,"d38db904ab97b77da311ce2559cbe3bb392f614f659fcc7736ce1a06825db1af","55edff18de39717071dea53092865f4ba06d826556c39933102dafcb28d7e34e"]]);
async function exactAmatScrubSupplement(g,s,current){
 const q=g.amatScrubSupplement;
 if(g.edition!=='c3282c495a90aff9f9ef0e6d472a6d5ef61a4e5c272e3e3e30b8fd5284609fb3'||g.page!==3||
    !q||Reflect.ownKeys(q).length!==2||!own(q,'affected')||!own(q,'members')||g.primaryGroups||g.nativeGroups||
    g.members.length!==2||!equalRefs(g.members.map(m=>m.index),[16,17])||!equalRefs(g.affected.map(r=>r.index),[17])||
    !nativeReadingPartition({nativeGroups:true,affected:q.affected,members:q.members},s.nativeRows)||
    q.members.length!==amatScrubPins.length||q.affected.length!==amatScrubPins.length)return null;
 const readings=[];
 for(const [k,[i,sourceSHA,targetSHA]] of amatScrubPins.entries()){
  const m=q.members[k],r=q.affected[k],source=s.nativeRows[i]?.[0];
  if(!m||Reflect.ownKeys(m).length!==4||!['index','sourceSHA','targetSHA','target'].every(key=>own(m,key))||
     !r||Reflect.ownKeys(r).length!==2||!own(r,'index')||!own(r,'sourceSHA')||
     m.index!==i||r.index!==i||m.sourceSHA!==sourceSHA||r.sourceSHA!==sourceSHA||m.targetSHA!==targetSHA||
     typeof source!=='string'||typeof m.target!=='string'||await shaText(source)!==sourceSHA||!current()||
     await shaText(m.target)!==targetSHA||!current()||!printedNumericInvariant(source,m.target).exact||translationIssues(source,m.target,true).length)return null;
  readings.push(Object.freeze({source,sourceSHA,target:m.target,targetSHA,retainTargetSHA:null,index:i,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false}));
 }
 return {readings,affected:q.affected};
}
// This exact complete Fo11 problem description includes already readable
// and unbound continuation rows. It is supplementary only: the original
// two primary groups and both existing supplementary recipes stay intact.
async function exactFo11NitrideSupplement(g,s,current){
 const q=g.fo11NitrideSupplement,indices=[3,4,5,6],hashes=["78b2f5b2e6abfce27e36a06d87c5f30e3dbefe8c8afc48292a69286bcbfbfea6","b7ebda040ee04fc9ff43f8ad1ab009f15d51ced431ab3fe51009da61e9bd8953","2ee50783d2d2e8b7026d302daba94932c9c9ccffc156bfd7e544720932969cff","8dbdafd07dce954af312f07fede95cf54d7b45eeb414ee7ad1a71a20151bc569"];
 if(g.edition!=='055856c92056b76851d49f2ca0d54e52104967bdfb3f41f4062098bb4cd91e39'||g.page!==1||
    !q||Reflect.ownKeys(q).length!==5||!['affected','nativeIndices','sourceSHA','targetSHA','target'].every(k=>own(q,k))||
    q.sourceSHA!=='1cec0fdf35d3eae586901cb372574c42481113eeaff7f13d277213e994e232a4'||q.targetSHA!=='c252e1e3d92f8a98c43df446cbcf1699f88436b7da225615508275a2456cde47'||
    !dense(q.nativeIndices,4)||!equalRefs(q.nativeIndices,indices)||!dense(q.affected,4)||q.affected.length!==4||
    !equalRefs(g.affected.map(r=>r.index),[17,18,19,20,21,22])||g.primaryGroups?.length!==2||
    g.affected.some(r=>indices.includes(r.index)))return null;
 // The other two optional recipes independently pin indices 9–13 and 15.
 // Do not inspect a malformed sibling recipe: it must not revoke this one.
 const parts=[];
 for(const [k,i] of indices.entries()){
  const r=q.affected[k],row=s.nativeRows[i];if(!r||Reflect.ownKeys(r).length!==2||!own(r,'index')||!own(r,'sourceSHA')||
   r.index!==i||r.sourceSHA!==hashes[k]||!row||await shaText(row[0])!==hashes[k]||!current())return null;
  parts.push(row[0]);
 }
 const source=parts.join(' ');
 if(await shaText(source)!==q.sourceSHA||!current()||typeof q.target!=='string'||await shaText(q.target)!==q.targetSHA||!current()||
    !printedNumericInvariant(source,q.target).exact||translationIssues(source,q.target,true).length)return null;
 return {reading:Object.freeze({source,sourceSHA:q.sourceSHA,target:q.target,targetSHA:q.targetSHA,retainTargetSHA:null,index:null,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false}),affected:q.affected};
}
const tokens=new WeakMap(),proofs=new WeakMap();
// Independently reviewed complete native source sentences can coexist with
// an older reading on the same page. Exact native member ownership and
// surrounding source are required; never borrow OCR scope or create physical
// row targets from one whole sentence. No arbitrary caller pin input.
// PDF.js runtime font object IDs vary by document/page opening order. Seal
// the original raw typography equivalence partition, not those ephemeral IDs.
// Recompute each exact line-item witness against this live raw graph before
// comparing the stable owner projection; keep the full runtime owner and raw
// font names immutable throughout the token's lifetime.
function reviewedFontNames(s){
 const names=s.items.map(r=>own(r,'fontName')?r.fontName:null);
 return names.every(n=>typeof n==='string'&&n.length>0&&n.length<=256)?names:null;
}
function fontPartitionSHA(names){
 const ids=new Map();return boundedSourceSHA256(JSON.stringify(names.map(n=>{if(!ids.has(n))ids.set(n,ids.size);return ids.get(n); })));
}
function reviewedOwnerSHA(row,s,names){
 if(row?.role!=='native-extraction-source-items-only'||!dense(row.indices,1500)||!row.indices.length||!dense(row.lineItemSHAs,20)||!row.lineItemSHAs.length)return null;
 const fields=row.indices.map(i=>Number.isSafeInteger(i)&&i>=0&&i<s.rawRows.length?[...s.rawRows[i],names[i]]:null);
 if(fields.some(x=>!x))return null;
 const lines=[];let start=0;
 for(const hash of row.lineItemSHAs){
  let end=start+1;
  for(;end<=fields.length;end++)if(boundedSourceSHA256(JSON.stringify(fields.slice(start,end)))===hash)break;
  if(end>fields.length)return null;
  lines.push(end-start);start=end;
 }
 if(start!==fields.length)return null;
 return boundedSourceSHA256(JSON.stringify([row.ordinal,row.sourceSHA,row.geometrySHA,row.indices,row.role,lines]));
}
// A reviewed sentence at a native page edge must bind the exact adjacent
// original owner: preceding terminal or following first. Following pages
// may be pending during sequential extraction; a preceding page must already
// exist. Observed drift or removal irrevocably revokes the reading.
function reviewedAdjacentBoundary(pin,s,sections,direction){
 const previous=direction===-1,sourceKey=previous?'lastSourceSHA':'firstSourceSHA',ownerKey=previous?'lastOwnerSHA':'firstOwnerSHA';
 if(!pin||pin.page!==s.p+direction||pin.page<1||!Array.isArray(sections)||typeof pin[sourceKey]!=='string'||typeof pin[ownerKey]!=='string'||typeof pin.nativeSHA!=='string')return null;
 const singleLine=own(pin,'ownerProof')&&pin.ownerProof==='single-native-line-v2',headerStop=own(pin,'stop')&&pin.stop==='separate-page-header-v1';
 if(own(pin,'ownerProof')&&!singleLine||own(pin,'stop')&&(!headerStop||previous||!singleLine))return null;
 let captured=null,valid=true;
 return ()=>{
  if(!valid)return false;
  try{
   const held=()=>{valid=false;return false;};
   const nextDescriptor=Object.getOwnPropertyDescriptor(sections,String(pin.page-1));
   if(nextDescriptor&&!Object.hasOwn(nextDescriptor,'value'))return held();
   const next=nextDescriptor?.value;
   if(!next||!own(next,'units'))return previous||captured||next&&'units' in next?held():null;
   if(!own(sections,String(s.p-1))||sections[s.p-1]!==s.section||!own(next,'p')||next.p!==pin.page||!own(next,'view')||!own(next.view,'rotation')||!dense(next.units,1500)||!next.units.length)return held();
   const rows=[];
   for(const u of next.units){
    if(!u||!['text','orig','boxes'].every(k=>own(u,k))||typeof u.text!=='string'||u.orig!==u.text||!dense(u.boxes,20)||!u.boxes.length)return held();
    const boxes=[];
    for(const b of u.boxes){if(!b||!['x','y','w','h'].every(k=>own(b,k)&&finite(b[k]))||Object.hasOwn(b,'noOverlay')&&(!own(b,'noOverlay')||typeof b.noOverlay!=='boolean'))return held();boxes.push([b.x,b.y,b.w,b.h,b.noOverlay===true]);}
    rows.push([u.text,u.orig,boxes]);
   }
   const ordinal=previous?rows.length-1:0,owner=nativeItemOwnershipForPage(next)?.rows[ordinal];
   if(headerStop&&!/^(?:https?:\/\/|www\.)[A-Za-z0-9.-]+(?:\/[A-Za-z0-9._~%/?#=&+-]*)?$/u.test(rows[ordinal][0].trim()))return held();
   if(singleLine&&(!dense(owner?.indices,1500)||owner.indices.length!==1||!dense(owner?.lineItemSHAs,20)||owner.lineItemSHAs.length!==1))return held();
   if(owner?.role!=='native-extraction-source-items-only'||owner.sourceSHA!==pin[sourceKey]||boundedSourceSHA256(rows[ordinal][0])!==pin[sourceKey]||
    boundedSourceSHA256(JSON.stringify([next.p,next.view.rotation,rows]))!==pin.nativeSHA||
    boundedSourceSHA256(JSON.stringify([owner.ordinal,owner.sourceSHA,owner.geometrySHA,owner.indices,owner.role,...(singleLine?[[1]]:[])]))!==pin[ownerKey])return held();
   const stamp=JSON.stringify(owner);
   if(captured&&(captured.next!==next||captured.units!==next.units||captured.view!==next.view||!equalRefs(captured.refs,next.units)||captured.stamp!==stamp))return held();
   captured??={next,units:next.units,view:next.view,refs:next.units.slice(),stamp};return true;
  }catch{valid=false;return false;}
 };
}
// Source-only live neighboring native owner lease. The exact original
// edition and current native page references remain required by the caller.
export function captureReviewedAdjacentNativeBoundary(pin,{doc,section,direction=1}={}){
 try{if(doc?.sections?.[section.p-1]!==section||![-1,1].includes(direction))return null;const refs=doc.sections,edition=doc.fileDigest,check=reviewedAdjacentBoundary(pin,{p:section.p,section},refs,direction);if(!check||check()!==true)return null;let valid=true;return ()=>{try{return valid=valid&&doc.fileDigest===edition&&doc.sections===refs&&refs[section.p-1]===section&&check()===true;}catch{return valid=false;}};}catch{return null;}
}
// A V3 source group already independently reviewed as one complete authored
// meaning may lack printed terminal punctuation. Bind its original V3
// reviewer digest to every actual source member, target part and neighbor;
// the existing raw/native/font owner, whole QA and current terms remain
// mandatory. A boolean diagnostic is not a reading/paint/store authority.
export function reviewedAtomicSemanticEvidenceCurrent({role,edition,page,rotation,nativeRows,rows,target}={}){
 try{
  const hash=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
  const keys=(v,expected)=>v&&Reflect.ownKeys(v).length===expected.length&&expected.every(k=>own(v,k));
  if(!keys(role,['kind','scope','pageSha','sourceReviewSha','members'])||role.kind!=='reviewed-v3-atomic-complete-v1'||!hash(edition)||!hash(role.pageSha)||!hash(role.sourceReviewSha)||
     !['fab:document-','litho:document-'].some(p=>role.scope===p+edition)||!Number.isSafeInteger(page)||page<1||![0,90,180,270].includes(rotation)||
     !dense(rows,8)||rows.length<2||!dense(role.members,8)||role.members.length!==rows.length||!dense(nativeRows,1500))return false;
  const quant=b=>b.slice(0,4).map(v=>Math.round(v*1000));
  const parts=nativeRows.map(r=>[r[0],r[2].map(quant),r[2].map(b=>b[4]===true)]);
  if(boundedSourceSHA256(JSON.stringify([3,rotation,parts]))!==role.pageSha)return false;
  const group=rows.map((r,i)=>[r.sourceSHA,role.members[i].targetSha]);
  for(let i=0;i<rows.length;i++){
   const r=rows[i],m=role.members[i],index=r.index,row=nativeRows[index];
   if(!row||index<1||index>=nativeRows.length-1||i&&index!==rows[i-1].index+1||!hash(r.sourceSHA)||boundedSourceSHA256(row[0])!==r.sourceSHA||row[0]!==row[1]||
      !keys(m,['target','targetSha','reviewSha'])||typeof m.target!=='string'||!m.target.trim()||!hash(m.targetSha)||!hash(m.reviewSha)||boundedSourceSHA256(m.target)!==m.targetSha)return false;
   const neighbors=[boundedSourceSHA256(nativeRows[index-1][0]),boundedSourceSHA256(nativeRows[index+1][0])];
   const binding=[role.scope,edition,page,rotation,r.sourceSHA,m.targetSha,role.pageSha,row[2].map(quant),neighbors,3,'semantic-contextual',role.sourceReviewSha,group];
   if(boundedSourceSHA256(JSON.stringify(binding))!==m.reviewSha)return false;
  }
  return role.members.map(m=>m.target).join(' ')===target;
 }catch{return false;}
}
function reviewedCompleteEdgeSemanticScope(q,edition){
 const role=q?.edgeCompleteRole;
 if(!own(q,'edgeCompleteRole')||!role||Reflect.ownKeys(role).length!==2||!['kind','scope'].every(k=>own(role,k))||
    role.kind!=='reviewed-complete-imperative-v1'||!['fab:document-','litho:document-'].some(p=>role.scope===p+edition)||
    !dense(q.rows,20)||q.rows.length<2||q.nextBoundary?.stop!=='separate-page-header-v1'||q.nextBoundary?.ownerProof!=='single-native-line-v2'||
    ['supersedes','atomicSemanticRole','beforeProvider','singletonBeforeProvider','singleMemberMainRole','closedFragmentRole','associationSourceGlossary'].some(k=>own(q,k)))return null;
 return role.scope;
}
// A genuinely final source page has no following native owner. The explicit
// reviewed complete reading still needs its exact edition/page/native owner,
// current document section identity, scope, and whole target QA.
function reviewedDocumentTerminalBoundary(q,g,s,sections){
 const role=q?.documentTerminalRole;
 if(!own(q,'documentTerminalRole')||!role||Reflect.ownKeys(role).length!==2||
    !['kind','scope'].every(k=>own(role,k))||role.kind!=='reviewed-complete-document-terminal-v1'||
    !['fab:document-','litho:document-'].some(p=>role.scope===p+g.edition)||
    q.singleMemberMainRole!=='numbered-complete-v1'||!dense(q.rows,20)||q.rows.length!==1||
    q.nextSHA!==null||own(q,'nextBoundary')||own(q,'edgeCompleteRole')||
    ['supersedes','atomicSemanticRole','beforeProvider','singletonBeforeProvider','closedFragmentRole','associationSourceGlossary'].some(k=>own(q,k)))return null;
 let valid=true;
 const current=()=>{
  if(!valid)return false;
  try{return valid=Number.isSafeInteger(g.pageCount)&&g.pageCount>0&&g.page===g.pageCount&&s.p===g.page&&
   Array.isArray(sections)&&sections.length===g.pageCount&&own(sections,String(s.p-1))&&sections[s.p-1]===s.section;}
  catch{return valid=false;}
 };
 return current()?current:null;
}
// An explicitly reviewed whole figure caption may occupy several adjacent
// native owners without being an authored paragraph or independent target
// fragments. Bind only the exact complete caption identity and current
// native group; the existing source/owner/neighbor/QA gates remain mandatory.
function reviewedTypedCaptionScope(q,edition,source){
 try{
  const role=q?.typedCaptionRole;
  if(!role||Reflect.ownKeys(role).length!==2||!['kind','scope'].every(k=>own(role,k))||
     role.kind!=='reviewed-complete-typed-caption-v1'||
     !['fab','litho'].some(p=>role.scope===p+':document-'+edition)||
     !dense(q.rows,20)||q.rows.length<2||
     ['supersedes','atomicSemanticRole','beforeProvider','singletonBeforeProvider','singleMemberMainRole','closedFragmentRole','associationSourceGlossary','edgeCompleteRole','documentTerminalRole','previousBoundary','nextBoundary'].some(k=>own(q,k)))return null;
  const a=source.match(/^Fig(?:ure)?\.?\s+(\d+)\s*:\s*(\S[\s\S]*)$/iu),b=q.target.match(/^圖\s*(\d+)\s*[:：]\s*(\S[\s\S]*)$/u);
  if(!a||!b||a[1]!==b[1]||!/[\p{Script=Han}]/u.test(b[2]))return null;
  // Keep printed model/SKU and case-sensitive product mark tokens in the
  // same order. Ordinary English caption words are not required verbatim.
  const labels=text=>Array.from(text.matchAll(/(?<![A-Za-z0-9-])[A-Za-z][A-Za-z0-9-]*(?![A-Za-z0-9-])/gu),m=>m[0]).filter(x=>/\d/u.test(x)||/[a-z][A-Z]/u.test(x)||/^[A-Z]{2,}/u.test(x));
  if(!equalRefs(labels(a[2]),labels(b[2]))||!printedNumericInvariant(source,q.target).exact||
     !conditionScreen(source,q.target)||!exactBrandOrder(source,q.target))return null;
  return role.scope;
 }catch{return null;}
}

// Current target vocabulary is an explicit source/owner/edition variant of
// the previous reviewed wording. Preserve its original fingerprint and
// require the deterministic user-approved projection and full target QA.
// A variant only supplies a reviewed reading; physical Preview/Save must
// independently construct and verify the new target bytes.
export function selectReviewedActiveTargetVariant(pin,group,source,variants=reviewedComplete.activeTargetVariants??[]){
 try{
  const row=group.rows[0],historic={text:group.target,sha:group.targetSHA};
  if(!group.singletonBeforeProvider||group.rows.length!==1)return historic;
  const matching=variants.filter(v=>v.edition===pin.edition&&v.page===pin.page&&v.nativeSHA===pin.nativeSHA&&v.ordinal===row.index);
  if(!matching.length)return historic;if(matching.length!==1)return null;
  const v=matching[0],text=projectRequiredTerminology(source,group.target);
  if(v.policy!=='required-terminology-v1'||v.rawSHA!==pin.rawSHA||v.fontPartitionSHA!==pin.fontPartitionSHA||v.sourceSHA!==group.sourceSHA||v.ownerSHA!==row.ownerSHA||v.historicalTargetSHA!==group.targetSHA||
    boundedSourceSHA256(source)!==group.sourceSHA||boundedSourceSHA256(group.target)!==group.targetSHA||text===group.target||v.target!==text||boundedSourceSHA256(text)!==v.targetSHA||
    !printedNumericInvariant(source,text).exact||translationIssues(source,text,true).length||!admitsDomainSentence(source,text)||!acceptsApprovedBrandText(source,text)||!acceptsApprovedEtchText(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text))return null;
  return {text,sha:v.targetSHA,historicalTargetSHA:group.targetSHA};
 }catch{return null;}
}
// These actual singleton owners have newer, independently accepted whole
// translations in the current page association pack. The existing native
// source pin supplies identity and geometry; the exact current accepted origin
// supplies only its reading. Never use a generic positive sense as a carrier.
// The validated legacy source recipe is not a competing semantic choice.
// Only a unique current source-scoped canonical origin can displace its
// historical target. Independent native layout/owner witnesses remain intact.
// This runs before any source reading is exposed, not after generation.
export function reconstructedCurrentSemanticCandidate({edition,page,kind,source,sourceSHA,target,targetSHA}={}){
 try{
  if(!['body','body-group'].includes(kind)||typeof source!=='string'||typeof target!=='string'||boundedSourceSHA256(source)!==sourceSHA||boundedSourceSHA256(target)!==targetSHA)return true;
  const scope={edition,page,kind,source},a=readAcceptedPageAssociation(scope),positive=readPositiveApprovedSense(source,scope);
  if(!a||positive?.scope!=='exact-source-origin'||positive.targetSHA!==a.targetSHA||a.sourceSHA!==sourceSHA)return true;
  return targetSHA===a.targetSHA||target===projectRequiredTerminology(source,a.translation);
 }catch{return false;}
}
const currentAcceptedSingletonScopes=new Set([
 '80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e:1:65322a76df5004967a941bf5362f2444033fb3d657ad9bcf695321ec32108a3e',
 '80a9dbd7c3b4c7e74c3508572c1fb9231078e355896fdf477b501792a64c307e:2:86cfb2ded980afc5e8791a43de2703612706935d0741980b02b7ef4842578960',
 'd206f100d3cb7a3fb0a4dcc83fff9445fd30f68af1dc46c418e5686e5506d3fb:1:577d94a67555031872a6f513ca57f473c21d03f7cfc9bf464c573c91baf4490d'
]);
export function selectCurrentAcceptedSingletonTarget(pin,group,source,active){
 try{
  if(!active||!group.singletonBeforeProvider||group.rows.length!==1||!currentAcceptedSingletonScopes.has(pin.edition+':'+pin.page+':'+group.sourceSHA))return active;
  if(boundedSourceSHA256(source)!==group.sourceSHA||group.rows[0].sourceSHA!==group.sourceSHA||boundedSourceSHA256(group.target)!==group.targetSHA)return null;
  const current=readAcceptedPageAssociation({edition:pin.edition,page:pin.page,kind:'body',source}),text=current?.translation;
  if(!current||current.sourceSHA!==group.sourceSHA||typeof text!=='string'||current.targetSHA!==boundedSourceSHA256(text)||
     projectRequiredTerminology(source,text)!==text||!printedNumericInvariant(source,text).exact||translationIssues(source,text,true).length||
     !admitsDomainSentence(source,text)||!acceptsApprovedBrandText(source,text)||!acceptsApprovedEtchText(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text))return null;
  return {text,sha:current.targetSHA,historicalTargetSHA:group.targetSHA,policy:'accepted-page-source-owner-v1',evidenceSHA:current.evidenceSHA};
 }catch{return null;}
}
// The complete Rainbow introduction is one source-owned paragraph,
// not its independently nonsensical aluminum/silicon fragments. Its older
// native pin has the same approved sense; the current accepted complete
// relationship and exact corpus lexical occurrence supply current wording.
const currentAcceptedWholeScopes=new Map([
 ['27a4f231981ad978c7444bee3bb00f7639e58ea40c6e3ae715046323bec72b1b:1:383cd47b7ac3315b0c9c6f4a038bff06db0c822a90bb267e0c414b5d22eaa6ce',Object.freeze({historicalTargetSHA:'bc550a4c2e3ba583c78b9ca8b9fbe675162e13bd3165cc64aa73dc7c8fc2baa8',nativeSHA:'e661ef4f5fa7b327daeb84684031066c4e18369cf125a9c46385a0a2ff4664c9',members:Object.freeze([7,8]),sourceGlossary:Object.freeze([Object.freeze({keySHA:'01d1c9ae2d7d37aeb9c24b0759ee17fe7ce8490004f55c4cd5101618a985f7a2',valueSHA:'2c9aab26f0f7e86bd185f08e844879e8c99e5ed4638c8ffd93a726d5518dccee',targetTermSHA:'2c9aab26f0f7e86bd185f08e844879e8c99e5ed4638c8ffd93a726d5518dccee',kind:'reviewed-scoped-source-lexical',scopeSHA:'726c56e09ffb0fef36efa915228c01b2db4f4ad93651488d9b5fa5e43a74f742'})])})]
]);
export function selectCurrentAcceptedWholeTarget(pin,group,source,active){
 try{
  const binding=currentAcceptedWholeScopes.get(pin.edition+':'+pin.page+':'+group.sourceSHA);if(!binding)return active;
  if(!active||pin.nativeSHA!==binding.nativeSHA||group.targetSHA!==binding.historicalTargetSHA||group.rows.length!==binding.members.length||!group.rows.every((r,i)=>r.index===binding.members[i])||boundedSourceSHA256(source)!==group.sourceSHA||boundedSourceSHA256(group.target)!==group.targetSHA)return null;
  const current=readAcceptedPageAssociation({edition:pin.edition,page:pin.page,kind:'body-group',source}),text=current?.translation;
  if(!current||current.sourceSHA!==group.sourceSHA||typeof text!=='string'||current.targetSHA!==boundedSourceSHA256(text)||projectRequiredTerminology(source,text)!==text||!printedNumericInvariant(source,text).exact||translationIssues(source,text,true).length||!admitsDomainSentence(source,text)||!acceptsApprovedBrandText(source,text)||!acceptsApprovedEtchText(source,text)||!conditionScreen(source,text)||!exactBrandOrder(source,text))return null;
  return {text,sha:current.targetSHA,historicalTargetSHA:group.targetSHA,policy:'accepted-page-source-owner-v1',evidenceSHA:current.evidenceSHA,sourceGlossary:binding.sourceGlossary};
 }catch{return null;}
}
// When only unrelated native grouping changed, the current independently
// proved owner can inherit the exact already-reviewed whole-source role.
// The historic page hash is not a new output requirement: all selected
// original rows, source/target, neighbors, raw and font proof must agree.
function retainedCompleteNativeWholeRole(g,q,s,fontNames,source){
 try{
  const old=byPage.get(g.edition+':'+g.page);
  if(!old||old.nativeSHA===g.nativeSHA||old.rawSHA!==g.rawSHA||old.rawCount!==g.rawCount||old.nativeGroups!==true||!Array.isArray(old.legacyCompleteGroups))return false;
  const matches=old.legacyCompleteGroups.filter(r=>r.role==='reviewed-closed-whole'&&r.sourceSHA===q.sourceSHA&&r.targetSHA===q.targetSHA&&r.previousSHA===q.previousSHA&&r.nextSHA===q.nextSHA&&r.fontPartitionSHA===fontPartitionSHA(fontNames)&&JSON.stringify(r.rows)===JSON.stringify(q.rows)&&old.members[r.member]?.target===q.target);
  return matches.length===1&&conditionScreen(source,q.target)&&exactBrandOrder(source,q.target);
 }catch{return false;}
}
function reviewedCompleteNativeGroups(pin,g,s,occupied,priorReadings,current,sections){
 if(reviewedComplete.ownerProofVersion!==2||!pin||['edition','page','pageCount','rotation','rawCount','rawSHA','nativeSHA'].some(k=>pin[k]!==g[k])||!dense(pin.groups,20)||!pin.groups.length||!current())return null;
 const affected=[],readings=[],seen=new Set(occupied.map(r=>r.index)),newlyOwned=new Set(),superseded=[],proofs=[],boundaries=[],reviewedGroups=[];
 const owner=nativeItemOwnershipForPage(s.section),fontNames=reviewedFontNames(s);if(!owner||!fontNames||fontPartitionSHA(fontNames)!==pin.fontPartitionSHA)return null;
 const ownerCurrent=()=>{
  const now=nativeItemOwnershipForPage(s.section);
  const names=reviewedFontNames(s);
  return !!now&&!!names&&equalRefs(names,fontNames)&&proofs.every(([index,stamp])=>JSON.stringify(now.rows[index])===stamp);
 };
 for(const q of pin.groups){
  if(!dense(q.rows,20)||!q.rows.length||typeof q.target!=='string'||!/[\p{Script=Han}]/u.test(q.target))return null;
  const indices=q.rows.map(r=>r.index),first=indices[0],last=indices.at(-1);
  if(first<0||last>=s.nativeRows.length||indices.some((index,k)=>!Number.isSafeInteger(index)||newlyOwned.has(index)||k>0&&index!==indices[k-1]+1))return null;
  const overlaps=indices.filter(index=>seen.has(index));
  // A reviewed complete reading may extend precisely one existing source-
  // only singleton. Preserve its old text/provenance and suppress its
  // redundant display only while the exact larger source proof is live.
  // Never overlap a primary group, different target, or prior supplement.
  let prior=null;
  if(Object.hasOwn(q,'supersedes')){
   const old=q.supersedes;
   if(!old||Reflect.ownKeys(old).length!==3||!['index','sourceSHA','targetSHA'].every(k=>own(old,k))||
    Object.hasOwn(g,'primaryGroups')||q.rows.length<2||overlaps.length!==1||overlaps[0]!==old.index)return null;
   const matches=g.members.filter(m=>m.index===old.index&&m.sourceSHA===old.sourceSHA&&m.targetSHA===old.targetSHA);
   const candidates=priorReadings.filter(r=>r.index===old.index&&r.sourceSHA===old.sourceSHA&&r.targetSHA===old.targetSHA);
   if(matches.length!==1||candidates.length!==1)return null;
   prior=candidates[0];
   if(superseded.includes(prior)||prior.sourceOnly!==true||prior.review!==true||prior.paintAuthority!==false||prior.ownerApproved!==false||prior.automaticStore!==false||
    typeof prior.target!=='string'||!prior.target||matches[0].target!==prior.target||boundedSourceSHA256(prior.target)!==old.targetSHA||
    prior.source!==s.nativeRows[old.index][0]||boundedSourceSHA256(prior.source)!==old.sourceSHA||q.target.split(prior.target).length!==2)return null;
  }else if(overlaps.length){
   // The only complete-overlap extension is the already reviewed exact
   // raised-degree whole supplemental row set, not an independent primary.
   const old=g.supplementalNativeGroup,qrole=q.closedFragmentRole;
   if(qrole?.role!=='raised-degree-procedure-v1'||overlaps.length!==indices.length||!old||old.sourceSHA!==q.sourceSHA||
      old.targetSHA!==qrole.priorTargetSHA||q.targetSHA!==old.targetSHA||q.target!==old.target||
      !equalRefs(old.affected.map(r=>r.index),indices)||old.affected.some((r,i)=>r.sourceSHA!==q.rows[i].sourceSHA))return null;
   const matches=priorReadings.filter(r=>r.sourceSHA===old.sourceSHA&&r.targetSHA===old.targetSHA&&r.target===old.target&&r.sourceOnly===true&&r.paintAuthority===false&&r.automaticStore===false);
   if(matches.length!==1||superseded.includes(matches[0]))return null;prior=matches[0];
  }
  const source=indices.map(i=>s.nativeRows[i][0]).join(' ');
  const edgeScope=reviewedCompleteEdgeSemanticScope(q,g.edition);
  if(last===s.nativeRows.length-1){
   if(own(q,'documentTerminalRole')){if(!/^\d{1,3}\.\s+\S/u.test(source))return null;const bound=reviewedDocumentTerminalBoundary(q,g,s,sections);if(!bound)return null;boundaries.push(bound);}
   else{const reviewedClosedEdge=!!edgeScope;if(own(q,'edgeCompleteRole')&&!reviewedClosedEdge||q.nextSHA!==null||q.nextBoundary?.page>g.pageCount||(!/[.!?]$/u.test(source)&&!reviewedClosedEdge))return null;
    const bound=reviewedAdjacentBoundary(q.nextBoundary,s,sections,1);if(!bound)return null;boundaries.push(bound);}
  }else if(Object.hasOwn(q,'documentTerminalRole')||Object.hasOwn(q,'edgeCompleteRole')||Object.hasOwn(q,'nextBoundary')||boundedSourceSHA256(s.nativeRows[last+1][0])!==q.nextSHA)return null;
  if(first===0){
   if(q.previousSHA!==null||!q.previousBoundary||!/^\s*[A-Z][A-Za-z]/u.test(source)||!/[.!?]$/u.test(source))return null;
   const bound=reviewedAdjacentBoundary(q.previousBoundary,s,sections,-1);if(!bound||bound()!==true)return null;boundaries.push(bound);
  }else if(Object.hasOwn(q,'previousBoundary')||boundedSourceSHA256(s.nativeRows[first-1][0])!==q.previousSHA)return null;
  const captionScope=Object.hasOwn(q,'typedCaptionRole')?reviewedTypedCaptionScope(q,g.edition,source):null;
  if(Object.hasOwn(q,'typedCaptionRole')&&(!own(q,'typedCaptionRole')||!captionScope))return null;
  const atomic=Object.hasOwn(q,'atomicSemanticRole');
  if(atomic&&(!own(q,'atomicSemanticRole')||prior||q.beforeProvider||q.singletonBeforeProvider||q.singleMemberMainRole||q.closedFragmentRole||q.associationSourceGlossary||
     !reviewedAtomicSemanticEvidenceCurrent({role:q.atomicSemanticRole,edition:g.edition,page:g.page,rotation:s.rotation,nativeRows:s.nativeRows,rows:q.rows,target:q.target})))return null;
  const closed=Object.hasOwn(q,'closedFragmentRole')?readClosedReviewedFragmentRole(q,{edition:g.edition,page:g.page,source,rawRows:s.rawRows,owner}):null;
  if(Object.hasOwn(q,'closedFragmentRole')&&!closed)return null;
  const qaSource=closed?.qaSource??source;
  if(boundedSourceSHA256(source)!==q.sourceSHA||boundedSourceSHA256(q.target)!==q.targetSHA||
   !printedNumericInvariant(qaSource,q.target).exact||translationIssues(qaSource,q.target,true).length||!admitsDomainSentence(qaSource,q.target)||!acceptsApprovedBrandText(source,q.target)||!acceptsApprovedEtchText(source,q.target))return null;
  const owned=[];
  for(const r of q.rows){
   const row=owner.rows[r.index],stamp=JSON.stringify(row);
   if(row?.role!=='native-extraction-source-items-only'||row.sourceSHA!==r.sourceSHA||boundedSourceSHA256(s.nativeRows[r.index][0])!==r.sourceSHA||reviewedOwnerSHA(row,s,fontNames)!==r.ownerSHA)return null;
   owned.push(...row.indices);proofs.push([r.index,stamp]);newlyOwned.add(r.index);if(!seen.has(r.index))affected.push({index:r.index,sourceSHA:r.sourceSHA});seen.add(r.index);
  }
  if(owned.some((n,i)=>i>0&&n<=owned[i-1]))return null;
  if(prior)superseded.push(prior);
  const scopedShort=!!q.beforeProvider?.scope&&q.beforeProvider.scope===q.beforeProvider.profile+':edition-local-'+g.edition;
  if(Object.hasOwn(q,'beforeProvider')&&(!q.beforeProvider||Reflect.ownKeys(q.beforeProvider).length!==2||!['profile','scope'].every(k=>own(q.beforeProvider,k))||!['fab','litho'].includes(q.beforeProvider.profile)||(!scopedShort&&q.beforeProvider.scope!==null)||indices.length<2||prior||scopedShort&&(!own(q,'associationSourceGlossary')||!validReviewedSourceGlossary(q.associationSourceGlossary,true)||q.associationSourceGlossary.some(p=>p.kind!=='reviewed-scoped-source-lexical'))))return null;
  if(Object.hasOwn(q,'singletonBeforeProvider')&&(!validReviewedSingletonRole(q.singletonBeforeProvider,g.edition)||indices.length!==1||prior||Object.hasOwn(q,'beforeProvider')))return null;
  if(Object.hasOwn(q,'singleMemberMainRole')&&(!own(q,'singleMemberMainRole')||!['closed-standalone-v1','closed-paragraph-v1','numbered-complete-v1','numbered-colon-v1','numbered-batch-field-v1','reviewed-typed-label-v1'].includes(q.singleMemberMainRole)||indices.length!==1||prior||Object.hasOwn(q,'beforeProvider')||Object.hasOwn(q,'singletonBeforeProvider')||Object.hasOwn(q,'closedFragmentRole')))return null;
  if(Object.hasOwn(q,'associationSourceGlossary')&&(!own(q,'associationSourceGlossary')||q.beforeProvider&&!scopedShort||q.singletonBeforeProvider||prior||!validReviewedSourceGlossary(q.associationSourceGlossary,true)))return null;
  const active=selectCurrentAcceptedWholeTarget(pin,q,source,selectCurrentAcceptedSingletonTarget(pin,q,source,selectReviewedActiveTargetVariant(pin,q,source)));if(!active)return null;
  const retainedLegacyWhole=retainedCompleteNativeWholeRole(g,q,s,fontNames,source);
  const reading=Object.freeze({source,sourceSHA:q.sourceSHA,target:active.text,targetSHA:active.sha,...(active.historicalTargetSHA?{historicalTargetSHA:active.historicalTargetSHA,targetTerminologyVariant:active.policy??'required-terminology-v1',...(active.evidenceSHA?{acceptedEvidenceSHA:active.evidenceSHA}:{})}:{}),index:null,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false,reviewedCompleteNativeGroup:true,reviewedAssociationRequired:(!q.beforeProvider||scopedShort)&&!q.singletonBeforeProvider});
  readings.push(reading);reviewedGroups.push(Object.freeze({reading,indices:Object.freeze(indices.slice()),beforeProvider:q.beforeProvider??null,singletonBeforeProvider:q.singletonBeforeProvider??null,associationSourceGlossary:active.sourceGlossary??(q.associationSourceGlossary?Object.freeze(q.associationSourceGlossary.map(p=>Object.freeze({...p}))):null),supersedes:prior,...(atomic||edgeScope||captionScope?{atomicSemanticScope:atomic?q.atomicSemanticRole.scope:edgeScope??captionScope}:{}),...(captionScope?{typedCaptionRole:true}:{}),...(q.singleMemberMainRole?{singleMemberMainRole:q.singleMemberMainRole}:{}),...(retainedLegacyWhole?{legacyCompleteRole:true}:{}),...(closed?{closedFragmentRole:closed.role,qaSource:closed.qaSource,legacyCompleteRole:true}:{})}));
 }
 const boundCurrent=()=>{
  if(!ownerCurrent())return false;
  const checks=boundaries.map(check=>check());return checks.some(v=>v===false)?false:checks.some(v=>v===null)?null:true;
 };
 // A pending following page is not evidence and emits no reading until
 // exact owner proof is present. Existing independent groups stay usable.
 return current()&&ownerCurrent()?{readings,affected,superseded,reviewedGroups:Object.freeze(reviewedGroups),current:boundCurrent}:null;
}
// A previously reviewed, complete whole native legacy member is an exact
// semantic group, not independent translations for its physical rows.
// Reuse the old target bytes and full legacy page custody; require the
// separately reviewed owner, font, adjacent context, and closed role.
function legacyCompleteNativeGroups(g,s,priorReadings,current,complete){
 if(!Object.hasOwn(g,'legacyCompleteGroups')||g.nativeGroups!==true||Object.hasOwn(g,'primaryGroups')||!dense(g.legacyCompleteGroups,20)||!current())return null;
 const names=reviewedFontNames(s),owner=nativeItemOwnershipForPage(s.section);
 if(!names||!owner)return null;
 const seen=new Set(complete?.reviewedGroups.flatMap(r=>r.indices)??[]),readings=[],reviewedGroups=[],superseded=[],proofs=[];
 const fontSHA=fontPartitionSHA(names);
 for(const pin of g.legacyCompleteGroups){
  const single=pin?.role==='reviewed-closed-single',m=g.members[pin.member],prior=priorReadings[pin.member],indices=single?[m?.index]:m?.nativeIndices;
  if(!pin||Reflect.ownKeys(pin).length!==8||!Number.isSafeInteger(pin.member)||!single&&pin.role!=='reviewed-closed-whole'||!dense(indices,20)||(single?indices.length!==1||m?.nativeIndices!==undefined:indices.length<2)||
   !dense(pin.rows,20)||pin.rows.length!==indices.length||pin.fontPartitionSHA!==fontSHA||prior?.sourceSHA!==pin.sourceSHA||prior.targetSHA!==pin.targetSHA||
   m.sourceSHA!==pin.sourceSHA||m.targetSHA!==pin.targetSHA||typeof prior.target!=='string'||!prior.target||prior.sourceOnly!==true||prior.review!==true||prior.paintAuthority!==false||prior.ownerApproved!==false||prior.automaticStore!==false||
   indices.some((i,k)=>i!==pin.rows[k].index||seen.has(i)||i<1||i>=s.nativeRows.length-1||k&&i!==indices[k-1]+1))return null;
  if(boundedSourceSHA256(s.nativeRows[indices[0]-1][0])!==pin.previousSHA||boundedSourceSHA256(s.nativeRows[indices.at(-1)+1][0])!==pin.nextSHA)return null;
  const source=indices.map(i=>s.nativeRows[i][0]).join(' '),target=prior.target;
  if(source!==prior.source||boundedSourceSHA256(source)!==pin.sourceSHA||boundedSourceSHA256(target)!==pin.targetSHA||
   !printedNumericInvariant(source,target).exact||translationIssues(source,target,true).length||!admitsDomainSentence(source,target)||!acceptsApprovedBrandText(source,target)||!acceptsApprovedEtchText(source,target)||!conditionScreen(source,target)||!exactBrandOrder(source,target))return null;
  const rawIndices=[];
  for(const q of pin.rows){const r=owner.rows[q.index];if(r?.sourceSHA!==q.sourceSHA||boundedSourceSHA256(s.nativeRows[q.index][0])!==q.sourceSHA)return null;
   // The existing exact raw/native page digests already bind every run and
   // geometry. A separately reviewed single legacy owner adds its stable
   // full owner box/ordered original index/line-count proof; never reuse a
   // process-local font alias hash or widen the existing multi-member pins.
   if(single){if(Reflect.ownKeys(q).length!==5||!['index','sourceSHA','geometrySHA','indices','lineCount'].every(k=>own(q,k))||r.role!=='native-extraction-source-items-only'||r.geometrySHA!==q.geometrySHA||!dense(q.indices,1500)||!equalRefs(r.indices,q.indices)||!Number.isSafeInteger(q.lineCount)||q.lineCount<1||q.lineCount>20||r.lineItemSHAs.length!==q.lineCount)return null;}
   else if(reviewedOwnerSHA(r,s,names)!==q.ownerSHA)return null;
   rawIndices.push(...r.indices);proofs.push([q.index,JSON.stringify(r)]);seen.add(q.index);}
  if(rawIndices.some((n,i)=>i&&n<=rawIndices[i-1]))return null;
  const reading=Object.freeze({source,sourceSHA:pin.sourceSHA,target,targetSHA:pin.targetSHA,index:null,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false,reviewedCompleteNativeGroup:true,reviewedAssociationRequired:true});
  readings.push(reading);superseded.push(prior);reviewedGroups.push(Object.freeze({reading,indices:Object.freeze(indices.slice()),beforeProvider:null,singletonBeforeProvider:null,associationSourceGlossary:null,supersedes:prior,legacyCompleteRole:true,...(single?{singleMemberMainRole:'closed-standalone-v1'}:{})}));
 }
 let valid=true;const live=()=>{if(!valid)return false;try{const now=nativeItemOwnershipForPage(s.section),fonts=reviewedFontNames(s);return valid=current()&&!!now&&!!fonts&&equalRefs(fonts,names)&&proofs.every(([i,stamp])=>JSON.stringify(now.rows[i])===stamp);}catch{return valid=false;}};
 return readings.length&&live()?{readings,affected:[],superseded,reviewedGroups:Object.freeze(reviewedGroups),current:live}:null;
}
// Exact previously reviewed native joined readings already passed the
// full edition/raw/native proof above. Reuse those bytes only when every
// original native member has its own current, disjoint raw-item owner.
// The printed raised glyph may be normalized for QA, never in source.
function reviewedJoinedNativeAliases(g,s,priorReadings,current,complete){
 try{
  if(g.nativeGroups!==true||Object.hasOwn(g,'primaryGroups')||!current())return null;
  const degree=g.raisedDegreeNativeGroup===true,spec=degree?teosDegreeSpecs[g.page]:null,
   pins=degree?(g.edition===teosDegreeEdition&&spec?[{member:0,role:'raised-celsius-native-v1'}]:[]):g.reviewedJoinedNativeAliases;
  if(!dense(pins,20)||!pins.length)return null;
  const owner=nativeItemOwnershipForPage(s.section);if(!owner)return null;
  const occupied=new Set(complete?.reviewedGroups.flatMap(x=>x.indices)??[]),groups=[],readings=[],superseded=[],witnesses=[];
  for(const pin of pins){
   const hasGlossary=!!pin&&Object.hasOwn(pin,'sourceGlossary'),associationOnly=!!pin&&Object.hasOwn(pin,'associationOnly');
   if(!pin||Reflect.ownKeys(pin).length!==(hasGlossary?3:2)+(associationOnly?1:0)||!own(pin,'member')||!own(pin,'role')||!Number.isSafeInteger(pin.member)||pin.role!==(degree?'raised-celsius-native-v1':'reviewed-joined-native-procedure-v1')||
      hasGlossary&&(degree||!own(pin,'sourceGlossary')||!validReviewedSourceGlossary(pin.sourceGlossary))||associationOnly&&(degree||!hasGlossary||!own(pin,'associationOnly')||pin.associationOnly!==true))return null;
   const m=g.members[pin.member],prior=priorReadings[pin.member],indices=m?.nativeIndices;
   if(!dense(indices,4)||indices.length<2||indices.some((i,k)=>!Number.isSafeInteger(i)||i<1||i>=s.nativeRows.length-1||occupied.has(i)||k&&i!==indices[k-1]+1)||!prior||prior.sourceOnly!==true||prior.review!==true||prior.paintAuthority!==false||prior.ownerApproved!==false||prior.automaticStore!==false)return null;
   const source=indices.map(i=>s.nativeRows[i][0]).join(' '),target=prior.target;
   if(source!==prior.source||boundedSourceSHA256(source)!==m.sourceSHA||prior.sourceSHA!==m.sourceSHA||typeof target!=='string'||!/[\p{Script=Han}]/u.test(target)||boundedSourceSHA256(target)!==m.targetSHA||prior.targetSHA!==m.targetSHA)return null;
   const memberRows=indices.map(i=>owner.rows[i]),rawIndices=[];
   for(const [k,i] of indices.entries()){
    const row=memberRows[k];if(row?.role!=='native-extraction-source-items-only'||row.sourceSHA!==boundedSourceSHA256(s.nativeRows[i][0])||!dense(row.indices,1500)||!row.indices.length)return null;
    rawIndices.push(...row.indices);
   }
   if(rawIndices.some((n,i)=>!Number.isSafeInteger(n)||i&&n<=rawIndices[i-1]))return null;
   let qaSource=source,degreeWitness=null;
   if(degree){
    if(!spec||pin.member!==0||!equalRefs(indices,spec.indices)||m.sourceSHA!==spec.sourceSHA||m.targetSHA!==spec.targetSHA)return null;
    const candidates=nativeRaisedDegreeGroups(s.section).filter(x=>x.role==='raised-celsius-unit'&&x.temperature===spec.temperature&&x.raisedOrdinal===indices[1]&&equalRefs(x.memberOrdinals,indices.slice(0,3))&&equalRefs(x.rawOrdinals,[spec.rawStart,spec.rawStart+1,spec.rawStart+2]));
    if(candidates.length!==1||!equalRefs(memberRows[1].indices,[spec.rawStart+1])||!memberRows[0].indices.includes(spec.rawStart)||!memberRows[2].indices.includes(spec.rawStart+2))return null;
    degreeWitness=candidates[0];const parts=indices.map(i=>s.nativeRows[i][0]);qaSource=[parts[0]+'°'+parts[2],...parts.slice(3)].join(' ');
    if(boundedSourceSHA256(qaSource)!==spec.projectedSourceSHA)return null;
   }
   if(!printedNumericInvariant(qaSource,target).exact||translationIssues(qaSource,target,true).length||!admitsDomainSentence(qaSource,target)||!acceptsApprovedBrandText(source,target)||!acceptsApprovedEtchText(source,target)||!conditionScreen(qaSource,target)||!exactBrandOrder(source,target))return null;
   indices.forEach(i=>occupied.add(i));witnesses.push({indices:indices.slice(),stamps:memberRows.map(x=>JSON.stringify(x)),degreeWitness});
   const reading=Object.freeze({source,sourceSHA:m.sourceSHA,target,targetSHA:m.targetSHA,index:null,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false,reviewedCompleteNativeGroup:true,reviewedAssociationRequired:true});
   readings.push(reading);superseded.push(prior);groups.push(Object.freeze({reading,indices:Object.freeze(indices.slice()),beforeProvider:null,singletonBeforeProvider:null,associationSourceGlossary:pin.sourceGlossary??null,supersedes:prior,legacyCompleteRole:true,joinedNativeAliasRole:pin.role,...(degree?{closedFragmentRole:pin.role,qaSource,dependentFragmentTargetSHAs:spec.dependentFragmentTargetSHAs}:{})}));
  }
  let valid=true;const live=()=>{if(!valid)return false;try{
   const now=nativeItemOwnershipForPage(s.section),degrees=degree?nativeRaisedDegreeGroups(s.section):[];
   return valid=current()&&!!now&&witnesses.every(w=>w.indices.every((i,k)=>JSON.stringify(now.rows[i])===w.stamps[k])&&(!w.degreeWitness||degrees.includes(w.degreeWitness)));
  }catch{return valid=false;}};
  return readings.length&&live()?{readings,affected:[],superseded,reviewedGroups:Object.freeze(groups),current:live}:null;
 }catch{return null;}
}
function combineCompleteNativeGroups(a,b){
 if(!a||!b)return a??b;
 return {readings:[...a.readings,...b.readings],affected:[...a.affected,...b.affected],superseded:[...a.superseded,...b.superseded],reviewedGroups:Object.freeze([...a.reviewedGroups,...b.reviewedGroups]),current:()=>{const x=a.current(),y=b.current();return x===false||y===false?false:x===null||y===null?null:true;}};
}
// Keep this optional reading independent from the catalogue and all
// reviewed/physical associations. Each complete raw item has exactly one
// current native owner; neither a foreign neighbour nor an existing reading
// may be subsumed. A failed supplement never revokes the old catalogue.
function interleavedDurationSupplement(g,s,occupied,operatorList,OPS,current){
 try{
  if(!operatorList||!OPS||s.rotation!==0||!current())return null;
  const styles=s.raw.styles??null;
  const styleStamp=()=>JSON.stringify([...new Set(s.items.map(r=>r.fontName))].map(name=>{
   const r=styles&&own(styles,name)?styles[name]:null;
   return [name,...['ascent','descent','vertical'].map(k=>r&&own(r,k)?r[k]:null)];
  }));
  const metrics=styleStamp();
  const recovered=recoverInterleavedDurationReading(s.items,nativeRepeatedBomGlyphs(operatorList,OPS),styles);
  if(!recovered||!printedNumericInvariant(recovered.source,recovered.target).exact||translationIssues(recovered.source,recovered.target,true).length||!admitsDomainSentence(recovered.source,recovered.target)||!acceptsApprovedBrandText(recovered.source,recovered.target)||!acceptsApprovedEtchText(recovered.source,recovered.target))return null;
  const owner=nativeItemOwnershipForPage(s.section),names=reviewedFontNames(s),view=crossViewStamp(s.view);
  if(!owner||!names||!view)return null;
  const prior=new Set([...occupied.map(r=>r.index),...g.members.flatMap(m=>Number.isSafeInteger(m.index)?[m.index]:m.nativeIndices??[])]);
  const priorRaw=new Set(g.members.flatMap(m=>m.indices??[]));
  const picked=new Set(recovered.indices),heading=new Set(recovered.headingIndices),found=[],covered=new Set();
  if([...picked].some(i=>priorRaw.has(i)||heading.has(i)))return null;
  for(const [index,row] of owner.rows.entries()){
   if(!row?.indices.some(i=>picked.has(i)))continue;
   if(prior.has(index)||row.indices.some(i=>!picked.has(i)||covered.has(i))||!reviewedOwnerSHA(row,s,names))return null;
   for(const i of row.indices)covered.add(i);
   found.push([index,JSON.stringify(row)]);
  }
  if(covered.size!==picked.size||found.length<2)return null;
  const reading=Object.freeze({source:recovered.source,target:recovered.target,sourceSHA:boundedSourceSHA256(recovered.source),targetSHA:boundedSourceSHA256(recovered.target),indices:Object.freeze(found.map(([i])=>i)),sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false});
  let valid=true;
  return {rows:Object.freeze([reading]),current:()=>{
   if(!valid)return false;
   try{const liveOwner=nativeItemOwnershipForPage(s.section),liveNames=reviewedFontNames(s);return valid=current()&&(s.raw.styles??null)===styles&&styleStamp()===metrics&&crossViewStamp(s.view)===view&&!!liveNames&&equalRefs(liveNames,names)&&!!liveOwner&&found.every(([i,stamp])=>JSON.stringify(liveOwner.rows[i])===stamp);}catch{return valid=false;}
  }};
 }catch{return null;}
}
// Structural source proof only. Every nonblank raw character and native
// owner must belong to the same complete reconstructed member. Reordering
// exact reviewed slices is allowed; partial/foreign/overlapping ink is not.
// This helper alone cannot mint a reading, BODY projection or physical token.
export function closedReconstructedNativeOwnerPartition({member,rawRows,nativeRows,ownership,affected}={}){
 try{
  if(!member||!dense(member.indices,1500)||!member.indices.length||!dense(member.slices,1500)||!member.slices.length||
     !dense(rawRows,1500)||!dense(nativeRows,1500)||!ownership||ownership.itemCount!==rawRows.length||!dense(ownership.rows,1500)||ownership.rows.length!==nativeRows.length||!dense(affected,1500))return null;
  const wanted=new Set(member.indices);if(wanted.size!==member.indices.length||member.indices.some(i=>!Number.isSafeInteger(i)||i<0||i>=rawRows.length||typeof rawRows[i]?.[0]!=='string'))return null;
  const coverage=new Map(member.indices.map(i=>[i,new Uint8Array(rawRows[i][0].length)])),parts=[];
  for(const slice of member.slices){
   if(!dense(slice,3)||slice.length!==3)return null;const [i,k,n]=slice,raw=rawRows[i]?.[0],covered=coverage.get(i);
   if(!covered||typeof raw!=='string'||!Number.isSafeInteger(k)||!Number.isSafeInteger(n)||k<0||n<1||k+n>raw.length)return null;
   for(let j=k;j<k+n;j++){if(covered[j])return null;covered[j]=1;}
   parts.push(raw.slice(k,k+n));
  }
  for(const i of wanted){const s=rawRows[i][0],c=coverage.get(i);for(let j=0;j<s.length;j++)if(!c[j]&&!/\s/u.test(s[j]))return null;}
  const needed=new Set([...wanted].filter(i=>rawRows[i][0].trim())),picked=[],seen=new Set(),affectedByOrdinal=new Map();
  for(const a of affected){if(!a||!Number.isSafeInteger(a.index)||affectedByOrdinal.has(a.index))return null;affectedByOrdinal.set(a.index,a.sourceSHA);}
  if(!needed.size)return null;
  for(const [i,row] of ownership.rows.entries()){
   if(!row)continue;
   if(!dense(row.indices,1500)||!row.indices.length||new Set(row.indices).size!==row.indices.length||row.indices.some(n=>!Number.isSafeInteger(n)||n<0||n>=rawRows.length))return null;
   if(!row.indices.some(n=>needed.has(n)))continue;
   if(row.ordinal!==i||row.role!=='native-extraction-source-items-only'||typeof nativeRows[i]?.[0]!=='string'||row.sourceSHA!==boundedSourceSHA256(nativeRows[i][0])||affectedByOrdinal.get(i)!==row.sourceSHA||
      row.indices.some(n=>!wanted.has(n)||seen.has(n))||!row.indices.every(n=>rawRows[n][0].trim()))return null;
   picked.push(i);for(const n of row.indices)seen.add(n);
  }
  if(!picked.length||picked.length>20||seen.size!==needed.size||[...needed].some(n=>!seen.has(n)))return null;
  return Object.freeze({source:parts.join(''),ordinals:Object.freeze(picked),rawIndices:Object.freeze([...needed].sort((a,b)=>a-b)),sourceOnly:true,paintAuthority:false});
 }catch{return null;}
}
function reconstructedNativeOwnerBridge(g,s,readings,current,complete,primaryGroups){
 try{
  if(g.nativeGroups===true||Object.hasOwn(g,'primaryGroups')||primaryGroups.length||!dense(g.members,20)||g.members.some(m=>!dense(m.indices,1500)||!dense(m.slices,1500))||!current())return null;
  const ownership=nativeItemOwnershipForPage(s.section);if(!ownership)return null;
  const occupied=new Set(complete?.reviewedGroups.flatMap(r=>r.indices)??[]),seenRaw=new Set(),duplicates=new Set();
  for(const m of g.members)for(const n of m.indices){if(seenRaw.has(n))duplicates.add(n);seenRaw.add(n);}
  const groups=[],used=new Set();
  for(const [i,m] of g.members.entries()){
   const r=readings[i];if(!r||r.sourceOnly!==true||r.paintAuthority!==false||r.automaticStore!==false||typeof r.target!=='string'||!/[\p{Script=Han}]/u.test(r.target)||m.indices.some(n=>duplicates.has(n)))continue;
   const partition=closedReconstructedNativeOwnerPartition({member:m,rawRows:s.rawRows,nativeRows:s.nativeRows,ownership,affected:g.affected});
   if(!partition||partition.source!==r.source||boundedSourceSHA256(r.source)!==r.sourceSHA||boundedSourceSHA256(r.target)!==r.targetSHA||partition.ordinals.some((n,k)=>occupied.has(n)||used.has(n)||k>0&&n!==partition.ordinals[k-1]+1)||
     !printedNumericInvariant(r.source,r.target).exact||translationIssues(r.source,r.target,true).length||!admitsDomainSentence(r.source,r.target)||!acceptsApprovedBrandText(r.source,r.target)||!acceptsApprovedEtchText(r.source,r.target)||!conditionScreen(r.source,r.target)||!exactBrandOrder(r.source,r.target))continue;
   for(const n of partition.ordinals)used.add(n);
   groups.push(Object.freeze({reading:r,ordinals:partition.ordinals,source:r.source,text:r.target,sourceOnly:true,paintAuthority:false,automaticStore:false}));
  }
  const stamp=JSON.stringify(ownership.rows);let valid=true;
  const live=()=>{try{return valid=valid&&current()&&JSON.stringify(nativeItemOwnershipForPage(s.section)?.rows)===stamp;}catch{return valid=false;}};
  return groups.length&&live()?Object.freeze({groups:Object.freeze(groups),current:live}):null;
 }catch{return null;}
}

// Distinct unresolved raw-group input. A reviewed slice can omit a
// nonblank character; the full original raw item order must therefore be
// translated afresh, not given the old target's approval. Reuse the exact
// full-owner partition validator with complete raw-item spans only.
function reconstructedFullRawBridge(g,s,readings,current,complete,primaryGroups,strict){
 try{
  if(g.nativeGroups===true||Object.hasOwn(g,'primaryGroups')||primaryGroups.length||!dense(g.members,20)||g.members.some(m=>!dense(m.indices,1500)||!dense(m.slices,1500))||!current())return null;
  const ownership=nativeItemOwnershipForPage(s.section);if(!ownership)return null;
  const occupied=new Set(complete?.reviewedGroups.flatMap(r=>r.indices)??[]),strictReadings=new Set(strict?.groups.map(r=>r.reading)??[]),allRaw=new Set(),duplicates=new Set(),used=new Set(),groups=[];
  for(const m of g.members)for(const n of m.indices){if(allRaw.has(n))duplicates.add(n);allRaw.add(n);}
  for(const [i,m] of g.members.entries()){
   const prior=readings[i];if(!prior||strictReadings.has(prior)||m.indices.some(n=>duplicates.has(n))||m.slices.length!==m.indices.length||new Set(m.slices.map(q=>q[0])).size!==m.indices.length)continue;
   const order=m.slices.map(q=>q[0]);if(order.some(n=>!m.indices.includes(n)||typeof s.rawRows[n]?.[0]!=='string'||!s.rawRows[n][0].trim()))continue;
   const spans=order.map(n=>[n,0,s.rawRows[n][0].length]),partition=closedReconstructedNativeOwnerPartition({member:{indices:order,slices:spans},rawRows:s.rawRows,nativeRows:s.nativeRows,ownership,affected:g.affected});
   if(!partition||partition.ordinals.some(n=>occupied.has(n)||used.has(n)))continue;
   const parts=order.map(n=>s.rawRows[n][0]),source=parts.join(' ');
   if(source.length>550||source===prior.source||!/[A-Za-z]{2,}/u.test(source)||partition.source!==parts.join(''))continue;
   const sourceSHA=boundedSourceSHA256(source);if(!sourceSHA)continue;
   for(const n of partition.ordinals)used.add(n);
   groups.push(Object.freeze({prior,ordinals:partition.ordinals,source,sourceSHA,sourceOnly:true,paintAuthority:false,automaticStore:false,contiguous:partition.ordinals.every((n,k)=>!k||n===partition.ordinals[k-1]+1)}));
  }
  const stamp=JSON.stringify(ownership.rows);let valid=true;
  const live=()=>{try{return valid=valid&&current()&&JSON.stringify(nativeItemOwnershipForPage(s.section)?.rows)===stamp;}catch{return valid=false;}};
  return groups.length&&live()?Object.freeze({groups:Object.freeze(groups),current:live}):null;
 }catch{return null;}
}

// Previously reviewed supplementary source recipes are complete logical
// groups, never approvals for their individual damaged fragments. Admit the
// exact current native owner partition for a single whole-source translation.
// A prior source-only target does not become an approved association.
function reconstructedSupplementalWholeBridge(s,supplements,current,complete,primaryGroups,rawBridge){
 try{
  const ownership=nativeItemOwnershipForPage(s.section);if(!ownership||!current())return null;
  const occupied=new Set([...primaryGroups.flatMap(g=>g.rows.map(r=>r.index)),...(complete?.reviewedGroups.flatMap(r=>r.indices)??[]),...(rawBridge?.groups.flatMap(r=>r.ordinals)??[])]);
  const proposed=[];
  for(const q of supplements){
   if(!q?.reading||!Array.isArray(q.affected)||!q.affected.length||q.affected.length>20)continue;
   const prior=q.reading,ordinals=q.affected.map(r=>r.index);
   if(ordinals.some((n,k)=>!Number.isSafeInteger(n)||n<0||!s.nativeRows[n]||occupied.has(n)||k>0&&n!==ordinals[k-1]+1)||new Set(ordinals).size!==ordinals.length)continue;
   const source=ordinals.map(n=>s.nativeRows[n][0]).join(' ');
   if(source!==prior.source||boundedSourceSHA256(source)!==prior.sourceSHA||source.length>550||!/[A-Za-z]{2,}/u.test(source)||prior.sourceOnly!==true||prior.paintAuthority!==false||prior.automaticStore!==false||
      !q.affected.every((r,k)=>boundedSourceSHA256(s.nativeRows[ordinals[k]][0])===r.sourceSHA))continue;
   const owners=ordinals.map(n=>ownership.rows[n]),raw=owners.flatMap(o=>o?.indices??[]);
   if(owners.some((o,i)=>o?.role!=='native-extraction-source-items-only'||o.sourceSHA!==q.affected[i].sourceSHA||!o.indices.length)||!raw.length||new Set(raw).size!==raw.length)continue;
   if(ownership.rows.some((o,i)=>!ordinals.includes(i)&&o?.indices?.some(n=>raw.includes(n))))continue;
   proposed.push({prior,ordinals,source,sourceSHA:prior.sourceSHA,owners,raw});
  }
  const groups=[];
  for(const q of proposed){
   if(proposed.some(other=>other!==q&&(other.ordinals.some(i=>q.ordinals.includes(i))||other.raw.some(i=>q.raw.includes(i)))))continue;
   const stamp=JSON.stringify(q.owners),ordinals=Object.freeze(q.ordinals.slice());let valid=true;
   const live=()=>{if(!valid)return false;try{const now=nativeItemOwnershipForPage(s.section);return valid=current()&&!!now&&JSON.stringify(ordinals.map(i=>now.rows[i]))===stamp&&!now.rows.some((o,i)=>!ordinals.includes(i)&&o?.indices?.some(n=>q.raw.includes(n)));}catch{return valid=false;}};
   if(live())groups.push(Object.freeze({prior:q.prior,ordinals,source:q.source,sourceSHA:q.sourceSHA,sourceOnly:true,paintAuthority:false,automaticStore:false,contiguous:true,exactSupplementalWhole:true,requestOwner:Object.freeze({orig:q.source,text:q.source}),current:live}));
  }
  return groups.length?Object.freeze({groups:Object.freeze(groups),current:()=>groups.every(q=>q.current())}):null;
 }catch{return null;}
}

// An original catalogue is only re-used after the old complete native
// projection independently verifies. A source recovery can shift ordinals,
// but can never authorize a changed old owner or target division.
function bindRecoveredCatalogue(g,s,legacyToken,map,sections,current){
 try{
  const old=tokens.get(legacyToken);
  if(!old||old.edition!==g.edition||old.section!==map.legacy||!old.ordinary||!Array.isArray(g.primaryGroups)||old.legacyPrimaryCurrent||!old.current()||!map.current()||!current())return null;
  const groups=[],whole=[],readings=[],affected=[],supplements=[],used=new Set();
  const add=(indices,selectedRows)=>{
   if(indices.some(n=>used.has(n))||selectedRows.length!==indices.length)return false;
   for(const [i,n] of indices.entries()){used.add(n);affected.push(Object.freeze({index:n,sourceSHA:selectedRows[i].sourceSHA}));}
   return true;
  };
  for(const [i,group] of old.primaryGroups.entries()){
   const reading=old.primaryWholeReadings[i],ordinals=map.map(group.rows.map(r=>r.index));
   if(!ordinals||!reading||!old.ordinary.readings.includes(reading)||!g.primaryGroups[group.member]||group.legacyCompletePrimary)continue;
   const rows=group.rows.map((r,k)=>Object.freeze({...r,index:ordinals[k]}));
   if(rows.some(r=>boundedSourceSHA256(s.nativeRows[r.index]?.[0])!==r.sourceSHA)||!add(ordinals,rows))continue;
   groups.push(Object.freeze({...group,rows:Object.freeze(rows)}));whole.push(reading);readings.push(reading);
  }
  // Supplementary whole-source recipes keep their previous source-only
  // status. Only a fully unchanged ordered owner can be remapped; the
  // changed degree/run-in recipe is not projected or split.
  for(const group of old.rawFullBridge?.groups??[]){
   if(group.exactSupplementalWhole!==true||!group.current()||!old.ordinary.readings.includes(group.prior))continue;
   const ordinals=map.map(group.ordinals);
   if(!ordinals||ordinals.map(n=>s.nativeRows[n][0]).join(' ')!==group.source||boundedSourceSHA256(group.source)!==group.sourceSHA)continue;
   const rows=ordinals.map(index=>({sourceSHA:boundedSourceSHA256(s.nativeRows[index][0])}));
   if(!add(ordinals,rows))continue;
   const prior=group.prior.index===null?group.prior:Object.freeze({...group.prior,index:ordinals[0]});
   readings.push(prior);supplements.push({group,prior,ordinals});
  }
  if(!readings.length)return null;
  let valid=true;
  const live=()=>{if(!valid)return false;try{return valid=current()&&old.current()&&map.current()&&supplements.every(q=>q.group.current())&&current()&&map.current();}catch{return valid=false;}};
  if(!live())return null;
  const ordinary=Object.freeze({readings:Object.freeze(readings),affected:affected.length,affectedRows:Object.freeze(affected.sort((a,b)=>a.index-b.index))});
  const rawFullBridge=supplements.length?Object.freeze({groups:Object.freeze(supplements.map(({group,prior,ordinals})=>Object.freeze({...group,prior,ordinals,current:live}))),current:live}):null;
  const token=Object.freeze({});tokens.set(token,{current:live,edition:g.edition,section:s.section,sections,pageCount:g.pageCount,graph:null,duration:null,rawNativeBridge:null,rawFullBridge,primaryGroups:Object.freeze(groups),primaryWholeReadings:Object.freeze(whole),legacyPrimaryCurrent:null,ordinary,reviewedScope:null,reviewedGroups:null,reviewedCurrent:()=>false,singletonCurrent:()=>false});return token;
 }catch{return null;}
}
export async function preparePublicReconstructedBodyReading(input){return prepareReconstructedBodyReading(input);}
async function prepareReconstructedBodyReading({source,edition,pageCount,raw,section,sections=null,operatorList=null,OPS=null}={},retained=null){
 try{
  if(typeof edition!=='string'||!section||!own(section,'p')||!Number.isSafeInteger(section.p))return null;
  const key=edition+':'+section.p,base=byPage.get(key);let reviewed=reviewedByPage.get(key);
  let independentCatalogueShape=false;
  let g=base??(reviewed?{...reviewed,affected:[],members:[]}:null);if(!g||pageCount!==g.pageCount)return null;
  const s=snapshot(raw,section);if(!s||s.rotation!==g.rotation||s.items.length!==g.rawCount)return null;
  const sourceBytes=retained?.sourceBytes??captureExactSourceBytes(source);if(!sourceBytes)return null;const {bytes}=sourceBytes;
  const current=()=>live(s)&&sourceBytes.current();
  if(retained?retained.edition!==g.edition||retained.raw!==raw||retained.rawShape!==s.rawShape:await digest(bytes)!==g.edition||!current()||await shaText(s.rawShape)!==g.rawSHA)return null;
  if(!current())return null;
  const nativeSHA=await shaText(s.nativeShape);if(!current())return null;
  if(nativeSHA!==g.nativeSHA){
   // A reviewed-only page may have another exact current grouping shape.
   // A genuine primary catalogue keeps its original separate remap path.
   const names=!retained&&reviewed&&(!base||base.nativeGroups===true&&!Object.hasOwn(base,'primaryGroups'))&&reviewedFontNames(s);
   // An independently reviewed current owner can coexist with an old
   // nonprimary native catalogue of the same exact original. Never project
   // old ordinal data onto the new shape: select only this unique current
   // reviewed page after actual raw bytes, native shape and font proof.
   const currentCatalogueShape=base&&names&&reviewedComplete.ownerProofVersion===2&&
    reviewedComplete.pages.filter(p=>p.edition===edition&&p.page===s.p).length===1&&
    !(reviewedComplete.sourceShapeVariants??[]).some(p=>p.edition===edition&&p.page===s.p&&p.nativeSHA===nativeSHA)&&
    ['edition','page','pageCount','rotation','rawCount','rawSHA'].every(k=>own(reviewed,k)&&reviewed[k]===base[k])&&
    own(reviewed,'nativeSHA')&&reviewed.nativeSHA===nativeSHA&&
    own(reviewed,'fontPartitionSHA')&&reviewed.fontPartitionSHA===fontPartitionSHA(names)&&
    dense(reviewed.groups,20)&&reviewed.groups.length?reviewed:null;
   const variant=currentCatalogueShape||(!base&&names&&selectReviewedNativeShapeVariant(reviewed,reviewedComplete.sourceShapeVariants??[],{
    nativeSHA,rawSHA:g.rawSHA,fontPartitionSHA:fontPartitionSHA(names)}));
   if(variant&&current()){independentCatalogueShape=!!currentCatalogueShape;reviewed=variant;g={...reviewed,affected:[],members:[]};}
   else{
    if(retained||!current()||!Array.isArray(g.primaryGroups))return null;
    const map=readNativeRecoveredLegacyOwnerMap(raw,section);if(!map||!map.current())return null;
    const legacy=await prepareReconstructedBodyReading({source,edition,pageCount,raw,section:map.legacy,operatorList,OPS},{edition,raw,rawShape:s.rawShape,sourceBytes});
    return legacy&&current()&&map.current()?bindRecoveredCatalogue(g,s,legacy,map,sections,current):null;
   }
  }
  if(!current()||Object.hasOwn(g,'nativeGroups')&&!nativeReadingPartition(g,s.nativeRows))return null;
  for(const r of g.affected)if(!s.nativeRows[r.index]||await shaText(s.nativeRows[r.index][0])!==r.sourceSHA||!current())return null;
  if((Object.hasOwn(g,'referenceModelSuffix')||g.edition===ritReferenceEdition&&g.page===1)&&!await exactRitReferenceModelSuffix(g,s,current))return null;
  if((Object.hasOwn(g,'raisedDegreeNativeGroup')||g.edition===teosDegreeEdition&&Object.hasOwn(teosDegreeSpecs,g.page))&&!await exactTeosRaisedDegreeGroup(g,s,current))return null;
  if((Object.hasOwn(g,'finalWipeReview')||g.edition===fo14FinalWipeEdition&&g.page===4)&&!await exactFo14FinalWipe(g,s,current))return null;
  const readings=[];
  for(const m of g.members){
   let text;
   if(Number.isInteger(m.index)){text=s.nativeRows[m.index]?.[0];}
   else if(Object.hasOwn(m,'nativeIndices')){
    // One reviewed joined native clause, never independently authorizing any
    // member or accepting arbitrary merged text. Each original physical row
    // is already pinned as affected under the same immutable page proof.
    if(g.nativeGroups!==true&&(!dense(m.nativeIndices,20)||m.nativeIndices.length<2||m.nativeIndices.length!==g.affected.length||
       m.nativeIndices.some((i,k)=>!Number.isSafeInteger(i)||i!==g.affected[k].index||(k>0&&i!==m.nativeIndices[k-1]+1)||!s.nativeRows[i])))return null;
    text=m.nativeIndices.map(i=>s.nativeRows[i][0]).join(' ');
   }
   else{
    if(!dense(m.indices,1500)||new Set(m.indices).size!==m.indices.length||!dense(m.slices,1500))return null;
    const allowed=new Set(m.indices),parts=[];
    for(const [i,k,n] of m.slices){
     const a=s.rawRows[i]?.[0];
     if(!allowed.has(i)||!Number.isSafeInteger(k)||k<0||!Number.isSafeInteger(n)||n<1||typeof a!=='string'||k+n>a.length)return null;
     parts.push(a.slice(k,k+n));
    }
    text=parts.join('');
   }
   if(typeof text!=='string'||await shaText(text)!==m.sourceSHA||!current()||m.targetSHA!==null&&(typeof m.target!=='string'||await shaText(m.target)!==m.targetSHA||!current()))return null;
   readings.push(Object.freeze({source:text,sourceSHA:m.sourceSHA,target:m.target??null,targetSHA:m.targetSHA,retainTargetSHA:m.retainTargetSHA??null,index:m.index??null,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false}));
  }
  const primaryGroups=[];
  if(Object.hasOwn(g,'primaryGroups')){
   if(!dense(g.primaryGroups,20)||g.primaryGroups.length!==readings.length)return null;
   const seen=new Set();
   for(const [i,group] of g.primaryGroups.entries()){
    if(group.member!==i||!dense(group.rows,20)||!group.rows.length||!dense(group.joiners,20)||group.joiners.length!==group.rows.length-1||group.joiners.some(j=>j!==' '&&j!=='：'))return null;
    const pieces=[],sources=[];
    for(const [k,r] of group.rows.entries()){
     const row=s.nativeRows[r.index];
     if(!row||seen.has(r.index)||k&&r.index!==group.rows[k-1].index+1||!g.affected.some(a=>a.index===r.index&&a.sourceSHA===r.sourceSHA)||row[2].some(b=>b[4])||typeof r.target!=='string'||typeof r.literal!=='boolean'||r.literal!==(r.target===row[0])||r.literal&&!/^[A-Z][A-Z0-9-]+$/.test(r.target)||!r.literal&&!/\p{Script=Han}/u.test(r.target)||await shaText(r.target)!==r.targetSHA||!current())return null;
     seen.add(r.index);pieces.push(r.target);sources.push(row[0]);
    }
    if(sources.join(' ').replace(/\s+/g,' ').trim()!==readings[i].source.replace(/\s+/g,' ').trim()||pieces.reduce((v,t,k)=>v+(k?group.joiners[k-1]:'')+t,'')!==readings[i].target)return null;
    primaryGroups.push(Object.freeze({member:i,group:'public-primary-'+g.edition+':'+g.page+':'+i,rows:group.rows,...(['reticle-unload-ui-pair-v1','reticle-unload-ui-whole-v1'].includes(g.semanticRole)?{nativeOnly:true}:{})}));
   }
   if(seen.size!==g.affected.length)return null;
  }
  // A previously reviewed complete legacy singleton can explicitly become a
  // primary body reading without duplicating its Chinese target or admitting
  // its neighboring rows. This optional source-only bridge needs independent
  // native owner, exact context and current original font partition evidence.
  let legacyPrimaryCurrent=null;
  if(Object.hasOwn(g,'legacyCompletePrimary')&&!primaryGroups.length)try{
   const pins=g.legacyCompletePrimary,proposed=[],guards=[],seen=new Set(),hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/u.test(x);
   if(g.nativeGroups!==true||!dense(pins,20)||!pins.length)throw Error('legacy source role');
   for(const pin of pins){
    const m=g.members[pin.member],reading=readings[pin.member],i=m?.index,owner=nativeItemOwnershipForPage(section)?.rows[i],names=reviewedFontNames(s);
    if(!Number.isSafeInteger(pin.member)||seen.has(pin.member)||!g.affected.some(a=>a.index===i&&a.sourceSHA===pin.sourceSHA)||!Number.isSafeInteger(i)||i<0||i>=s.nativeRows.length||
      !['fab','litho'].includes(pin.profile)||!(pin.scope===null||typeof pin.scope==='string'&&pin.scope.startsWith(pin.profile+':'))||
      Reflect.ownKeys(pin).length!==10+(Object.hasOwn(pin,'role')?1:0)+(Object.hasOwn(pin,'previousBoundary')?1:0)+(Object.hasOwn(pin,'nextBoundary')?1:0)||
      Object.hasOwn(pin,'role')&&pin.role!=='reviewed-complete-procedure'||!['sourceSHA','targetSHA','ownerSHA','fontPartitionSHA'].every(k=>hex(pin[k]))||
      !dense(pin.glossary,32)||!pin.glossary.every(x=>dense(x,2)&&x.every(hex))||new Set(pin.glossary.map(x=>x[0])).size!==pin.glossary.length||
      m.sourceSHA!==pin.sourceSHA||m.targetSHA!==pin.targetSHA||reading?.sourceSHA!==pin.sourceSHA||reading.targetSHA!==pin.targetSHA||typeof reading.target!=='string'||

      owner?.sourceSHA!==pin.sourceSHA||!names||fontPartitionSHA(names)!==pin.fontPartitionSHA||reviewedOwnerSHA(owner,s,names)!==pin.ownerSHA||
      s.nativeRows[i][2].some(b=>b[4])||!printedNumericInvariant(reading.source,reading.target).exact||translationIssues(reading.source,reading.target,true).length||
      !admitsDomainSentence(reading.source,reading.target)||!acceptsApprovedBrandText(reading.source,reading.target)||!acceptsApprovedEtchText(reading.source,reading.target)||
      !conditionScreen(legacyPrimaryConditionSource({edition:g.edition,page:g.page,ordinal:i,source:reading.source,target:reading.target})??reading.source,reading.target)||!exactBrandOrder(reading.source,reading.target))throw Error('legacy source role');
    const boundaryChecks=[];
    for(const [edge,offset] of [['previous',-1],['next',1]]){
     const neighbor=i+offset,hash=pin[edge+'SHA'],boundary=pin[edge+'Boundary'];
     if(neighbor>=0&&neighbor<s.nativeRows.length){
      if(Object.hasOwn(pin,edge+'Boundary')||!hex(hash)||boundedSourceSHA256(s.nativeRows[neighbor][0])!==hash)throw Error('legacy neighbor');
     }else{
      if(pin.role!=='reviewed-complete-procedure'||hash!==null||!boundary||boundary.page<1||boundary.page>g.pageCount)throw Error('legacy boundary');
      const check=reviewedAdjacentBoundary(boundary,s,sections,offset);if(!check||check()===false)throw Error('legacy boundary');
      boundaryChecks.push(check);
     }
    }
    seen.add(pin.member);
    const stamp=JSON.stringify(owner);let valid=true;
    const guard=(requireAdjacent=true)=>{if(!valid)return false;try{
     const now=nativeItemOwnershipForPage(section)?.rows[i],fonts=reviewedFontNames(s);
     if(!(current()&&plainCrossInput(raw,section,sections)&&JSON.stringify(now)===stamp&&!!fonts&&equalRefs(fonts,names)))return valid=false;
     const checks=boundaryChecks.map(check=>check());if(checks.some(x=>x===false))return valid=false;
     return !requireAdjacent||checks.every(x=>x===true);
    }catch{return valid=false;}};
    const row=Object.freeze({index:i,sourceSHA:pin.sourceSHA,targetSHA:pin.targetSHA,target:reading.target,literal:false});
    guards.push(guard);proposed.push(Object.freeze({member:pin.member,group:'public-legacy-complete-'+g.edition+':'+g.page+':'+pin.member,rows:Object.freeze([row]),nativeOnly:true,legacyCompletePrimary:pin,legacyPrimaryCurrent:guard}));
   }
   if(guards.every(check=>check(false))){legacyPrimaryCurrent=()=>guards.every(check=>check());primaryGroups.push(...proposed);}
  }catch{/* An invalid optional role never removes the original source-only reading. */}
  if(Object.hasOwn(g,'semanticRole')){
   if(g.primaryGroups?.length!==1)return null;
   const group=g.primaryGroups[0],lines=s.nativeRows.map(row=>row[0]),index=group.rows[0].index;
   if(g.semanticRole==='reticle-unload-ui-pair-v1'){
    const expected=readReticleUnloadUiPair(lines,index);
    if(group.rows.length!==2||!expected||expected.some((target,i)=>target!==group.rows[i].target))return null;
   }else if(g.semanticRole==='reticle-unload-ui-whole-v1'){
    if(group.rows.length!==1||readReticleUnloadUiWhole(lines,index)!==group.rows[0].target)return null;
   }else return null;
  }
  // Decode an optional independently reviewed supplemental clause only
  // after the original primary groups have passed their unchanged validator.
  // A bad supplemental recipe is withheld without granting or rewriting a
  // primary group. Any actual source drift still invalidates the full token.
  let supplemental=null;
  if(Object.hasOwn(g,'supplementalNativeGroup'))try{supplemental=await exactFo11DegreeSupplement(g,s,current);}catch{/* Withhold only the supplemental recipe. */}
  // Existing primary captions remain independently valid if the optional
  // supplemental recipe is malformed. Original page/source drift still
  // invalidates the entire proof exactly as before.
  let finalWipe=null;
  if(Object.hasOwn(g,'finalWipeSupplement'))try{finalWipe=await exactFo14FinalWipe(g,s,current);}catch{/* Withhold only the supplement. */}
  let wipe=null;
  if(Object.hasOwn(g,'fo11WipeSupplement'))try{wipe=await exactFo11WipeSupplement(g,s,current);}catch{/* Withhold only this supplement. */}
  let amatScrub=null;
  if(Object.hasOwn(g,'amatScrubSupplement'))try{amatScrub=await exactAmatScrubSupplement(g,s,current);}catch{/* Withhold only the supplemental recipe. */}
  let nitride=null;
  if(Object.hasOwn(g,'fo11NitrideSupplement'))try{nitride=await exactFo11NitrideSupplement(g,s,current);}catch{/* Withhold only the supplemental recipe. */}
  if(!current())return null;
  const affected=[...g.affected];
  if(supplemental){readings.push(supplemental.reading);affected.push(...supplemental.affected);}
  if(finalWipe){readings.push(finalWipe.reading);affected.push(...finalWipe.affected);}
  if(wipe){readings.push(wipe.reading);affected.push(...wipe.affected);}
  if(amatScrub){readings.push(...amatScrub.readings);affected.push(...amatScrub.affected);}
  if(nitride){readings.push(nitride.reading);affected.push(...nitride.affected);}
  const reviewedNative=reviewedCompleteNativeGroups(reviewed,g,s,affected,readings,current,sections);
  let legacyComplete=null;try{legacyComplete=legacyCompleteNativeGroups(g,s,readings,current,reviewedNative);}catch{/* A malformed optional role grants no association. */}
  const exactJoined=reviewedJoinedNativeAliases(g,s,readings,current,combineCompleteNativeGroups(reviewedNative,legacyComplete));
  legacyComplete=combineCompleteNativeGroups(legacyComplete,exactJoined);
  const complete=combineCompleteNativeGroups(reviewedNative,legacyComplete);
  if(independentCatalogueShape&&!complete)return null;
  if(!base&&!complete)return null;
  const duration=interleavedDurationSupplement(g,s,[...affected,...(complete?.affected??[])],operatorList,OPS,current);
  // Observed drift irrevocably revokes only the new reviewed reading, not a
  // distinct existing catalogue's independently validated reading/primary.
  const scope=(rows,affected)=>({readings:Object.freeze(rows),affected:affected.length,affectedRows:Object.freeze(affected.map(r=>Object.freeze({...r})))});
  // A declared exact role cannot silently revert to its legacy unbound
  // reading when the current native owner is unavailable (e.g. a copied
  // restored section). Only the independently proved alias may expose it.
  const declaredLegacy=new Set((g.legacyCompleteGroups??[]).map(pin=>readings[pin.member]));
  // Existing independently valid legacy supplemental aliases keep their
  // original fallback. An explicit exact association-only declaration
  // has no standalone reviewed meaning when its current owner is absent.
  for(const pin of g.reviewedJoinedNativeAliases??[])if(pin&&Reflect.ownKeys(pin).length===4&&own(pin,'associationOnly')&&pin.associationOnly===true&&own(pin,'role')&&pin.role==='reviewed-joined-native-procedure-v1'&&own(pin,'member')&&Number.isSafeInteger(pin.member)&&own(pin,'sourceGlossary')&&validReviewedSourceGlossary(pin.sourceGlossary)&&g.nativeGroups===true&&!Object.hasOwn(g,'primaryGroups')&&Array.isArray(g.members[pin.member]?.nativeIndices)&&readings[pin.member]?.sourceSHA===g.members[pin.member]?.sourceSHA&&readings[pin.member]?.targetSHA===g.members[pin.member]?.targetSHA)declaredLegacy.add(readings[pin.member]);
  // An explicitly superseded complete supplemental is shown only through
  // its authenticated current whole association; never duplicate it.
  for(const q of reviewed?.groups??[])if(q.closedFragmentRole?.role==='raised-degree-procedure-v1'&&q.sourceSHA===g.supplementalNativeGroup?.sourceSHA&&q.closedFragmentRole.priorTargetSHA===g.supplementalNativeGroup?.targetSHA)
   for(const r of readings)if(r.sourceSHA===q.sourceSHA&&r.targetSHA===q.closedFragmentRole.priorTargetSHA)declaredLegacy.add(r);
  // Exact current source/role authority is applied to every eligible active
  // semantic route. Historical validated records remain available internally
  // for original source geometry/role verification, not as old choices.
  const roleByReading=new Map();
  for(const [i,m] of g.members.entries()){
   const r=readings[i],ids=Number.isSafeInteger(m.index)?[m.index]:m.nativeIndices;
   if(r&&Array.isArray(ids)&&ids.length&&ids.map(n=>s.nativeRows[n]?.[0]).join(' ')===r.source)roleByReading.set(r,ids.length===1?'body':'body-group');
  }
  for(const q of complete?.reviewedGroups??[])if(q?.reading&&Array.isArray(q.indices)&&q.indices.length&&q.indices.map(n=>s.nativeRows[n]?.[0]).join(' ')===q.reading.source)roleByReading.set(q.reading,q.indices.length===1?'body':'body-group');
  const activeReading=r=>!roleByReading.has(r)||reconstructedCurrentSemanticCandidate({edition:g.edition,page:g.page,kind:roleByReading.get(r),source:r.source,sourceSHA:r.sourceSHA,target:r.target,targetSHA:r.targetSHA});
  const activePrimaryGroups=primaryGroups.filter(p=>activeReading(readings[p.member]));
  const activeReviewedGroups=complete?.reviewedGroups.filter(p=>activeReading(p.reading))??null;
  const ordinary=base?scope(readings.filter(r=>!declaredLegacy.has(r)&&activeReading(r)),affected):null;
  let reviewedValid=!!complete;
  const legacyByPrior=new Map(legacyComplete?.reviewedGroups.map(r=>[r.supersedes,r.reading])??[]);
  const reviewedScope=complete?{...scope([...readings.flatMap(r=>legacyByPrior.has(r)?[legacyByPrior.get(r)]:declaredLegacy.has(r)?[]:[r]),...(reviewedNative?.readings??[])].filter(activeReading),[...affected,...complete.affected]),supersededReadings:Object.freeze(complete.superseded.slice())}:null;
  const reviewedCurrent=()=>{if(!reviewedValid)return false;try{if(!current()){reviewedValid=false;return false;}const state=complete.current();if(state===null)return false;reviewedValid=state===true;}catch{reviewedValid=false;}return reviewedValid;};
  let singletonLive=!!complete?.reviewedGroups.some(g=>g.singletonBeforeProvider);
  const singletonCurrent=()=>{if(!singletonLive)return false;try{singletonLive=plainCrossInput(raw,section,sections)&&current();}catch{singletonLive=false;}return singletonLive;};
  const rawNativeBridge=base?reconstructedNativeOwnerBridge(g,s,readings,current,complete,primaryGroups):null;
  const oldRawFullBridge=base?reconstructedFullRawBridge(g,s,readings,current,complete,primaryGroups,rawNativeBridge):null;
  const supplementary=[supplemental,finalWipe,wipe,nitride,...(amatScrub?.readings??[]).map(reading=>({reading,affected:amatScrub.affected.filter(r=>r.index===reading.index)}))].filter(Boolean);
  const supplementalWhole=base?reconstructedSupplementalWholeBridge(s,supplementary,current,complete,primaryGroups,oldRawFullBridge):null;
  const rawFullBridge=oldRawFullBridge&&supplementalWhole?Object.freeze({groups:Object.freeze([...oldRawFullBridge.groups,...supplementalWhole.groups]),current:()=>oldRawFullBridge.current()&&supplementalWhole.current()}):oldRawFullBridge??supplementalWhole;
  const token=Object.freeze({});tokens.set(token,{current,edition,section,sections,pageCount,independentCatalogueShape,graph:null,duration,rawNativeBridge,rawFullBridge,primaryGroups:Object.freeze(activePrimaryGroups),primaryWholeReadings:Object.freeze(activePrimaryGroups.map(g=>readings[g.member]??null)),legacyPrimaryCurrent,ordinary,reviewedScope,reviewedGroups:activeReviewedGroups,reviewedCurrent,singletonCurrent});return token;
 }catch{return null;}
}
export function readPublicReconstructedBodyReading(token){
 try{const proof=tokens.get(token);if(!proof)return null;const reviewedCurrent=proof.reviewedCurrent();if(!proof.current()){proof.rawNativeBridge?.current();proof.rawFullBridge?.current();return null;}if(proof.independentCatalogueShape&&!reviewedCurrent)return null;const scope=reviewedCurrent?proof.reviewedScope:proof.ordinary;if(!scope)return null;const durationReadings=proof.duration?.current()?proof.duration.rows:undefined;const result=Object.freeze({...scope,...(durationReadings?{durationReadings}:{}),...(proof.rawNativeBridge?{hasRawNativeOwnerGroups:true}:{}),...(proof.rawFullBridge?{hasFullRawOwnerGroups:true}:{}),sourceOnly:true,paintAuthority:false,ownerApproved:false,automaticStore:false});proofs.set(result,proof);return result;}catch{return null;}
}

export function readPublicReconstructedNativeOwnerGroups(proof,{doc,page}={}){
 try{
  const p=proofs.get(proof),section=doc?.sections?.[page-1],bridge=p?.rawNativeBridge;
  if(!p||!bridge||typeof doc.renderComparison!=='function'||doc.fileDigest!==p.edition||doc.sections!==p.sections||doc.sections.length!==p.pageCount||section!==p.section||section.p!==page||
    ![p.ordinary?.readings,p.reviewedScope?.readings].includes(proof.readings)||!p.current()||!bridge.current())return [];
  const units=section.units,refs=units.slice();let valid=true;
  const current=()=>{try{return valid=valid&&doc.fileDigest===p.edition&&doc.sections===p.sections&&doc.sections[page-1]===section&&section.units===units&&equalRefs(units,refs)&&p.current()&&bridge.current();}catch{return valid=false;}};
  return current()?Object.freeze(bridge.groups.filter(g=>proof.readings.includes(g.reading)).map(g=>Object.freeze({...g,current}))):[];
 }catch{return [];}
}

// A complete closed technical explanation can be assembled from its actual
// ordered native owners even when a historical page-wide catalogue has
// become stale. This is a current source-only recipe, not old ordinal
// transport, paint authority or a new reviewed target.
function currentClosedNativeRecipeCandidates(section,edition){
 try{
  const units=section?.units;if(!dense(units,1500))return [];
  const out=[];
  for(let first=0;first<units.length;first++){
   const u=units[first],text=own(u,'orig')?u.orig:null;
   if(typeof text!=='string'||u.text!==text||!/^Processes that deposit a nitride passivation layer\b/iu.test(text)&&!/^Fig 6: Inlet wiping areas throughout /u.test(text))continue;
   for(let count=2;count<=6&&first+count<=units.length;count++){
    const ordinals=Array.from({length:count},(_,k)=>first+k),members=ordinals.map(i=>units[i]);
    if(members.some(u=>!u||!own(u,'orig')||!own(u,'text')||u.orig!==u.text))break;
    const source=members.map(u=>u.orig).join(' '),target=readNitrideResidueExplanation(source)??currentFo13FigureWholeSource(source,edition,section.p);
    if(target)out.push({ordinals,members,source,target,role:currentFo13FigureWholeSource(source,edition,section.p)?'fo13-figure-caption':'nitride-residue-explanation'});
   }
  }
  return out.filter((g,i)=>!out.some((h,j)=>i!==j&&h.ordinals.some(n=>g.ordinals.includes(n))));
 }catch{return [];}
}
export const hasCurrentClosedNativeWholeRecipe=(section,edition)=>currentClosedNativeRecipeCandidates(section,edition).length>0;
function readCurrentClosedNativeWholeGroups(doc,page){
 try{
  if(typeof doc?.renderComparison!=='function'||!Number.isSafeInteger(page)||page<1||doc.scannedPages?.includes(page))return [];
  const section=doc.sections?.[page-1],units=section?.units,edition=doc.fileDigest,sections=doc.sections,candidates=currentClosedNativeRecipeCandidates(section,edition);
  if(!candidates.length||typeof edition!=='string'||!/^[a-f0-9]{64}$/u.test(edition))return [];
  const ownership=nativeItemOwnershipForDocument(doc,page);if(!ownership)return [];
  const out=[];
  for(const g of candidates){
   const owners=g.ordinals.map(n=>ownership.rows[n]),raw=owners.flatMap(o=>o?.indices??[]);
   if(owners.some((o,k)=>o?.role!=='native-extraction-source-items-only'||o.sourceSHA!==boundedSourceSHA256(g.members[k].orig)||!o.indices.length)||!raw.length||raw.some((n,k)=>!Number.isSafeInteger(n)||k&&n<=raw[k-1])||
      ownership.rows.some((o,k)=>!g.ordinals.includes(k)&&o?.indices?.some(n=>raw.includes(n))))continue;
   const memberships=g.ordinals.map(n=>nativeOwnedPrimaryLineIndicesForDocument(doc,page,n));
   if(memberships.some((m,k)=>!m||!equalRefs(m.lines.flatMap(l=>l.indices),owners[k].indices)))continue;
   const rawCurrent=()=>memberships.every(m=>m.current());
   const sourceSHA=boundedSourceSHA256(g.source),ownerStamp=JSON.stringify(owners),ordinals=Object.freeze(g.ordinals.slice());let valid=true;
   const current=()=>{if(!valid)return false;try{
    if(!rawCurrent())return valid=false;
    const now=nativeItemOwnershipForDocument(doc,page);
    return valid=doc.fileDigest===edition&&doc.sections===sections&&sections[page-1]===section&&section.units===units&&ordinals.every((n,k)=>units[n]===g.members[k]&&units[n].orig===units[n].text)&&ordinals.map(n=>units[n].orig).join(' ')===g.source&&
     (readNitrideResidueExplanation(g.source)??currentFo13FigureWholeSource(g.source,edition,page))===g.target&&!!now&&JSON.stringify(ordinals.map(n=>now.rows[n]))===ownerStamp&&!now.rows.some((o,k)=>!ordinals.includes(k)&&o?.indices?.some(n=>raw.includes(n)))&&rawCurrent();
   }catch{return valid=false;}};
   if(sourceSHA&&current())out.push(Object.freeze({prior:null,ordinals,source:g.source,sourceSHA,sourceOnly:true,paintAuthority:false,automaticStore:false,contiguous:true,exactSupplementalWhole:true,currentClosedSemantic:true,expectedTarget:g.target,plainTermsRole:g.role,requestOwner:Object.freeze({orig:g.source,text:g.source}),current}));
  }
  return out;
 }catch{return [];}
}
export function readPublicReconstructedFullRawGroups(proof,{doc,page}={}){
 try{
  const approved=readCurrentApprovedNativeWholeGroups(doc,page),direct=[...approved,...readCurrentClosedNativeWholeGroups(doc,page).filter(g=>!approved.some(q=>q.ordinals.some(n=>g.ordinals.includes(n))))],legacy=[];
  const p=proofs.get(proof),section=doc?.sections?.[page-1],bridge=p?.rawFullBridge;
  if(p&&bridge&&typeof doc.renderComparison==='function'&&doc.fileDigest===p.edition&&doc.sections===p.sections&&doc.sections.length===p.pageCount&&section===p.section&&section.p===page&&
     [p.ordinary?.readings,p.reviewedScope?.readings].includes(proof.readings)&&p.current()&&bridge.current()){
   const units=section.units,refs=units.slice();let valid=true;
   const current=()=>{try{return valid=valid&&doc.fileDigest===p.edition&&doc.sections===p.sections&&doc.sections[page-1]===section&&section.units===units&&equalRefs(units,refs)&&p.current()&&bridge.current();}catch{return valid=false;}};
   if(current())legacy.push(...bridge.groups.filter(g=>proof.readings.includes(g.prior)).map(g=>Object.freeze({...g,current})));
  }
  // A current closed recipe and a distinct overlapping role may not share
  // an owner. Exact duplicate complete sources use the current semantic
  // proof, not the old catalogue target.
  const sameGroup=(a,b)=>a.source===b.source&&equalRefs(a.ordinals,b.ordinals);
  const conflict=(a,b)=>a.ordinals.some(i=>b.ordinals.includes(i))&&!sameGroup(a,b);
  return Object.freeze([...direct.filter(x=>x.approvedCurrentGroup===true||!legacy.some(y=>conflict(x,y))),...legacy.filter(x=>!direct.some(y=>conflict(x,y)||sameGroup(x,y)))]);
 }catch{return [];}
}

function primaryDocumentCurrent(p,sections){
 return !!p&&p.sections===sections&&dense(sections,400)&&sections.length===p.pageCount&&sections[p.section.p-1]===p.section&&sections.every((s,i)=>s&&own(s,'p')&&s.p===i+1)&&(!p.graph||equalRefs(sections,p.graph));
}
// Native layout supplies the same originally allocated document array before
// it is exposed, then seals its complete page references once extraction ends.
export function sealPublicReconstructedBodyDocument(token,sections){
 try{const p=tokens.get(token);if(!p?.primaryGroups.length||!p.current()||p.legacyPrimaryCurrent&&!p.legacyPrimaryCurrent()||!primaryDocumentCurrent(p,sections))return false;
  p.graph??=Object.freeze(sections.slice());return true;
 }catch{return false;}
}
// An actual source-only reconstructed reading may remain supplemental
// when an optional legacy primary is not admitted. Bind the exact private
// source receipt rather than making its absence of native authority a
// reading defect. This claims neither a physical row nor a Save authority.
export function currentPublicReconstructedSupplementalReading(proof,{edition,section,sections,sourceSHA,targetSHA}={}){
 try{
  const p=proofs.get(proof);
  return !!p&&p.edition===edition&&p.section===section&&p.sections===sections&&sections[section.p-1]===section&&p.current()&&
    (proof.readings===p.ordinary?.readings||proof.readings===p.reviewedScope?.readings&&p.reviewedCurrent())&&
    proof.readings.filter(r=>r.sourceSHA===sourceSHA&&r.targetSHA===targetSHA).length===1;
 }catch{return false;}
}
export function readPublicReconstructedPrimaryGroups(proof,{edition,section,sections}={}){
 try{const p=proofs.get(proof);return p?.edition===edition&&p.section===section&&p.graph&&primaryDocumentCurrent(p,sections)&&p.current()&&(!p.legacyPrimaryCurrent||p.legacyPrimaryCurrent())?p.primaryGroups:null;}catch{return null;}
}

// Exact whole primary source reading for a second optical observation of
// the same native owner. No caller-supplied target or row list can create it;
// the old primary fragment targets are never joined or inferred here.
export function readPublicReconstructedPrimaryWholeReading(proof,{doc,page,source}={}){
 try{
  const p=proofs.get(proof),section=doc?.sections?.[page-1];
  if(!p||typeof source!=='string'||!source.length||source.length>512||p.edition!==doc.fileDigest||p.section!==section||!readPublicReconstructedPrimaryGroups(proof,{edition:doc.fileDigest,section,sections:doc.sections}))return null;
  const found=p.primaryGroups.map((group,i)=>({group,reading:p.primaryWholeReadings[i]})).filter(({group,reading})=>!group.nativeOnly&&group.rows.length>=2&&reading?.source===source&&proof.readings.includes(reading));
  if(found.length!==1)return null;
  const {group,reading}=found[0],ordinals=Object.freeze(group.rows.map(r=>r.index)),units=section.units,refs=ordinals.map(i=>units[i]);
  if(new Set(ordinals).size!==ordinals.length||refs.some((u,i)=>!u||u.orig!==u.text||boundedSourceSHA256(u.orig)!==group.rows[i].sourceSHA)||
     boundedSourceSHA256(source)!==reading.sourceSHA||boundedSourceSHA256(reading.target)!==reading.targetSHA||!printedNumericInvariant(source,reading.target).exact||
     translationIssues(source,reading.target,true).length||!admitsDomainSentence(source,reading.target)||!acceptsApprovedEtchText(source,reading.target)||!acceptsApprovedBrandText(source,reading.target))return null;
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=proof.readings.includes(reading)&&readPublicReconstructedPrimaryGroups(proof,{edition:doc.fileDigest,section,sections:doc.sections})===p.primaryGroups&&section.units===units&&ordinals.every((i,k)=>units[i]===refs[k]&&units[i].orig===units[i].text&&boundedSourceSHA256(units[i].orig)===group.rows[k].sourceSHA);}catch{return valid=false;}};
  return current()?Object.freeze({source,sourceSHA:reading.sourceSHA,text:reading.target,targetSHA:reading.targetSHA,ordinals,rows:group.rows,current,sourceOnly:true,paintAuthority:false,automaticStore:false}):null;
 }catch{return null;}
}

// The private original-source receipt supplies only an exact complete group
// reading. No caller-created source/target or ordinary memory entry may mint
// this association; no physical member target is inferred.
export function readReviewedCompleteNativeGroup(proof,{doc,page,ordinals,source,profile,scope}={}){
 try{const p=proofs.get(proof),section=doc?.sections?.[page-1];
  if(!p||typeof source!=='string'||!dense(ordinals,20)||ordinals.length<2||p.edition!==doc.fileDigest||p.sections!==doc.sections||p.section!==section||section?.p!==page||proof.readings!==p.reviewedScope?.readings)return null;
  const found=p.reviewedGroups.filter(g=>g.beforeProvider&&g.beforeProvider.profile===profile&&g.beforeProvider.scope===scope&&g.reading.source===source&&equalRefs(g.indices,ordinals));
  if(found.length!==1||!p.reviewedCurrent()||!p.current())return null;const g=found[0],units=section.units,refs=g.indices.map(i=>units[i]);let valid=true;
  const scoped=!!g.associationSourceGlossary,graph=scoped&&captureAutomaticSourceGraph(doc,scope);
  if(scoped&&(!graph||detectDocumentProfile(doc.sections)!==profile||detectAutomaticMemoryScopeForDocument(doc,profile)!==scope))return null;
  const current=()=>{if(!valid)return false;try{valid=doc.fileDigest===p.edition&&doc.sections===p.sections&&doc.sections[page-1]===section&&section.units===units&&g.indices.every((i,k)=>units[i]===refs[k])&&(!scoped||graph())&&p.reviewedCurrent()&&p.current();}catch{valid=false;}return valid;};
  return current()?Object.freeze({source:g.reading.source,text:g.reading.target,reading:g.reading,sourceGlossary:g.associationSourceGlossary,current}):null;
 }catch{return null;}
}

// The remaining reviewed whole readings already have exact original native
// owner, geometry, ordered neighbours and independently reviewed target
// pins. Bind their current semantic lookup separately from physical rows.
export function reviewedCompleteNativeAssociationCandidates(proof){
 const p=proofs.get(proof);
 return p&&proof.readings===p.reviewedScope?.readings?Object.freeze(p.reviewedGroups.filter(g=>g.reading.reviewedAssociationRequired).map(g=>g.reading)):Object.freeze([]);
}
export function reviewedCompleteNativeAssociationSupersessions(proof){
 const p=proofs.get(proof);
 return p&&proof.readings===p.reviewedScope?.readings?Object.freeze(p.reviewedGroups.filter(g=>g.supersedes&&!g.beforeProvider&&!g.singletonBeforeProvider).map(g=>Object.freeze({reading:g.reading,previous:g.supersedes,...(g.legacyCompleteRole?{legacyCompleteRole:true}:{})}))):Object.freeze([]);
}
export function readReviewedCompleteNativeAssociations(proof,{doc,page,profile,scope}={}){
 try{
  const p=proofs.get(proof),section=doc?.sections?.[page-1];
  if(!p||typeof doc?.renderComparison!=='function'||p.edition!==doc.fileDigest||p.sections!==doc.sections||p.section!==section||section?.p!==page||proof.readings!==p.reviewedScope?.readings||
     !p.reviewedCurrent()||!p.current()||detectDocumentProfile(doc.sections)!==profile||detectAutomaticMemoryScopeForDocument(doc,profile)!==scope)return [];
  const graph=captureAutomaticSourceGraph(doc,scope);if(!graph)return [];
  const hasScans=Object.hasOwn(doc,'scannedPages'),scans=doc.scannedPages,units=section.units;if(hasScans&&(!own(doc,'scannedPages')||!plainCrossArray(scans,400)))return [];
  const scanRefs=hasScans?scans.slice():null;
  let valid=true;const current=()=>{if(!valid)return false;try{return valid=doc.fileDigest===p.edition&&doc.sections===p.sections&&doc.sections[page-1]===section&&section.units===units&&Object.hasOwn(doc,'scannedPages')===hasScans&&doc.scannedPages===scans&&(!hasScans||own(doc,'scannedPages')&&plainCrossArray(scans,400)&&equalRefs(scans,scanRefs))&&graph()&&p.reviewedCurrent()&&p.current();}catch{return valid=false;}};
  if(!current())return [];
  return p.reviewedGroups.filter(g=>g.reading.reviewedAssociationRequired&&(!g.atomicSemanticScope||g.atomicSemanticScope===profile+':document-'+doc.fileDigest)).map(g=>{
   const refs=g.indices.map(i=>units[i]);let live=true;
   const bound=()=>{if(!live)return false;try{return live=current()&&g.indices.every((i,k)=>units[i]===refs[k]);}catch{return live=false;}};
   return Object.freeze({reading:g.reading,ordinals:g.indices,source:g.reading.source,text:g.reading.target,sourceGlossary:g.associationSourceGlossary,...(g.atomicSemanticScope?{atomicSemanticComplete:true}:{}),...(g.typedCaptionRole?{typedCaptionRole:true}:{}),...(g.legacyCompleteRole?{legacyCompleteRole:true}:{}),...(g.joinedNativeAliasRole?{joinedNativeAliasRole:g.joinedNativeAliasRole}:{}),...(g.dependentFragmentTargetSHAs?{dependentFragmentTargetSHAs:g.dependentFragmentTargetSHAs}:{}),...(g.closedFragmentRole?{closedFragmentRole:g.closedFragmentRole,qaSource:g.qaSource}:{}),...(g.singleMemberMainRole?{singleMemberMainRole:g.singleMemberMainRole}:{}),current:bound,sourceOnly:true,automaticStore:false,paintAuthority:false});
  });
 }catch{return [];}
}

// Independently approved complete single native rows may offer a reading-only
// draft to the current caller. This does not grant any physical or durable
// authority. Explicit per-record opt-in and exact current scope are required.
function validReviewedSourceGlossary(pins,allowScopedLexical=false){
 const hash=(p,k)=>own(p,k)&&typeof p[k]==='string'&&/^[a-f0-9]{64}$/u.test(p[k]);
 return dense(pins,12)&&pins.length&&pins.every(p=>p&&['keySHA','valueSHA','targetTermSHA'].every(k=>hash(p,k))&&
  (Reflect.ownKeys(p).length===3||allowScopedLexical&&Reflect.ownKeys(p).length===5&&own(p,'kind')&&p.kind==='reviewed-scoped-source-lexical'&&hash(p,'scopeSHA')))&&new Set(pins.map(p=>p.keySHA)).size===pins.length;
}
function validReviewedSingletonRole(role,edition){
 if(!role||!['profile','scope'].every(k=>own(role,k))||!['fab','litho'].includes(role.profile)||Reflect.ownKeys(role).some(k=>!['profile','scope','structure','sourceGlossary'].includes(k)||!own(role,k)))return false;
 if(Object.hasOwn(role,'structure')&&!['closed-standalone','closed-printed-observation'].includes(role.structure))return false;
 if(Object.hasOwn(role,'sourceGlossary')){
  if(!validReviewedSourceGlossary(role.sourceGlossary))return false;
 }
 return role.scope===null||typeof role.scope==='string'&&role.scope.length<=120&&role.scope.startsWith(role.profile+':')&&/^[a-z0-9:-]+$/u.test(role.scope)&&(!role.scope.includes(':edition-local-')||role.scope===role.profile+':edition-local-'+edition);
}
// Candidate enumeration includes the independently checked exact current
// source shape as well as old pinned shapes. The actual private reviewed
// page proof still decides which ordinal/target/role is current; this list
// does not authorize a native owner by itself. No duplicate candidates.
const singletonPins=[...reviewedComplete.pages,...(reviewedComplete.sourceShapeVariants??[])].flatMap(p=>p.groups.filter(g=>g.singletonBeforeProvider).map(g=>Object.freeze({edition:p.edition,page:p.page,ordinal:g.rows[0].index,profile:g.singletonBeforeProvider.profile,scope:g.singletonBeforeProvider.scope})));
export const publicReviewedNativeSingletonRows=Object.freeze([...new Map(singletonPins.map(p=>[JSON.stringify(p),p])).values()]);
// Scheduling metadata only: live original source/owner must still be read.
export const publicReviewedNativeGroupPages=Object.freeze([...new Map([...reviewedComplete.pages,...(reviewedComplete.sourceShapeVariants??[])].filter(p=>p.groups.length).map(p=>[p.edition+':'+p.page,Object.freeze({edition:p.edition,page:p.page})])).values()]);
export function readReviewedCompleteNativeSingleton(proof,{doc,page,ordinal,unit,profile,scope}={}){
 try{const p=proofs.get(proof),section=doc?.sections?.[page-1];
  if(!p||!Number.isSafeInteger(ordinal)||ordinal<0||p.edition!==doc.fileDigest||p.sections!==doc.sections||p.section!==section||section?.p!==page||section.units[ordinal]!==unit||proof.readings!==p.reviewedScope?.readings)return null;
  const source=unit?.text,found=p.reviewedGroups.filter(g=>g.singletonBeforeProvider&&g.singletonBeforeProvider.profile===profile&&g.singletonBeforeProvider.scope===scope&&g.indices.length===1&&g.indices[0]===ordinal&&g.reading.source===source);
  if(found.length!==1||!p.singletonCurrent()||!p.reviewedCurrent()||!p.current())return null;const g=found[0],units=section.units;let valid=true;
  // A layout/worker edition-local scope must match actual original native
  // ownership and an exact empty scanned-page array. The separate sparse
  // physical source replay lacks this array and only verifies source shape;
  // the pre-provider reader below requires it before any target can commit.
  const editionLocal=scope===profile+':edition-local-'+doc.fileDigest,hasScans=Object.hasOwn(doc,'scannedPages'),scans=editionLocal&&hasScans&&own(doc,'scannedPages')?doc.scannedPages:null;
  const sparseSourceOnly=editionLocal&&!hasScans&&own(doc,'renderComparison')&&doc.renderComparison===true;
  let graphCurrent=null;
  if(editionLocal&&!sparseSourceOnly){
   if(!plainCrossArray(scans,400)||scans.length)return null;
   graphCurrent=captureAutomaticSourceGraph(doc,scope);if(!graphCurrent)return null;
  }
  const current=()=>{if(!valid)return false;try{valid=doc.fileDigest===p.edition&&doc.sections===p.sections&&doc.sections[page-1]===section&&section.units===units&&units[ordinal]===unit&&unit.text===source&&(!editionLocal||(sparseSourceOnly?!Object.hasOwn(doc,'scannedPages')&&own(doc,'renderComparison')&&doc.renderComparison===true:own(doc,'scannedPages')&&doc.scannedPages===scans&&plainCrossArray(scans,400)&&!scans.length&&graphCurrent()))&&p.singletonCurrent()&&p.reviewedCurrent()&&p.current();}catch{valid=false;}return valid;};
  return current()?Object.freeze({text:g.reading.target,reading:g.reading,structure:g.singletonBeforeProvider.structure??null,sourceGlossary:g.singletonBeforeProvider.sourceGlossary??null,current}):null;
 }catch{return null;}
}

// Cross-page source reading pins are separately authenticated from both
// original pages. No terminal fragment, caller data, or ordinary TM may
// provide the missing source or target. No pin is present until reviewed.
const crossReviewed=reviewedComplete.crossPageGroups??[];
const crossSourceTokens=new WeakMap(),crossSourceReads=new WeakMap(),ordinaryCrossSuffixReads=new WeakMap();
export const publicReviewedCrossPageSourcePages=Object.freeze(crossReviewed.flatMap(g=>[g.left,g.right].map(q=>Object.freeze({edition:g.edition,page:q.page,pageCount:g.pageCount,rotation:q.rotation,rawCount:q.rawCount}))));
// Shared original-byte custody for both legacy page-derived (including the
// new singleton opt-in) and cross-page reviewed readings. No caller iterator,
// own length/getter, species, shared or resizable backing can substitute bytes.
const sourceTypedPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const sourceLength=Object.getOwnPropertyDescriptor(sourceTypedPrototype,'length').get;
const sourceByteLength=Object.getOwnPropertyDescriptor(sourceTypedPrototype,'byteLength').get;
const sourceByteOffset=Object.getOwnPropertyDescriptor(sourceTypedPrototype,'byteOffset').get;
const sourceBuffer=Object.getOwnPropertyDescriptor(sourceTypedPrototype,'buffer').get;
const fixedBufferLength=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'byteLength').get;
const bufferResizable=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')?.get;
function exactSourceByteState(source){
 try{
  if(!source||Object.getPrototypeOf(source)!==Uint8Array.prototype||['length','byteLength','buffer','byteOffset','constructor',Symbol.iterator].some(k=>Object.hasOwn(source,k)))return null;
  const length=sourceLength.call(source),byteLength=sourceByteLength.call(source),offset=sourceByteOffset.call(source),buffer=sourceBuffer.call(source);
  if(!Number.isSafeInteger(length)||length<=0||length!==byteLength||!Number.isSafeInteger(offset)||offset<0||Object.getPrototypeOf(buffer)!==ArrayBuffer.prototype||bufferResizable?.call(buffer)===true)return null;
  const bufferLength=fixedBufferLength.call(buffer);if(offset+byteLength>bufferLength)return null;
  return {length,buffer,offset,bufferLength};
 }catch{return null;}
}
// The current source lease is consulted repeatedly by primary/native
// owner and host verification. Compare every exact original byte with
// fixed word views, without millions of JS callback dispatches. The
// caller's intrinsic state/backing/offset/length checks are unchanged;
// an unaligned subview uses its exact numeric byte indices instead.
function sameExactSourceBytes(bytes,source,state){
 const n=state.length;
 if(state.offset%4!==0){for(let i=0;i<n;i++)if(bytes[i]!==source[i])return false;return true;}
 const count=Math.floor(n/4),a=new Uint32Array(sourceBuffer.call(bytes),sourceByteOffset.call(bytes),count),b=new Uint32Array(state.buffer,state.offset,count);
 let i=0;
 for(;i+8<=count;i+=8)if(((a[i]^b[i])|(a[i+1]^b[i+1])|(a[i+2]^b[i+2])|(a[i+3]^b[i+3])|(a[i+4]^b[i+4])|(a[i+5]^b[i+5])|(a[i+6]^b[i+6])|(a[i+7]^b[i+7]))!==0)return false;
 for(;i<count;i++)if(a[i]!==b[i])return false;
 for(let j=count*4;j<n;j++)if(bytes[j]!==source[j])return false;
 return true;
}
export function captureExactSourceBytes(source){
 try{
  const state=exactSourceByteState(source);if(!state)return null;
  const bytes=new Uint8Array(state.length);Uint8Array.prototype.set.call(bytes,source);let valid=true;
  const current=()=>{if(!valid)return false;try{
   const now=exactSourceByteState(source);valid=!!now&&now.length===state.length&&now.buffer===state.buffer&&now.offset===state.offset&&now.bufferLength===state.bufferLength&&sameExactSourceBytes(bytes,source,state);
  }catch{valid=false;}return valid;};
  return current()?{bytes,current}:null;
 }catch{return null;}
}
const plainCrossArray=(a,max)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&dense(a,max);
function plainCrossInput(raw,section,sections){
 try{
  if(!plainCrossArray(sections,400)||!raw||!own(raw,'items')||!plainCrossArray(raw.items,1500)||!section||!own(section,'units')||!plainCrossArray(section.units,1500))return false;
  for(const u of raw.items)if(!u||!own(u,'transform')||!plainCrossArray(u.transform,6))return false;
  for(const u of section.units){if(!u||!own(u,'boxes')||!plainCrossArray(u.boxes,20))return false;for(const b of u.boxes)if(!b||Object.hasOwn(b,'styleRuns')&&(!own(b,'styleRuns')||!plainCrossArray(b.styleRuns,1500)))return false;}
  return true;
 }catch{return false;}
}
function crossViewStamp(view){
 if(!view||!['width','height','rotation','transform','viewBox'].every(k=>own(view,k))||!finite(view.width)||!finite(view.height)||view.width<=0||view.height<=0||view.rotation!==0||!plainCrossArray(view.transform,6)||view.transform.length!==6||!view.transform.every(finite)||!plainCrossArray(view.viewBox,4)||view.viewBox.length!==4||!view.viewBox.every(finite)||!equalRefs(view.viewBox,[0,0,view.width,view.height])||!equalRefs(view.transform,[1,0,0,-1,0,view.height]))return null;
 return boundedSourceSHA256(JSON.stringify([view.width,view.height,view.rotation,view.transform,view.viewBox]));
}
function exactCrossSide(pin,side,s,names,row,pageCount){
 if(!pin||!row||pin.page!==s.p||pin.rotation!==0||s.rotation!==0||!crossViewStamp(s.view)||pin.viewSHA!==crossViewStamp(s.view)||pin.rawCount!==s.items.length||pin.rawSHA!==boundedSourceSHA256(s.rawShape)||pin.nativeSHA!==boundedSourceSHA256(s.nativeShape)||pin.fontPartitionSHA!==fontPartitionSHA(names))return false;
 const i=side==='left'?s.nativeRows.length-1:0;
 if(pin.index!==i||row.ordinal!==i||row.sourceSHA!==pin.sourceSHA||boundedSourceSHA256(s.nativeRows[i][0])!==pin.sourceSHA||reviewedOwnerSHA(row,s,names)!==pin.ownerSHA)return false;
 const neighbor=s.nativeRows[i+(side==='left'?-1:1)];
 return neighbor?boundedSourceSHA256(neighbor[0])===pin.neighborSHA:side==='right'&&s.p===pageCount&&pin.neighborSHA===null;
}
export async function prepareReviewedCrossPageSourcePage({source,edition,pageCount,raw,section,sections}={}){
 try{if(typeof edition!=='string'||!Number.isSafeInteger(pageCount)||pageCount<2||pageCount>400||!section||!own(section,'p')||!plainCrossInput(raw,section,sections))return null;
  const candidates=crossReviewed.flatMap(g=>g.edition===edition&&g.pageCount===pageCount&&g.left.page+1===g.right.page?[['left',g.left],['right',g.right]].filter(([_side,q])=>q.page===section.p).map(([side,q])=>({g,side,q})):[]);if(!candidates.length)return null;
  const s=snapshot(raw,section),names=s&&reviewedFontNames(s),owner=s&&nativeItemOwnershipForPage(section);if(!s||!names||!owner)return null;
  const sourceBytes=captureExactSourceBytes(source);if(!sourceBytes)return null;const {bytes}=sourceBytes;let valid=true;
  const exact=candidates.filter(({side,q})=>exactCrossSide(q,side,s,names,owner.rows[q.index],pageCount));if(!exact.length)return null;
  const ownerStamps=exact.map(({q})=>[q.index,JSON.stringify(owner.rows[q.index])]),viewStamp=crossViewStamp(s.view);
  const current=()=>{if(!valid)return false;try{const currentNames=reviewedFontNames(s),now=nativeItemOwnershipForPage(section);valid=plainCrossInput(raw,section,sections)&&live(s)&&crossViewStamp(s.view)===viewStamp&&sourceBytes.current()&&!!currentNames&&equalRefs(currentNames,names)&&!!now&&ownerStamps.every(([index,stamp])=>JSON.stringify(now.rows[index])===stamp);}catch{valid=false;}return valid;};
  if(await digest(bytes)!==edition||!current())return null;const token=Object.freeze({});crossSourceTokens.set(token,{edition,pageCount,section,sections,s,exact,current});return token;
 }catch{return null;}
}
function crossFrame(left,right){
 const a=left.s,b=right.s,l=a.nativeRows.at(-1),r=b.nativeRows[0];
 const last=l[2].at(-1),first=r[2][0],leftView=a.view,rightView=b.view;
 if(![leftView.width,leftView.height,rightView.width,rightView.height].every(finite)||leftView.width!==rightView.width||leftView.height!==rightView.height)return false;
 if(last[4]||first[4]||last[2]<=0||first[2]<=0||last[3]<=0||first[3]<=0||Math.abs(last[0]-first[0])>Math.min(3,last[3]*.3)||Math.abs(last[3]-first[3])>Math.min(2,last[3]*.2)||last[1]>leftView.height*.18||first[1]<rightView.height*.82)return false;
 // Current full native source has already been authenticated. This lexical
 // boundary only excludes closed/independent page rows, never infers text.
 return !/[.!?]$/u.test(l[0])&&/^[a-z][a-zA-Z]/u.test(r[0])&&/[.!?]$/u.test(r[0]);
}
function readCrossPageGroup(leftToken,rightToken,doc,ordinarySuffix=false){
 try{const l=crossSourceTokens.get(leftToken),r=crossSourceTokens.get(rightToken);
  if(!l||!r||l===r||!doc||!own(doc,'fileDigest')||!own(doc,'sections')||l.edition!==doc.fileDigest||r.edition!==l.edition||l.sections!==doc.sections||r.sections!==doc.sections||!plainCrossArray(doc.sections,400)||doc.sections.length!==l.pageCount||r.pageCount!==l.pageCount||(!ordinarySuffix&&l.section!==doc.sections[l.s.p-1])||r.section!==doc.sections[r.s.p-1]||r.s.p!==l.s.p+1)return null;
  const matching=l.exact.filter(q=>q.side==='left'&&r.exact.some(z=>z.side==='right'&&z.g===q.g));if(matching.length!==1||!l.current()||!r.current()||!crossFrame(l,r))return null;
  const {g}=matching[0];
  // Only the reviewed Cornell continuation is allowed against the existing
  // stored left page: the exact independent source token proves the real
  // left geometry while both terminal source rows still match the live view.
  const storedLeft=doc.sections[l.s.p-1],sameStoredLeft=()=>{const rows=storedLeft?.units;if(!Array.isArray(rows)||doc.sections[l.s.p-1]!==storedLeft||rows.length<2)return false;const end=rows.at(-1),neighbor=rows.at(-2);return end?.orig===end?.text&&neighbor?.orig===neighbor?.text&&boundedSourceSHA256(end.orig)===g.left.sourceSHA&&boundedSourceSHA256(neighbor.orig)===g.left.neighborSHA;};
  if(ordinarySuffix&&(g.edition!=='00f31ba740ad48291f44630b04535e649f3be106ac801ed7151176736abeb042'||g.left.page!==13||g.right.page!==14||!sameStoredLeft()))return null;
  if(!validReviewedSingletonRole({profile:g.profile,scope:g.scope},g.edition))return null;const source=l.s.nativeRows[g.left.index][0]+' '+r.s.nativeRows[g.right.index][0];
  if(g.sourceSHA!==boundedSourceSHA256(source)||typeof g.target!=='string'||!/[\p{Script=Han}]/u.test(g.target)||g.targetSHA!==boundedSourceSHA256(g.target)||!printedNumericInvariant(source,g.target).exact||translationIssues(source,g.target,true).length||!admitsDomainSentence(source,g.target)||!acceptsApprovedBrandText(source,g.target)||!acceptsApprovedEtchText(source,g.target)||!conditionScreen(source,g.target)||!exactBrandOrder(source,g.target))return null;
  const refs=doc.sections.slice();let valid=true;const current=()=>{if(!valid)return false;try{valid=own(doc,'fileDigest')&&own(doc,'sections')&&doc.fileDigest===l.edition&&doc.sections===l.sections&&plainCrossArray(doc.sections,400)&&equalRefs(refs,doc.sections)&&(!ordinarySuffix||sameStoredLeft())&&l.current()&&r.current()&&crossFrame(l,r);}catch{valid=false;}return valid;};
  const members=Object.freeze([Object.freeze({page:g.left.page,index:g.left.index}),Object.freeze({page:g.right.page,index:g.right.index})]);
  if(!current())return null;
  const proof=Object.freeze({source,target:g.target,members,profile:g.profile,scope:g.scope,sourceOnly:true,review:true,paintAuthority:false,ownerApproved:false,automaticStore:false,current});
  (ordinarySuffix?ordinaryCrossSuffixReads:crossSourceReads).set(proof,{doc,current});return proof;
 }catch{return null;}
}

// Same exact live cross-page source view only; a copied/serialized result
// does not acquire source authority. Caller still requires current terms,
// corrections, committed body rows and independent physical proof.
export function readReviewedCrossPageCurrent(proof,doc){
 try{const r=crossSourceReads.get(proof);return r?.doc===doc&&r.current()?proof:null;}catch{return null;}
}

export function readReviewedCrossPageSourceGroup(leftToken,rightToken,doc){return readCrossPageGroup(leftToken,rightToken,doc);}
export function readReviewedCrossPageOrdinarySuffixSourceGroup(leftToken,rightToken,doc){return readCrossPageGroup(leftToken,rightToken,doc,true);}
export function readReviewedCrossPageOrdinarySuffixCurrent(proof,doc){try{const r=ordinaryCrossSuffixReads.get(proof);return r?.doc===doc&&r.current()?proof:null;}catch{return null;}}
