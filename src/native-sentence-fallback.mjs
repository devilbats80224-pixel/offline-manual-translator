import {recordLocalModelRequest} from './local-model-request-observation.mjs';
import {approvedBackupDraft,safeBackupSentence} from './public-sentence-fallback.mjs';
const options=Object.freeze({sourceLanguage:'en',targetLanguage:'zh-Hant'});
const desktopChrome=()=>Boolean(globalThis.isSecureContext&&navigator.userAgentData?.mobile===false&&
 navigator.userAgentData.brands?.some(row=>row.brand==='Google Chrome')&&
 !/Android|iPhone|iPad|iPod/iu.test(navigator.userAgent));
export function createNativeSentenceFallback({isDesktopChrome=desktopChrome,
 isActivated=()=>globalThis.navigator?.userActivation?.isActive===true,capability=()=>globalThis.Translator}={}){
 let translator=null,starting=false,generation=0,used=0;
 function supported(){try{return isDesktopChrome()&&typeof capability()?.availability==='function';}catch{return false;}}
 async function enable(){
  if(translator)return true;
  if(starting||!isDesktopChrome()||!isActivated())return false;
  starting=true;
  const current=++generation;
  try{
   const api=capability();if(!api)return false;
   const availability=await api.availability(options);
   if(!['available','downloadable','downloading'].includes(availability)||!isActivated()||current!==generation)return false;
   const instance=await api.create(options);
   if(current!==generation){instance?.destroy?.();return false;}
   if(typeof instance?.translate!=='function')return false;
   translator=instance;used=0;return true;
  }catch{return false;}finally{starting=false;}
 }
 function disable(){generation++;const old=translator;translator=null;try{old?.destroy?.();}catch{}}
 async function translate(text,failed,signal,provenance){
  if(!translator||signal?.aborted||used>=12||!failed?.untranslated||failed?.issue?.startsWith('catalog-conflict:')||!safeBackupSentence(text))return null;
  const current=translator;used++;
  const abort=new AbortController(),stop=()=>abort.abort();
  const timer=setTimeout(stop,1500);signal?.addEventListener('abort',stop,{once:true});
  try{
   recordLocalModelRequest(text,provenance,'native');const result=await current.translate(text,{signal:abort.signal});
   return !abort.signal.aborted&&current===translator?approvedBackupDraft(text,result):null;
  }catch{return null;}finally{clearTimeout(timer);signal?.removeEventListener('abort',stop);}
 }
 return {supported,enable,disable,translate};
}
