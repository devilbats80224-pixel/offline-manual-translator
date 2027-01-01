// Private first-error custody: no source text, image data, raw error message
// or worker URL may enter a public terminal receipt.
const stages=new Set(['runtime-assets','frontend-unavailable','embedded-package','worker-initialize','worker-recognize']);
const kinds=new Map([['AbortError','abort-error'],['TypeError','type-error'],['ReferenceError','reference-error'],['RangeError','range-error'],['NotFoundError','not-found'],['SecurityError','security-error'],['NetworkError','network-error'],['Error','error']]);
const failures=new WeakMap();
export function tagOCRFailure(error,stage,page=null){
 if(error?.name==='AbortError'||!stages.has(stage))return error;
 const e=error&&typeof error==='object'?error:new Error('OCR operation failed');
 const prior=failures.get(e);
 if(!prior)failures.set(e,Object.freeze({stage,kind:kinds.get(e.name)??'unknown-error',...(Number.isSafeInteger(page)&&page>0?{page}:{})}));
 else if(prior.page===undefined&&Number.isSafeInteger(page)&&page>0)failures.set(e,Object.freeze({...prior,page}));
 return e;
}
export const readOCRFailure=error=>error&&typeof error==='object'?failures.get(error)??null:null;
