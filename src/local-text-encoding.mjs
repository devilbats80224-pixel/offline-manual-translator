// A BOM establishes UTF-16 byte order; absent BOM only strict UTF-8 is
// accepted. Unknown legacy encodings cannot be silently treated as text.
export function decodeLocalText(input){
 const bytes=input instanceof Uint8Array?input:new Uint8Array(input);
 const utf8bom=bytes[0]===0xef&&bytes[1]===0xbb&&bytes[2]===0xbf,le=bytes[0]===0xff&&bytes[1]===0xfe,be=bytes[0]===0xfe&&bytes[1]===0xff;
 const encoding=le?'utf-16le':be?'utf-16be':'utf-8',mark=le||be?2:utf8bom?3:0;
 let text;try{text=new TextDecoder(encoding,{fatal:true,ignoreBOM:true}).decode(bytes.subarray(mark));}catch{throw Error('文字編碼無法確認；支援 UTF-8 或含 BOM 的 UTF-16，請勿以錯誤編碼代替。');}
 if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(text))throw Error('含未支援的二進位或文字控制字元。');
 function encode(value){
  if(encoding==='utf-8'){const a=new TextEncoder().encode(value);if(!mark)return a;const out=new Uint8Array(a.length+3);out.set(bytes.subarray(0,3));out.set(a,3);return out;}
  const out=new Uint8Array(value.length*2+2);out.set(bytes.subarray(0,2));const view=new DataView(out.buffer);for(let i=0;i<value.length;i++)view.setUint16(2+i*2,value.charCodeAt(i),le);return out;
 }
 return {text,encoding,bom:mark>0,encode};
}
