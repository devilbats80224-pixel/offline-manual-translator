// Ordinary visual draft source adapter. Never grants native omission, paint,
// or Save authority. The local optical transaction still verifies every pixel.
import {acquireAdaptivePreviewSourcePage,currentOrdinaryVisualOperatorScene} from './adaptive-preview-source-session.mjs';
import {readNativeRunInCelsiusPhysicalGroup,readNativeRunInCelsiusPhysicalRows} from './native-run-in-celsius-source.mjs';
import {captureBoundedNativeLogicalOmissionTranscript} from './pdf-native-scoped-omission.mjs';
import {matchRecoveredPhysicalLineShows} from './native-recovered-line-matching.mjs';
import {proveAdaptiveAuthoredShowFonts,readAdaptiveRecoveredAuthoredColorRoles} from './native-adaptive-authored-font.mjs';
import {resolveRecoveredAdaptiveParagraphStyles,readRecoveredAuthoredInkPolicy} from './pdf-adaptive-paragraph-style.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const compact=s=>s.normalize('NFC').replace(/\s/gu,'');
const receipts=new WeakMap();
const frozen=a=>Object.freeze(a.slice());

export async function prepareOrdinaryRecoveredGroupSource({doc,section,ordinal,source,edition,sourceSession,OPS,current}={}){
 try{
  if(typeof current!=='function'||current()!==true||doc?.fileDigest!==edition||doc.sections?.[section?.p-1]!==section||!sourceSession)return null;
  const physical=readNativeRunInCelsiusPhysicalGroup(section,ordinal);
  if(!physical?.current()||physical.ordinal!==ordinal||physical.members.length!==2||physical.sourceOnly!==true||physical.paintAuthority!==false)return null;
  const members=physical.members,units=members.map(n=>section.units[n]),targets=units.map(u=>u.tr);
  if(targets.some(t=>typeof t!=='string'||!t.trim()))return null;
  const a=await acquireAdaptivePreviewSourcePage(sourceSession,{doc,source,page:section.p,edition});
  if(!currentOrdinaryVisualOperatorScene(a,{page:a?.page,list:a?.list}))return null;
  const p=readNativeRunInCelsiusPhysicalGroup(a.independent,ordinal);
  if(!p?.current()||!['sourceSHA','anchorSHA','rawSource','raisedOffset'].every(k=>p[k]===physical[k])||
    !['members','indices','rows','sources'].every(k=>same(p[k],physical[k])))return null;
  let valid=true;
  const live=()=>{try{return valid=Boolean(valid&&current()===true&&a.current()&&doc.sections[section.p-1]===section&&doc.fileDigest===edition&&physical.current()&&p.current()&&members.every((n,i)=>section.units[n]===units[i]&&units[i].tr===targets[i]));}catch{return valid=false;}};
  if(!live())return null;
  const trace=captureBoundedNativeLogicalOmissionTranscript(a.page,a.list,OPS);
  if(!trace)return null;
  const match=row=>{
   const group=matchRecoveredPhysicalLineShows(trace.out,row.scope,row.text,{microIdentity:true});
   if(group?.length!==1||compact(row.indices.map(i=>a.raw.items[i].str).join(''))!==compact(row.text))return null;
   return frozen(group[0].map(i=>trace.out[i].i));
  };
  const rows=p.rows.map(r=>{const shows=match(r);return shows&&Object.freeze({scope:frozen(r.scope),original:r.text,indices:frozen(r.indices),shows,x:r.x,y:r.y,w:r.w,h:r.h});});
  if(rows.some(r=>!r))return null;
  const selectedRawIndices=rows.flatMap(r=>r.indices),selectedShows=rows.flatMap(r=>r.shows);
  const memberRows=members.map(o=>readNativeRunInCelsiusPhysicalRows(a.independent,o));
  if(memberRows.some(r=>!r?.current()))return null;
  const perMember=memberRows.map(r=>r.rows.map(match));
  if(perMember.flat().some(r=>!r)||!same(memberRows.flatMap(r=>r.indices),selectedRawIndices)||
    !same(perMember.flat(2),selectedShows)||!same(selectedRawIndices,p.indices)||new Set(selectedShows).size!==selectedShows.length)return null;
  const authored=await proveAdaptiveAuthoredShowFonts({source,sourceSha:edition,pageNumber:section.p,page:a.page,list:a.list,OPS,indices:selectedShows,sourceSession,recoveredOwner:{doc,section,physical},adaptiveDecorationResources:true,current:live});
  if(!authored||authored.roles?.length!==selectedShows.length||!authored.roles.every((r,i)=>r.index===selectedShows[i])||!live())return null;
  const reading=resolveRecoveredAdaptiveParagraphStyles({physical,authoredProof:authored,targets,current:live});
  if(!reading)return null;
  const target=targets.join(' '),check=()=>Boolean(live()&&readAdaptiveRecoveredAuthoredColorRoles(authored,physical,targets)&&readRecoveredAuthoredInkPolicy(reading.token,target)&&live());
  const token=Object.freeze({}),data=Object.freeze({rows:frozen(rows),members:frozen(members),memberTargets:frozen(targets),selectedRawIndices:frozen(selectedRawIndices),selectedShows:frozen(selectedShows),target,stylePlan:reading.plan,authoredInkPolicy:reading.token,token,current:check,sourceOnly:true,paintAuthority:false,saveAuthority:false});
  if(!check())return null;receipts.set(token,data);return data;
 }catch{return null;}
}
export function readOrdinaryRecoveredGroupSource(token){const r=receipts.get(token);return r?.current()?r:null;}
