"""Compare same actual retargeted actor path and measured pose samples before/after."""
import json,statistics as S,sys
b,c=[json.load(open(p)) for p in sys.argv[1:3]]
out={}
for id in b['out']:
 out[id]={}
 for kind in ['walk','run','wave_run']:
  def stats(d):
   a=d['out'][id]['metrics'][kind];stance=[x for x in a if x['stance']]
   return dict(knee=S.mean(x['bend'] for x in stance),p90=S.quantiles([x['bend'] for x in stance],n=10)[8],bob=S.mean(x['bob'] for x in a),ik=S.mean(x['error'] for x in stance),preSoleGap=S.mean(abs(x['soleGap']) for x in stance if x['soleGap'] is not None),flatAnkleMotion=S.mean(x['slip'] for x in a if x['slip'] is not None))
  old,new=stats(b),stats(c);out[id][kind]={'old':old,'new':new}
  assert new['knee']<old['knee'],(id,kind,old,new)
  assert new['ik']<.005 and new['preSoleGap']<=old['preSoleGap']+.004 and new['flatAnkleMotion']<=old['flatAnkleMotion']+.004,(id,kind,old,new)
print(json.dumps(out,indent=2))
