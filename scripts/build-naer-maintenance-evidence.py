"""Rebuild the compact optional NAER evidence index from the exact licensed release."""
import csv
import hashlib
import io
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen

TITLE = '國家教育研究院-機械工程學術名詞'
SHA = 'c5e04a7c9d1d9dd618e89f9184f98def7986814cdbfee5b5edee3a862b90fb00'
URL = 'https://opendata.naer.edu.tw/' + quote('學術名詞/' + TITLE + '.csv', safe='/')
EN = re.compile(r'[a-z]{2,}(?:[- ][a-z]{2,}){1,3}')
ZHTW = re.compile(r'[\u3400-\u9fff]{2,16}')

APPROVED = Path('src/naer-approved-maintenance-evidence.json')

def verify_approved_rows(raw, approved):
    if not isinstance(approved,list) or not approved or any(not isinstance(r,list) or len(r)!=3 for r in approved):
        raise ValueError('Approved source rows are malformed.')
    keys = {r[0] for r in approved}
    if len(keys) != len(approved):
        raise ValueError('Duplicate approved English keys.')
    reader = csv.DictReader(io.StringIO(raw.decode('utf-8-sig')))
    if not {'序號', '英文名稱', '中文名稱'}.issubset(reader.fieldnames or []):
        raise ValueError('Required source data columns missing.')
    mapping = defaultdict(dict)
    for row in reader:
        en = ' '.join(row['英文名稱'].lower().split())
        if en not in keys:
            continue
        zh = row['中文名稱'].strip()
        mapping[en].setdefault(zh, set()).add(int(row['序號']))
    for en, zh, row_id in approved:
        if not EN.fullmatch(en) or not ZHTW.fullmatch(zh) or type(row_id) is not int:
            raise ValueError('Approved source pair malformed.')
        options = mapping.get(en,{})
        if set(options) != {zh} or row_id != min(options[zh]):
            raise ValueError('Approved source pair, ambiguity or exact row identity changed.')
    return approved

def main():
    approved = json.loads(APPROVED.read_text())
    # The canonical approval list is independent of the broad public dataset.
    # Regeneration can validate these exact rows, never add unreviewed ones.
    with urlopen(URL, timeout=12) as src:
        raw = src.read(10_000_001)
    if hashlib.sha256(raw).hexdigest() != SHA:
        raise SystemExit('Official data revision changed; review and pin before publishing.')
    terms = verify_approved_rows(raw, approved)
    meta = {'agency':'國家教育研究院','title':TITLE,'version':'2026-08-12（平台詮釋資料更新日）',
            'dataset':'https://data.gov.tw/dataset/15447','license':'https://data.gov.tw/license','sha256':SHA}
    text = ('// Generated from the indicated open dataset. Not an unconditional translation dictionary.\n'
            + 'export const naerEvidenceSource=' + json.dumps(meta, ensure_ascii=False, separators=(',',':')) + ';\n'
            + "import approvedRows from './naer-approved-maintenance-evidence.json' with {type:'json'};\n"
            + 'export const naerEvidenceRows=Object.freeze(approvedRows.map(row=>Object.freeze(row.slice())));\n')
    if len(sys.argv) > 1 and sys.argv[1] == '--check':
        if Path('src/naer-public-evidence-data.mjs').read_text() != text:
            raise SystemExit('Published sidecar does not match pinned source.')
    else:
        Path('src/naer-public-evidence-data.mjs').write_text(text)
    print(f'{len(terms)} exact English keys from pinned licensed source')

if __name__ == '__main__':
    main()
