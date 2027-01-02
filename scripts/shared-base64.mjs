// Decode independently aligned base64 blocks; never materialize a whole
// offline document (or an unbounded asset) as a V8 string.
export function decodeCanonicalBase64(payload,message){
 const bytes=Buffer.isBuffer(payload)?payload:Buffer.from(payload,'utf8');
 if(!bytes.length||bytes.length%4)throw Error(message);
 const chunks=[];let total=0;
 for(let i=0;i<bytes.length;i+=65536){
  const part=bytes.subarray(i,i+65536).toString('latin1');
  if(!/^[A-Za-z0-9+/=]+$/u.test(part)||i+part.length<bytes.length&&part.includes('='))throw Error(message);
  const decoded=Buffer.from(part,'base64');
  if(decoded.toString('base64')!==part)throw Error(message);
  chunks.push(decoded);total+=decoded.length;
 }
 return Buffer.concat(chunks,total);
}
