// Test-only network observer: every other request remains forbidden and no
// request is forwarded to the external service in this synthetic fixture.
export function exactSyntheticPublicShortRequest({url,method,body,headers,expectedSource,eligible}){
 if(eligible!==true||typeof expectedSource!=='string'||!expectedSource||method!=='GET'||body!==null||!headers||typeof headers!=='object'||headers.referer!==undefined||headers?.cookie!==undefined||headers?.authorization!==undefined)return null;
 const u=new URL(url);
 if(u.username||u.password||u.hash||u.origin!=='https://api.mymemory.translated.net'||u.pathname!=='/get'||u.searchParams.get('q')!==expectedSource||u.searchParams.get('langpair')!=='en|zh-TW'||[...u.searchParams.keys()].sort().join(',')!=='langpair,q')return null;
 return {query:expectedSource,langpair:'en|zh-TW',method:'GET',body:null};
}
