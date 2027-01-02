// Test-only transport seam. No source/target authority is minted by this fake
// provider; the actual package still runs ordinary semantic checks and storage.
export function fixtureTranslationReply(message,read){
 const m=message;
 if(m?.type==='prepare')return {handled:true,value:true};
 // These transport fixtures deliberately mock model allocation/inference.
 // The initialized host still requires its native inventory revision ACK.
 // A mock ACK acknowledges only the exact request revision, never a
 // learned/verified native translation or an independent model proof.
 if(m?.type==='native-inventory'){
  const snapshot=m.snapshot;if(snapshot?.schema!=='local-native-approved-action-inventory-v1'||!/^[a-f0-9]{64}$/u.test(snapshot.revision??'')||!Array.isArray(snapshot.rows))throw Error('invalid synthetic inventory');
  return {handled:true,value:snapshot.revision};
 }
 const native=(text)=>({text,exactNativeAction:false,provisional:true});
 if(m?.type==='translate'){
  const value=read(m.text);
  return {handled:true,value:Object.hasOwn(m,'nativeScope')?native(value):value};
 }
 if(m?.type==='translate-batch'){
  if(!Array.isArray(m.sources))throw Error('invalid synthetic batch request');
  return {handled:true,value:m.sources.map(source=>{const text=read(source);return Object.hasOwn(m,'nativeScopes')?native(text):{ok:true,target:text};})};
 }
 return {handled:false};
}
export const installFixtureTranslationReply=ctx=>ctx.addInitScript({content:'globalThis.fixtureTranslationReply='+fixtureTranslationReply.toString()+';'});
