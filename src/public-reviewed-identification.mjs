// Public-source identifier only: no manual text, drawings or translated files. The
// label is a candidate match, not proof that the drawings or instructions may be reused.
export function normalizeSourcePage({view,rotate,items}){
 const text=items.filter(x=>typeof x.str==='string').map(x=>x.str).join(' ').normalize('NFC').replace(/\s+/gu,' ').trim();
 return text?[view,rotate,text]:null;
}
export async function publicPdfIdentity(pages){
 if(!globalThis.crypto?.subtle||!pages?.length||pages.some(x=>!x))return null;
 const encoded=new TextEncoder().encode(JSON.stringify(['reviewed-pdf-text-geometry-v1',pages]));
 try {
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',encoded));
  return Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 }catch{return null;}
}
export const canIdentifyReviewedPdf=(n,registry=publicReviewedPdf)=>registry.some(item=>item.kind==='PDF'&&item.count===n);
export async function identifyReviewedPdf(pages,registry=publicReviewedPdf){
 if(!canIdentifyReviewedPdf(pages?.length,registry))return null;
 const key=await publicPdfIdentity(pages);
 if(!key)return null;
 const matched=registry.filter(item=>item.kind==='PDF'&&item.count===pages.length&&item.key===key);
 return matched.length===1?matched[0]:null;
}
export const publicReviewedPdf=Object.freeze([
  {"id": "foamtec-24", "kind": "PDF", "count": 5, "key": "b38104b1a2930570d56096be32abcd3a75f5aabd7cad8144c9d647a7d450a0a9", "title": "Lam 2300 Exelan Flex Graphite Electrode Maintenance (PDF)"},
  {
    "id": "foamtec-02",
    "kind": "PDF",
    "count": 4,
    "key": "fdac6700b42eb69455003e8044c11f590123c64257aca223463ad67943df89c1",
    "title": "AMAT 200MM HDP Chamber Scrub PM Procedure (PDF)"
  },
  {
    "id": "foamtec-08",
    "kind": "PDF",
    "count": 18,
    "key": "8bec85486858548231f8c53f690e787e0a4058e203027647cbf9befda771ed0d",
    "title": "AMAT Endura®* PVD DeGas Chamber Heater PM - 3rd Generation PM Procedure (PDF)"
  },
  {
    "id": "foamtec-09",
    "kind": "PDF",
    "count": 3,
    "key": "3615fdcccfa19e6b0e20756344c85509fdc4b6135b52357b9a263260ccff40d5",
    "title": "AMAT Etch PM Procedure (PDF)"
  },
  {
    "id": "foamtec-11",
    "kind": "PDF",
    "count": 1,
    "key": "5d25c8b5ab02ccaa856b2f1cd01381e7cb3bf2cc4ffeeb1e4c9dfd7a4cbfd620",
    "title": "AMAT P5000 CVD Chamber PM Procedure (PDF)"
  },
  {
    "id": "foamtec-15",
    "kind": "PDF",
    "count": 4,
    "key": "7ee6445850821fa3c6aa17eebbe7fcaef08f46245843a13b312e787e2d4163ef",
    "title": "AMAT PVD TxZ SOP Procedure (PDF)"
  },
  {
    "id": "foamtec-17",
    "kind": "PDF",
    "count": 4,
    "key": "5540447314604a832e78dcb7a465fbdcfd1d651f511ffc2ef5dea6f11f8d83a4",
    "title": "AMAT 5500 TxZ®* Chamber PM Procedure (PDF)"
  },
  {
    "id": "foamtec-28",
    "kind": "PDF",
    "count": 5,
    "key": "b3f7f872db03d5e67c4dea4b525b2af679ff0df4f7c6965c2238cb70a70b581a",
    "title": "LAM 4520 Oxide Etch Chamber (PDF)"
  },
  {
    "id": "foamtec-31",
    "kind": "PDF",
    "count": 4,
    "key": "b7e169debd3a6b4eb694f667c43437203cdd6778c26720b04d3f899ccac84227",
    "title": "LAM 9600 Metal Etch Super Clean #1 PM Procedure (PDF)"
  },
  {
    "id": "foamtec-35",
    "kind": "PDF",
    "count": 4,
    "key": "eeef45b1c54e55e1d2bdc76078497122e48cb0b0cce0c656fff8b44c4eb90de3",
    "title": "LAM Metal Etch Chamber Clean PM Procedure (PDF)"
  },
  {
    "id": "mit-lam-rainbow",
    "kind": "PDF",
    "count": 2,
    "key": "54eecc7f4ab6d609b904319ec616e761438b378a2344f3c91bbf240237a02c5e",
    "title": "mit-lam-rainbow"
  },
  {
    "id": "uic-kla-p7",
    "kind": "PDF",
    "count": 7,
    "key": "3c50ee2ee5d49a1405b32c0c5b84e64d300ae350f2f224121824043b361aa8d3",
    "title": "uic-kla-p7"
  },
  {
    "id": "tel-oxs-appnote",
    "kind": "PDF",
    "count": 7,
    "key": "b38632e237b5222cc5cd19ce4010910e7988ca5e2aa492d9d43ddeb06cd3ebff",
    "title": "TEL OXS chamber cleaning application note"
  },
  {
    "id": "tel-oxs-sop",
    "kind": "PDF",
    "count": 3,
    "key": "f99ba69c2150ca70ce813829a285295950ebe962c4d3e09bbb162dc4041a04f2",
    "title": "TEL OXS chamber cleaning SOP"
  },
  {
    "id": "tel-unity-drm",
    "kind": "PDF",
    "count": 4,
    "key": "91bdda0b7897b8c0a3f124baeced5f8f81a2ab2d8b611e1d42fc802ad07f2999",
    "title": "TEL UNITY DRM chamber PM"
  }
]);
