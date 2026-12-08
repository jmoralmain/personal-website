"""760 Dynasty, 8 December 2026: Draft picks and 2027 mock copy for standings through week 13
(week 13 folded in from the matchups) and the 3 December QB tiers. No pick trades since 1 December."""
import json, sys, math
S = sys.argv[1]
r = lambda v: math.floor(v + 0.5)
pk = json.load(open(f'{S}/picks760.json'))
T = {t['owner']: t for t in pk['teams']}
o = pk['order27']
me, dr, pj, bg = T['mynameisuser'], T['deathreaper439'], T['Perriconejp'], T['Bengraz03']
assert (me['n'], me['firsts'], r(me["value"])) == (16, 7, 503)
assert [(x['slot'], x['orig'], x['owner'], x['w'], x['l']) for x in o[:3]] == [(1, 'deathreaper439', 'deathreaper439', 2, 11), (2, 'masonmay', 'mynameisuser', 3, 10), (3, 'mynameisuser', 'mynameisuser', 4, 9)]
assert (o[11]['orig'], o[11]['owner']) == ('Bengraz03', 'mynameisuser') and (o[10]['orig'], o[10]['owner'], o[10]['w'], o[10]['l']) == ('Perriconejp', 'DrKnockerzz', 10, 3)
assert sorted(x['orig'] for x in o if (x['w'], x['l']) == (10, 3)) == ['Bengraz03', 'Perriconejp', 'ryanoleson5'] and max(x['w'] for x in o) == 10
assert (pj['n'], r(pj['value'])) == (5, 45) and dr['n'] == 12 and (bg['n'], bg['w'], bg['l']) == (3, 10, 3)

def apply(path, reps):
    s = open(path).read()
    for a, b in reps:
        assert a in s, (path, a[:80]); s = s.replace(a, b)
    open(path, 'w').write(s)

apply(f'{S}/page4/picks.src.html', [
 ("<li><strong>16 picks worth 530,</strong>", "<li><strong>16 picks worth 503,</strong>"),
 ("masonmay's (#1) and its own (#3), plus Bengraz03's 1st, which projects 10th.</li>", "masonmay's (#2) and its own (#3), plus Bengraz03's 1st, which projects 12th.</li>"),
 ("<li><strong>That's the price of the league's best record (10-2).</strong> Its 2027 1st projects last, at #12, and belongs to DrKnockerzz.</li>",
  "<li><strong>That's the price of a 10-3 record, tied for the league's best.</strong> Its 2027 1st projects 11th and belongs to DrKnockerzz.</li>"),
 ("<b>mynameisuser, via masonmay</b><p>masonmay is 2-10 with the fewest points, and its first belongs to mynameisuser. deathreaper439 is also 2-10 and projects second with its own pick; it holds 12 picks in all.</p>",
  "<b>deathreaper439</b><p>At 2-11 it projects to pick first with its own pick, and it holds 12 picks in all. masonmay won in week 13 to reach 3-10; its first, which projects second, belongs to mynameisuser.</p>"),
 ("while it built the 9-3 roster it has now.", "while it built the 10-3 roster it has now."),
 ("Records are 2026 through week 10.</p>", "Records are 2026 through week 13.</p>"),
 ("traded-picks list for the league on 1 December 2026,", "traded-picks list for the league on 8 December 2026,"),
 ("2027 slots are projected from 2026 standings through week 12.", "2027 slots are projected from 2026 standings through week 13."),
])
apply(f'{S}/page4/mock.src.html', [
 ("· as of 1 December 2026</div>", "· as of 8 December 2026</div>"),
 ("Records are 2026 through week 12.</p>", "Records are 2026 through week 13.</p>"),
 ("current superflex rookie rankings (as of late November 2026).", "current superflex rookie rankings (as of early December 2026, with the quarterbacks in their 3 December tier order)."),
])
print('patched')
