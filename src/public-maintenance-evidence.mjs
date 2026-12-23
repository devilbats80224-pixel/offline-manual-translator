import {naerEvidenceRows,naerEvidenceSource} from './naer-public-evidence-data.mjs';
export {naerEvidenceSource};

const scope='semiconductor-plasma-etch';
const table=new Map(naerEvidenceRows.map(([en,zh,row])=>[en,{en,zh,row,scope}]));
const terms=/^(?:defect analysis|defect classification|defect inspection|defect reduction|metal etching|optical lithography|plasma etch|plasma source|semiconductor manufacturing|semiconductor wafer|silicon wafer|vacuum seal|wafer manufacturing|wafer processing|wafer surface)$/u;
// These ten source-reviewed meanings already ship in the local bank.
// Keep their exact public evidence available, never spend a remote lookup on them.
const locallyApproved=new Set(['metal etching','optical lithography','plasma etch','plasma source','semiconductor manufacturing','semiconductor wafer','silicon wafer','wafer manufacturing','wafer processing','wafer surface']);
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^a-z]+/gu,' ').trim();
const hasTerm=(s,term)=>(' '+normalize(s)+' ').includes(' '+term+' ');
const textileOrIndustrial=/\b(?:cast(?:ing)? steel|textile|ship hull|boiler|sew(?:ing)? machine|woodwork|leather)\b/iu;
export const publicMaintenanceTitleProof=(s,en)=>typeof s==='string'&&hasTerm(s,en)
 &&/\b(?:plasma|etch(?:ing)?)\b/iu.test(s)&&/\b(?:semiconductor|wafer\w*|plasma etch|etch chamber|BEOL|sili[c]on)\b/iu.test(s)&&!textileOrIndustrial.test(s);
const support=(s)=>typeof s==='string'&&/\b(?:plasma|etch(?:ing)?)\b/iu.test(s)
 &&/\b(?:chamber|wafer\w*|semiconductor)\b/iu.test(s)&&!textileOrIndustrial.test(s);
const contextAt=(sections,page)=>{
 const join=xs=>(xs??[]).flatMap(s=>(s?.units??[]).slice(0,90)).map(u=>(u?.text??'').slice(0,480)).join(' ');
 const first=join(sections.slice(0,2));
 const local=join(sections.slice(page-1,page));
 return support(first)||support(local);
};
export function naerMaintenanceTerm(en){
 const e=typeof en==='string'?table.get(en):null;
 return e&&terms.test(e.en)?e:null;
}
export function findMaintenanceEvidenceTerms(text,sections,page){
 if(typeof text!=='string'||text.length>720||!Array.isArray(sections)||!Number.isInteger(page)||page<1||page>sections.length||textileOrIndustrial.test(text))return [];
 const tokens=normalize(text).split(' ').slice(0,100);
 const hits=new Map();
 for(let i=0;i<tokens.length;i++)for(let n=2;n<=4&&i+n<=tokens.length;n++){
  const e=naerMaintenanceTerm(tokens.slice(i,i+n).join(' '));
  if(e&&!locallyApproved.has(e.en))hits.set(e.en,e);
 }
 return hits.size&&contextAt(sections,page)?[...hits.values()]:[];
}
export function finishMaintenanceEvidence(row,links){
 const e=naerMaintenanceTerm(row?.en);
 if(!e||row.scope!==e.scope||row.row!==e.row||!links.some(l=>publicMaintenanceTitleProof(l.title,e.en)))return null;
 return e;
}
export function scanMaintenanceApplies(sections,en){
 if(!Array.isArray(sections)||!naerMaintenanceTerm(en))return false;
 return sections.slice(0,100).some((s,i)=>(s?.units??[]).slice(0,120).some(u=>typeof u?.text==='string'&&hasTerm(u.text,en)&&!textileOrIndustrial.test(u.text)&&contextAt(sections,i+1)));
}
