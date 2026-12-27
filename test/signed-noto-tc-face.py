#!/usr/bin/env python3
"""Hosted-only exact face custody from the already authenticated CJK package.

No font download, package install, fallback font, modification of the
installed file or user data. Standalone SFNT is a temporary projection of
one uniquely identified TTC face; table contents are preserved verbatim
except the mandatory head checksum adjustment.
"""
import hashlib
import json
import pathlib
import struct
import subprocess
import sys
import tarfile
import os

PACKAGE_SHA="7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c"
MEMBER="usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
MEMBERS={"Regular":MEMBER,"Bold":"usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"}
FAMILY="Noto Sans CJK TC"
FAMILIES={"Sans":FAMILY,"Serif":"Noto Serif CJK TC"}
FAMILY_MEMBERS={"Sans":MEMBERS,"Serif":{"Regular":"usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc","Bold":"usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc"}}
def member_path(style,family="Sans"):
 if family not in FAMILY_MEMBERS or style not in FAMILY_MEMBERS[family]:raise ValueError("unsupported TC family or style")
 return FAMILY_MEMBERS[family][style]
LIMIT=32*1024*1024
def sha(b): return hashlib.sha256(b).hexdigest()
def u16(b,o): return struct.unpack_from(">H",b,o)[0]
def u32(b,o): return struct.unpack_from(">I",b,o)[0]
def p32(n): return struct.pack(">I",n)
def padded(b): return b+b"\0"*((-len(b))%4)
def checksum(b): return sum(x[0] for x in struct.iter_unpack(">I",padded(b)))&0xffffffff
def checked_slice(b,o,n):
 if o<0 or n<0 or o+n>len(b): raise ValueError("table outside font")
 return b[o:o+n]
def tables(b,offset):
 if checked_slice(b,offset,4) not in (b"OTTO",b"\0\1\0\0"): raise ValueError("unsupported face sfnt")
 n=u16(b,offset+4)
 if not 1<=n<=128: raise ValueError("table count")
 result={}
 for j in range(n):
  p=offset+12+16*j
  tag,old,at,size=struct.unpack(">4sIII",checked_slice(b,p,16))
  if tag in result: raise ValueError("duplicate table")
  t=checked_slice(b,at,size)
  sample=t[:8]+b"\0"*4+t[12:] if tag==b"head" else t
  if checksum(sample)!=old: raise ValueError("invalid original table checksum")
  result[tag]=t
 if not {b"name",b"head",b"maxp",b"hhea",b"hmtx",b"cmap"}.issubset(result): raise ValueError("missing face table")
 return result
def names(t):
 n,base=u16(t,2),u16(t,4)
 if n>1024: raise ValueError("name count")
 out={}
 for j in range(n):
  pl,enc,lang,key,size,offset=struct.unpack(">6H",checked_slice(t,6+12*j,12))
  if pl not in (0,3) or key not in (1,2,4,6,16,17): continue
  value=checked_slice(t,base+offset,size).decode("utf-16-be")
  out.setdefault(key,set()).add(value)
 return out
def chosen_face(b,style="Regular",family="Sans"):
 member_path(style,family)
 if checked_slice(b,0,4)!=b"ttcf" or len(b)>LIMIT or u32(b,4) not in (0x10000,0x20000): raise ValueError("not known collection")
 n=u32(b,8)
 if not 1<=n<=20: raise ValueError("face count")
 found=[]
 for i in range(n):
  o=u32(b,12+4*i); ts=tables(b,o); ns=names(ts[b"name"])
  if FAMILIES[family] in ns.get(1,set())|ns.get(16,set()) and style in ns.get(2,set())|ns.get(17,set()):
   if (family=="Serif" or style=="Bold") and (len(ts.get(b"OS/2",b""))<8 or u16(ts[b"OS/2"],4)!=(700 if style=="Bold" else 400)):raise ValueError("TC face weight mismatch")
   found.append((i,o,ts))
 if len(found)!=1: raise ValueError("TC style identity ambiguous or missing")
 return found[0]
def project_sfnt(b,style="Regular",family="Sans"):
 i,o,original=chosen_face(b,style,family);n=len(original);head=bytearray(original[b"head"])
 if len(head)<54: raise ValueError("invalid head")
 head[8:12]=b"\0"*4
 ts={**original,b"head":bytes(head)}; power=1<<(n.bit_length()-1)
 header=checked_slice(b,o,4)+struct.pack(">HHHH",n,power*16,power.bit_length()-1,n*16-power*16)
 dirs=[];body=[];at=12+16*n;head_at=None
 for tag,t in sorted(ts.items()):
  if tag==b"head":head_at=at
  dirs.append(struct.pack(">4sIII",tag,checksum(t),at,len(t)));body.append(padded(t));at+=len(body[-1])
 out=bytearray(header+b"".join(dirs)+b"".join(body))
 if head_at is None:raise ValueError("missing head")
 out[head_at+8:head_at+12]=p32((0xb1b0afba-checksum(out))&0xffffffff)
 face=bytes(out);after=tables(face,0)
 if checksum(face)!=0xb1b0afba or set(after)!=set(original): raise ValueError("projected checksum")
 for tag,t in original.items():
  p=after[tag]
  if tag==b"head":p=p[:8]+t[8:12]+p[12:]
  if p!=t:raise ValueError("face table changed")
 return i,face
def package_member(package,style="Regular",family="Sans"):
 member=member_path(style,family)
 if package.is_symlink() or not package.is_file() or package.stat().st_size!=61229778:raise ValueError("package shape")
 h=hashlib.sha256()
 with package.open("rb") as f:
  for block in iter(lambda:f.read(1024*1024),b""):h.update(block)
 if h.hexdigest()!=PACKAGE_SHA:raise ValueError("signed package mismatch")
 p=subprocess.Popen(["dpkg-deb","--fsys-tarfile",str(package)],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
 try:
  found=[]
  with tarfile.open(fileobj=p.stdout,mode="r|*") as t:
   for m in t:
    if m.name.removeprefix("./")==member:
     if not m.isfile() or not 1<=m.size<=LIMIT:raise ValueError("member shape")
     found.append(t.extractfile(m).read(LIMIT+1))
  if p.wait(timeout=20)!=0 or len(found)!=1:raise ValueError("package member")
  return found[0]
 finally:
  if p.poll() is None:p.kill();p.wait()
def main():
 if len(sys.argv) not in (3,4,5):return 2
 package=pathlib.Path(sys.argv[1]);target=pathlib.Path(sys.argv[2]);style=sys.argv[3] if len(sys.argv)>=4 else "Regular";family=sys.argv[4] if len(sys.argv)==5 else "Sans"
 if family not in FAMILY_MEMBERS or style not in FAMILY_MEMBERS[family]:return 2
 phase="package-member"
 try:
  font=package_member(package,style,family);phase="installed-member";installed=pathlib.Path("/")/member_path(style,family)
  if installed.is_symlink() or installed.stat().st_size!=len(font) or installed.read_bytes()!=font:raise ValueError("installed member mismatch")
  phase="project-face";idx,face=project_sfnt(font,style,family)
  phase="write-face"
  if target.exists() or target.is_symlink():raise ValueError("temporary face already exists")
  fd=os.open(target,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
  with os.fdopen(fd,"wb") as f:f.write(face);f.flush();os.fsync(f.fileno())
  phase="readback-face"
  if target.read_bytes()!=face:raise ValueError("projected face readback")
  print(json.dumps({"packageSHA":PACKAGE_SHA,"collectionSHA":sha(font),"faceSHA":sha(face),"faceIndex":idx,"family":FAMILIES[family],"style":style,"sameTables":True,**({"weightClass":700 if style=="Bold" else 400} if family=="Serif" or style=="Bold" else {})}))
  return 0
 except (OSError,ValueError,struct.error,UnicodeError,subprocess.SubprocessError,tarfile.TarError):
  print("signed TC face proof held: "+phase,file=sys.stderr);return 1
if __name__=="__main__":sys.exit(main())
