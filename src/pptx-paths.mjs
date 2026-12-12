export function pptxPart(owner,target,prefix){
 if(typeof target!=='string'||target.length>512||target.startsWith('//')||/[:\\?#%\u0000-\u001f]/u.test(target))
   throw Error('PowerPoint 只讀檔內的投影片關聯。');
 const parts=target.startsWith('/')?[]:owner.split('/').slice(0,-1);
 for(const folder of target.split('/')){
   if(!folder||folder==='.')continue;
   if(folder==='..'){
     if(!parts.length)throw Error('PowerPoint 文件關聯超出檔案。');
     parts.pop();
   }else parts.push(folder);
 }
 const path=parts.join('/');
 if(!path.startsWith(prefix)||!/^[^/]+\.xml$/u.test(path.slice(prefix.length)))
   throw Error('PowerPoint 投影片關聯指向不符的檔案。');
 return path;
}
export function orderedPptxSlides(ids,rels){
 if(!ids.length||ids.length>400||new Set(ids).size!==ids.length)throw Error('PowerPoint 投影片清單無效或超過 400 張。');
 return ids.map(id=>{
   if(!rels.has(id))throw Error('PowerPoint 缺少投影片關聯。');
   return pptxPart('ppt/presentation.xml',rels.get(id),'ppt/slides/');
 });
}
