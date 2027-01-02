// Independently reviewed exact original operation. Historical output omitted
// Exit after Cancel; the old actual visual witness is audit-only and cannot
// grant current preview, paint, Save or model-learning authority.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
export const currentRitExitRevision=Object.freeze({
 edition:'311eb23235d25c57912cfc20ee2da7ae811d9ce074e8abdb2bb16e2fa25973d9',page:5,kind:'body',ordinal:18,
 source:'6.2.8 Press Cancel and Exit back to the Main Menu.',sourceSHA:'3a0aa1a31b6ea6f70bcc98653e7915d4a4ec071e8ff2f05fcf38f4db7a741d81',
 priorTargetSHA:'07bbdfaf3457e8e4ce03e9f05abc680a25427ea239b35bd0ce706aa07604c64e',priorEvidenceSHA:'334d6d8d271f6d302302b5f725e2e48c76cab155db6856113f156c803d9b49a4',
 targetSHA:'407633d1a410e416f864f062ccdf07c2606248624686f40cbbb6a7c29c917b72',translation:'6.2.8 按下取消（Cancel）及退出（Exit），返回主選單。',
 role:'rit-stepper-cancel-then-exit-native-action',evidenceSHA:'d9eae422255016a35633698171e7ed13b18c5078b4a6479083d3d1a2c6f693b3',
 oldTarget:'6.2.8 按下取消（Cancel），返回主選單。',rawOldTarget:'6.2.8 按下「取消],然後返回主選單。',
 rawNativeUnitSHA:'388f0a6f9c67043f73b060d778ffff9e2ff9913996b5b3366e8836959f438ef3',
 nativeSourceRosterSHA:'fe2a97a97341531142698055dfbb2db2c9265e83ff5115d15e72cf38e33a6227',
 retainedProofSHA:'925d1b8a3f39db47e50e7728315e3be4badd941ff73b1bd4e5189071fbb3c91f',
 beforeSHA:'1137ac92ad7cf36f5310c63d8eddfecb2518e9f278919dfb778e7be5231e9642',
 afterSHA:'334d6d8d271f6d302302b5f725e2e48c76cab155db6856113f156c803d9b49a4',
 bodySHA:'4cfd7849913c3acf32c0b0625bb4f98e740b177acf94241e94085c3c912da9a4',imageSHA:'278eeb67af993da07ac86f0ee9e172f634489aef9dc05715eec57ba671800b1f',
 sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false
});
export function currentRitExitSourceOwnerMatches(pack){
 try{const p=currentRitExitRevision,u=pack.nativeSkeleton[p.page-1].units,b=pack.body[p.page-1];return pack.rawSHA===p.edition&&pack.allowReadingOnly===true&&u[p.ordinal].orig===p.source&&u[p.ordinal].text===p.source&&sha(JSON.stringify(u[p.ordinal]))===p.rawNativeUnitSHA&&sha(JSON.stringify(u.map(x=>x.orig)))===p.nativeSourceRosterSHA&&b.lines[p.ordinal]===p.source&&b.result[p.ordinal]===p.rawOldTarget&&sha(p.source)===p.sourceSHA&&sha(p.oldTarget)===p.priorTargetSHA&&sha(p.translation)===p.targetSHA;}catch{return false;}
}
export function retiredRitExitVisualFrame(frame,pack){
 try{const p=currentRitExitRevision,r=frame.rows.filter(x=>x.rowId===p.ordinal);return currentRitExitSourceOwnerMatches(pack)&&frame.edition===p.edition&&frame.page===p.page&&frame.schema==='public-draft-page-frame-v1'&&frame.complete===true&&frame.sourceOnly===true&&frame.paintAuthority===false&&frame.saveAuthority===false&&frame.automaticStore===false&&frame.retainedSearchableProofSHA===p.retainedProofSHA&&frame.beforeSHA===p.beforeSHA&&frame.afterSHA===p.afterSHA&&frame.bodySHA===p.bodySHA&&frame.imageSHA===p.imageSHA&&r.length===1&&r[0].source===p.source&&r[0].translation===p.oldTarget&&JSON.stringify(r[0].memberOrdinals)==='[18]';}catch{return false;}
}
