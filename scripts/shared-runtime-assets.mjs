import legacyOfficePins from '../src/legacy-office-pins.json' with {type:'json'};
import {hostedAppBootstrap} from './hosted-app-bootstrap.mjs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {decodeCanonicalBase64} from './shared-base64.mjs';
export const sharedRuntimeRoot='https://devilbats80224-pixel.github.io/offline-manual-translator/assets/runtime/';
export const sharedRuntimeName=/^[a-f0-9]{64}\.(?:js|bin)$/u;
const H=x=>createHash('sha256').update(x).digest('hex');
export const validSharedRuntimeAssets=m=>!!m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).length>0&&Object.entries(m).every(([name,v])=>sharedRuntimeName.test(name)&&v&&Object.keys(v).sort().join(',')==='bytes,sha256'&&v.sha256===name.slice(0,64)&&Number.isSafeInteger(v.bytes)&&v.bytes>0);
export function splitSharedRuntime(html,{assetRoot=sharedRuntimeRoot}={}){
 // Only full product contains these exact build-owned markers. Historical
 // tests and old offline bridges without these keep their inline contract.
 const input=Buffer.isBuffer(html)?html:Buffer.from(html);
 if(!input.includes('<template data-translation-assets-ready></template>'))return {html:Buffer.isBuffer(html)?html.toString('utf8'):html,assets:null,entries:new Map()};
 if(assetRoot!==sharedRuntimeRoot&&!/^http:\/\/127\.0\.0\.1:[1-9][0-9]{0,4}\/offline-manual-translator\/assets\/runtime\/$/u.test(assetRoot))throw Error('Shared runtime root outside official/isolated test scope');
 const boundary=input.indexOf('</template>',input.indexOf('<template id="title-surprise-data">'))+11;
 const appStart=input.indexOf('<script>',boundary),appEnd=input.indexOf('</script>',appStart),end=input.lastIndexOf('</html>');
 if(boundary<11||appStart<boundary||appEnd<appStart||end<appEnd)throw Error('Exact common application shell anchor missing');
 const entries=new Map(),groups={translation:[],ocr:[],'native-pdf':[],'native-fonts':[],'legacy-office':[]};
 const add=(bytes,ext)=>{const value=Buffer.isBuffer(bytes)?bytes:Buffer.from(bytes),sha256=H(value),name=sha256+'.'+ext;if(!value.length)throw Error('Empty common runtime asset');if(!entries.has(name))entries.set(name,{name,sha256,bytes:value.length,value});return {name,sha256,bytes:value.length};};
 const app=add(input.subarray(appStart+8,appEnd),'js');
 const tail=input.subarray(appEnd+9,end),prefix='<script type="application/octet-stream" ',close='</script>';let pos=0,parts=[];
 for(;;){const start=tail.indexOf(prefix,pos);if(start<0){parts.push(tail.subarray(pos));break;}parts.push(tail.subarray(pos,start));const open=tail.indexOf('>',start),finish=tail.indexOf(close,open+1);if(open<0||finish<0)throw Error('Unterminated common runtime data');
  const attrs=tail.toString('utf8',start+prefix.length,open),text=tail.subarray(open+1,finish);let group=null,record=null;
  const worker=/^data-native-pdf-worker="([a-f0-9]{64})"$/u.exec(attrs),font=/^data-native-serif-font="(Regular|Bold)" data-native-serif-version="(reviewed-native-serif-v1)" data-native-serif-scope="([a-f0-9]{64})" data-native-serif-alias="([^"]+)" data-native-serif-weight="(400|700)" data-native-serif-sha="([a-f0-9]{64})" data-native-serif-bytes="([1-9][0-9]*)"$/u.exec(attrs);
  const resource=/^data-resource="([a-z0-9./_-]+)"(?: data-resource-index="(\d+)" data-resource-bytes="(\d+)")?$/u.exec(attrs),ocr=/^data-ocr="(worker\.js|core\.js|eng\.gz|NOTICE\.txt)"$/u.exec(attrs);
  const legacy=/^data-legacy-office-wasm="([a-f0-9]{64})" data-legacy-office-bytes="([1-9][0-9]*)"$/u.exec(attrs);
  if(legacy){group='legacy-office';record={kind:'base64',attrs:{'data-legacy-office-wasm':legacy[1],'data-legacy-office-bytes':legacy[2]}};}
  else if(resource){group='translation';record={kind:'base64',attrs:{'data-resource':resource[1],...(resource[2]!==undefined?{'data-resource-index':resource[2],'data-resource-bytes':resource[3]}:{})}};}
  else if(attrs==='data-translation-worker'){group='translation';record={kind:'utf8',attrs:{'data-translation-worker':''}};}
  else if(ocr){group='ocr';record={kind:'base64',attrs:{'data-ocr':ocr[1]}};}
  else if(worker){group='native-pdf';record={kind:'gzip-utf8',attrs:{'data-native-pdf-worker':worker[1]}};}
  else if(font){group='native-fonts';record={kind:'base64',attrs:Object.fromEntries(['font','version','scope','alias','weight','sha','bytes'].map((key,i)=>['data-native-serif-'+key,font[i+1]]))};}
  if(group){const source=record.kind==='gzip-utf8'?text:null,bytes=source?gzipSync(source,{level:6}):record.kind==='utf8'?text:decodeCanonicalBase64(text,'Invalid exact common model/ OCR data');if(font&&(H(bytes)!==font[6]||bytes.length!==Number(font[7])))throw Error('Invalid exact native font data');if(legacy){const pin=legacyOfficePins.files['assets/vendor/zrimo-legacy-office/index_bg.wasm'];if(legacy[1]!==pin.sha256||Number(legacy[2])!==pin.bytes||H(bytes)!==pin.sha256||bytes.length!==pin.bytes)throw Error('Invalid exact legacy Office asset');}groups[group].push({...record,...(source?{decodedBytes:source.length,decodedSHA:H(source)}:{}),...add(bytes,'bin')});}
  else parts.push(tail.subarray(start,finish+close.length));
  pos=finish+close.length;
 }
 if(!groups.translation.some(x=>'data-translation-worker'in x.attrs)||!groups.translation.some(x=>'data-resource'in x.attrs)||groups.ocr.length<3)throw Error('Incomplete full runtime asset classes');
 if(groups['legacy-office'].length>1||groups['native-pdf'].length>1||groups['native-fonts'].length&&groups['native-fonts'].map(r=>r.attrs['data-native-serif-font']).join(',')!=='Regular,Bold')throw Error('Invalid native asset groups');
 for(const g of ['native-pdf','native-fonts','legacy-office'])if(!groups[g].length)delete groups[g];
 const remainder=Buffer.concat(parts).toString('utf8').replace('<template data-translation-assets-ready></template>','').replace('<template data-ocr-assets-ready></template>','');
 // Same parser ordering as the standalone: app first, then the immutable
 // OCR frontend and license. PDF ownership worker/font data remain lazy,
 // as do translation and OCR model data.
 const boot=add('document.write('+JSON.stringify(remainder)+');','js');
 const script=x=>'<script referrerpolicy="no-referrer" src="'+assetRoot+x.name+'" integrity="sha256-'+Buffer.from(x.sha256,'hex').toString('base64')+'"></script>';
 const meta='<meta name="paperflow-shared-runtime" content="'+assetRoot+'"><script type="application/json" id="paperflow-runtime-manifest">'+JSON.stringify(groups)+'</script>';
 const shell=input.toString('utf8',0,appStart).replace('英翻繁中的引擎和模型已包在本 HTML，首次開啟也能斷網使用。沒有雲端替代，也不需要插件。','網站首次使用按需取得公共本機引擎資源；原稿不離開裝置。可下載的離線單檔仍可獨立使用。')+meta+'<template id="paperflow-hosted-app">'+script(app)+'</template><template id="paperflow-hosted-boot">'+script(boot)+'</template><script>'+hostedAppBootstrap()+'</script>'+input.toString('utf8',end);
 const csp=/<meta http-equiv="Content-Security-Policy" content="[^"]+">/u.exec(shell.slice(0,2000))?.[0];
 if(!csp||!csp.includes('script-src ')||!csp.includes('connect-src '))throw Error('Shared runtime CSP anchor missing');
 const next=csp.replace(/script-src ([^;]+);/u,(_m,old)=>'script-src '+old+' '+assetRoot+';').replace(/connect-src ([^;]+);/u,(_m,old)=>'connect-src '+old+' '+assetRoot+';');
 const assets=Object.fromEntries([...entries.values()].map(({name,sha256,bytes})=>[name,{sha256,bytes}]));
 if(!validSharedRuntimeAssets(assets))throw Error('Invalid common runtime asset identity');
 return {html:shell.replace(csp,next),assets,entries,assetRoot,groups};
}
export async function writeSharedRuntime(dest,split){
 if(!split.assets)return;const dir=join(dest,'assets','runtime');await mkdir(dir,{recursive:true});
 for(const {name,value} of split.entries.values())await writeFile(join(dir,name),value,{flag:'wx'});
}
