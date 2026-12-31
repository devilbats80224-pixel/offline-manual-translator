// Preview may mount a finished immutable frame with a generic status message.
// The note is UI feedback, not the source-to-target reading. Use the actual
// current page and its existing independently checked image reading rows;
// separate placement/readback tests remain responsible for the rendered label.
export function currentPreviewHasLinkedImageReading({page,stage,pairs,claim}={}){
 if(!Number.isSafeInteger(page)||page<1||claim?.page!==page||
    stage?.page!==String(page)||stage?.ready!=='true'||stage?.imagesReady!=='true'||stage?.updating==='true')return false;
 if(!Array.isArray(pairs?.source)||!Array.isArray(pairs?.target)||pairs.source.length!==pairs.target.length||
    typeof claim.source!=='string'||typeof claim.target!=='string')return false;
 return pairs.source.filter((s,i)=>s===claim.source&&pairs.target[i]===claim.target).length===1;
}
