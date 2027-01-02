// The installed catalogue is a build-pinned gzip stream. Decode its exact
// bytes without allocating callback/iterator intermediates for every byte.
export function decodeCoreCatalogueBytes(base64){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(base64);
 const binary=atob(base64),bytes=new Uint8Array(binary.length);
 for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
 return bytes;
}
