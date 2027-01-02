const chunkBytes=1536*1024; // 2 MiB base64 on the wire, with 3-byte alignment.
export const splitPackedBytes=bytes=>Array.from({length:Math.ceil(bytes.length/chunkBytes)},(_,i)=>bytes.subarray(i*chunkBytes,(i+1)*chunkBytes));
function integer(s){if(typeof s!=='string'||!/^(?:0|[1-9]\d*)$/.test(s))throw Error('Invalid packed resource metadata');const n=Number(s);if(!Number.isSafeInteger(n))throw Error('Invalid packed resource metadata');return n;}
export function decodePackedResource(parts,decode){
 if(!parts.length)throw Error('Missing packed resource');
 const first=parts[0].dataset;
 if(first.resourceIndex===undefined){
  if(parts.length!==1||first.resourceBytes!==undefined)throw Error('Ambiguous legacy packed resource');
  return decode(parts[0].textContent.trim());
 }
 const expected=integer(first.resourceBytes);
 if(expected<1||parts.length!==Math.ceil(expected/chunkBytes))throw Error('Invalid packed resource size');
 // Validate the actual entire wire roster before asking the platform for
 // storage. Byte identity remains exact; native allocation failure is real.
 for(let i=0;i<parts.length;i++){
  const node=parts[i], length=Math.min(chunkBytes,expected-i*chunkBytes), b64=node.textContent.trim();
  if(integer(node.dataset.resourceIndex)!==i||integer(node.dataset.resourceBytes)!==expected||b64.length!==4*Math.ceil(length/3))throw Error('Invalid packed resource ordering or size');
 }
 const result=new Uint8Array(expected);
 for(let i=0;i<parts.length;i++){
  const length=Math.min(chunkBytes,expected-i*chunkBytes),b64=parts[i].textContent.trim();
  const bytes=decode(b64);
  if(bytes.length!==length)throw Error('Invalid packed resource bytes');
  result.set(bytes,i*chunkBytes);
 }
 return result;
}

export function packedResources(nodes){
 const groups=new Map();
 for(const node of nodes){
  const name=node.dataset.resource;
  if(!groups.has(name))groups.set(name,[]);
  groups.get(name).push(node);
 }
 return groups;
}
