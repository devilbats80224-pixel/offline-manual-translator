// Browser-local legacy Office normalization. Only the independently pinned
// Rust/WASM parser runs. An original OLE file is never treated as an OOXML
// archive or handed to Office/the network; its original File is not changed.
import pin from './legacy-office-pins.json' with {type:'json'};
import {hasHostedSharedRuntime,loadHostedAssetGroup} from './hosted-shared-runtime.mjs';
import {unzipSync} from 'fflate';
import {createLegacyXlsPreviewBinding} from './legacy-xls-native.mjs';
import {createLegacyDocPreviewBinding} from './legacy-doc-native.mjs';
import {nativePptLayout} from './legacy-ppt-native.mjs';
const wasmPin=pin.files['assets/vendor/zrimo-legacy-office/index_bg.wasm'];
const magic=[0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1];
const modern=Object.freeze({doc:'docx',xls:'xlsx',ppt:'pptx'});
const H=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
export const legacyOfficeOutputExtension=type=>Object.hasOwn(modern,type)?modern[type]:null;
export const legacyOfficeFidelityNote='舊版 Office 文件在本機轉成現代文件結構後顯示原文及譯文，這是近似版面，不會把現代文件冒充舊副檔名；舊版特殊圖形、嵌入物件、巨集、動畫、版面與字型可能無法完整保留。巨集及嵌入程式不執行，原始檔不會改寫。';
let converter;
async function installedBytes(){
 if(hasHostedSharedRuntime()&&!document.querySelector('script[data-legacy-office-wasm]'))await loadHostedAssetGroup('legacy-office');
 const nodes=document.querySelectorAll('script[data-legacy-office-wasm]');if(nodes.length!==1)throw Error('缺少本機舊版 Office 轉換引擎。');
 const node=nodes[0];if(node.getAttribute('type')!=='application/octet-stream'||node.getAttribute('data-legacy-office-wasm')!==wasmPin.sha256||node.getAttribute('data-legacy-office-bytes')!==String(wasmPin.bytes)||node.hasAttribute('src'))throw Error('舊版 Office 轉換引擎識別不符。');
 return Uint8Array.from(atob(node.textContent),c=>c.charCodeAt(0));
}
async function initialize(readEngine){
 if(converter)return converter;
 const pending=(async()=>{
  const bytes=await readEngine();if(!(bytes instanceof Uint8Array)||bytes.byteLength!==wasmPin.bytes||await H(bytes)!==wasmPin.sha256)throw Error('舊版 Office 轉換引擎完整性核對失敗。');
  const module=await WebAssembly.compile(bytes), imports=WebAssembly.Module.imports(module);
  if(imports.length!==1||imports[0].module!=='./index_bg.js'||imports[0].name!=='__wbindgen_cast_0000000000000001'||imports[0].kind!=='function')throw Error('舊版 Office 引擎介面不符。');
  const api=await import('./vendor/zrimo-legacy-office/index.mjs');await api.default({module_or_path:module});return api.convertLegacyToOoxml;
 })();
 converter=pending;try{return await pending;}catch(e){if(converter===pending)converter=null;throw e;}
}
export async function convertLegacyOffice(bytes,type,{readEngine=installedBytes}={}){
 const outType=legacyOfficeOutputExtension(type),data=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 if(!outType||!magic.every((v,i)=>data[i]===v))throw Error('不是可辨識的舊版 Office 二進位文件。');
 const convert=await initialize(readEngine);let output;
 try{output=convert(data,type);}catch(e){throw Error('這份舊版 Office 文件無法完整轉換（可能為加密、過舊或未支援的特殊結構）；原始檔未更動。',{cause:e});}
 if(!(output instanceof Uint8Array)||output[0]!==80||output[1]!==75||output[2]!==3||output[3]!==4)throw Error('舊版 Office 轉換未產生有效現代文件。');
 const names=new Set();
 // Metadata only; actual OOXML parser performs existing safe unzip checks.
 unzipSync(output,{filter(member){const n=member.name;if(names.has(n)||/(?:^|\/)(?:vbaProject\.bin|activex|embeddings|macrosheets)(?:$|\/)/iu.test(n))throw Error('轉換結果含不支援的嵌入程式或物件。');names.add(n);return false;}});
 const required={docx:'word/document.xml',xlsx:'xl/workbook.xml',pptx:'ppt/presentation.xml'}[outType];
 if(!names.has('[Content_Types].xml')||!names.has(required))throw Error('舊版 Office 轉換結果格式不符。');
 return {bytes:output,outputExtension:outType};
}
export async function openLegacyLayout(bytes,type,{openModern,readEngine,sourceDigest}={}){
 if(typeof openModern!=='function')throw Error('缺少現代 Office 預覽介面。');
 // PPT is never normalized by the old parser: only the current native
 // persist/shape graph can identify actual presentation slides.
 if(type==='ppt'){const edition=sourceDigest?await sourceDigest:null;if(!edition)throw Error('舊版 PPT 原始投影片來源未核對。');return nativePptLayout(bytes,edition);}
 const normalized=await convertLegacyOffice(bytes,type,{...(readEngine?{readEngine}:{})});
 const edition=sourceDigest?await sourceDigest:null;
 const nativeXls=edition&&type==='xls'?createLegacyXlsPreviewBinding(bytes,edition):null;
 const nativeDoc=edition&&type==='doc'?createLegacyDocPreviewBinding(bytes,edition):null;
 const d=await openModern(normalized.bytes,normalized.outputExtension,nativeXls,nativeDoc);
 if(!d||!Array.isArray(d.sections)||typeof d.renderOfficeComparison!=='function'||typeof d.export!=='function')throw Error('舊版 Office 轉換未建立可預覽文件。');
 d.outputExtension=type;d.legacyOriginalType=type;const writer=nativeXls?.isFinalized(d)===true||nativeDoc?.isFinalized(d)===true;if(!nativeDoc?.isFinalized(d))d.sameFormatExportAvailable=writer;
 // Do not serialize a modern file and merely call it .doc/.xls/.ppt.
 // Preserve the current model for a future verified genuine binary writer.
 if(!writer)d.export=async()=>{throw Error('已保留目前原文和譯文預覽；這個舊版格式的同格式匯出引擎尚未驗證，暫不提供譯文下載。');};
 d.notes=(writer?'已核對原生文字來源，可直接儲存目前預覽的原始格式；未經驗證的特殊結構不會開放原格式下載。 ':'')+legacyOfficeFidelityNote+' '+(d.notes??'');
 return d;
}
