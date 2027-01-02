// Public reference data only. A record keeps the locality and kind of evidence,
// so a descriptive translation or another jurisdiction's name is not mistaken for a Taiwanese name.
const entry=x=>Object.freeze(x);
export const semiconductorNames=Object.freeze([
 entry({
  english:'Foamtec International Co., Ltd.', chinese:'豐美泰克國際有限公司',
  shortEnglish:'Foamtec International',shortChinese:'豐美泰克國際',displayChinese:'豐美國際',
  evidence:'台灣 ULTRASOLV 商標資料（00829274）所列商標權人名稱',
  url:'https://www.findcompany.com.tw/trademark/00829274_086064626',
 }),
 entry({
  english:'Wilshire Contamination Control Division',chinese:'Wilshire 污染管制部',
  evidence:'原廠公布的部門英文全名；中文是部門職能翻譯，保留 Wilshire 專名',
  url:'https://www.foamtecintlwcc.com/our-history/',
 }),
]);
export const [foamtecName,wilshireName]=semiconductorNames;
export const semiconductorNameGlossary=semiconductorNames.flatMap(row=>[
 row.english+' = '+row.chinese,...(row.shortEnglish?[row.shortEnglish+' = '+(row.displayChinese??row.shortChinese)]:[]),
]).join('\n');
