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

// Source/translation/commit failures can occur after a successful OCR worker.
// Capture their first exact observed phase separately; this is diagnostic
// custody only, never a new terminal/Save gate or a raw error disclosure.
const imagePhases=new Set(['image-session','source-admission','source-reading','figure-translation','page-commit']);
const imageFailures=new WeakMap();
const imageReasons=new Map([
 ['trained native result unavailable','native-result-unavailable'],
 ['trained native source reference mismatch','native-source-reference-mismatch'],
 ['trained native scoped owner missing','native-source-owner-missing'],
 ['trained native scoped owner mismatch','native-source-owner-mismatch'],
 ['trained native recovered source owner mismatch','native-recovered-owner-mismatch'],
 ['trained native canonical action mismatch','native-canonical-action-mismatch'],
 ['原始圖字來源已變動，請重新辨識。','image-source-revision-changed'],
 ['原始圖字辨識範圍或用語已變動，請重新辨識。','image-source-scope-changed'],
 ['圖中文字閱讀來源或詞庫已變動，請重新處理此頁。','image-reading-revision-changed'],
 ['圖片辨識未按原始頁面完成。','image-page-sequence-incomplete']
]);
export function tagImagePipelineFailure(error,stage,page){
 if(error?.name==='AbortError'||!imagePhases.has(stage)||!error||typeof error!=='object')return error;
 if(!imageFailures.has(error)){
  const reason=error.code==='MOZILLA_EMPTY_TARGET'?'model-empty-target':error.code==='MOZILLA_VECTOR_ITEM_HELD'?'model-owner-held':imageReasons.get(error.message);
  imageFailures.set(error,Object.freeze({stage,kind:kinds.get(error.name)??'unknown-error',...(Number.isSafeInteger(page)&&page>0?{page}:{}),...(reason?{reason}:{})}));
 }
 return error;
}
export function readImagePipelineFailure(error){
 return readOCRFailure(error)??(error&&typeof error==='object'?imageFailures.get(error)??null:null);
}
