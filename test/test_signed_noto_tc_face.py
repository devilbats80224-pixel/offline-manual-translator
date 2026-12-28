import importlib.util
import pathlib
import struct
import unittest
spec=importlib.util.spec_from_file_location("signed_noto",pathlib.Path(__file__).with_name("signed-noto-tc-face.py"))
F=importlib.util.module_from_spec(spec);spec.loader.exec_module(F)
def face_names(family,style="Regular"):
 fields=[(1,family),(2,style)]
 encoded=[v.encode("utf-16-be") for _,v in fields]
 base=6+12*len(fields);offset=0;records=[]
 for (k,_),value in zip(fields,encoded):
  records.append(struct.pack(">6H",3,1,0x409,k,len(value),offset));offset+=len(value)
 return struct.pack(">3H",0,len(fields),base)+b"".join(records+encoded)
def collection(names,style="Regular",weight=700,include_weight=False):
 rows=[]
 for family in names:
  rows.append({b"head":bytes(54),b"hhea":bytes(36),b"maxp":bytes(6),b"hmtx":bytes(4),b"cmap":bytes(4),b"name":face_names(family,style),**({b"OS/2":bytes(4)+struct.pack(">H",weight)+bytes(2)} if style=="Bold" or include_weight else {}),b"CFF ":b"synthetic glyph table"})
 base=12+4*len(rows);offsets=[];pos=base
 for t in rows:offsets.append(pos);pos+=12+16*len(t)
 directory=[];data=[]
 for t in rows:
  entries=[]
  for key,v in sorted(t.items()):
   entries.append(struct.pack(">4sIII",key,F.checksum(v),pos,len(v)));d=F.padded(v);data.append(d);pos+=len(d)
  directory.append(b"OTTO"+struct.pack(">HHHH",len(t),0,0,0)+b"".join(entries))
 return b"ttcf"+struct.pack(">II",0x10000,len(rows))+b"".join(F.p32(o) for o in offsets)+b"".join(directory+data)
class SignedFaceTests(unittest.TestCase):
 def test_exact_tc_second_member_and_table_preservation(self):
  b=collection(["Foreign JP",F.FAMILY]);idx,face=F.project_sfnt(b)
  self.assertEqual(idx,1);self.assertEqual(F.checksum(face),0xb1b0afba)
  self.assertEqual(F.tables(face,0)[b"CFF "],b"synthetic glyph table")
  self.assertIn(F.FAMILY,F.names(F.tables(face,0)[b"name"])[1])
 def test_exact_bold_family_weight_and_regular_separation(self):
  b=collection([F.FAMILY],"Bold")
  self.assertEqual(F.project_sfnt(b,"Bold")[0],0)
  for bad,style in [(b,"Regular"),(collection([F.FAMILY],"Bold",400),"Bold"),(collection([F.FAMILY]),"Bold"),(b,"Italic")]:
   with self.assertRaises(ValueError):F.project_sfnt(bad,style)
 def test_serif_closed_family_style_weight_and_exact_member(self):
  serif="Noto Serif CJK TC"
  for style,weight in [("Regular",400),("Bold",700)]:
   b=collection([F.FAMILY,serif],style,weight,True)
   idx,face=F.project_sfnt(b,style,"Serif")
   self.assertEqual(idx,1);self.assertEqual(F.checksum(face),0xb1b0afba)
   self.assertIn(serif,F.names(F.tables(face,0)[b"name"])[1])
   self.assertEqual(F.tables(face,0)[b"CFF "],b"synthetic glyph table")
   self.assertEqual(F.project_sfnt(b,style)[0],0)
   self.assertEqual(F.member_path(style,"Serif"),"usr/share/fonts/opentype/noto/NotoSerifCJK-"+style+".ttc")
   self.assertEqual(F.member_path(style),F.MEMBERS[style])
   for bad in [collection([F.FAMILY],style,weight,True),collection([serif,serif],style,weight,True),collection([serif],style,700 if weight==400 else 400,True)]:
    with self.assertRaises(ValueError):F.project_sfnt(bad,style,"Serif")
  for family,style in [("Fallback","Regular"),("Serif","Italic"),("Sans","Roman")]:
   with self.assertRaises(ValueError):F.member_path(style,family)
 def test_wrong_duplicate_or_corrupt_face_rejected(self):
  for b in [collection(["Foreign JP"]),collection([F.FAMILY,F.FAMILY])]:
   with self.assertRaises(ValueError):F.project_sfnt(b)
  b=bytearray(collection([F.FAMILY]));b[-4]^=1
  with self.assertRaises(ValueError):F.project_sfnt(bytes(b))
if __name__=="__main__":unittest.main()
