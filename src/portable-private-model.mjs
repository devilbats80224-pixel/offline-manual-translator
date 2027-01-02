// Private model transport only. Data never enters network/storage or the DOM;
// a chosen local Blob is retained, its raw asset extent read once on demand.
const encoder=new TextEncoder();
export const portableModelMagic='PDMODEL1\n';
export const portableModelAssets=Object.freeze(['mozilla-wasm','mozilla-model','mozilla-lex','mozilla-srcvocab','mozilla-trgvocab','mozilla-native-index']);
const hex=v=>typeof v==='string'&&/^[a-f0-9]{64}$/u.test(v);
export function privatePortableDescriptor({engineRevision,associationFileSHA,positiveIndexSHA,assets}={}){
 if(typeof engineRevision!=='string'||!/^[a-f0-9]{40}$/u.test(engineRevision)||!hex(associationFileSHA)||!hex(positiveIndexSHA)||!assets||Object.keys(assets).length!==portableModelAssets.length)throw Error('Private portable model descriptor invalid');
 const ordered={};for(const name of portableModelAssets){const r=assets[name];if(!r||!Number.isSafeInteger(r.bytes)||r.bytes<1||!hex(r.sha256))throw Error('Private portable model asset identity invalid');ordered[name]={bytes:r.bytes,sha256:r.sha256};}
 return {schema:'trained-mozilla-portable-model-v1',engineRevision,associationFileSHA,positiveIndexSHA,assets:ordered};
}
export function portableManifestBytes(expected){return encoder.encode(JSON.stringify(privatePortableDescriptor(expected)));}
export function portableHeader(expected){const bytes=portableManifestBytes(expected),magic=encoder.encode(portableModelMagic),prefix=new Uint8Array(magic.length+4+bytes.length);prefix.set(magic);new DataView(prefix.buffer).setUint32(magic.length,bytes.length,true);prefix.set(bytes,magic.length+4);return prefix;}
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
export async function bindPrivatePortableModel(blob,expected){
 if(!blob||typeof blob.slice!=='function'||!Number.isSafeInteger(blob.size))throw Error('請選擇本機私有模型套件。');
 const descriptor=privatePortableDescriptor(expected),header=portableHeader(descriptor);let at=header.length;
 const spans=new Map();for(const name of portableModelAssets){const r=descriptor.assets[name];spans.set(name,{start:at,end:at+r.bytes});at+=r.bytes;if(!Number.isSafeInteger(at))throw Error('Private portable model extent invalid');}
 if(blob.size!==at)throw Error('私有模型套件的版本或資源清單不符。');
 const importedHeader=new Uint8Array(await blob.slice(0,header.length).arrayBuffer());
 if(!same(importedHeader,header))throw Error('私有模型套件的版本或資源清單不符。');
 if(expected.manifestSHA!==undefined){const manifest=importedHeader.subarray(encoder.encode(portableModelMagic).length+4);if(!hex(expected.manifestSHA)||!await privateModelAssetMatches(manifest,{bytes:manifest.byteLength,sha256:expected.manifestSHA}))throw Error('私有模型套件核准清單指紋不符。');}
 return Object.freeze({names:Object.freeze([...portableModelAssets]),bytes:at-header.length,async read(name){const r=spans.get(name);if(!r)throw Error('私有模型套件資源未授權。');const bytes=await blob.slice(r.start,r.end).arrayBuffer();if(bytes.byteLength!==r.end-r.start)throw Error('私有模型套件資源不完整。');return bytes;}});
}
export async function privateModelAssetMatches(bytes,record){if(bytes.byteLength!==record.bytes)return false;const digest=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')===record.sha256;}
// The ordinary packed worker remains gzip-only; portable identity bytes are
// accepted only by the explicitly compiled private portable entry.
export async function decodeModelAssetTransfer({asset,encoding},allowIdentity=false){
 if(encoding==='identity'){if(!allowIdentity)throw Error('Unexpected unpacked model asset');return new Uint8Array(asset);}
 if(encoding!==undefined&&encoding!=='gzip')throw Error('Unknown model asset encoding');
 return new Uint8Array(await new Response(new Response(asset).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
const buildDescriptor=typeof __TRAINED_MOZILLA_PORTABLE_MANIFEST__==='undefined'?null:__TRAINED_MOZILLA_PORTABLE_MANIFEST__;
let selected=null,pending=false;
export const usesPrivatePortableModel=()=>buildDescriptor!==null;
export const privatePortableSelected=()=>Boolean(selected);
export const privatePortableModelBytes=()=>selected?.bytes??0;
export async function selectPrivatePortableModel(blob){if(!usesPrivatePortableModel()||pending)throw Error('目前不接受更換私有模型套件。');pending=true;selected=null;try{return selected=await bindPrivatePortableModel(blob,buildDescriptor);}finally{pending=false;}}
export function getPrivatePortableModel(){if(!usesPrivatePortableModel())return null;if(!selected)throw Error('請先匯入相符的本機私有模型套件；不會改用其他模型。');return selected;}
