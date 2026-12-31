// Compose constrained noun-phrase headings. Names and actions are independent;
// unknown parts, prerequisites, model IDs and prose still go through the engine.
const areas=new Map([
 ['degas chamber','除氣腔室'],['preclean chamber','預清潔腔室'],
 ['vacuum chamber','真空腔室'],['process chamber','製程腔室'],
 ['load lock chamber','裝卸載鎖腔'],['load lock','裝卸載鎖腔'],['chamber','腔室'],
]);
const parts=new Map([
 ['heater','加熱器'],['heater lift ring','加熱器升降環'],['lift ring','升降環'],
 ['lid','上蓋'],['door','門'],['shield','護罩'],['liner','內襯'],
 ['electrostatic chuck','靜電吸盤'],['contact ring','接觸環'],
]);
const actions=new Map([
 ['cleaning','清潔'],['removal','拆卸'],['installation','安裝'],
 ['replacement','更換'],['inspection','檢查'],['calibration','校正'],
]);
const actionPattern=[...actions.keys()].join('|');
const postfix=new RegExp('^(.+?) ('+actionPattern+') (?:procedure|steps?)$','u');
const prefix=new RegExp('^('+actionPattern+') (?:procedure|steps?) for (?:the )?(.+)$','u');
const scopeOf=raw=>{
 const s=raw.normalize('NFKC').trim().replace(/\s+/gu,' ');
 const colon=s.endsWith(':');
 const lower=s.replace(/:$/u,'').toLowerCase();
 const trailing=lower.match(postfix);
 const leading=trailing?null:lower.match(prefix);
 if(!trailing&&!leading)return null;
 const [item,action]=trailing?trailing.slice(1):[leading[2],leading[1]];
 return {item,action,colon};
};
// These short heading forms are used in the Lam 9600 Metal Etch public
// reference editions. Never infer the process from ETCH by itself.
const lam9600MetalHeading=raw=>raw.normalize('NFKC').trim().replace(/\s+/gu,' ')
 .match(/^LAM 9600 METAL ETCH( SUPER CLEAN)? PM PROCEDURE(?:\s*\((CONT[’']?D)\))?\s*(:)?$/iu);
// Distinguish model names from actions and controls. Only accept the whole
// label or known heading structure, never prefix-match a newer model.
const amatWx=String.raw`AMAT Wx[ZP](?:\s*\/\s*Wx[ZP])?`;
const telRie=String.raw`TFT-LCD G5 TEL RIE-PC`;
const modelOnly=new RegExp('^'+amatWx+'$','iu');
const modelChamber=new RegExp('^('+amatWx+'|'+telRie+') chamber$','iu');
const fullAmatHeading=new RegExp('^('+amatWx+') chamber PM procedure'+String.raw`(?:\s*\((CONT[’']?D)\))?\s*(:)?$`,'iu');
const fullTelHeading=new RegExp('^('+telRie+') chamber plate (?:&|and) wall clean PM procedure'+String.raw`(?:\s*\((CONT[’']?D)\))?\s*(:)?$`,'iu');
// The process abbreviations may be printed as their own heading block,
// below a separately extracted model name. Keep the named process and part.
const filmLidHeading=/^(CVD\s*\/\s*PVD|PVD\s*\/\s*CVD|CVD|PVD) (lid|cover) clean(?:ing)? PM procedure(?:\s*\((CONT[’']?D)\))?\s*(:)?$/iu;
// A vendor without a printed model/process subtype stays generic. Only the
// complete heading may contribute the printed continuation.
const amatEtchHeading=/^(AMAT) ETCH PM PROCEDURE(?:\s*\((CONT[’']?D)\))?\s*(:)?$/iu;
const headingText=raw=>raw.normalize('NFKC').trim().replace(/\s+/gu,' ');
const trailer=match=>(match[2]?'（續）':'')+(match[3]?'：':'');
export function readMaintenanceHeading(raw){
 const text=headingText(raw);
 if(/^preventive maintenance procedure:?$/iu.test(text))return '預防保養流程'+(text.endsWith(':')?'：':'');
 // The full maintenance title may name a known chamber without a vendor
 // or model. No equipment identity is inferred, and the whole PM procedure
 // heading is translated in the ordinary native route.
 const generic=text.match(/^(.+?) PM PROCEDURE(?:\s*\((CONT[’']?D)\))?\s*(:)?$/iu);
 if(generic&&areas.has(generic[1].toLowerCase()))return areas.get(generic[1].toLowerCase())+'預防保養流程'+trailer(generic);

 // Full native titles only. Keep source model spelling/trademark and
 // continuation distinct from a new action or an arbitrary equipment name.
 const intact=raw.trim().replace(/\s+/gu,' ');
 const decel=intact.match(/^(AMAT) HIGH CURRENT IMPLANT DECEL COLUMN PM PROCEDURE(?:\s*\((CONT[’']?D)\))?\s*(:)?$/iu);
 if(decel)return decel[1]+' 高電流離子植入機減速柱定期保養流程'+trailer(decel);
 const scheduled=intact.match(/^(\*?(?:AMAT PRODUCER[®™]? SE)) SCHEDULED PM \((RPS) CLEAN PORTION\)\s*(:)?$/iu);
 if(scheduled)return scheduled[1]+' 定期保養（'+scheduled[2]+' 清潔部分）'+(scheduled[3]?'：':'');
 const hotPlate=intact.match(/^(LAM 2300) OXIDE ETCH HOT PLATE PM KIT$/iu);
 if(hotPlate)return hotPlate[1]+' 氧化層蝕刻熱板定期保養套件';
 const vat=intact.match(/^(LAM 9600) METAL ETCH (VAT) VALVE PM PROCEDURE(?:\s*\((CONT[’']?D)\))?\s*(:)?$/iu);
 if(vat)return vat[1]+' 金屬蝕刻機 '+vat[2]+' 閥定期保養流程'+(vat[3]?'（續）':'')+(vat[4]?'：':'');
 const producerRps=raw.trim().match(/^(AMAT Producer[®™]? SE RPS) Unit$/iu);
 if(producerRps)return producerRps[1]+' 模組';
 const filmLid=text.match(filmLidHeading);
 if(filmLid)return filmLid[1]+' '+(filmLid[2].toLowerCase()==='lid'?'上蓋':'外蓋')+'清潔保養流程'+(filmLid[3]?'（續）':'')+(filmLid[4]?'：':'');
 if(modelOnly.test(text))return text;
 const namedChamber=text.match(modelChamber);
 if(namedChamber)return namedChamber[1]+' 腔室';
 const continuation=text.match(amatEtchHeading);
 if(continuation)return continuation[1]+' 蝕刻機定期保養流程'+trailer(continuation);
 const amat=text.match(fullAmatHeading);
 if(amat)return amat[1]+' 腔室預防保養流程'+trailer(amat);
 const tel=text.match(fullTelHeading);
 if(tel)return tel[1]+' 腔室板與內壁的清潔保養流程'+trailer(tel);
 // The closed title grammar identifies the process, not the printed model's
 // spelling. Capture that spelling from the original source, before
 // normalization; never synthesize a vendor case or model token.
 const lamModel=raw.trim().match(/^(LAM[ \t]+9600)(?=[ \t])/iu)?.[1];
 if(lamModel&&/^LAM 9600 METAL ETCH$/iu.test(text))return lamModel+' 金屬蝕刻';
 const lam=lam9600MetalHeading(raw);
 if(lamModel&&lam)return lamModel+' 金屬蝕刻'+(lam[1]?'深度清潔保養流程':'預防保養流程')+(lam[2]?'（續）':'')+(lam[3]?'：':'');
 const scope=scopeOf(raw);
 if(!scope)return null;
 const {item,action,colon}=scope;
 let component=areas.get(item)??parts.get(item);
 if(!component)for(const [area,zh] of areas){
  if(!item.startsWith(area+' '))continue;
  const tail=parts.get(item.slice(area.length+1));
  if(tail){component=zh+tail;break;}
 }
 if(!component)return null;
 return component+'的'+actions.get(action)+'步驟'+(colon?'：':'');
}
export function hasUntranslatedMaintenanceHeading(source,candidate){
 const text=headingText(source);
 if(/^preventive maintenance procedure:?$/iu.test(text))return !/預防保養流程/u.test(candidate);
 const continuation=text.match(amatEtchHeading);
 if(continuation)return !/蝕刻機定期保養流程/u.test(candidate)||Boolean(continuation[2])!==/（續）/u.test(candidate);
 if(fullAmatHeading.test(text)||fullTelHeading.test(text)||filmLidHeading.test(text)){
  return !/預防保養流程|清潔保養流程/u.test(candidate);
 }
 const heading=scopeOf(source);
 if(!heading)return false;
 // Bilingual parentheses are allowed once the visible title has a Chinese
 // action. A few translated nouns do not count as a translated heading.
 const primary=candidate.replace(/\([^()]*\)|（[^（）]*）/gu,'');
 return !/\p{Script=Han}/u.test(primary)||
   new RegExp('\\b'+heading.action+' (?:procedure|steps?)\\b','iu').test(primary);
}


// In maintenance text, "film" in this precise residue construction is a
// deposited layer, not video. Preserve the stated manufacturer and dimension;
// never extrapolate the names below to other units, vendors or instructions.
export function readHdpMaintenanceLabel(raw){
 const text=raw.normalize('NFKC').trim().replace(/\s+/gu,' ');
 const title=text.match(/^([1-9]\d{1,3}) mm AMAT HDP (CHAMBER SCRUB|DOME)$/iu);
 if(title)return 'AMAT '+title[1]+' mm 高密度電漿（HDP）腔室'+
   (title[2].toLowerCase()==='dome'?'的圓頂':'刷洗');
 if(/^chamber walls$/iu.test(text))return '腔室內壁';
 if(/^film from HDP\/CVD residue$/iu.test(text))return '高密度電漿化學氣相沉積（HDP/CVD）留下的薄膜';
 return null;
}

// Reusable purpose and explanatory frames. Only consume a whole clause if
// its equipment and every qualification can be mapped without inference.
function maintenanceObject(source){
 const id=source.match(/^([1-9]\d{1,3}) mm AMAT HDP chamber$/iu);
 const chamber=source.match(modelChamber);
 if(chamber)return chamber[1]+' 腔室';
 if(id)return 'AMAT '+id[1]+' mm 高密度電漿（HDP）腔室';
 if(/^HDP chamber$/iu.test(source))return '高密度電漿（HDP）腔室';
 return areas.get(source.toLowerCase())??null;
}
const improvement=new Map([
 ['tool recovery','機台復機狀況'],['particle performance','微粒表現'],
]);
const purposeEffect=new Map([
 ['minimize particle issues','減少微粒問題'],
 ['improve tool performance','改善機台效能'],
 ['reduce hazardous waste','減少有害廢棄物'],
 ['improve tool recovery','改善機台復機狀況'],
 ['improve particle performance','改善微粒表現'],
 ['improve tool recovery and particle performance','改善機台復機狀況與微粒表現'],
]);
const baseVerb=new Map([['minimizing','minimize'],['improving','improve'],['reducing','reduce']]);
function parsePurposeEffects(source){
 const normalized=source.toLowerCase().replace(/^help(?:ing)? to /u,'')
  .replace(/\b(minimizing|improving|reducing)\b/gu,verb=>baseVerb.get(verb));
 if(purposeEffect.has(normalized))return [purposeEffect.get(normalized)];
 const units=normalized.split(/,\s*(?:and )?| and (?=(?:minimize|improve|reduce)\b)/u);
 const rendered=units.map(unit=>purposeEffect.get(unit));
 return rendered.length<=3&&rendered.every(Boolean)&&new Set(rendered).size===rendered.length?rendered:null;
}
export function readSemiconductorRecipeNavigation(raw){
 const text=raw.normalize('NFKC').trim().replace(/\s+/gu,' ').replace(/\.$/u,'');
 const recipe=text.match(/^(?:(\d{1,3}[.)])\s+)?go to the Recipe screen and select the cleaning process appropriate for the material you (?:want|plan) to deposit\s*\.?\s+for example,? (Si\s*O2 CLEAN)$/iu);
 if(recipe)return (recipe[1]?recipe[1]+' ':'')+
  '進入配方畫面（Recipe），依接下來要沉積的材料選擇適用的清潔程序，例如 '+recipe[2]+'。';
 return null;
}
// This explanatory grammar only handles proven clauses. Keep the exact
// printed formula (including subscript glyphs when present), not the case
// folded or compatibility-normalized representation used for vocabulary.
function readEliminationPurpose(raw){
 const text=raw.trim().replace(/\s+/gu,' ').replace(/\.$/u,'');
 const purpose=text.match(/^to effectively (?:PM|perform preventive maintenance on) the (AMAT\s+ENDURA[®™]?)\s+(CVD\s*\/\s*PVD)\s+LID in a timely manner,? while (.+)$/iu);
 if(!purpose)return null;
 const outcomes=purpose[3].match(/^(?:(improving (?:tool recovery(?:,? (?:and )?particle performance)?|particle performance))(?:,? and |, )?)?eliminating the use of (H[2₂]O[2₂])(?:,? and reducing hazardous waste)?$/iu);
 if(!outcomes)return null;
 const improvement=outcomes[1]?.toLowerCase()??'';
 const effects=[];
 if(improvement.includes('tool recovery'))effects.push('改善機台復機狀況');
 if(improvement.includes('particle performance'))effects.push('改善微粒表現');
 effects.push('不再使用雙氧水（'+outcomes[2]+'）');
 if(/reducing hazardous waste$/iu.test(purpose[3]))effects.push('減少有害廢棄物');
 return '及時完成 '+purpose[1]+' '+purpose[2]+' 上蓋的預防保養，同時'+effects.join('、')+'。';
}

export function readMaintenanceRationale(raw){
 const elimination=readEliminationPurpose(raw);
 if(elimination)return elimination;
 const text=raw.normalize('NFKC').trim().replace(/\s+/gu,' ').replace(/\.$/u,'');
 const timely=text.match(/^to effectively (?:PM|perform preventive maintenance on) the (.+?) in a timely manner,? while (.+)$/iu);
 if(timely){
  const target=maintenanceObject(timely[1]),effects=parsePurposeEffects(timely[2]);
  return target&&effects?'有效且及時地完成'+(/^[A-Z0-9]/u.test(target)?' ':'')+target+'的預防保養，同時'+effects.join('、')+'。':null;
 }
 const purpose=text.match(/^to (?:PM|perform preventive maintenance on) the (.+?) in an effective and timely manner,? while improving (.+)$/iu);
 if(purpose){
  const target=maintenanceObject(purpose[1]);
  const effects=purpose[2].toLowerCase().split(' and ').map(x=>improvement.get(x));
  if(target&&effects.length<=2&&effects.every(Boolean)&&new Set(effects).size===effects.length)
   return '有效且及時地完成'+(/^[A-Z0-9]/u.test(target)?' ':'')+target+'的預防保養，同時改善'+effects.join('與')+'。';
  return null;
 }
 const usage=text.match(/^(?:first clean|initial cleaning) may require (?:the use of )?more (?:products|cleaning supplies) due to the current condition of the (.+)$/iu);
 if(usage){
  const target=maintenanceObject(usage[1]);
  if(target)return '視'+(/^[A-Z0-9]/u.test(target)?' ':'')+target+'目前的狀況，初次清潔可能需要用更多清潔耗材。';
 }
 return null;
}
