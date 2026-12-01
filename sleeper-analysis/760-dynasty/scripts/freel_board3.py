"""2027 superflex prospect board from C.J. Freel's Substack, refreshed 1 December 2026.
Order: SF Mock #7 (2026-11-24) for the top 24, then Big Board v2.0 (2026-11-05) for the rest.
QB updates (2026-11-19 and 11-26 posts): LaNorris Sellers removed (projected to return, 2028);
Brendan Sorsby added right after Darian Mensah; Caden Veltkamp right after Jayden Maiava.
Value at each rank: The Big Board's superflex value at the same rank (same scale as before).
Usage: python3 -I freel_board3.py <new_post_html> <bigboard_v2_html> <bigboard_prospects_json> <out_json>
"""
import re, sys, json, html
NEW, OLD, BB, OUT = sys.argv[1:5]
def text_of(path):
    s = open(path, encoding='utf-8', errors='replace').read()
    body = re.search(r'<div class="available-content">(.*?)</article>', s, re.S).group(1)
    raw = re.sub(r'<(br|/p|/li|/h\d|/div)[^>]*>', '\n', body)
    return [l.strip() for l in html.unescape(re.sub(r'<[^>]+>', '', raw)).split('\n') if l.strip()]
fix = lambda n: n.replace('’', "'")
mock = []
for l in text_of(NEW):
    m = re.fullmatch(r'(\d)\.(\d\d) (.+?), (QB|RB|WR|TE), (.+)', l)
    if m: mock.append(dict(name=fix(m.group(3)), pos=m.group(4), school=m.group(5), src=f'SF Mock #7 {m.group(1)}.{m.group(2)}'))
assert len(mock) == 24, len(mock)
lines = text_of(OLD)
i0 = next(i for i, l in enumerate(lines) if l.startswith('Big Board v2.0'))
board = []
for l in lines[i0 + 1:]:
    if l.startswith('Special Honorable Mention'): break
    m = re.fullmatch(r'(.+?), (QB|RB|WR|TE)(\d+), (.+)', l)
    if m: board.append(dict(name=fix(m.group(1)), pos=m.group(2), school=m.group(4), src=f'Big Board v2.0 {m.group(2)}{m.group(3)}'))
norm = lambda n: re.sub(r'[^a-z]', '', n.lower().replace('jr', ''))
seen = {norm(p['name']) for p in mock}
rest = [p for p in board if norm(p['name']) not in seen and p['name'] != 'LaNorris Sellers']
rest.insert(0, dict(name='Brendan Sorsby', pos='QB', school='Cincinnati', src='QB rankings 11/26 (after Mensah)'))
k = next((i for i, p in enumerate(rest) if p['name'] == 'Jayden Maiava'), None)
vel = dict(name='Caden Veltkamp', pos='QB', school='Florida Atlantic', src='QB rankings 11/26 (after Maiava)')
rest.insert(k + 1 if k is not None else len(rest), vel)
order = mock + rest
bb = json.load(open(BB)); bbv = [p['value'] for p in bb]; bbrank = {norm(p['name']): p['rank'] for p in bb}
out = []
for i, p in enumerate(order, 1):
    v = bbv[i - 1] if i <= len(bbv) else round(bbv[-1] * (0.97 ** (i - len(bbv))))
    out.append(dict(rank=i, name=p['name'], pos=p['pos'], school=p['school'], value=v, slot=f'{(i - 1) // 12 + 1}.{(i - 1) % 12 + 1:02d}',
                    src=p['src'], bb_rank=bbrank.get(norm(p['name']))))
json.dump(out, open(OUT, 'w'), indent=1)
old = {p['name']: p['rank'] for p in json.load(open(OUT.replace('.json', '_prev.json')))} if False else {}
for p in out[:40]: print(p['rank'], p['name'], p['pos'], p['school'], '|', p['src'])
