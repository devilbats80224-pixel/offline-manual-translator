const choices={sourceLanguage:'en',targetLanguage:'zh-Hant'};
let handle;
export async function openEngine(progress){
  if(handle)return handle;
  if(!globalThis.isSecureContext||!globalThis.Translator)throw Error('這個桌面瀏覽器或目前網頁不提供本機翻譯。未改用雲端。');
  const state=await Translator.availability(choices);
  if(state!=='available')throw Error(state==='downloadable'||state==='downloading'?'Chrome 未回報這頁可以直接使用英翻繁中。此版本不會觸發下載；請改用內嵌完整版，或請 IT 確認 Chrome 的語言包與政策。':'此瀏覽器或公司政策不提供英翻繁中。');
  progress?.('local','公司瀏覽器已備妥的英翻繁中');
  const translator=await Translator.create(choices);
  handle={translate:(text,options)=>translator.translate(text,options)};
  return handle;
}

export function createAuxiliaryEngine(){throw Error('輕量版沒有第二個翻譯引擎。');}
