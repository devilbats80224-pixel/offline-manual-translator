// Only a bounded data-management intent is supported by this gate.
// A local model proposes wording but does not decide whether it is safe to use.
const intentWords=Object.freeze({
 export:'(?:匯出|導出)', access:'(?:存取|存用|取用)',
 print:'(?:列印|印出)', review:'(?:查看|檢視|查閱|檢閱)',
});
const intentDraftWords=Object.freeze({export:'匯出',access:'存取',print:'列印',review:'查看'});
const dataGlossary=Object.freeze({'scan data':'掃描資料','measurement data':'量測資料'});
const sourceData=/^(?:([A-Z0-9]+(?:\.[0-9]+){1,4}) )?save (?:your |the )?((?:[a-z]+ ){0,2}data) if you (want|need) to (export|access|print|review) it or (export|access|print|review) it later[.]?$/iu;
const literal=s=>s.replace(/[.*+?^$${}()|[\]\\]/gu,'\\$&');
const spaced=s=>s.trim().replace(/[ \t]+/gu,' ');
const matchDataSource=source=>typeof source==='string'&&source.length<=240&&
 !/[\r\n]/u.test(source)&&source.trim()===source?spaced(source).match(sourceData):null;
export function scopedDataRetryTerms(source,terms){
 const key=matchDataSource(source)?.[2]?.toLowerCase();
 if(!key||!Object.hasOwn(dataGlossary,key)||terms.has(key))return terms;
 return new Map([...terms,[key,dataGlossary[key]]]);
}
export function contextualDataRetryRequest(source,terms,spans){
 const hit=matchDataSource(source);
 if(!hit)return null;
 const [,prefix,object,force,left,right]=hit;
 const [first,second]=[left,right].map(x=>x.toLowerCase());
 const key=object.toLowerCase(), gloss=terms.get(key);
 if(first===second||!Object.hasOwn(dataGlossary,key)||gloss!==dataGlossary[key])return null;
 if(spans.some(s=>!(s.old.toLowerCase()===key||
                     prefix&&s.end<=prefix.length&&prefix.slice(s.start,s.end)===s.old&&(s.old===prefix||/^\d+(?:\.\d+)?$/u.test(s.old)))))return null;
 return {prefix,gloss,object,force:force.toLowerCase(),first,second,
  request:Object.freeze({source,protected:Object.freeze(prefix?[prefix,object]:[object]),
   role:Object.freeze({action:'save',object,intent:Object.freeze([first,second]),later:second})})};
}
export function acceptsContextualDataRetry(spec,candidate){
 if(typeof candidate!=='string'||candidate.length>300||/[\r\n]/u.test(candidate))return false;
 const {prefix,gloss,object,force,first,second}=spec;
 const term=literal(gloss)+'(?:[（(]'+literal(object)+'[）)])?';
 const intent=force==='need'?'(?:需要|需|要)':'(?:想|希望|想要|要)';
 const person='(?:您|你)?', owner='(?:您的|你的|這份|該份|該)?';
 const want='(?:如果|若|如|假如)'+person+intent;
 const later='(?:稍後|之後|日後|其後|後續|隨後)';
 const a=intentWords[first], b=intentWords[second];
 const subject='(?:'+term+'(?:[這此]份資料)?|這份資料|該資料|它)';
 const action='請(?:先)?(?:儲存|保存)'+subject;
 const condition=want+a+'(?:它)?或'+later+b+owner+term;
 const forward=condition+'[，,、]'+action;
 const backward=action+'[，,]'+condition;
 const ordered=(prefix?literal(prefix)+'\\s+':'')+'(?:'+forward+'|'+backward+')[。.]?';
 return new RegExp('^'+ordered+'$','u').test(candidate.trim());
}

// Source grammar is closed and carries no unknown objects or safety actions.
// This remains usable in a browser with only the bundled base translator.
export function composeVerifiedDataRetry({prefix,gloss,force,first,second}){
 return (prefix?prefix+' ':'')+'如'+(force==='need'?'需':'想')+intentDraftWords[first]+
   '或稍後'+intentDraftWords[second]+gloss+'，請儲存這份資料。';
}
