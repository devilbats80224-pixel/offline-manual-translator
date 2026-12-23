import json, sys, subprocess, xml.etree.ElementTree as ET
def main():
    page=int(sys.argv[1])
    if not 1<=page<=100: raise ValueError("page")
    pdf=sys.stdin.buffer.read(24*1024*1024+1)
    if len(pdf)>24*1024*1024: raise ValueError("size")
    raw=subprocess.run(["pdftotext","-f",str(page),"-l",str(page),"-bbox-layout","-","-"],input=pdf,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,timeout=20,check=True).stdout
    if len(raw)>2*1024*1024: raise ValueError("bbox size")
    root=ET.fromstring(raw)
    p=root.findall(".//{*}page")
    if len(p)!=1: raise ValueError("page count")
    lines=[]
    for line in p[0].findall(".//{*}line"):
        row=[]
        for w in line.findall("{*}word"):
            x,y=float(w.attrib["xMin"]),float(w.attrib["yMin"])
            z,h=float(w.attrib["xMax"])-x,float(w.attrib["yMax"])-y
            if w.text and z>0 and h>0: row.append({"text":w.text,"box":[x,y,z,h]})
        if row: lines.append(row)
    # Stdout is a private parent-process pipe, never a workflow log.
    print(json.dumps({"width":float(p[0].attrib["width"]),"height":float(p[0].attrib["height"]),"lines":lines},ensure_ascii=False))
if __name__=="__main__":
    try: main()
    except Exception: sys.exit(1)
