// Exact original and independently reviewed technical phrase. The second
// printed MiraWIPE® occurrence is genuine, not a redundant English word.
// This revision changes language authority only, never paint/Save authority.
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
export const currentFo07Step27Revision=Object.freeze({
 edition:'47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef',
 page:16,kind:'body',ordinal:4,pairOrdinal:1664,
 sourceSHA:'23fd705674eb206a7fd8c251bf06a1b10ab1df51a5df55affc123ef5f027f62e',
 priorTargetSHA:'11ecf733f4260d48774681e0b39a45d42c0692a7ff35a9cbd9dd9bea71b33bc1',
 priorEvidenceSHA:'243db9162836b8addd119925d74847fdcf7f78c4130522f1fb862648c4aaf216',
 targetSHA:'63d95dbbac4022075a1574558d9b6917207276e26443d9d9b22983177de1d002',
 translation:'將一片以 IPA 浸透的 MiraWIPE® 高纖無塵布放在加熱器下方，然後將 HT4536DW-1 清潔研磨帶（ScrubBELT®）從 FTPEN-1 拆下，再以 FTPEN-1 作為工具置於 MiraWIPE® 高纖無塵布上，盡可能擦拭 除氣加熱器下方。（見圖 51 & 52）',
 role:'fo07-step27-repeated-mirawipe-trademark-source',
 evidenceSHA:'8176c891a2b92c7f5b6ebb57eac7b257fe7f0a67a35cead658f2b5cd7ad4f0b9',
 rawNativeUnitSHA:'b05972c749dad1e8b48b218f790bf998823c6cbae52cf47005f53e49098324f2',
 nativeSourceRosterSHA:'fae9d03f0dcc72526f46691e28457785651e4ac5f44745e6d8bb82e907549a80',
 retainedSourceProofSHA:'d477aaf52405db5e889d0ef3408e599ad1eab37e5bd3fc4c21e45d6f2bc26d67',
 visibleGroupSHA:'ba85ba56c3d0f872a51c3665314ea8bd695c6417effebb73646144582cf4fce7',
 positionEvidenceSHA:'d5cc6ceb0fd43334974b2a0ab9984d05e959e9f0ed032edbddf07939a82101c6',
 historicalBodyTargetSHA:'dc51465916dc20b46ff9f493cc32fa45575d29124ddcb38280d7636f72f9e0cc',
 historicalWrongVisibleTargetSHA:'6777efe2145329f3dadd2f4d44655f4f95f3ff0f5c822d77181dcdf78727725e',
 technicalSourcePageSHA:'49f8bdcb53d4aea5eae9f4bdc0539f070e81b0bb520616cbfcecc130255f6fa5',
 currentRetainedProofSHA:'1bb8753a6d4e3d6c1ccf9f879a17bcdc7b05399523d24b3f3fead4bc52dbcb77',
 beforeSHA:'363245f534f80132d0c126e5748db9f0cdf522891e24fa322afda9a9b8068364',
 afterSHA:'5d66250afae4c9826eb89ab30ca3c97a86c850a84a42050475938b27c155ea9a',
 bodySHA:'cf75bd5b84d49f097b10813b73852bbd0ab75d28a6875af3b280a7e5bd765bec',
 imageSHA:'a81c1500408401069b01c6478005658f11c887c94579c301d617babc3f7fc831',
 sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false
});

export function currentFo07Step27SourceOwnerMatches(pack){
 try{const f=currentFo07Step27Revision,u=pack.nativeSkeleton[f.page-1].units,b=pack.body[f.page-1],source=u[f.ordinal].orig;return pack.rawSHA===f.edition&&pack.allowReadingOnly===true&&source===u[f.ordinal].text&&sha(source)===f.sourceSHA&&sha(JSON.stringify(u[f.ordinal]))===f.rawNativeUnitSHA&&sha(JSON.stringify(u.map(x=>x.orig)))===f.nativeSourceRosterSHA&&b.lines[f.ordinal]===source&&sha(b.result[f.ordinal])===f.historicalBodyTargetSHA&&sha(f.translation)===f.targetSHA;}catch{return false;}
}
export function retiredFo07Step27VisualFrame(frame,pack){
 try{const f=currentFo07Step27Revision,r=frame.rows.filter(x=>x.rowId===f.ordinal);return currentFo07Step27SourceOwnerMatches(pack)&&frame.edition===f.edition&&frame.page===f.page&&frame.schema==='public-draft-page-frame-v1'&&frame.complete===true&&frame.sourceOnly===true&&frame.paintAuthority===false&&frame.saveAuthority===false&&frame.automaticStore===false&&frame.retainedSearchableProofSHA===f.currentRetainedProofSHA&&frame.beforeSHA===f.beforeSHA&&frame.afterSHA===f.afterSHA&&frame.bodySHA===f.bodySHA&&frame.imageSHA===f.imageSHA&&r.length===1&&sha(r[0].source)===f.sourceSHA&&sha(r[0].translation)===f.priorTargetSHA&&JSON.stringify(r[0].memberOrdinals)==='[4]';}catch{return false;}
}
