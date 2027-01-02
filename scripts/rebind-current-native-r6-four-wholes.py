"""Source-approved effective whole target alignment, using the installed native
encoder and exact pinned vocabularies. Only one R5 action changes; no weights,
raw original files, page frame, network, build, publication or new corpus."""
import copy,hashlib,json,pathlib,subprocess,sys,unicodedata
import sentencepiece as sp
root=pathlib.Path(__file__).resolve().parents[1]
old,manifest_path,sv,tv,encoder,out=map(pathlib.Path,sys.argv[1:7])
H=lambda x:hashlib.sha256(x).hexdigest()
read=lambda p:json.loads(p.read_bytes())
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).encode()
norm=lambda x:' '.join(unicodedata.normalize('NFKC',x).split())
def need(x,msg):
 if not x:raise ValueError(msg)
manifest=read(manifest_path);prior=read(old);idx=copy.deepcopy(prior)
need(manifest['releaseTag']=='trained-native-zh-hant-semiconductor-20270102-r5' and H(old.read_bytes())=='8b757fa1e33b47cb8dcab0317c4847facf2840c4b9f3fad79d47f0c02d3136ff','exact prior R5 index')
for name,path in [('mozilla-native-index',old),('mozilla-srcvocab',sv),('mozilla-trgvocab',tv)]:
 p=manifest['assets'][name];need(path.stat().st_size==p['bytes'] and H(path.read_bytes())==p['sha256'],'exact '+name)
need(sp.__version__=='0.2.3','existing tokenizer')
def encode(path,text):
 proc=sp.SentencePieceProcessor(model_file=str(path))
 p=subprocess.run([str(encoder),str(path)],input=text+'\n',text=True,capture_output=True,check=True);ids=[int(x) for x in p.stdout.split()]
 need(ids and ids[-1]==proc.eos_id() and proc.unk_id() not in ids and norm(proc.decode(ids[:-1]))==norm(text),'native token identity and roundtrip')
 return ids[:-1]
pack_path=root/'src/reviewed-accepted-page-associations.json';positive_path=root/'src/positive-approved-semantic-reference-index.json'
need(H(pack_path.read_bytes())==manifest['associationFileSHA'] and H(positive_path.read_bytes())==manifest['positiveIndexSHA'],'unchanged historical approved pack authority')
pack=read(pack_path);technical=read(root/'src/public-technical-phrase-pack.json');sources=read(root/'src/public-draft-result-pack.json')
r=json.loads((root/'src/current-fo20-brand-whole-semantic-revision.mjs').read_text().split('Object.freeze(',1)[1].rsplit(');',1)[0]);receipt=[]
for group,i in [('tel-lithius-8',1431),('asml-cornell-stepper-training-role-v8-9-2',3570),('foamtec-16-role-v8-6-6',615),('foamtec-20-role-v8-6-7',3794)]:
 g=next(x for x in technical if x['group']==group);p=pack['pairs'][i];o=p['origins'][0]
 need(len(p['origins'])==1 and o['kind']=='body-group' and o['edition']==g['edition'] and o['page']==g['page'],'exact whole original scope')
 doc=next(x for x in sources if x['rawSHA']==g['edition']);units=doc['nativeSkeleton'][g['page']-1]['units'];ss=[]
 for row in g['rows']:
  u=units[row['index']];need(u['orig']==u['text'] and H(u['orig'].encode())==row['sourceSHA'] and H(row['target'].encode())==row['targetSHA'],'member exact source/target')
  ss.append(u['orig'])
 source=' '.join(ss);target=''.join(x['target'] for x in g['rows']);need(H(source.encode())==p['sourceSHA'],'whole exact source')
 action=idx['directExactSourceMap'][p['sourceSHA']];oldti=action['nativeTargetTokenIds'];si=encode(sv,source);ti=encode(tv,target)
 need(action['targetRef']['pairOrdinal']==i and action['sourceTokenIds']==si and action['targetSHA']==p['targetSHA'] and action['targetRef']['targetSHA']==p['targetSHA'] and action['sourceEvidenceRefs']==[o],'old native action custody')
 need(not any(a.get('targetRef',{}).get('pairOrdinal')==i for filename in ('additionalCanonicalPairActions','recoveredCanonicalPairActions') for a in idx[filename]),'no competing native alias')
 if i!=3794:
  need(target==p['translation'] and ti==oldti,'current technical group must exactly preserve already approved native action')
 else:
  term=pack['pairs'][94];ms=[pack['pairs'][j] for j in (743,744)]
  need(term['translation']=='豐美國際' and len(term['origins'])==61 and term['targetSHA']==r['approvedTermSHA'] and all(x['targetSHA']==row['targetSHA'] and x['translation']==row['target'] and x['sourceSHA']==row['sourceSHA'] for x,row in zip(ms,g['rows'])) and target==r['translation'] and H(target.encode())==r['targetSHA'] and r['priorTargetSHA']==p['targetSHA'] and r['priorEvidenceSHA']==o['evidenceSHA'] and ti!=oldti,'verified brand whole source correction')
  need(H(J(['accepted-native-source-semantic-correction-v1',o['edition'],o['page'],o['kind'],p['sourceSHA'],p['targetSHA'],r['targetSHA'],o['evidenceSHA'],r['role']]))==r['evidenceSHA'],'exact source correction evidence')
  action['kind']='approved-scoped-source';action['nativeTargetTokenIds']=ti;action['targetSHA']=r['targetSHA'];action['targetRef']['targetSHA']=r['targetSHA'];action['targetRef']['scopeRequired']=True;action['sourceEvidenceRefs']=[{**o,'evidenceSHA':r['evidenceSHA']}]
  au=idx['effectiveCanonicalAuthority'];need(i not in au['sourceScopeRequiredOrdinals'] and p['targetSHA'] not in au['retiredSemanticTargetHashes'],'no prior effective retirement')
  au['sourceScopeRequiredOrdinals']=sorted(au['sourceScopeRequiredOrdinals']+[i]);au['retiredSemanticTargetHashes'].append(p['targetSHA'])
 receipt.append({'group':group,'pairOrdinal':i,'edition':g['edition'],'page':g['page'],'sourceSHA':p['sourceSHA'],'priorTargetSHA':p['targetSHA'],'currentTargetSHA':H(target.encode()),'memberOrdinals':[x['index'] for x in g['rows']],'memberSourceSHA':[x['sourceSHA'] for x in g['rows']],'memberTargetSHA':[x['targetSHA'] for x in g['rows']],'nativeSourceTokenSHA':H(J(si)),'nativeTargetTokenSHA':H(J(ti)),'nativeRoundtrip':True,'nativeActionChanged':i==3794})
restored=copy.deepcopy(idx);restored['directExactSourceMap'][r['sourceSHA']]=prior['directExactSourceMap'][r['sourceSHA']]
restored['effectiveCanonicalAuthority']=prior['effectiveCanonicalAuthority']
need(restored==prior,'unrelated native fields changed')
raw=J(idx);name='mozilla-native-index-r6.json';candidate=copy.deepcopy(manifest);candidate['releaseTag']='trained-native-zh-hant-semiconductor-20270102-r6';candidate['assets']['mozilla-native-index']={'file':name,'bytes':len(raw),'sha256':H(raw)}
out.mkdir(parents=True,exist_ok=True)
proof={'priorIndexSHA':H(old.read_bytes()),'candidateIndexSHA':H(raw),'candidateBytes':len(raw),'sourceApprovedWholeGroups':len(receipt),'onlyChangedNativePairOrdinal':3794,'oldSemanticActionRetired':r['priorTargetSHA'],'allOtherNativeFieldsUnchanged':True,'modelWeightsChanged':False,'releasePublished':False,'nativeEncoderSHA':H(encoder.read_bytes()),'tokenizerVersion':sp.__version__,'changes':receipt}
for filename,data in [(name,raw),('candidate-release-manifest.json',json.dumps(candidate,ensure_ascii=False,indent=2).encode()+b'\n'),('exact-four-native-whole-rebind-receipt.json',json.dumps(proof,ensure_ascii=False,indent=2).encode()+b'\n')]:
 with (out/filename).open('xb') as f:f.write(data)
print(json.dumps(proof,ensure_ascii=False))
