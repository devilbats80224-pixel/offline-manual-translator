// Match complete, role-specific cleaning instructions. No equipment ID, grade,
// cleaning liquid, step number or authorization is inferred from another page.
const part=String.raw`[A-Z]{1,5}\d[A-Z\d]*(?:-[A-Z\d]+){0,3}`;
const diamond=(id,name)=>String.raw`(?<${id}>${part})\s*,?\s+(?<${id}grade>\d{2,4})\s+Grit\s+Diamond\s+(?<${id}tool>${name}[®™]?)`;
const previous=String.raw`(?:the )?same method as described above`;
const parse=body=>new RegExp('^'+body+'[.]?$','iu');
const continued=parse(String.raw`using (?:the )?${diamond('pad','ScrubPAD')} and (?:the )?(?<sponge>${part}) (?<brand>UltraSOLV[®™]?) sponge,\s*continue to remove deposition from (?:the )?(?:affected|contaminated) area of (?:the )?(?<cover>lid|cover)\.\s*(?:using|use) ${previous}`);
const tight=parse(String.raw`(?:in order to|to) remove deposition from (?:the )?remaining hard[- ]to[- ]reach areas,?\s*\(such as (?:the )?o-ring grooves and holes\)\s*,?\s*use (?:the )?${diamond('tip','ScrubTIP')},?\s+to (?:effectively )?reach these areas\.\s*unload (?:the )?(?<tipused>ScrubTIP[®™]?) as (?:necessary|needed),?\s+using ${previous} to unload (?:the )?ScrubPADS`);
const mountDisc=String.raw`for (?:the )?flatter surfaces,\s*apply (?:the )?${diamond('disc','ScrubDISK')},?\s+or (?:the )?${diamond('other','ScrubDISK')} to (?:the )?(?<handle>${part}) (?<handlebrand>ErgoSCRUB[®™]?)`;
const wetAndCleanDisc=String.raw`dampen (?:the )?(?<discused>ScrubDISK[®™]?) with DI water and scrub (?:the )?affected area\.\s*unload excess deposition from (?:the )?(?<discclean>ScrubDISK[®™]?),?\s+using (?:the )?same method as (?:the )?ScrubPADS described above`;
const flat=parse(mountDisc+String.raw`\.\s*`+wetAndCleanDisc);
const mountOnly=parse(mountDisc);
const cleanOnly=parse(wetAndCleanDisc);
const abrasive=(m,k,type)=>m[k]+' '+m[k+'grade']+' Grit 鑽石'+type+'（'+m[k+'tool']+'）';
export function readAbrasiveResidueProcedure(source){
 const s=source.trim().replace(/\s+/gu,' ');
 const a=continued.exec(s)?.groups;
 if(a){
  const area=a.cover.toLowerCase()==='lid'?'上蓋':'外蓋';
  return '用 '+abrasive(a,'pad','研磨墊')+'和 '+a.sponge+' 無塵清潔海綿（'+a.brand+'），依照上述方法繼續清除'+area+'受影響區域的沉積物。';
 }
 const b=tight.exec(s)?.groups;
 if(b)return '用 '+abrasive(b,'tip','研磨頭')+'清除剩下難以觸及處的沉積物，例如 O 型環溝槽和孔洞。視需要按上述清除研磨墊沉積物的方法，清掉研磨頭（'+b.tipused+'）上的沉積物。';
 // These are independently complete bodies too: a paragraph boundary between
 // mounting the disc and wetting it must not turn either into a glossary list.
 const c=flat.exec(s)?.groups??mountOnly.exec(s)?.groups??cleanOnly.exec(s)?.groups;
 if(c){
  const mount=c.disc?'清潔較平坦的表面時，把 '+abrasive(c,'disc','研磨片')+'或 '+abrasive(c,'other','研磨片')+'裝到 '+c.handle+' '+c.handlebrand+' 手柄上。':'';
  const clean=c.discused?'用去離子水沾濕研磨片（'+c.discused+'），再刷洗受影響的區域。依照上述清除研磨墊沉積物的方法，清除研磨片（'+c.discclean+'）上多餘的沉積物。':'';
  return mount+clean;
 }
 return null;
}
