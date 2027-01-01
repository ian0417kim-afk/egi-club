"""Verify modeled palm/handle and lip/rim proximity during the actual sip pose."""
import json,sys
old,new=[json.load(open(p)) for p in sys.argv[1:3]]
result={}
for id in old['out']:
 result[id]=[]
 for a,b in zip(old['out'][id]['samples'],new['out'][id]['samples']):
  if a['name']!='sip':continue
  assert a['name']==b['name'] and a['seated']==b['seated']
  assert b['visible'] and not b['rod']
  assert b['gripGap']<.005 and b['rimGap']<=a['rimGap']+.005,(id,a,b)
  result[id].append({'seated':a['seated'],'oldGripGap':a['gripGap'],'newGripGap':b['gripGap'],'oldRimGap':a['rimGap'],'newRimGap':b['rimGap']})
print(json.dumps(result,indent=2))
