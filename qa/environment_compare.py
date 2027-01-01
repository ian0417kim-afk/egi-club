"""Paired same-mobile-viewport software renderer scene budgets; not FPS."""
import json,sys,math
a,b=[json.load(open(x)) for x in sys.argv[1:3]]
aa={x['name']:x for x in a['steps']};bb={x['name']:x for x in b['steps']}
assert aa.keys()==bb.keys()
assert not a['errors'] and not a['shader'] and not b['errors'] and not b['shader']
out={}
for k,v in aa.items():
 z=bb[k];assert v['key']==z['key'] and v['cash']==z['cash']==190000,(k,v,z)
 assert math.dist(v['camera'],z['camera'])<.02,(k,v['camera'],z['camera'])
 if v['room']:
  assert z['calls']<=v['calls']*.90,(k,v['calls'],z['calls'])
  assert z['triangles']<=v['triangles']*1.01 and z['textures']<=v['textures']+4,(k,v,z)
 else:
  assert z['calls']==v['calls'] and z['triangles']==v['triangles'],(k,v,z)
 out[k]={'callsBefore':v['calls'],'callsAfter':z['calls'],'trianglesBefore':v['triangles'],'trianglesAfter':z['triangles'],'texturesBefore':v['textures'],'texturesAfter':z['textures'],'labels':z.get('labels',[])}
print(json.dumps(out,ensure_ascii=False,indent=2))
