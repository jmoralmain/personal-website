"""2027 superflex prospect board, refreshed 8 December 2026: the final regular-season 3-round SF mock
(36 picks) in order, then the previous board's order for everyone else. Value at each rank and the
comparison rank (The Big Board) are carried over as before.
Usage: python3 -I freel_board4.py <post_html> <prev_board_json> <bigboard_prospects_json> <out_json>"""
import re, sys, json, html
POST, PREV, BB, OUT = sys.argv[1:5]
s = open(POST, encoding='utf-8', errors='replace').read()
body = re.search(r'<div class="available-content">(.*?)</article>', s, re.S).group(1)
lines = [l.strip() for l in html.unescape(re.sub(r'<[^>]+>', '', re.sub(r'<(br|/p|/li|/h\d|/div)[^>]*>', '\n', body))).split('\n') if l.strip()]
fix = lambda n: n.replace('’', "'")
mock = []
for l in lines:
    m = re.fullmatch(r'([123])\.(\d\d) (.+?), (QB|RB|WR|TE), (.+)', l)
    if m: mock.append(dict(name=fix(m.group(3)), pos=m.group(4), school=m.group(5).split(' / ')[0], src=f'SF Mock (final) {m.group(1)}.{m.group(2)}'))
assert len(mock) == 36, len(mock)
norm = lambda n: re.sub(r'[^a-z]', '', n.lower().replace('jr', ''))
prev = json.load(open(PREV)); seen = {norm(p['name']) for p in mock}
order = mock + [dict(name=p['name'], pos=p['pos'], school=p['school'], src=p['src']) for p in prev if norm(p['name']) not in seen]
bb = json.load(open(BB)); bbrank = {norm(p['name']): p['rank'] for p in bb}
vals = [p['value'] for p in prev]
out = []
for i, p in enumerate(order, 1):
    v = vals[i - 1] if i <= len(vals) else round(vals[-1] * (0.97 ** (i - len(vals))))
    out.append(dict(rank=i, name=p['name'], pos=p['pos'], school=p['school'], value=v, slot=f'{(i - 1) // 12 + 1}.{(i - 1) % 12 + 1:02d}', src=p['src'], bb_rank=bbrank.get(norm(p['name']))))
json.dump(out, open(OUT, 'w'), indent=1)
pr = {p['name']: p['rank'] for p in prev}
for p in out[:48]: print(p['rank'], p['name'], p['pos'], '| was', pr.get(p['name'], 'new'))
