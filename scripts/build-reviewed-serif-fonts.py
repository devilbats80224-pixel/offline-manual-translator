#!/usr/bin/env python3
"""Reproduce only the two approved, public reviewed Serif assets.

Input the existing independently authenticated Ubuntu .deb and pinned
official pure-Python FontTools wheel; no network, installation, model or PDF.
The output is verified against committed compact bytes, not overwritten.
"""
import hashlib, io, json, pathlib, sys, tempfile, zipfile, importlib.util
ROOT=pathlib.Path(__file__).resolve().parent.parent
H=lambda b:hashlib.sha256(b).hexdigest()
manifest=json.loads((ROOT/'src/native-reviewed-serif-fonts.json').read_text())
def main():
 if len(sys.argv)!=4:raise SystemExit('usage: build-reviewed-serif-fonts.py SIGNED_DEB PINNED_WHEEL EXISTING_SCRATCH')
 package,wheel,scratch=map(pathlib.Path,sys.argv[1:]);scratch=scratch.resolve(strict=True)
 if wheel.is_symlink() or wheel.stat().st_size!=1148996 or H(wheel.read_bytes())!=manifest['compilerWheelSHA']:raise ValueError('compiler custody')
 p=ROOT/'test/signed-noto-tc-face.py';spec=importlib.util.spec_from_file_location('signed_face',p);signed=importlib.util.module_from_spec(spec);spec.loader.exec_module(signed)
 registry=(ROOT/'src/reviewed-complete-native-source-groups.json').read_bytes()
 if H(registry)!=manifest['registrySHA']:raise ValueError('reviewed Serif registry changed; explicit regeneration required')
 groups=[g for p in json.loads(registry)['pages'] for g in p['groups'] if len(g['rows'])>1]
 codes={ord(c) for g in groups for c in g['target']}|{32}
 if len(groups)!=42 or len(codes)!=591 or min(codes)<32:raise ValueError('scope')
 with tempfile.TemporaryDirectory(prefix='reviewed-serif-compiler-',dir=scratch) as d:
  with zipfile.ZipFile(wheel) as z:z.extractall(d)
  sys.path.insert(0,d)
  import fontTools
  from fontTools import subset
  from fontTools.ttLib import TTFont
  from fontTools.pens.recordingPen import RecordingPen
  if fontTools.__version__!='4.61.1':raise ValueError('compiler version')
  def make(full):
   f=TTFont(io.BytesIO(full),recalcTimestamp=False)
   o=subset.Options();o.layout_features=['*'];o.glyph_names=True;o.hinting=True;o.recalc_timestamp=False;o.canonical_order=True;o.name_IDs=['*'];o.name_legacy=True;o.name_languages=['*']
   s=subset.Subsetter(options=o);s.populate(unicodes=codes);s.subset(f)
   style='Bold' if f['OS/2'].usWeightClass==700 else 'Regular';family='Pokadot Reviewed TC Serif';ps='PokadotReviewedTCSerif-'+style
   name=f['name']
   for r in name.names:
    if r.nameID in (1,4,6,16,18,20,21,25):
     val={1:family,4:family+' '+style,6:ps,16:family,18:family+' '+style,20:ps,21:family,25:'PokadotReviewedTCSerif'}[r.nameID];r.string=val.encode(r.getEncoding())
   cff=f['CFF '].cff;cff.fontNames=[ps];top=cff.topDictIndex[0];top.FamilyName=family;top.FullName=family+' '+style
   out=io.BytesIO();f.save(out,reorderTables=True);f.close();return out.getvalue()
  for style,r in manifest['faces'].items():
   tc=signed.package_member(package,style,'Serif')
   if H(tc)!=r['collectionSHA']:raise ValueError('source collection')
   i,full=signed.project_sfnt(tc,style,'Serif')
   if i!=3 or H(full)!=r['originalSHA']:raise ValueError('source face')
   data=make(full)
   if data!=make(full) or len(data)!=r['bytes'] or H(data)!=r['sha'] or data!=(ROOT/('assets/native-reviewed-serif-'+style.lower()+'.otf')).read_bytes():raise ValueError('reproduction')
   a,b=TTFont(io.BytesIO(full)),TTFont(io.BytesIO(data));am,bm=a.getBestCmap(),b.getBestCmap();ag,bg=a.getGlyphSet(),b.getGlyphSet()
   for c in sorted(codes):
    ga,gb=am[c],bm[c];x,y=RecordingPen(),RecordingPen();ag[ga].draw(x);bg[gb].draw(y)
    if x.value!=y.value or a['hmtx'].metrics[ga]!=b['hmtx'].metrics[gb] or a['vmtx'].metrics[ga]!=b['vmtx'].metrics[gb]:raise ValueError('glyph proof')
   a.close();b.close()
   print(json.dumps({'style':style,'sha':H(data),'bytes':len(data),'glyphs':len(codes),'sourceOnly':True,'paintAuthority':False}))
if __name__=='__main__':main()
