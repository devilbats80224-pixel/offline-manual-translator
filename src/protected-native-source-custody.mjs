// Worker-safe, process-local custody for immutable exact source-plan receipts.
// This module does not import host renderers or create source/paint authority.
const issued=new WeakMap();
export function issueProtectedNativeSourceCustody(receipt,logicalCurrent){
 if(!receipt||!Object.isFrozen(receipt)||typeof logicalCurrent!=='function'||issued.has(receipt)||receipt.sourceOnly!==true||receipt.paintAuthority!==false||receipt.saveAuthority!==false||receipt.current?.()!==true||logicalCurrent()!==true)return null;
 const custody=Object.freeze({logicalCurrent});issued.set(receipt,custody);return custody;
}
export function readProtectedNativeApprovedSourceReceipt(receipt){return issued.get(receipt)??null;}
