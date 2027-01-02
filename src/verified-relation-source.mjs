// Source admission is not translation approval. It decides whether a
// complete source phrase is eligible for the existing independent
// source/context/target verifier and exact verified-memory transaction.
// There is no source length, English word-count or sentence punctuation
// requirement. Bare untyped labels are not generic complete relations;
// exact source-role label/occurrence verifiers remain separate.
import {printedLiteralPolicy} from './printed-literal-policy.mjs';
const sensitive=/\b(?:password|passcode|api[- ]?key|secret token|private key|username|login credentials)\b|https?:\/\/|www\./iu;
const structural=/^(?:a|an|the|and|or|of|to|for|at|in|on|by|as|with|from|into|is|are|was|were|be|but|if|when|then|than|not|no|it|this|that|these|those|which|where|who|while|because|until|before|after)$/iu;
const unfinishedDeterminerOrConjunction=/\b(?:an|the|and|or)\s*[.!?;,:]?$/iu;
export function completeVerifiedRelationSource(source){
 try{
  if(typeof source!=='string'||!source.trim()||/[\ufffd\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(source)||sensitive.test(source)||printedLiteralPolicy(source).preserve)return false;
  const text=source.trim(),words=text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/gu)??[];
  if(!words.some(w=>!structural.test(w))||unfinishedDeterminerOrConjunction.test(text)||/\ba\s*[.!?;,:]?$/u.test(text))return false;
  // A bare lexical label/identifier must resolve its independent native
  // source role, never become a general-purpose contextual sentence.
  // A verb/object, statement, or descriptive phrase is eligible for the
  // subsequent actual deterministic semantic verifier, regardless of
  // punctuation, multiline shape or length.
  return !/^[A-Za-z]+(?:['’-][A-Za-z]+)*[.!?;,:]?$/u.test(text);
 }catch{return false;}
}
