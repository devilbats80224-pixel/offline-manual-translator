import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {build} from 'esbuild';
import {readFile,mkdir,open} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const lite=process.argv.includes('--lite');
const plugins=lite?[{name:'approved-browser-engine',setup(b){b.onResolve({filter:/^\.\/engine\.mjs$/},()=>({path:path.resolve('src/engine-lite.mjs')}));}}]:[];
const out=await build({entryPoints:['src/app.mjs'],bundle:true,write:false,minify:true,format:'iife',platform:'browser',plugins,define:{__LITE__:JSON.stringify(lite),'import.meta.url':'location.href'},target:'chrome138',legalComments:'inline'});
const guard=s=>s.replace(/<\/script/giu,'<\\/script');
let shell=await readFile('src/shell.html','utf8');
if(lite)shell=shell.replace('英翻繁中的引擎和模型已包在本 HTML，首次開啟也能斷網使用。沒有雲端替代，也不需要插件。','公司瀏覽器輕量版。工具不附模型，只用公司 Chrome 已經準備好的英翻繁中語言包。文件不外傳。');
const entries={
  'runtime.mjs':'node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.mjs',
  'runtime.wasm':'node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm',
  ...Object.fromEntries(['config.json','generation_config.json','tokenizer.json','tokenizer_config.json','special_tokens_map.json','onnx/encoder_model_quantized.onnx','onnx/decoder_model_merged_quantized.onnx'].map(x=>[x,'model-cache/'+x])),
};
const lock=lite?{}:JSON.parse(await readFile('assets.sha256.json','utf8'));
await mkdir('dist',{recursive:true});
const t=await open(lite?'dist/維修手冊_輕量翻譯.html':'dist/維修手冊_離線翻譯.html','w');
try{
 const [prefix,suffix]=shell.replace('@@APP@@',()=>guard(out.outputFiles[0].text)).split('@@ASSETS@@');
 await t.writeFile(prefix);
 for(const [name,file] of Object.entries(lite?{}:entries)){
   const body=await readFile(file);
   const dig=createHash('sha256').update(body).digest('hex');
   if(lock[name]!==dig)throw Error('資源指紋不符：'+name);
   await t.writeFile('<script type="application/octet-stream" data-resource="'+name+'">');
   await t.writeFile(gzipSync(body,{level:9}).toString('base64'));
   await t.writeFile('</script>\n');
 }
 await t.writeFile(suffix);
}finally{await t.close();}
