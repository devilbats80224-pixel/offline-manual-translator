import {createHash} from 'node:crypto';
// A previous approved wording is a reusable snapshot, not a constraint on
// subsequent correct Chinese wording. New wording must still express each
// independently scoped operational meaning; caller verifies exact source,
// printed literals, trademarks, translation quality and durable readback.
const H=text=>createHash('sha256').update(text).digest('hex');
const meanings=new Map([
 ['a532dd644cd3f0242e706c3ac1d9477a31e0e48b4029924d6985d4879fa210c1',[/刷洗|研磨/u,/繞|環繞/u,/轉動|旋轉/u,/避免|防止/u,/單一|同一/u,/受力|拉力|應力/u,/斷裂|破裂|斷掉/u]],
 ['5eb41f056b1c6bf9c4484b49e62969a253c1151dcf10f8ec34accbce5de73777',[/更換|換上/u,/沉積/u,/高纖無塵布|擦拭布/u,/繼續/u,/除氣腔室/u,/直到|直至/u,/不再|無法/u,/製程薄膜|製程膜/u]],
 ['a8b33c99b165e41f7262d6306e15cd77a64bce25bd4659b7a9e954d62c94805f',[/套在|裝在|安裝|套上/u,/鑽石研磨帶/u,/清潔筆|研磨筆/u,/刷洗|研磨/u,/除氣腔室/u,/邊緣/u,/角落|轉角/u]],
 ['f083cf169aa1aefd0a703a55e7b9c1c3bc325b723f7794cd9d7fbdcd1bcfee49',[/研磨盤/u,/沉積物/u,/沾濕|濕潤/u,/海綿/u,/拉動|拖動|拉過/u,/轉動|旋轉/u,/清除|去除/u]],
 ['10fb857cdafac9b03e7d3185cffd7fd6dd3b4beac6ebf1563fd25db4f478e4ed',[/小時以上|至少.*小時|超過.*小時/u,/研磨布|研磨墊/u,/去離子水/u]],
 ['8c590d0302230b83ffaf74be54d22113c06fea110a49eefcaa634f942df4ddbc',[/大型|大尺寸/u,/高纖無塵布|高纖擦拭布/u]],
 ['05835ccb253f5efd06b65dbe4955b4976a2bb40d942e6653700062b56bf5dc13',[/大型|大尺寸/u,/高纖無塵布/u]],
]);
export function acceptsProtectedReading(sourceSHA,target,approvedTargetSHA){
 if(typeof target!=='string'||!target.trim()||!meanings.has(sourceSHA))return false;
 if(H(target)===approvedTargetSHA)return true;
 return meanings.get(sourceSHA).every(pattern=>pattern.test(target));
}

// Source identity and unique owner on the exact verified edition/page, not the
// ordinal of an earlier extraction. Ambiguous or missing owners fail.
export function resolveProtectedSourceOrdinal(lines,sourceSHA){
 if(!Array.isArray(lines)||!/^([a-f0-9]{64})$/u.test(sourceSHA))return null;
 const hits=lines.flatMap((t,i)=>typeof t==='string'&&H(t)===sourceSHA?[i+1]:[]);return hits.length===1?hits[0]:null;
}
