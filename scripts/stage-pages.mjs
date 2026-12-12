import {copyFile,mkdir,writeFile,lstat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

export async function stagePages(bundle,dest,commit){
 if(!/^[a-f0-9]{40}$/u.test(commit??''))throw Error('Expected exact Pages commit SHA');
 const source=await lstat(bundle);
 if(!source.isFile()||source.size<=0||source.size>250*1024*1024)throw Error('Expected a regular, bounded full HTML bundle');
 await mkdir(dest);
 const index=join(dest,'index.html');
 await copyFile(bundle,index);
 const hash=createHash('sha256');
 for await(const chunk of createReadStream(index))hash.update(chunk);
 await writeFile(join(dest,'build.json'),JSON.stringify({commit,index_sha256:hash.digest('hex')})+'\n',{flag:'wx'});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 await stagePages(resolve('dist/維修手冊_離線翻譯.html'),resolve(process.argv[2]??'pages-output'),process.env.GITHUB_SHA);
}
