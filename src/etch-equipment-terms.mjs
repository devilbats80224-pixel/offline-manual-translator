import accepted from './reviewed-accepted-page-associations.json' with {type:'json'};
import {boundedSourceSHA256 as sha} from './bounded-source-sha.mjs';
// This exact independently approved native procedure uses 蝕刻機台.
// Do not generalize its alternate wording to another source, target, or
// equipment name; recheck the active exact association origin.
const exactFo01EtchAlias=Object.freeze({edition:'4431086f75505db82509604209c2d959cff6cc6fc897aa3b67170e91cb85fc61',page:2,sourceSHA:'ccc21111e1bca287a36a5eaef4edf24b6969b3204d35a10d11dfe6bd961b47a8',targetSHA:'df2ada4bc45209269d1c347c96b3db035dbb657db2125efe60158f70e503444c',evidenceSHA:'9e2a1f15b3e27c6ee3e5621ef0b85d8637061d8d68d795548dec0b2ddf7c5fd5'});
// Locked equipment senses, used only for complete semiconductor process phrases.
// A standalone “tool” may still mean a hand tool in the same manual.
const equipmentTerms = new Map();
for (const [english, zh] of [
  ['', ''], ['metal ', '金屬'], ['oxide ', '氧化物'],
  ['plasma ', '電漿'], ['dry ', '乾式'], ['wet ', '濕式'],
]) {
  for (const form of ['etch', 'etching']) {
    for (const noun of ['tool', 'tools', 'equipment', 'machine', 'machines']) {
      equipmentTerms.set(english + form + ' ' + noun, zh + '蝕刻設備');
    }
  }
  for (const noun of ['etcher', 'etchers']) equipmentTerms.set(english + noun, zh + '蝕刻機');
}

export function approvedEtchEquipmentTerm(phrase) {
  return equipmentTerms.get(phrase.toLowerCase().replace(/\s+/gu, ' '));
}

const alias = /\b(?:(?:metal|oxide|plasma|dry|wet)\s+)?(?:etch(?:ing)?\s+(?:tools?|equipment|machines?)|etchers?)\b/giu;

export function withEtchEquipmentTerms(source, terms) {
  const matches = [...source.matchAll(alias)];
  if (!matches.length) return terms;
  const next = new Map(terms);
  for (const [phrase] of matches)
    next.set(phrase.toLowerCase(), approvedEtchEquipmentTerm(phrase));
  return next;
}

export function readApprovedEtchCaption(source) {
  if (!/^LAM\s+METAL\s+ETCHER\s*\(\*{0,2}THIS\s+TECHNIQUE\s+IS\s+A\s+SIMILAR\s+METHOD\s+USED\s+FOR\s+OTHER\s+ETCH\s+TOOLS\)$/iu.test(source.trim())) return null;
  return 'LAM 金屬蝕刻機（其他蝕刻設備也有類似的清潔做法）。';
}

export function acceptsApprovedEtchText(source, candidate) {
  const expected = [...source.matchAll(alias)].map(([phrase]) => approvedEtchEquipmentTerm(phrase));
  if (!expected.length) return true;
  if (typeof candidate !== 'string') return false;
  const exact=exactFo01EtchAlias;
  if(candidate.includes('蝕刻機台')&&sha(source)===exact.sourceSHA&&sha(candidate)===exact.targetSHA&&accepted.pairs.some(p=>p.sourceSHA===exact.sourceSHA&&p.targetSHA===exact.targetSHA&&p.translation===candidate&&p.origins.some(o=>o.edition===exact.edition&&o.page===exact.page&&o.kind==='body'&&o.evidenceSHA===exact.evidenceSHA)))return true;
  const groups = new Map();
  for (const term of expected) groups.set(term, (groups.get(term) ?? 0) + 1);
  // Do not count the suffix of a longer approved term for a second source noun.
  let rest = candidate;
  for (const [term, count] of [...groups].sort(([a], [b]) => b.length - a.length)) {
    for (let i = 0; i < count; i++) {
      const at = rest.indexOf(term);
      if (at < 0) return false;
      rest = rest.slice(0, at) + '|' + rest.slice(at + term.length);
    }
  }
  return true;
}
