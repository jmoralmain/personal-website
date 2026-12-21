"""760 Dynasty 2027 draft, final regular-season order: pick owners and values, holders, and prospect boards
with players confirmed returning to school removed. Usage: python3 -I final27.py <scratchpad> <freel_json> <bb_json>"""
import json, sys, math, collections
S, FR, BB = sys.argv[1:4]
L = '1336088004720099328'; J = lambda f: json.load(open(f'{S}/dyn/{f}'))
u = {x['user_id']: x['display_name'] for x in J(f'{L}/users.json')}
ros = J(f'{L}/rosters.json'); own = {r['roster_id']: u[r['owner_id']] for r in ros}
pf = lambda r: r['settings']['fpts'] + r['settings'].get('fpts_decimal', 0) / 100
order = sorted(ros, key=lambda r: (r['settings']['wins'], pf(r)))
slot = {r['roster_id']: i + 1 for i, r in enumerate(order)}
owner = {(rd, rid): rid for rd in (1, 2, 3) for rid in own}
for x in J(f'{L}/traded_picks.json'):
    if x['season'] == '2027' and x['round'] <= 3: owner[(x['round'], x['roster_id'])] = x['owner_id']
val = lambda k: round(max(0.0, 105.63 - 29.94 * math.log(k)), 1)
picks = []
for rd in (1, 2, 3):
    for r in order:
        rid = r['roster_id']; k = (rd - 1) * 12 + slot[rid]; ow = owner[(rd, rid)]
        picks.append(dict(season='2027', round=rd, orig_rid=rid, orig=own[rid], rid=ow, owner=own[ow], value=val(k), proj_pick=k))
teams = [dict(rid=r['roster_id'], name=own[r['roster_id']], w=r['settings']['wins'], l=r['settings']['losses'], pf=round(pf(r), 1), slot=slot[r['roster_id']]) for r in order]
h = collections.defaultdict(lambda: dict(n=0, firsts=0, value=0.0, list=[]))
for p in picks:
    x = h[p['owner']]; x['n'] += 1; x['firsts'] += p['round'] == 1; x['value'] += p['value']; x['list'].append(f"{p['round']}.{(p['proj_pick'] - 1) % 12 + 1:02d}")
holders = sorted([dict(owner=k, n=v['n'], firsts=v['firsts'], value=round(v['value'], 1), picks=v['list']) for k, v in h.items()], key=lambda x: -x['value'])
for t in own.values():
    if t not in h: holders.append(dict(owner=t, n=0, firsts=0, value=0.0, picks=[]))
json.dump(dict(picks=picks), open(f'{S}/picks27.json', 'w'))
json.dump(dict(teams=teams, picks=picks, holders=holders), open(f'{S}/draft27.json', 'w'))
RETURNING = {'Dante Moore', 'LaNorris Sellers'}
for src, out in ((FR, 'pros_freel.json'), (BB, 'pros_bb.json')):
    pr = [p for p in json.load(open(src)) if p['name'] not in RETURNING]
    for i, p in enumerate(pr, 1): p['rank'] = i
    json.dump(pr, open(f'{S}/{out}', 'w'))
print([(t['slot'], t['name'], f"{t['w']}-{t['l']}", next(p['owner'] for p in picks if p['round'] == 1 and p['orig'] == t['name'])) for t in teams])
print([(x['owner'], x['n'], x['firsts'], x['value'], x['picks']) for x in holders])
