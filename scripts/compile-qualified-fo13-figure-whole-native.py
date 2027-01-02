#!/usr/bin/env python3
"""Stage one independently qualified Fo13p3 whole-source native action; no publish or weights."""
import argparse, base64, copy, hashlib, json, pathlib, subprocess, unicodedata
import sentencepiece as sp

H = lambda b: hashlib.sha256(b).hexdigest()
J = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':')).encode()
R = lambda p: json.loads(p.read_bytes())
norm = lambda x: ' '.join(unicodedata.normalize('NFKC', x).split())
EDITION = 'fb13fa4bc3db01823fa9c11b8425efb7b217bf77f2fb5c4f4c368acbede93899'
SOURCE_SHA = 'b77478a84a64cd148e06b4746d7ba73e232779d411b92385c94c2f332e061110'
TARGET_SHA = '18965ccaf4f41484d1596c5b14352f807278bdeb168bed624ff0cfe502a42fa1'
FRAGMENTS = ['78b314340e73de7d7cb40e0574cbc92f2f748da15ee76a11ec8bc0a242f3bea5','12d6b664a15bbdae312f4bd957f60b7a846738b487838cd0208aa34e2a7a6f95']
LABEL_SOURCE = '3dd432d31bc41886cde56bedf5acdc522b7691331ce5dd3955d01fa5664610a9'
LABEL_TARGET = '10b8ee495be80f16460a3207640a45ab0ba37fcdbb1406f07a9ad00a60e9cf11'
OLD_LABEL_TARGET = '2ed191e4250ea5e6995f8649ae9db6029e67afe72782a02f4537bcf021730b61'
R13_INDEX = 'd3a7c51a15b110ca5536d9dadfe7a753b05621adce0f347b1de75ed4266147bb'
R13_ASSOC = '401f09a400a7775581874a4fa9150c36613c961a5233247802a6e43fe55b071a'
R13_POS = 'ad7a2a5d8348e92ea76a03f0f788227a0aa9dee3d1bdf60b5d0c317056ce6e90'

def req(ok, message):
    if not ok:
        raise ValueError(message)

def write(path, value, newline=True):
    with path.open('xb') as f:
        f.write(J(value) + (b'\n' if newline else b''))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for k in ['r13','source-root','model-cache','encoder','output']:
        parser.add_argument('--'+k, required=True, type=pathlib.Path)
    a=parser.parse_args(); d=a.r13; root=a.source_root; out=a.output
    req(not out.exists(), 'output exists; never overwrite a reviewed candidate')
    manifest=R(d/'candidate-release-manifest.json')
    index_file=d/'mozilla-native-index-r13.json'; assoc_file=d/'reviewed-accepted-page-associations.json'; pos_file=d/'positive-approved-semantic-reference-index.json'
    req(H(index_file.read_bytes())==R13_INDEX==manifest['assets']['mozilla-native-index']['sha256'],'exact immutable R13 native index')
    req(H(assoc_file.read_bytes())==R13_ASSOC==manifest['associationFileSHA']==H((root/'src/reviewed-accepted-page-associations.json').read_bytes()),'exact canonical association authority')
    req(H(pos_file.read_bytes())==R13_POS==manifest['positiveIndexSHA']==H((root/'src/positive-approved-semantic-reference-index.json').read_bytes()),'exact positive authority')
    index=R(index_file); pack=R(assoc_file); pos=R(pos_file); groups=R(d/'approved-native-group-source-extent.json')
    req(groups['associationFileSHA']==R13_ASSOC and groups['positiveIndexSHA']==R13_POS,'exact group authority')
    prior=copy.deepcopy(index); prior_pack=copy.deepcopy(pack); prior_groups=copy.deepcopy(groups)
    bits=bytearray(base64.b64decode(pos['eligibleBits'])); eligible=lambda n:bits[n//8] & (1<<(n%8))
    req([pack['pairs'][n]['sourceSHA'] for n in [434,435]]==FRAGMENTS and all(not eligible(n) for n in [434,435,437]),'obsolete partial/label rows remain retired')
    req(pack['pairs'][437]['sourceSHA']==LABEL_SOURCE and pack['pairs'][437]['targetSHA']==OLD_LABEL_TARGET and pack['pairs'][3847]['sourceSHA']==LABEL_SOURCE and pack['pairs'][3847]['targetSHA']==LABEL_TARGET and eligible(3847),'correct current label choice only')
    req(all(x in index['effectiveCanonicalAuthority']['retiredOrPendingSourceHashes'] for x in FRAGMENTS),'native old fragments cannot fall through')
    doc=next(x for x in R(root/'src/public-draft-result-pack.json') if x['id']=='foamtec-13')
    req(doc['rawSHA']==EDITION,'Fo13 exact source edition')
    units=doc['nativeSkeleton'][2]['units']; body=doc['body'][2]; members=[11,12]
    source=' '.join(units[n]['orig'] for n in members)
    req(H(source.encode())==SOURCE_SHA and [H(units[n]['orig'].encode()) for n in members]==FRAGMENTS and all(units[n]['orig']==units[n]['text']==body['lines'][n] for n in members),'exact original current contiguous member identity')
    req(not any(x['sourceSHA']==SOURCE_SHA for x in pack['pairs']),'new whole source has no prior canonical pair')
    req(not any(x['edition']==EDITION and x['page']==3 and x['sourceSHA']==SOURCE_SHA for x in groups['rows']),'new whole source not already installed')
    qualified_file=d/'qualified-378-selected-p3-receipt.json'; q=R(qualified_file)
    capture_dir=d/'actual-foamtec-13'; capture_file=capture_dir/'receipt.json'; c=R(capture_file); page=c['observedPageEvidence']['3']
    saved=capture_dir/'foamtec-13-p3-actual-normal-save.pdf'; reopen_file=capture_dir/'foamtec-13-save-p3-p3-reopened-text.json'; reopened=R(reopen_file)
    req(q['qualifiedScope']=='foamtec-13:3' and q['sourceSHA']==EDITION and q['visualReviewed'] and q['independentEmbeddedRGBExact'] and q['newQualified']==378 and q['noOutbound'] and q['browserClosed'],'independently qualified exact current page')
    req(H(capture_file.read_bytes())==q['receiptSHA'] and c['sourceSHA']==EDITION and c['packageSHA']==q['packageSHA'] and c['browserClosed'] and not c['outbound'],'qualified actual receipt binding')
    req(H(saved.read_bytes())==q['pdfSHA']==reopened['pdfSHA'] and reopened['sourceSHA']==EDITION and reopened['page']==3 and c['pages']['3']['afterSHA']==q['mountedFrameSHA'],'same mounted and independently reopened actual artifact')
    req(page['rendered'] and not page['partial'] and all(n in page['bodyPlaced'] and n in page['bodySearchCovered'] and n in page['bodySourceSearchCovered'] and n not in page['bodyUnresolved']+page['bodyPlacementMissing']+page['bodyReadingHeld'] for n in members) and not page['imageUnresolved'] and not page['imagePlacementMissing'] and not page['imageReviewHeld'],'both physical source members committed and searchable')
    target_items=[(n,x) for n,x in enumerate(reopened['items']) if H(x['str'].encode())==TARGET_SHA]
    req(len(target_items)==1 and target_items[0][1]['width']>0 and target_items[0][1]['height']>0 and ' '.join(target_items[0][1]['str'].split()) in ' '.join(reopened['text'].split()),'exact current independent reopened whole target visible/searchable once')
    target=target_items[0][1]['str'];req(H(target.encode())==TARGET_SHA and target==body['result'][11],'approved full target matches actual visual/search text, not historical fragment authority')
    proof={'schema':'qualified-current-fo13-whole-source-native-v1','id':doc['id'],'edition':EDITION,'page':3,'kind':'body-group','memberOrdinals':members,'memberSourceSHA':FRAGMENTS,'sourceSHA':SOURCE_SHA,'targetSHA':TARGET_SHA,'nativeMemberRosterSHA':H(J([units[n] for n in members])),'nativePageRosterSHA':H(J(units)),'qualificationSHA':H(qualified_file.read_bytes()),'actualReceiptSHA':q['receiptSHA'],'actualPackageSHA':q['packageSHA'],'mountedFrameSHA':q['mountedFrameSHA'],'actualSavePDFSHA':q['pdfSHA'],'independentReopenedTextSHA':H(reopen_file.read_bytes()),'independentTargetItemSHA':H(J(target_items[0][1])),'sourceOnly':True,'semanticOnly':True,'paintAuthority':False,'saveAuthority':False,'automaticStore':False}
    evidence=H(J(proof));origin={'edition':EDITION,'page':3,'kind':'body-group','evidenceSHA':evidence}
    n=len(pack['pairs']);pack['pairs'].append({'sourceSHA':SOURCE_SHA,'targetSHA':TARGET_SHA,'translation':target,'origins':[origin]})
    canonical=H(norm(source).lower().encode());req(canonical not in pos['canonicalRefs'] and canonical not in pos['scopeRequired'],'new normalized source must be strictly scope-bound')
    while len(bits)<(len(pack['pairs'])+7)//8:bits.append(0)
    bits[n//8]|=1<<(n%8);pos['eligibleBits']=base64.b64encode(bits).decode();pos['pairCount']=len(pack['pairs']);pos['scopeRequired'].append(canonical)
    def encode(vocab,text):
        path=a.model_cache/('mozilla-'+vocab+'vocab.bin');record=manifest['assets']['mozilla-'+vocab+'vocab']
        req(path.stat().st_size==record['bytes'] and H(path.read_bytes())==record['sha256'],'immutable actual tokenizer')
        processor=sp.SentencePieceProcessor(model_file=str(path));x=norm(text)
        ids=[int(t) for t in subprocess.check_output([str(a.encoder),str(path)],input=x+'\n',text=True).split()]
        req(ids[-1]==processor.eos_id() and processor.unk_id() not in ids and processor.decode(ids[:-1])==x,'exact actual native tokenizer roundtrip')
        return ids[:-1]
    si,ti=encode('src',source),encode('trg',target)
    action={'kind':'approved-scoped-source','ordinal':n,'sourceTokenIds':si,'nativeTargetTokenIds':ti,'baseSourceSHA':SOURCE_SHA,'baseSourceTokenIds':si,'targetSHA':TARGET_SHA,'targetRef':{'kind':'pair','pairOrdinal':n,'sourceSHA':SOURCE_SHA,'targetSHA':TARGET_SHA,'scopeRequired':True},'sourceEvidenceRefs':[origin],'glossaryProfiles':[]}
    index['additionalCanonicalPairActions'].append(action);auth=index['effectiveCanonicalAuthority'];auth['eligiblePairs']+=1;auth['usablePairs']+=1;auth['newNativePairPathCount']+=1;auth['sourceScopeRequiredOrdinals'].append(n)
    extent={'edition':EDITION,'page':3,'sourceSHA':SOURCE_SHA,'targetSHA':TARGET_SHA,'evidenceSHA':evidence,'characters':len(source.encode('utf-16-le'))//2};groups['rows'].append(extent)
    req(pack['pairs'][:-1]==prior_pack['pairs'] and pack['seeds']==prior_pack['seeds'] and index['additionalCanonicalPairActions'][:-1]==prior['additionalCanonicalPairActions'] and groups['rows'][:-1]==prior_groups['rows'] and index['directExactSourceMap']==prior['directExactSourceMap'],'do not alter historical or existing approved scope')
    pos['associationFileSHA']=H(J(pack)+b'\n');groups['associationFileSHA']=pos['associationFileSHA'];groups['positiveIndexSHA']=H(J(pos)+b'\n');auth['associationFileSHA']=groups['associationFileSHA'];auth['positiveIndexSHA']=groups['positiveIndexSHA']
    data=J(index)
    delta={'schema':'qualified-fo13-whole-native-action-delta-v1','proof':proof,'evidenceSHA':evidence,'priorNativeIndexSHA':R13_INDEX,'priorAssociationSHA':R13_ASSOC,'priorPositiveSHA':R13_POS,'pairOrdinal':n,'pair':pack['pairs'][n],'positiveScopeRequiredSHA':canonical,'groupExtent':extent,'nativeAction':action,'nativeSourceTokenSHA':H(J(si)),'nativeTargetTokenSHA':H(J(ti)),'immutablePriorWeights':manifest['weightSource'],'stagedNativeIndexSHA':H(data),'stagedAssociationSHA':pos['associationFileSHA'],'stagedPositiveSHA':groups['positiveIndexSHA'],'source':source,'target':target,'published':False}
    out.mkdir(parents=False)
    for file,val in [('reviewed-accepted-page-associations.json',pack),('positive-approved-semantic-reference-index.json',pos),('approved-native-group-source-extent.json',groups),('qualified-fo13-whole-native-action-delta.json',delta)]:write(out/file,val)
    write(out/'mozilla-native-index-fo13-whole-draft.json',index,False)
    print(json.dumps({'pairOrdinal':n,'sourceSHA':SOURCE_SHA,'targetSHA':TARGET_SHA,'evidenceSHA':evidence,'nativeSourceTokenSHA':delta['nativeSourceTokenSHA'],'nativeTargetTokenSHA':delta['nativeTargetTokenSHA'],'stagedNativeIndexSHA':H(data),'eligiblePairs':auth['eligiblePairs'],'usablePairs':auth['usablePairs'],'published':False}))
if __name__=='__main__':main()
