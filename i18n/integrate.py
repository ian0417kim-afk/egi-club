#!/usr/bin/env python3
"""Integrate optional display-only locale adapter into any compatible current EGI index.html."""
import argparse
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('src')
p.add_argument('dest')
args=p.parse_args()
s=Path(args.src).read_text()
def one(old,new):
 global s
 if s.count(old)!=1:raise ValueError(f'Expected one hook, found {s.count(old)}: {old[:80]}')
 s=s.replace(old,new,1)
# local renderer and startup do not depend on an external translation service.
one('</head>', '<script src="locale.js"></script></head>')
one('layer.hidden=true;if(backupKeys.has(\'egi-life-v4\'))', "layer.hidden=true;try{globalThis.EGILocale?.start()}catch(e){console.warn('locale adapter',e)}if(backupKeys.has('egi-life-v4'))")
# Display-only map/text signs. Never translate stored state or NPC IDs.
one("function txt(s,x,y,c='#f3e4c3',size=13){", "function txt(s,x,y,c='#f3e4c3',size=13){s=globalThis.EGILocale?.display(s,{dynamic:true})??s;")
one("function textSprite(text,color='#fff1ce',bg='#173b42'){", "function textSprite(text,color='#fff1ce',bg='#173b42'){text=globalThis.EGILocale?.display(text,{dynamic:true})??text;")
one("function harborSign(text){", "function harborSign(text){text=globalThis.EGILocale?.display(text,{dynamic:true})??text;")
one("nameTag=nameSprite52(T,name.startsWith('NPC · ')?name.slice(6):name)", "nameTag=nameSprite52(T,name.startsWith('NPC · ')?(globalThis.EGILocale?.display(name.slice(6))??name.slice(6)):name)")
Path(args.dest).write_text(s)
