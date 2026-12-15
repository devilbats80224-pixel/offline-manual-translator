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
export function readMaintenanceHeading(raw){
 if(/^LAM 9600 METAL ETCH$/iu.test(raw.normalize('NFKC').trim().replace(/\s+/gu,' ')))return 'Lam 9600 金屬蝕刻';
 const lam=lam9600MetalHeading(raw);
 if(lam)return 'Lam 9600 金屬蝕刻'+(lam[1]?'深度清潔保養流程':'預防保養流程')+(lam[2]?'（續）':'')+(lam[3]?'：':'');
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
 if(id)return 'AMAT '+id[1]+' mm 高密度電漿（HDP）腔室';
 if(/^HDP chamber$/iu.test(source))return '高密度電漿（HDP）腔室';
 return areas.get(source.toLowerCase())??null;
}
const improvement=new Map([
 ['tool recovery','機台復機狀況'],['particle performance','微粒表現'],
]);
export function readMaintenanceRationale(raw){
 const text=raw.normalize('NFKC').trim().replace(/\s+/gu,' ').replace(/\.$/u,'');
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
