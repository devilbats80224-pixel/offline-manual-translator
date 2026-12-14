// Geometric review facts only: no photo bytes, recognized words, or manuals.
// If a single page drawing differs, do not apply a source-specific OCR plan.
const digest=/^[0-9a-f]{64}$/u;
export async function reviewedFigureScope(options){
 return (await reviewedFigurePlan(options)).photos;
}

export async function reviewedFigurePlan({source,records=publishedPhotoScopes,prove,rasterAt}){
 const noScope={photos:new Map(),wordmarks:new Map()};
 if(!source||typeof prove!=='function')return noScope;
 try{
  const matches=records.filter(r=>r.id===source.id&&r.edition===source.key);
  if(matches.length!==1)return noScope;
  const r=matches[0],size=r.proof?.length;
  if(!size||size>120||r.proof.some(x=>!digest.test(x))||!Array.isArray(r.reviewedPhotoOnly))return noScope;
  const skips=new Map();
  for(const [p,n] of r.reviewedPhotoOnly){
   if(!Number.isInteger(p)||p<1||p>size||skips.has(p)||!Number.isInteger(n)||n<1||n>100)return noScope;
   skips.set(p,n);
  }
  const actual=await prove();
  if(!Array.isArray(actual)||actual.length!==size||actual.some((x,i)=>x!==r.proof[i]))return noScope;
  const wordmarks=new Map();
  for(const {page,anchor} of r.reviewedWordmarks??[]){
   if(!Number.isInteger(page)||page<1||page>size||skips.has(page)||wordmarks.has(page)||!Array.isArray(anchor)||anchor.length!==4||!anchor.every(Number.isFinite))return noScope;
   const images=rasterAt?.(page);
   if(!Array.isArray(images))continue;
   const matching=images.filter(box=>Array.isArray(box)&&box.length===4&&box.every((n,i)=>Math.abs(n-anchor[i])<.05));
   if(matching.length===1)wordmarks.set(page,{anchor:matching[0],imageCount:images.length});
  }
  return {photos:skips,wordmarks};
 }catch{return noScope;}
}

// These rectangles cover the lettering only. The symbol lives to their left.
export function reviewedWordmarkPlacement(anchor,verified){
 const exact=[220.0800018,636.1199951,389.7340088,718.6199951];
 if(verified!==true||!Array.isArray(anchor)||anchor.length!==4||
    !anchor.every((n,i)=>Number.isFinite(n)&&Math.abs(n-exact[i])<.05))return null;
 return [
  {box:[270.4,667.7,anchor[2],anchor[3]],labels:[{i:0,size:16,y:690,ink:'#005e94'}]},
  {box:[anchor[0],anchor[1],anchor[2],667.35],labels:[
   {i:1,size:10,y:661,ink:'#141414'},{i:2,size:11,y:644,ink:'#005e94'}
  ]}
 ];
}

export const publishedPhotoScopes=Object.freeze([
 {
  "id": "foamtec-08",
  "edition": "8bec85486858548231f8c53f690e787e0a4058e203027647cbf9befda771ed0d",
  "proof": [
   "af295fedad5f137ff4205613719a3f4ed0d108109a3a14402fc408464812b7ee",
   "771262c488a71041bb7a1ee23aae4355f4a74ebe5479dd5bafd3aa9d15c5951d",
   "65711ae17d72593a6233ffc9702cf06839386c8188d14189de77c486735ad0f4",
   "015adc8828e754dcfb39e746a00698b9b763f774a74861d71ec52295566c2e64",
   "d45576f34405cfbcfa343e1449db2957432d74038635e520975ef80a9b71651a",
   "55ac946f5ff348234788bbed3e055d7b0458d070d89d187c0c4f2cb12a2b8f70",
   "079e17e298fb39cfb53d239ca9547dde379dd2fa17142b24c841a4e51a128ebb",
   "5c66e56b61a14ae1b761439c4794003cfed1390f8132d81016e13ff2d256be05",
   "071625b7f0060738621d3c633155567a05f2b005c63ccd8a38e0e119a3536770",
   "614ef9fe7b2da5d0dcdfe83259da50c36d81c8997ec2111c9fdf9ac18b803939",
   "8b1e04ec3a24088311f5595d565cf134c3924aab329eaa10723054f4ded3ed8e",
   "2b9ab12fe990f35cc17ca5480e2652a26c1e93c4f7d3fbf798a7e9f215366253",
   "a599bd15a5cf8e251b412fe56d68f69a68b770d79cea6e0ff606e74c4a93622e",
   "1256ef15c782a921eee4aec76ec7685e66860e37705b035b4296ff45be0f07c5",
   "d3a6bc8d110b77372692ddc71666f08eb2cd1822796ab0c7620341c176c72fdc",
   "c0710ac659b8a3d04e1af6f7396bc7007eb21a2adafd7ce8f840cc01730b8903",
   "d6af2b8100d2e105dff933b1451135084c08f84fe5ee5a325d17c762e3e31226",
   "891ecbe863daf20f0b90f6abe6496af66cde6023ee87c7c094c36765c1144877"
  ],
  "reviewedWordmarks": [{"page":1,"anchor":[220.0800018,636.1199951,389.7340088,718.6199951]}],
  "reviewedPhotoOnly": [
   [
    2,
    3
   ],
   [
    3,
    3
   ],
   [
    4,
    4
   ],
   [
    5,
    6
   ],
   [
    6,
    3
   ],
   [
    7,
    4
   ],
   [8,5], // Camera timestamps only; leave original pixels unchanged.
   [
    9,
    6
   ],
   [
    10,
    5
   ],
   [
    12,
    5
   ],
   [
    13,
    5
   ],
   [14,5], // Cropped garment marks, not an operating label.
   [15,5],
   [
    16,
    5
   ],
   [
    17,
    4
   ],
   [
    18,
    4
   ]
  ]
 },
 // Original edition photos on pages 2–5 have only camera timestamps; captions are in the text layer.
 {"id": "foamtec-24", "edition": "b38104b1a2930570d56096be32abcd3a75f5aabd7cad8144c9d647a7d450a0a9", "proof": ["e5d49bb79ac682bbdd115093c55657829ebe45f31766f05674f8baff30edbbf7", "92d2557f4afc93ee3c651dd3925ed3e601d7d0df3419189ab59a27abf69b7c46", "2a9aa91db0a973969307f325e0c5ae5d3fb3bbe016ed222655c9464548633f0b", "fafa22987ee5998fe4b2da62db69756dca1eea87ba29faeebf4716aa78fd3805", "11f05a8ea93ec3c029b0a047c3de0417242bf2a5812bfe0469a879d7af0b82a7"], "reviewedPhotoOnly": [[2, 3], [3, 3], [4, 2], [5, 3]], "reviewedWordmarks": [{"page": 1, "anchor": [222, 630.8999939, 391.654007, 713.3999939]}]}
]);
