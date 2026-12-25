# python3 tools/break/left.py <folder> : what the leaving runs found different afterwards, most frequent first
import json,glob,collections,sys
C=collections.defaultdict(set);n=0
IGN={'S.envKey','S.dof','S.elev','S.expo','U.uNight','r.toneMappingExposure','W.maxAgents','W.stuck','near','K.errors','K.after','K.finished','K.paused','K.failed','E.noDraw','E.eye','styles','E.peelSet','K.keep','W.grip','E.covered','U.uSnow','U.uWet','W.day0','W.owls'}
for f in glob.glob(sys.argv[1]+'/leave_*.json'):
    L=[l for l in open(f) if l.startswith('JSON ')];j=[json.loads(l[5:]) for l in L];j=next((x for x in j if 'end' in x),None)
    if not j: print('no result:',f);continue
    n+=1
    if j['stuck']: C['STUCK'].add(j['id'])
    for q in j['left']+[j['end']]:
        e='at the end: ' if q is j['end'] else ''
        for a in q['added']: C[e+'added '+a].add(j['id'])
        if q.get('how','pause, leave') not in('pause, leave','ended by itself'): C[q['how']].add(j['id'])
        for k,v in q['d'].items():
            if k not in IGN: C[e+k+' '+str(v)[:80]].add(j['id'])
print(n,'runs with a result')
for k,v in sorted(C.items(),key=lambda x:-len(x[1])): print(len(v),k,sorted(v)[:6])
