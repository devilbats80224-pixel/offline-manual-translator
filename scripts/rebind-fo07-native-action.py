"""Regenerate only the source-qualified Fo07 Step27 native action.

Run with the existing approved SentencePiece environment and native encoder:
python scripts/rebind-fo07-native-action.py OLD_INDEX SRC_VOCAB TGT_VOCAB NATIVE_ENCODER OUTPUT_DIRECTORY [PRIOR_R4_MANIFEST]

Produces a candidate index and manifest/receipt in an isolated directory.
No model weights, original pages, frames, networks or release are touched.
"""
import copy, hashlib, json, pathlib, subprocess, sys, unicodedata
import sentencepiece as sp
root = pathlib.Path(__file__).resolve().parents[1]
old_path, source_vocab, target_vocab, encoder, output = map(pathlib.Path, sys.argv[1:6])
H = lambda x: hashlib.sha256(x).hexdigest()
read = lambda p: json.loads(p.read_bytes())
norm = lambda s: ' '.join(unicodedata.normalize('NFKC', s).split())
def need(value, msg):
    if not value: raise ValueError(msg)
manifest = read(pathlib.Path(sys.argv[6]) if len(sys.argv)>6 else root/'src/trained-mozilla-public-release-assets.json')
need(manifest['releaseTag']=='trained-native-zh-hant-semiconductor-20270102-r4','exact historic R4 manifest required')
old_bytes = old_path.read_bytes()
for name,path in [('mozilla-native-index',old_path),('mozilla-srcvocab',source_vocab),('mozilla-trgvocab',target_vocab)]:
    raw=path.read_bytes();pin=manifest['assets'][name]
    need(len(raw)==pin['bytes'] and H(raw)==pin['sha256'],name+' pin mismatch')
index=json.loads(old_bytes);prior=copy.deepcopy(index)
pair=1664;source_sha='23fd705674eb206a7fd8c251bf06a1b10ab1df51a5df55affc123ef5f027f62e'
old_sha='11ecf733f4260d48774681e0b39a45d42c0692a7ff35a9cbd9dd9bea71b33bc1'
new_sha='63d95dbbac4022075a1574558d9b6917207276e26443d9d9b22983177de1d002'
edition='47ebfb3224f0748255fbe6187fd5daa26be55b5535c892d8fcaee0adb8b9abef'
old_evidence='243db9162836b8addd119925d74847fdcf7f78c4130522f1fb862648c4aaf216'
evidence='8176c891a2b92c7f5b6ebb57eac7b257fe7f0a67a35cead658f2b5cd7ad4f0b9'
technical=next(g for g in read(root/'src/public-technical-phrase-pack.json') if g['group']=='fo07-p16-step27')
proof=read(root/'src/public-retained-searchable-fo07-six-source-proof.json')
group=next(g for g in next(p for p in proof['pages'] if p['page']==16)['groups'] if g['ordinals']==[4])
source=group['source'];target=technical['rows'][0]['target']
need(technical['edition']==proof['edition']==edition and technical['page']==16 and technical['rows'][0]['index']==4 and technical['rows'][0]['sourceSHA']==source_sha and technical['rows'][0]['targetSHA']==new_sha,'source proof mismatch')
need(H(source.encode())==source_sha and H(target.encode())==new_sha and source.count('MiraWIPE®')==target.count('MiraWIPE®')==2,'incorrect printed trademark census')
def native_ids(vocab, text):
    proc=sp.SentencePieceProcessor(model_file=str(vocab))
    result=subprocess.run([str(encoder),str(vocab)],input=text+'\n',text=True,capture_output=True,check=True)
    ids=[int(x) for x in result.stdout.split()]
    need(ids[-1]==proc.eos_id() and proc.unk_id() not in ids and norm(proc.decode(ids[:-1]))==norm(text),'native tokenizer/roundtrip mismatch')
    return ids[:-1]
source_ids=native_ids(source_vocab,source);target_ids=native_ids(target_vocab,target)
entries=[(k,e) for k,e in index['directExactSourceMap'].items() if e.get('targetRef',{}).get('pairOrdinal')==pair]
need(len(entries)==1 and entries[0][0]==source_sha,'unexpected native direct alias')
need(not any(e.get('targetRef',{}).get('pairOrdinal')==pair for n in ['additionalCanonicalPairActions','recoveredCanonicalPairActions'] for e in index.get(n,[])) and not any(e.get('pairOrdinal')==pair for e in index.get('canonicalOriginExtensions',[])),'unexpected native action alias')
action=entries[0][1];origin={'edition':edition,'page':16,'kind':'body','evidenceSHA':old_evidence}
need(action['baseSourceSHA']==source_sha and action['sourceTokenIds']==source_ids and action['targetSHA']==old_sha and action['targetRef']['targetSHA']==old_sha and action['sourceEvidenceRefs']==[origin],'prior exact action mismatch')
old_target_ids=action['nativeTargetTokenIds']
action['kind']='approved-scoped-source';action['nativeTargetTokenIds']=target_ids;action['targetSHA']=new_sha;action['targetRef']['targetSHA']=new_sha;action['targetRef']['scopeRequired']=True;action['sourceEvidenceRefs']=[{**origin,'evidenceSHA':evidence}]
authority=index['effectiveCanonicalAuthority']
need(pair not in authority['sourceScopeRequiredOrdinals'] and old_sha not in authority['retiredSemanticTargetHashes'],'prior existing retirement mismatch')
authority['sourceScopeRequiredOrdinals']=sorted([*authority['sourceScopeRequiredOrdinals'],pair]);authority['retiredSemanticTargetHashes']=[*authority['retiredSemanticTargetHashes'],old_sha]
# Mechanical structural diff: only one action and two explicitly changed control
# arrays. No other native action, origin, vocabulary, weight or count changes.
restored=copy.deepcopy(index);restored['directExactSourceMap'][source_sha]=prior['directExactSourceMap'][source_sha]
for k in ['sourceScopeRequiredOrdinals','retiredSemanticTargetHashes']:restored['effectiveCanonicalAuthority'][k]=prior['effectiveCanonicalAuthority'][k]
need(restored==prior and old_target_ids!=target_ids,'unrelated native index change')
raw=json.dumps(index,ensure_ascii=False,separators=(',',':')).encode()
output.mkdir(parents=True,exist_ok=True)
name='mozilla-native-index-r5.json'
candidate={**manifest,'releaseTag':'trained-native-zh-hant-semiconductor-20270102-r5'}
candidate['assets']=copy.deepcopy(manifest['assets']);candidate['assets']['mozilla-native-index']={'file':name,'bytes':len(raw),'sha256':H(raw)}
receipt={'sourceSHA':source_sha,'pairOrdinal':pair,'oldTargetSHA':old_sha,'targetSHA':new_sha,'priorIndexSHA':H(old_bytes),'candidateIndexSHA':H(raw),'candidateBytes':len(raw),'sourceTokenIds':source_ids,'priorTargetTokenIdsOmitted':True,'targetTokenIds':target_ids,'currentOrigin':action['sourceEvidenceRefs'][0],'allOtherIndexFieldsUnchanged':True,'modelWeightsChanged':False,'releasePublished':False}
for filename,data in [(name,raw),('candidate-release-manifest.json',(json.dumps(candidate,ensure_ascii=False,indent=2)+'\n').encode()),('exact-native-rebind-receipt.json',(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n').encode())]:
    with (output/filename).open('xb') as f:f.write(data)
print(json.dumps(receipt,ensure_ascii=False))
