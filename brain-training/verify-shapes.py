#!/usr/bin/env python3
"""3D 공간 회전 — 도형 풀·문제 출제 전수 검증 (index.html 옆에서 실행)

    python3 verify-shapes.py

이 파일이 확인하는 것:
 1) 도형 풀의 모든 도형이 3D 키랄(비대칭)이고 연결돼 있으며 평면이 아니다.
    (거울상이 정수 격자의 정회전 24개 + 평행이동 어디로도 원본과 겹치지 않는다)
 2) 풀 안에 서로 회전 동치이거나 거울상 관계인 도형 쌍이 없다.
 3) 문제를 만들어 보면(수천 판 시뮬레이션)
    · 정답 보기만 목표와 회전 동치이고, 나머지 보기는 절대 동치가 아니다 → 애매한 문제 0
    · 목표의 거울상 보기가 항상 포함되고, 그것은 오답이다
    · 보기끼리 같은 모양이 겹치지 않는다
    · 한 판 6문제에 같은 도형이 두 번 나오지 않는다
"""
import itertools, random, re, sys, os

HERE = os.path.dirname(os.path.abspath(__file__))
HTML = os.path.join(HERE, 'index.html')

# ── 정수 격자의 정회전 24개 (SO(3) ∩ 정수행렬) ──
def _det(m):
    return (m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])
            - m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])
            + m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]))

ROT24 = []
for perm in itertools.permutations(range(3)):
    for signs in itertools.product((1, -1), repeat=3):
        M = [[0, 0, 0] for _ in range(3)]
        for i in range(3):
            M[i][perm[i]] = signs[i]
        if _det(M) == 1:
            ROT24.append(tuple(tuple(r) for r in M))
assert len(ROT24) == 24

def apply(M, v):
    return (M[0][0]*v[0]+M[0][1]*v[1]+M[0][2]*v[2],
            M[1][0]*v[0]+M[1][1]*v[1]+M[1][2]*v[2],
            M[2][0]*v[0]+M[2][1]*v[1]+M[2][2]*v[2])

def key_set(vox):
    mn = [min(v[i] for v in vox) for i in range(3)]
    return tuple(sorted(((v[0]-mn[0], v[1]-mn[1], v[2]-mn[2]) for v in vox)))

def canon(vox):
    return min(key_set([apply(M, v) for v in vox]) for M in ROT24)

def mirror(vox):
    return [(-v[0], v[1], v[2]) for v in vox]

def is_chiral(vox):
    return canon(vox) != canon(mirror(vox))

def sym_order(vox):
    return len({key_set([apply(M, v) for v in vox]) for M in ROT24})

DIRS = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]

def connected(vox):
    S = set(vox); seen = {vox[0]}; stack = [vox[0]]
    while stack:
        v = stack.pop()
        for d in DIRS:
            w = (v[0]+d[0], v[1]+d[1], v[2]+d[2])
            if w in S and w not in seen:
                seen.add(w); stack.append(w)
    return len(seen) == len(vox)

# ── index.html 에서 실제 도형 풀 읽기 ──
src = open(HTML, encoding='utf-8').read()
m = re.search(r'var SHAPE_POOL = \[(.*?)\n\];', src, re.S)
if not m:
    sys.exit('index.html 에서 SHAPE_POOL 을 찾지 못했습니다')
POOL = []
for n, body in re.findall(r'\{n:(\d+),\s*c:\[(.*?)\]\}', m.group(1), re.S):
    cells = [tuple(int(x) for x in t.split(',')) for t in re.findall(r'\[([-\d,]+)\]', body)]
    POOL.append((int(n), cells))
GROUPS = {}
for n, cells in POOL:
    GROUPS.setdefault(n, []).append((n, cells))
print(f'풀 도형 {len(POOL)}종 (칸 수: ' +
      ', '.join(f'{k}칸 {len(v)}개' for k, v in sorted(GROUPS.items())) + ')')

fail = []
for i, (n, cells) in enumerate(POOL):
    if len(cells) != n or len(set(cells)) != n: fail.append(f'#{i} 칸 수/중복 셀 오류')
    if not connected(cells): fail.append(f'#{i} 연결되지 않음')
    if canon(cells) == canon(mirror(cells)): fail.append(f'#{i} 비키랄(거울상=원본) → 애매한 문제 발생')
    if sym_order(cells) != 24: fail.append(f'#{i} 회전 대칭이 있어 자세가 겹침')
    d = [max(v[k] for v in cells) - min(v[k] for v in cells) for k in range(3)]
    if min(d) < 1: fail.append(f'#{i} 평면 도형')
seen = {}
for i, (n, cells) in enumerate(POOL):
    k, mk = canon(cells), canon(mirror(cells))
    if k in seen: fail.append(f'#{i} 는 #{seen[k]} 와 회전 동치')
    if mk in seen: fail.append(f'#{i} 는 #{seen[mk]} 의 거울상과 동치')
    seen[k] = i
print('1) 키랄·비대칭·연결성·중복 없음:', 'OK' if not fail else fail)

# ── 문제 생성 시뮬레이션 (index.html 의 makeSession·newItem 로직) ──
def shuffle(a, rnd):
    a = list(a)
    for i in range(len(a)-1, 0, -1):
        j = rnd.randrange(i+1); a[i], a[j] = a[j], a[i]
    return a

def make_session(base, rnd, total=6):
    plan, used = [], set()
    for n in (base, base+1, base+2):
        for s in shuffle(GROUPS.get(n, []), rnd)[:2]:
            if canon(s[1]) in used: continue
            used.add(canon(s[1])); plan.append(s)
            if len(plan) >= total: break
    if len(plan) < total:
        for s in shuffle(POOL, rnd):
            if len(plan) >= total: break
            if canon(s[1]) in used: continue
            used.add(canon(s[1])); plan.append(s)
    return shuffle(plan, rnd)[:total]

def build_cands(tgt_cells, n, opts):
    others = [c for (m2, c) in GROUPS[n] if canon(c) != canon(tgt_cells) and canon(c) != canon(mirror(tgt_cells))]
    cands = [(tgt_cells, True), (mirror(tgt_cells), False)]
    for c in others:
        if len(cands) >= opts: break
        cands.append((c, False))
    return cands

bad = []
TRIALS = 400
for base, opts in ((5, 4), (6, 4), (5, 3)):
    for t in range(TRIALS):
        rnd = random.Random(base*100003 + opts*1009 + t)
        sess = make_session(base, rnd)
        if len(sess) != 6: bad.append(('한 판 문제 수', base, len(sess)))
        ks = [canon(s[1]) for s in sess]
        if len(set(ks)) != 6: bad.append(('한 판 도형 중복', base, ks))
        for (n, cells) in sess:
            cands = build_cands(cells, n, opts)
            if len(cands) != opts: bad.append(('보기 수 부족', base, n, len(cands)))
            oks = [c for c in cands if c[1]]
            if len(oks) != 1: bad.append(('정답 개수', base, n, len(oks)))
            for vox, ok in cands:
                eq = canon(vox) == canon(cells)
                if ok and not eq: bad.append(('정답이 목표와 동치 아님', base, n))
                if not ok and eq: bad.append(('오답이 목표와 동치 = 애매한 문제', base, n))
            for a, b in itertools.combinations(cands, 2):
                if canon(a[0]) == canon(b[0]): bad.append(('보기끼리 같은 모양', base, n))
print(f'2) 문제 생성 시뮬레이션 {TRIALS*3}판 / {TRIALS*18}문제:',
      'OK — 애매한 문제 0, 보기 중복 0, 한 판 도형 중복 0' if not bad else f'FAIL {bad[:5]}')
sys.exit(1 if (bad or fail) else 0)
