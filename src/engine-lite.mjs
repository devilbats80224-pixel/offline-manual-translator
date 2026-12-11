const choices={sourceLanguage:'en',targetLanguage:'zh-Hant'};
let handle;
export async function openEngine(progress){
  if(handle)return handle;
  if(!globalThis.isSecureContext||!globalThis.Translator)throw Error('這個桌面瀏覽器或目前網頁不提供本機翻譯。未改用雲端。');
  const state=await Translator.availability(choices);
  if(state!=='available')throw Error(state==='downloadable'||state==='downloading'?'公司 Chrome 尚未備妥英翻繁中的語言包。這個輕量版不會自己下載，請由 IT 核准並準備。':'此瀏覽器或公司政策不提供英翻繁中。');
  progress?.('local','公司瀏覽器已備妥的英翻繁中');
  const translator=await Translator.create(choices);
  handle={translate:(text,options)=>translator.translate(text,options)};
  return handle;
}
