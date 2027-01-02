import {currentUtahFullTitleRecovery as r,currentUtahDuplicateTitleProof} from '../src/current-r7-known-source-revisions.mjs';
export function recoverCurrentUtahPositiveTitle(pack,index){
 if(!currentUtahDuplicateTitleProof(pack)||index.pairCount!==pack.pairs.length||index.associationLedgerSHA!==pack.ledgerSHA||Object.values(index.canonicalRefs).includes(r.retiredDuplicatePairOrdinal)||Object.hasOwn(index.canonicalRefs,r.canonicalSourceKey))throw Error('Exact Utah current title source proof mismatch');
 const bits=Buffer.from(index.eligibleBits,'base64'),old=r.retiredDuplicatePairOrdinal,current=r.canonicalPairOrdinal;
 if(bits[old>>3]&(1<<(old%8)))throw Error('Utah duplicate old target still active');
 bits[current>>3]|=1<<(current%8);
 return {...index,eligibleBits:bits.toString('base64'),scopeRequired:[...new Set([...index.scopeRequired,r.canonicalSourceKey])]};
}
