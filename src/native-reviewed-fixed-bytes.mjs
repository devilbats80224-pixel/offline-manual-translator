// Fixed native byte custody for the reviewed damaged route only. Never
// dispatch own accessors, instance methods, species or caller backing aliases.
const typed=Object.getPrototypeOf(Uint8Array.prototype),get=k=>Object.getOwnPropertyDescriptor(typed,k).get;
const bufferGet=get('buffer'),lengthGet=get('length'),byteLengthGet=get('byteLength'),offsetGet=get('byteOffset');
const storage=ArrayBuffer.prototype,bufferLength=Object.getOwnPropertyDescriptor(storage,'byteLength').get,resizableGet=Object.getOwnPropertyDescriptor(storage,'resizable')?.get,detachedGet=Object.getOwnPropertyDescriptor(storage,'detached')?.get;
const typedOverrides=['buffer','length','byteLength','byteOffset','slice','subarray','some','every','set','constructor',Symbol.iterator];
export function reviewedFixedBytes(value,clamped=false){
 try{
  if(!value||Object.getPrototypeOf(value)!==(clamped?Uint8ClampedArray.prototype:Uint8Array.prototype)||typedOverrides.some(k=>Object.hasOwn(value,k)))return false;
  const backing=bufferGet.call(value);if(Object.getPrototypeOf(backing)!==storage||Reflect.ownKeys(backing).length!==0)return false;
  const length=lengthGet.call(value),bytes=byteLengthGet.call(value),offset=offsetGet.call(value),capacity=bufferLength.call(backing);
  return (!resizableGet||resizableGet.call(backing)===false)&&(!detachedGet||detachedGet.call(backing)===false)&&length===bytes&&offset>=0&&offset+bytes<=capacity;
 }catch{return false;}
}
// Intrinsic fixed byte length, with the same custody check before any allocation.
export function reviewedFixedByteLength(value){return reviewedFixedBytes(value)?lengthGet.call(value):null;}
export function copyReviewedFixedBytes(value,clamped=false){
 if(!reviewedFixedBytes(value,clamped))throw Error('fixed-native-bytes');
 const fresh=new Uint8Array(lengthGet.call(value));Uint8Array.prototype.set.call(fresh,value);return fresh;
}
// The optional clamped lane uses the same intrinsic custody and full byte
// comparison for real Canvas RGBA readback. No pixel is skipped or cached.
export function equalReviewedFixedBytes(a,b,clamped=false,secondClamped=clamped){
 if(!reviewedFixedBytes(a,clamped)||!reviewedFixedBytes(b,secondClamped))return false;
 const n=lengthGet.call(a);if(n!==lengthGet.call(b))return false;
 const ao=offsetGet.call(a),bo=offsetGet.call(b);
 if(ao%4||bo%4)return Uint8Array.prototype.every.call(a,(v,i)=>v===b[i]);
 const count=Math.floor(n/4),aw=new Uint32Array(bufferGet.call(a),ao,count),bw=new Uint32Array(bufferGet.call(b),bo,count);let i=0;
 for(;i+8<=count;i+=8)if(((aw[i]^bw[i])|(aw[i+1]^bw[i+1])|(aw[i+2]^bw[i+2])|(aw[i+3]^bw[i+3])|(aw[i+4]^bw[i+4])|(aw[i+5]^bw[i+5])|(aw[i+6]^bw[i+6])|(aw[i+7]^bw[i+7]))!==0)return false;
 for(;i<count;i++)if(aw[i]!==bw[i])return false;
 for(let j=count*4;j<n;j++)if(a[j]!==b[j])return false;
 return true;
}
