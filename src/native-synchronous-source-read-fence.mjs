// A source-read optimization only. Brand the actual synchronous scope and
// memoize only the same verifier function inside it. An unbranded caller,
// an async boundary or a later source revision cannot reuse the result.
const scopes=new WeakMap();
export function createSynchronousNativeSourceFence(fullCurrent){
 let depth=0,memo=null;const current=()=>depth>0||fullCurrent()===true;
 const scoped=read=>{if(depth)return read()===true;if(fullCurrent()!==true)return false;depth++;memo=new Map();try{return read()===true;}finally{memo=null;depth--;}};
 const fence=Object.freeze({current,scoped});scopes.set(fence,()=>memo);return fence;
}
export function memoSynchronousNativeSourceRead(fence,check){
 const memo=scopes.get(fence)?.();if(!memo)return check();if(memo.has(check))return memo.get(check);const value=check();memo.set(check,value);return value;
}
