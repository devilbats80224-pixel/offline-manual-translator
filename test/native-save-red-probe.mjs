export function shouldProbeNativeSave({platform,arch,hosted,isProbe,gate,supported,stats,matchingPortSeen,reply,reopened,requestToCloseMs}){
 return platform==='darwin'&&arch==='x64'&&hosted===true&&!isProbe&&gate==='translated-text'&&supported===true&&
  stats?.requests===1&&stats.matchedSource===1&&stats.reviewed===0&&stats.opaque===0&&matchingPortSeen===true&&reply===null&&
  reopened?.translated===false&&reopened.sourceRetained===true&&Number.isFinite(requestToCloseMs)&&requestToCloseMs>=8500&&requestToCloseMs<=9000;
}

export async function preserveNativeSaveFailure(original,eligible,probe){
 if(eligible)try{await probe();}catch{/* A diagnostic cannot replace the original error. */}
 throw original;
}
