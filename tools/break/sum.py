# python3 tools/break/sum.py <folder> [play|leave|thumbs] : one line per run, only what is not normal
import json,sys,glob,os
IGN={'S.envKey','S.dof','S.elev','S.expo','U.uNight','U.uSnow','U.uWet','r.toneMappingExposure','W.maxAgents','W.stuck','near','K.errors','K.after','K.finished','K.paused','K.failed','E.noDraw','E.eye','styles','W.grip'}
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    n=os.path.basename(f)[:-5]
    if len(sys.argv)>2 and not n.startswith(sys.argv[2]): continue
    L=[l for l in open(f) if l.startswith('JSON ')]
    if not L: print('??',n,open(f).read()[-200:]); continue
    j=json.loads(L[-1][5:])
    if 'job' in j or 'crash' in j: print('!!',n,j); continue
    d=lambda a:{k:v for k,v in a['d'].items() if k not in IGN}
    x=[]
    if j['mode']=='play':
        x.append('%s %ss wall %ss stars %s score %s res %s [%s]'%('ok' if j['finished'] else 'NOT FINISHED',j['play'],j['wall'],j.get('stars'),j.get('score'),j.get('results'),j.get('scenes')))
        for k in ('failed','stuck','kitErrors','broken','screen'):
            if j.get(k): x.append(f'{k}: {j[k]}')
    if j['mode']=='leave':
        for q in j['left']: x.append('%s@%s %s %s%s%s'%(q['cur'],q['at'],'' if q['how']=='pause, leave' else q['how'],d(q) or '',' ADDED '+str(q['added']) if q['added'] else '',' LOST %s'%q['lost'] if q['lost'] else ''))
        if j['stuck']: x.append('STUCK '+str(j['stuck']))
        if d(j['end']): x.append('end %s'%d(j['end']))
    if j['mode']=='thumbs': x.append(str({k:j.get(k) for k in ('acts','play','turned','paused','ended','kitErrors','failed','stuckOver')}))
    if 'after' in j:
        a=j['after']
        if d(a) or a['added'] or a['lost']: x.append('after %s %s lost %s'%(d(a),a['added'],a['lost']))
    if j['errs']: x.append('ERRS '+str(j['errs']))
    print(n,'|',' | '.join(x))
