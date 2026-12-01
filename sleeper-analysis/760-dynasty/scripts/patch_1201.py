"""760 Dynasty, 1 December 2026: refresh the Draft picks and 2027 mock copy for week-12 standings,
the four new week-11 trades, the refreshed prospect board, and KDEMPSTER15's rename to KoleDempster."""
import json, sys, math
S = sys.argv[1]
r = lambda v: math.floor(v + 0.5)
pk = json.load(open(f'{S}/picks760.json'))
T = {t['owner']: t for t in pk['teams']}
o27 = pk['order27']
# checks for every number below
me, dr, pj, gk, bg = T['mynameisuser'], T['deathreaper439'], T['Perriconejp'], T['GAVINKIRK'], T['Bengraz03']
assert (me['n'], me['firsts'], r(me['value']), me['acquired'], me['traded_away']) == (16, 7, 530, 8, 1)
assert max(pk['teams'], key=lambda t: t['value'])['owner'] == 'mynameisuser'
assert [(o['slot'], o['orig'], o['owner']) for o in o27[:3]] == [(1, 'masonmay', 'mynameisuser'), (2, 'deathreaper439', 'deathreaper439'), (3, 'mynameisuser', 'mynameisuser')]
assert o27[9]['orig'] == 'Bengraz03' and o27[9]['owner'] == 'mynameisuser'
assert (o27[0]['w'], o27[0]['l'], o27[1]['w'], o27[1]['l']) == (2, 10, 2, 10)
assert (pj['n'], r(pj['value']), pj['firsts'], pj['traded_away']) == (5, 45, 0, 5) and min(pk['teams'], key=lambda t: t['value'])['owner'] == 'Perriconejp'
assert o27[11]['orig'] == 'Perriconejp' and o27[11]['owner'] == 'DrKnockerzz' and (o27[11]['w'], o27[11]['l']) == (10, 2)
assert dr['n'] == 12 and dr['traded_away'] == 2 and gk['n'] == 14 and (bg['n'], bg['traded_away'], bg['w'], bg['l']) == (3, 8, 9, 3)
assert sorted(T, key=lambda o: -T[o]['n'])[:2] == ['mynameisuser', 'GAVINKIRK']

def apply(path, reps):
    s = open(path).read()
    for a, b in reps:
        if a in s: s = s.replace(a, b)
        else: assert b in s, (path, a[:80])
    open(path, 'w').write(s)

apply(f'{S}/page4/picks.src.html', [
 ("<li><strong>15 picks worth 505,</strong> the most in the league, including 7 first-rounders.</li>",
  "<li><strong>16 picks worth 530,</strong> the most in the league, including 7 first-rounders.</li>"),
 ("<li><strong>Two of the projected top three 2027 picks:</strong> masonmay's (#2) and its own (#3), plus Bengraz03's 1st, which projects 11th.</li>",
  "<li><strong>Two of the projected top three 2027 picks:</strong> masonmay's (#1) and its own (#3), plus Bengraz03's 1st, which projects 10th.</li>"),
 ("<li><strong>Built by selling:</strong> 7 picks acquired, 4 of them originally Bengraz03's, and only 1 of its own traded away. The latest, this week: KDEMPSTER15's 2027 second and Bengraz03's 2029 second for Josh Downs.</li>",
  "<li><strong>Built by selling:</strong> 8 picks acquired, 4 of them originally Bengraz03's, and only 1 of its own traded away. The latest: ryanoleson5's 2027 third for Geno Smith.</li>"),
 ("<li><strong>6 picks worth 64,</strong> the least in the league, and no first-round pick in any of the next three drafts.</li>",
  "<li><strong>5 picks worth 45,</strong> the least in the league, and no first-round pick in any of the next three drafts.</li>"),
 ("<li><strong>It traded away 4 of its own picks,</strong> including all three firsts: to masonmay, DrKnockerzz and deathreaper439.</li>",
  "<li><strong>It traded away 5 of its own picks,</strong> including all three firsts (to masonmay, DrKnockerzz and deathreaper439) and, most recently, a 2028 second to GAVINKIRK for Stefon Diggs.</li>"),
 ("<li><strong>That's the price of the league's best record (9-1).</strong>", "<li><strong>That's the price of the league's best record (10-2).</strong>"),
 ("<div><span class=\"eyebrow\">Projected 2027 #1</span><b>deathreaper439</b><p>At 1-9 it projects to pick first and still owns the pick. It also holds 14 picks in all, second only to mynameisuser's 15, and hasn't traded any of its own away.</p></div>",
  "<div><span class=\"eyebrow\">Projected 2027 #1</span><b>mynameisuser, via masonmay</b><p>masonmay is 2-10 with the fewest points, and its first belongs to mynameisuser. deathreaper439 is also 2-10 and projects second with its own pick; it holds 12 picks in all.</p></div>"),
 ("while it built the 8-2 roster it has now. It holds 3 picks in all.</p>", "while it built the 9-3 roster it has now. It holds 3 picks in all.</p>"),
 ("<div><span class=\"eyebrow\">Restocked this week</span><b>GAVINKIRK</b><p>Sent De'Von Achane to brookseleven for David Montgomery, brookseleven's 2027 and 2028 seconds and Bengraz03's 2027 and 2028 thirds, taking it from 8 picks to 12.</p></div>",
  "<div><span class=\"eyebrow\">Restocked</span><b>GAVINKIRK</b><p>Three week-11 deals took it from 8 picks to 14: De'Von Achane for David Montgomery and four picks, then two 2028 seconds for Stefon Diggs and J.J. McCarthy.</p></div>"),
 ("so this order will move over the last seven weeks.</p>", "so this order will still move over the rest of the season.</p>"),
 ("traded-picks list for the league on 20 November 2026,", "traded-picks list for the league on 1 December 2026,"),
 ("2027 slots are projected from 2026 standings through week 10.", "2027 slots are projected from 2026 standings through week 12."),
])
apply(f'{S}/page4/mock.src.html', [
 ("· as of 20 November 2026</div>", "· as of 1 December 2026</div>"),
 ("Records are 2026 through week 10.</p>", "Records are 2026 through week 12.</p>"),
 ("Prospects and their order come from current superflex rookie rankings (as of mid-November 2026). Arch Manning, Sam Leavitt and Austin Simmons are projected as likely to return to college, and Hollywood Smothers is",
  "Prospects and their order come from current superflex rookie rankings (as of late November 2026). Arch Manning, Sam Leavitt and Austin Simmons are projected as likely to return to college (LaNorris Sellers has been dropped from the class for the same reason), and Hollywood Smothers is"),
 ("The real draft order depends on the last seven weeks,", "The real draft order depends on the rest of the season,"),
])
for f in ('scripts/build_picks.py',):
    t = open(f'{S}/{f}').read()
    t = t.replace("assert b in s or 'Restocked this week' in s\n", "assert b in s or 'Restocked' in s\n")
    open(f'{S}/{f}', 'w').write(t)
m = f'{S}/scripts/merge_dyn.py'
t = open(m).read()
if "RENAME" not in t:
    t = t.replace("open(f'{S}/page3/dynasty-all.html', 'w').write(page)",
                  "# Display names that changed on Sleeper after the analyses were built\nRENAME = {'KDEMPSTER15': 'KoleDempster'}\nfor a, b in RENAME.items(): page = page.replace(a, b)\nopen(f'{S}/page3/dynasty-all.html', 'w').write(page)")
    open(m, 'w').write(t)
print('patched')
