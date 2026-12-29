// Company-browser lite excludes both optional backup providers and their
// dictionaries. The primary preinstalled on-device engine is unchanged.
export function createPublicSentenceFallback(){return async()=>null;}
export function createNativeSentenceFallback(){return {supported:()=>false,enable:async()=>false,disable(){},translate:async()=>null};}

export function inspectConsentedExcerpts(){return {list:[],excluded:{},restricted:true,unresolved:0};}
export function createConsentedExcerptFallback(){return {grant:()=>0,revoke(){},async request(){return null;}};}

export function createAutomaticExcerptFallback(){return async()=>null;}
export const eligibleAutomaticExcerptSource=()=>false;
export const checkedAutomaticExcerptDraft=()=>null;
