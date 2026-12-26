"""Regenerate root locale.js from i18n/locale.tsv and runtime-template.js."""
import json
from pathlib import Path
p=Path(__file__).resolve().parent
rows=[line.split('\t') for line in (p/'locale.tsv').read_text().splitlines() if line]
assert rows and all(len(r)==6 and all(r) for r in rows)
assert len(set(r[0] for r in rows))==len(rows)
s=(p/'runtime-template.js').read_text();assert s.count('__ROWS__')==1
(p.parent/'locale.js').write_text(s.replace('__ROWS__',json.dumps(rows,ensure_ascii=False,separators=(',',':'))))
print(f'{len(rows)} locale keys built')
