// Private, current source proof provenance; a copied context cannot grant an owner.
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {readAcceptedPageAssociation} from './reviewed-accepted-page-associations.mjs';
const bindings=new WeakMap();
export function bindNativeRecoveredTranslationAuthority(context,{edition,page,role,original,originalSHA,logical,logicalSHA,live}){
 if(!context||typeof live!=='function'||live()!==true||boundedSourceSHA256(original)!==originalSHA||boundedSourceSHA256(logical)!==logicalSHA||!original.includes('\ufffd')||logical.includes('\ufffd'))return false;
 const owner=readAcceptedPageAssociation({edition,page,kind:role,source:original});if(!owner||owner.sourceSHA!==originalSHA)return false;
 const scope={kind:'verified-recovered-source-origin',profile:null,edition,page,role,evidenceSHA:owner.evidenceSHA,originalSourceSHA:originalSHA,logicalSourceSHA:logicalSHA,sourceProofSHA:boundedSourceSHA256(JSON.stringify(['native-recovered-source-scope-v1',edition,page,role,originalSHA,logicalSHA,owner.evidenceSHA]))};
 bindings.set(context,{scope:Object.freeze(scope),live,logical});return true;
}
export function readNativeRecoveredTranslationAuthority(context,source){
 const row=context&&bindings.get(context);if(!row)return null;
 try{if(row.logical===source&&row.live()===true&&boundedSourceSHA256(source)===row.scope.logicalSourceSHA)return row.scope;}catch{}
 return Object.freeze({kind:'invalid-recovered-source-origin'});
}
