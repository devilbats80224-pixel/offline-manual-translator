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
