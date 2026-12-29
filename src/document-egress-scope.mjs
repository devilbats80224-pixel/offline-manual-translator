const restrictDocument=/\b(?:confidential|proprietary|restricted|internal use only|do not (?:distribute|share|disclose)|trade secret|non[- ]disclosure|nda|personal (?:data|information)|export controlled|security classification)\b|機密|內部限閱|僅供內部|禁止外傳|不得外傳|敏感個資|個人資料|受管制/uim;
export const textDisallowsEgress=text=>typeof text!=='string'||restrictDocument.test(text);
export function documentDisallowsEgress(job){
 if(typeof job?.file?.name!=='string'||restrictDocument.test(job.file.name.replace(/[_-]/gu,' ')))return true;
 for(const section of job.doc?.sections??[])
  for(const unit of section.units??[])
   if(typeof unit.text!=='string'||restrictDocument.test(unit.text))return true;
 return false;
}
