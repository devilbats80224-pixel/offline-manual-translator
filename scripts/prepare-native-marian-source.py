#!/usr/bin/env python3
"""Recreate the pinned public source-only native SPM adapter asset.

Requires local, already-authorized copies of the upstream source.spm and
vocab.json; no network and no model weights. sentencepiece protobuf is used
only for this offline maintainer operation, never at browser/build startup.
"""
import argparse, base64, hashlib, json, pathlib
from sentencepiece import sentencepiece_model_pb2 as pb
ap=argparse.ArgumentParser()
ap.add_argument('source_spm',type=pathlib.Path)
ap.add_argument('vocab',type=pathlib.Path)
ap.add_argument('--output',type=pathlib.Path,required=True)
a=ap.parse_args()
H=lambda b:hashlib.sha256(b).hexdigest()
compact=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
raw=a.source_spm.read_bytes();vb=a.vocab.read_bytes()
assert H(raw)=='5775ddc9e3ff2fae91554da56468ad35ff56edaba870fea74447bc7234bfdaa8'
assert H(vb)=='f1832ca38f7aa158b9a944ff583e4901e6b37d9d4ad9241f03838e636e9cfb03'
m=pb.ModelProto();m.ParseFromString(raw);n=m.normalizer_spec;v=json.loads(vb)
assert m.trainer_spec.model_type==pb.TrainerSpec.UNIGRAM and n.add_dummy_prefix and n.remove_extra_whitespaces and n.escape_whitespaces and not m.trainer_spec.treat_whitespace_as_suffix
assert len(v)==65001 and v['<unk>']==1 and v['</s>']==0 and v['<pad>']==65000
def score(f):
 return int(f)if float(f).is_integer()else f
d=dict(schema='native-pinned-marian-source-sentencepiece-unigram-v1',spmSHA=H(raw),unifiedVocabSHA=H(vb),normalizerBase64=base64.b64encode(n.precompiled_charsmap).decode(),pieces=[[q.piece,score(q.score),int(q.type)]for q in m.pieces],unkId=v['<unk>'],eosId=v['</s>'],normalizerFlags={'addDummyPrefix':n.add_dummy_prefix,'removeExtraWhitespaces':n.remove_extra_whitespaces,'escapeWhitespaces':n.escape_whitespaces},sharedVocabIDHash=H(compact(sorted(v.items(),key=lambda q:q[1])).encode()),vocabSize=len(v),version='opus-mt-en-zh-pinned-native-65001-v1',padId=v['<pad>'])
out=compact(d).encode()
assert H(out)=='638a298b9faf7182bc8c0960c236285740316656dd0b3b6aa34725da544b1f02','generated source adapter differs from pinned artifact'
a.output.write_bytes(out)
print(H(out),len(out))
