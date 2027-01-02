// Bounded synchronous standard SHA-256 for independently pinned source identities.
// No storage, network, source disclosure, or authority by itself.
export function boundedSourceSHA256(text){
 if(typeof text!=='string'||text.length>65536)return null;
 const input=new TextEncoder().encode(text);if(input.length>262144)return null;return sha256Bytes(input);
}
// Full exact source receipt hashing is independent of bounded semantic
// callers. The SHA-256 length field is 64-bit; no arbitrary text cutoff.
export function exactSourceSHA256(text){
 if(typeof text!=='string')return null;
 return sha256Bytes(new TextEncoder().encode(text));
}
// Exact, locally owned byte-order material for small source/target crop
// receipts. The same SHA-256 algorithm hashes original RGBA bytes directly.
export function exactSourceBytesSHA256(bytes){
 return bytes instanceof Uint8Array?sha256Bytes(bytes):null;
}
function sha256Bytes(input){
 if(!Number.isSafeInteger(input.length*8))return null;
 const k=[
  0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
  0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
  0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
  0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
  0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
  0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
  0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
  0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2
 ];
 const h=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]),
  bytes=new Uint8Array(Math.ceil((input.length+9)/64)*64),view=new DataView(bytes.buffer),w=new Uint32Array(64),
  rot=(x,n)=>(x>>>n)|(x<<(32-n));
 bytes.set(input);
 bytes[input.length]=0x80;const bits=input.length*8;view.setUint32(bytes.length-8,Math.floor(bits/0x100000000));view.setUint32(bytes.length-4,bits>>>0);
 for(let p=0;p<bytes.length;p+=64){
  for(let i=0;i<16;i++)w[i]=view.getUint32(p+4*i);
  for(let i=16;i<64;i++){const a=w[i-15],b=w[i-2];w[i]=(w[i-16]+(rot(a,7)^rot(a,18)^(a>>>3))+w[i-7]+(rot(b,17)^rot(b,19)^(b>>>10)))>>>0;}
  let [a,b,c,d,e,f,g,z]=h;
  for(let i=0;i<64;i++){
   const t1=(z+(rot(e,6)^rot(e,11)^rot(e,25))+((e&f)^(~e&g))+k[i]+w[i])>>>0,
    t2=((rot(a,2)^rot(a,13)^rot(a,22))+((a&b)^(a&c)^(b&c)))>>>0;
   z=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;
  }
  [a,b,c,d,e,f,g,z].forEach((v,i)=>{h[i]=(h[i]+v)>>>0;});
 }
 return Array.from(h,v=>v.toString(16).padStart(8,'0')).join('');
}
