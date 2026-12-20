// Negative evidence from tested public Endura edition. Hashes only, no original
// text or translations. Applies after normal translation has already tried;
// never suppress an unmeasured retry, a different document, or a changed engine.
const provenEngine='db5d5ee907c5d476e79ada084ff3dbbbaa059d301eed9176c1a2e6919a8f9625';
// On the exact chunked build, independent offline replay of the 25 actual
// queries yielded the same model bytes and marker failures; an out-of-list
// positive control still recovered every marker. Bind only those two engines.
const reviewedChunkedEngine='fd375803eb9b0ebe89ecb9abf9d894f1054a4d951ea0ffb76d9da93ea907a81a';
const publicEdition='bff1e8332c9d8b8d0adb7d3edeb743a56c362498d70a094d9d7c8c846f9b6b67';
const failed=new Set(["12c496a584148bdf19dafd6dd48f4edb89ecd211bb06f85ba5546cc0e6a7f639", "188883d6fbcb43791aa8ac418d661f2169b3a71aa62d7dc2bfca6c28bf142ef3", "19cd468c7fbf22d0ee968bd033fe37d3289d59600cb84583251a6017e0226ddd", "1e57239ba56aa2126235f437c5ce9bb0111ecc0685ca7fada0a7b3a401ba17bf", "1ea20f9d30a8cad1b0757b3bfbcb826cac0f29937df9bc0736ea4fa0662dec1a", "26316b53d7ca5e04e123b35a5a5414cffc4e5cfe46d0a3bc41a49f07f42925e1", "322d9b1e263b655ff1cd9964e83c5a142ff1f5ad57c17d8570f4c81548c94cf0", "348524e0af3a761e6dd9c2c7100916b0a8c1a93d14300747d22f81ed9dbc34e2", "3a63c988d536f50abc4e94e3af72dbc59ad3f680a4485a1086813b2f38341aab", "439e2eb8cfda077b71b629b4573a154184f33d2a97c99afaa95c6f22e8209ea3", "514ee022732d49876c5a239b97e6328128621361969429791fa59ce93e69cce6", "5392e208d6bd4852a7179977d0f55bfc273fa860777ca0c067d7cadfab21c06f", "6450be0852ffc6944c3384cea797ab71b7cd9c176a0d5886811d6a39b01fcf02", "6992d67cb7075f25b44c4958be58b7cd0c1101f0e7a85447ffe1ae4854295f87", "7095ac0d601fd7ff9a1a3bc6e10cb2e6eac6e2be9efce636b08813440536711c", "94688da038ae54a06a663da6d29b1684c46499744623e1d4b9bbf03a2ea5306a", "946f980b84f83779236d7baf4b9e8258e25b7b613c9402076c12c0edc566b33f", "97db8fc78482517a922f4626178685a17d3fd7229e2767c2e99eada59a07ac60", "c0b908d345d28cdbfd3e2bdb38d743aff0dfba3174ff6b06ef13ab922fbf4dbe", "c8027a3ebcc9ba43a8b68cff4cf7f8d47ffeea9c7bb117e0dd2ad84556571453", "da28fe22e0ea8a5c47a4489ed90dfece2b6bcfa64e79883705e5677cb502c83e", "eb523d0f5bd61716dae414b5218ef20658ff7e9ad9ed6f9836815247b123c53d", "f0685570f5506a991a5f29f84da55c710b0ce018956c7cd3b7b39177c762e535", "f283b059891332d41f032a2f1826ed71183652a7993ba7e5bfacf3de6153ac9f", "f8b08c8bf9c2ad699bad72e59d481b3db83737b8270d0f54dbe10086e8e66b65"]);
export async function knownFailedAnchorRetry({documentDigest,engine,query}={}){
 if(documentDigest!==publicEdition||(engine!==provenEngine&&engine!==reviewedChunkedEngine)||typeof query!=='string'||query.length>1000||
    !/QZXMNAB\d{4,}CDXZQ/u.test(query)||!globalThis.crypto?.subtle)return false;
 try{
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(query)));
  return failed.has(Array.from(hash,n=>n.toString(16).padStart(2,'0')).join(''));
 }catch{return false;}
}
export const reviewedAnchorProofEngine=provenEngine;
