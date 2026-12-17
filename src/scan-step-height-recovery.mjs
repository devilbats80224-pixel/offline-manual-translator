// This is a bounded operation template, not a general instruction translator.
// It must retain both the scan setup condition and the vertical clearance
// constraint. Never infer a missing restriction, negate an unnegated operation,
// or treat a substitute unit/threshold as equivalent.
const number=String.raw`(?:0|[1-9]\d{0,6})(?:\.\d{1,6})?`;
const quantity=number+String.raw`[ \u00A0\u202F]?(?:nm|[μµu]m|mm)`;
const address=String.raw`(?:[A-Z][0-9]*|[0-9]{1,3})(?:\.[0-9]{1,3}){0,3}[.)]?`;
const english=new RegExp(
 '^'+'(?:(?<address>'+address+')[ ]+)?'+
 '(?:Once|After) (?:the )?(?<method>scan|measurement) recipe and (?:the )?(?:(?<position>scan|measurement) )?position '+
 '(?:have been set|are set|have been configured|are configured), '+
 '(?<check>double-check|check|verify|confirm)(?: to ensure)? that (?:the )?(?<path>scan|measurement) path '+
 "(?<negative>won['’]t|will not|must not|does not) (?:pass over|cross|go over) (?:any )?vertical steps "+
 '(?:higher than|taller than|exceeding) (?<quantity>'+quantity+')'+
 '(?: \\([ ]*(?:e\\.g\\.,?|for example,) (?:deep etch|deep-etched) (?:features|structures)[ ]*\\))?'+
 '[.]?$','iu',
);
const chinese=new RegExp(
 '^(?:(?<address>'+address+')[ ]+)?'+
 '(?:設定好|完成設定)(?<setup>掃描|量測)配方(?:及|和)位置後[，,]'+
 '請(?<check>再次確認|再檢查|確認|檢查)(?<path>掃描|量測)路徑'+
 '(?<negative>不得|不會|不可|不能)(?:越過|跨越)(?:任何)?高度超過 (?<quantity>'+quantity+') 的垂直(?:階差|台階|臺階)'+
 '(?<example>（例如深蝕刻(?:結構|特徵)）)?。$','u',
);
export function readScanStepHeightContract(source){
 if(typeof source!=='string'||source.length>350||/[\n\r]/u.test(source))return null;
 const m=english.exec(source.trim());
 if(!m)return null;
 const {address,method,position,path,check,negative,quantity}=m.groups;
 if(method.toLowerCase()!==path.toLowerCase()||
    (position&&method.toLowerCase()!==position.toLowerCase())||
    !/(?:nm|[μµu]m|mm)$/u.test(quantity)||Number.parseFloat(quantity)<=0)return null;
 return {address,domain:method.toLowerCase()==='scan'?'掃描':'量測',
  recheck:check.toLowerCase()==='double-check',
  mandatory:negative.toLowerCase()==='must not',
  quantity,example:/\(/u.test(m[0])};
}
export function acceptsScanStepHeight(contract,candidate){
 if(typeof candidate!=='string'||candidate.length>400)return false;
 const x=chinese.exec(candidate.trim())?.groups;
 return !!x&&x.address===contract.address&&x.setup===contract.domain&&x.path===contract.domain
  &&(x.check==='再次確認'||x.check==='再檢查')===contract.recheck
  &&(x.negative!=='不會')===contract.mandatory
  &&x.quantity===contract.quantity&&!!x.example===contract.example;
}
export function renderScanStepHeight(contract){
 const {address,domain,recheck,mandatory,quantity,example}=contract;
 return (address?address+' ':'')+'設定好'+domain+'配方及位置後，請'+(recheck?'再次':'')+'確認'+domain+
  '路徑'+(mandatory?'不得':'不會')+'越過任何高度超過 '+quantity+' 的垂直階差'+(example?'（例如深蝕刻結構）':'')+'。';
}


// Persisted and live procedure authorization use exactly the same scope.
// A model string with similar semantics is not a rendering credential.
export function verifyCanonicalScanStepHeight(source,candidate){
 const proof=readScanStepHeightContract(source);
 return !!proof&&renderScanStepHeight(proof)===candidate&&acceptsScanStepHeight(proof,candidate);
}
