// Company-browser lite excludes both optional backup providers and their
// dictionaries. The primary preinstalled on-device engine is unchanged.
export function createPublicSentenceFallback(){return async()=>null;}
export function createNativeSentenceFallback(){return {supported:()=>false,enable:async()=>false,disable(){},translate:async()=>null};}

export function inspectConsentedExcerpts(){return {list:[],excluded:{},restricted:true,unresolved:0};}
export function createConsentedExcerptFallback(){return {grant:()=>0,revoke(){},async request(){return null;}};}
// The controlled no-model fixture cannot make any optional public request,
// including the explicit ordinary-document source-provenance route.
export function isExplicitPublicSentenceFailure(){return false;}
export function createExplicitPublicSentenceFallback(){return async()=>null;}

export function createAutomaticExcerptFallback(){return async()=>null;}
export const eligibleAutomaticExcerptSource=()=>false;
export const checkedAutomaticExcerptDraft=()=>null;
