// A committed ordinary reading with a real attempted local visual path is
// not a mandatory native PDF carrier. Preserve the held owner in the
// visual report, and let other already verified owners become visible.
// Explicit/native Save and special native source claims remain separate.
export function deferOrdinaryOptionalNativeFallback({direct,explicitSave,backgroundOrdinaryVisual,row,sourceSession,fastRows}={}){
 if(direct!==true||explicitSave===true)return false;
 if(backgroundOrdinaryVisual===true)return true;
 return !!sourceSession&&Array.isArray(fastRows)&&fastRows.includes(row)&&!!row?.ordinaryDraftOwner&&!row.group&&!row.recoveredRunIn&&!row.reviewedCompletePair&&!row.primaryReading&&!row.mark;
}
