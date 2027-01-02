// Closed, ordinary reading roles only. These patterns do not authorize a
// document or network transmission; the caller still proves the current
// owner, privacy/egress permission, term anchors, quota and complete draft.
const nouns=Object.freeze({
 equipment:['設備'],machine:['機台','機臺','機器'],tool:['機台','機臺','設備','工具'],system:['系統'],chamber:['腔室'],
 inspection:['檢查','檢驗','巡檢'],maintenance:['保養','維護'],operation:['操作'],
 instructions:['說明','指示','指南'],procedure:['程序','流程'],guide:['指南','指引'],
 pressure:['壓力'],temperature:['溫度'],voltage:['電壓']
});
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const choices=k=>'(?:'+nouns[k].map(escape).join('|')+')';
export function ordinaryExcerptRole(source){
 if(typeof source!=='string'||source!==source.trim()||!/^[A-Za-z .]+$/u.test(source))return null;
 const title=source.match(/^(equipment|machine|tool|system) (inspection|maintenance|operation) (instructions|procedure|guide)$/iu);
 if(title)return Object.freeze({kind:'title',object:title[1].toLowerCase(),event:title[2].toLowerCase(),role:title[3].toLowerCase()});
 // Only non-actuating measurement checks. Do not add arbitrary imperative
 // verbs, numeric settings, safety warnings, negation or unrecognized nouns.
 const check=source.match(/^check the (chamber|equipment|machine|tool|system) (pressure|temperature|voltage) (before|after) (inspection|maintenance|operation)\.$/iu);
 return check?Object.freeze({kind:'measurement-check',object:check[1].toLowerCase(),measure:check[2].toLowerCase(),time:check[3].toLowerCase(),event:check[4].toLowerCase()}):null;
}
export function acceptsOrdinaryExcerptRoleTarget(source,target){
 const role=ordinaryExcerptRole(source);
 if(!role)return true; // existing strict ordinary route has independent screens
 if(typeof target!=='string')return false;
 const ending='[。．.]?';
 if(role.kind==='title')return new RegExp('^'+choices(role.object)+'(?:的)?'+choices(role.event)+choices(role.role)+ending+'$','u').test(target);
 const time=role.time==='before'?'(?:之前|前)':'(?:之後|後)';
 return new RegExp('^(?:在)?(?:進行)?'+choices(role.event)+time+'[，, ]*(?:請)?(?:確認|檢查|核對)(?:該|此)?'+choices(role.object)+'(?:的)?'+choices(role.measure)+ending+'$','u').test(target);
}
export function ordinaryExcerptLocalDraft(source,terms){
 const role=ordinaryExcerptRole(source);
 if(!role||terms?.userKeys instanceof Set&&[...terms.userKeys].some(k=>typeof k==='string'&&k&&source.toLowerCase().includes(k.toLowerCase())))return null;
 const get=k=>nouns[k][0];
 return role.kind==='title'?get(role.object)+get(role.event)+get(role.role):get(role.event)+(role.time==='before'?'前':'後')+'，確認'+get(role.object)+get(role.measure)+'。';
}
