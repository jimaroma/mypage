// 🎵 애창곡 — 전체 악보 이미지에서 옮긴 연주 가능한 곡 (2026-12-19 갱신)
// 모든 곡은 Bb 트럼펫 '기보음' 기준. 각 곡의 조(key)와 이조 사유를 t 필드에 적는다.
window.TRUMPET_SONGS = [
  {
    slug: 'nella-fantasia',
    name: 'Nella Fantasia',
    m: '4/4', l: '1/8', k: 'C', t: 'Solo',
    base: 76,
    b: `G (3A/2G/2F/2 G3/2 G/2- G2 z G | (3cdc (3BcB A G G2- | G2 z G (3cdc (3BcB | A4- A (c B A) |
        G/2 F/2 G G4 z G | e d d c c2 z G | (e/2 d/2) (d/2 c/2) c4 (B/2 c/2) (B/2 c/2) | A4 z A (c f) |
        f e e4 (c a) | a6 (a g) | g6 (f e) | d6 e2 |
        e8 | z2 z c (f2 e2) | d6 c2 | c8- |
        c2 z2 z4 | G (3A/2G/2F/2 G3/2 G/2- G2 z G | (3cdc (3BcB A G G2- | G2 z G (3cdc (3BcB |
        A4- A (c B A) | G/2 F/2 G- G4 z G | e d d c c2 z G | (e/2 d/2) (d/2 c/2) c4 (B/2 c/2) (B/2 c/2) |
        A4 z A (c f) | f e e4 (c a) | a6 (a g) | g8- |
        g4 z4 | G (3A/2G/2F/2 G3/2 G/2- G2 z G | (3cdc (3BcB A G G2- | G2 z G (3cdc (3BcB |
        A4- A (c B A) | G/2 F/2 G- G4 z G | e d d c c2 z G | (e/2 d/2) (d/2 c/2) c4 (B/2 c/2) (B/2 c/2) |
        A4 z A (c f) | f e e4 (c a) | a6 (a g) | g6 (f e) |
        d6 e2 | e8 | z2 z c (f2 e2) | d6 c2 | !fermata!c8 |]`
  },
  {
    slug: 'il-silenzio',
    name: 'Il Silenzio (밤하늘의 트럼펫)',
    m: '4/4', l: '1/8', k: 'C', t: 'Tempo Rubato',
    base: 70,
    b: `G2 | c6 G3/2 c/2 | e8 | c4 e3 c | G6 z2 | G2 | z2 |
        M:12/8
        c6- c3 G2 c | e3- e- e/2 d/2 c/2 d/2 e3- e- e/2 d/2 c/2 d/2 | e12 | c2 d- d e2 f3- f- f/2 e/2 d/2 c/2 |
        d3- d- d/2 e/2 f/2 e/2 d6 | B2 c- c d2 e3- e- e/2 d/2 c/2 B/2 | c3- c- c/2 d/2 e/2 d/2 c3- c- c/2 d/2 e/2 d/2 | c12 |
        g2 e- e c2 g2 e- e c2 | d3- d- d/2 e/2 f/2 e/2 z6 | f2 d- d B2 f2 d- d B2 | c3- c- c/2 d/2 e/2 d/2 z6 |
        g2 e- e c2 g2 e- e c2 | F12 | f2 d- d B2 f2 d- d B2 | c6- c3 G3 |
        c6- c3 G2 c | c6 e3- e2 c | G6- G3 G3 | c6- c3 G3 |
        c6- c3 G2 c | e3- e- e/2 d/2 c/2 d/2 e3- e- e/2 d/2 c/2 d/2 | e12 | c2 d- d e2 f3- f- f/2 e/2 d/2 c/2 |
        d3- d- d/2 e/2 f/2 e/2 d3 z3 | B2 c- c d2 e3- e- e/2 d/2 c/2 B/2 | c3- c- c/2 d/2 e/2 d/2 c3- c- c/2 d/2 e/2 d/2 | c3- c- c/2 d/2 e/2 d/2 c6 |
        g2 e- e c2 g2 e- e c2 | d3- d- d/2 e/2 f/2 e/2 d6 | f2 d- d B2 f2 d- d B2 | c3- c- c/2 d/2 e/2 d/2 c6 |
        c6- c3 G3 | c6- c3 F2 c | e12 | c6 e3- e2 c |
        G6- G3 G3 | c6- c4 z2 |
        M:4/4
        z c c/2 c/2 c/2 c/2 e4 | G G/2 G/2 G/2 G/2 !fermata!c4 |]`
  },
  {
    slug: 'old-folks-at-home',
    name: 'Old Folks At Home (스와니 강)',
    m: '4/4', l: '1/8', k: 'D', t: 'Andante · 원본 D조(2♯) Bb 트럼펫용 이조 악보 그대로',
    base: 80,
    b: `F4 (E D) F E | D2 d2 (B d3) | F4 F2 D2 | E6 z2 | F4 (E D) F E | D2 d2 (B d3) | A2 (F D) E2 E E | D6 z2 |
        c3 d e2 A2 | A3 B A2 d2 | d2 B2 G2 B2 | A6 z2 | F4 (E D) F E | D2 d2 (B d3) | A2 (F D) E2 E E | D8 |]`
  },
  {
    slug: 'minuet-in-g',
    name: 'Minuet In G (G장조 미뉴엣)',
    m: '3/4', l: '1/8', k: 'D', t: 'Poco allegro · 원본 D조(2♯) Bb 트럼펫용 이조 악보 그대로',
    base: 112,
    b: `|: A2 (D E) F G | A2 D2 D2 | B2 (G A) B c | d2 D2 D2 | G2 (A G) F E | F2 (A F) E D | [1 C2 (D E) F D | E6 :| [2 E2 (F E) D C | D6 |]
        f2 (d e) f d | e2 (A B) c A | d2 (B c) d A | ^G2 (F ^G) E2 | (E F) (^G A) (B c) | d2 c2 B2 | c2 E2 ^G2 | A4 z2 |
        A2 (D C) D2 | B2 (D C) D2 | A2 G2 F2 | (E D) C D E2 | (A, B,) (C D) (E F) | G2 F2 E2 | (F A) D2 C2 | D6 |]`
  },
  {
    slug: 'amazing-grace-f',
    name: 'Amazing Grace (1) (F조 · Bb 이조판)',
    m: '3/4', l: '1/8', k: 'F', t: '느리게 · 원곡 F조(1♭) Bb 트럼펫용 이조 악보 그대로(실음 Eb조)',
    base: 72,
    b: `C2 | F4 (A F) | A4 G2 | F4 D2 | C4 C2 | F4 (A F) | A4 G2 | c6- | c4 A2 |
        c4 (A F) | A4 G2 | F4 D2 | C4 C2 | F4 (A F) | A4 G2 | F6- | F4 |]`
  },
  {
    slug: 'early-one-morning',
    name: 'Early One Morning (이른 아침에)',
    m: '2/4', l: '1/8', k: 'D', t: 'Moderato · 원본 D조(2♯) Bb 트럼펫용 이조 악보 그대로',
    base: 96,
    b: `D2 D D | (D F) A A | (B G) E D | (C E) A, A, | D D D D | (D F) A A | (B G) E C | D4 |
        E2 F G | (A F) D2 | E2 F G | (A F) D2 | (D F) A d | (d c) B G | (F E) (D C) | D4 |]`
  },
  {
    slug: 'santa-lucia',
    name: 'Santa Lucia (산타 루치아)',
    m: '3/4', l: '1/8', k: 'Bb', t: 'Moderato · 원본 Bb조(2♭) 그대로',
    base: 100,
    b: `G2 G3 c | (c B) B2 z2 | F2 F3 A | (A G) G2 z2 | E2 A2 G2 | (G ^F) =F2 z2 | F2 E2 D2 | A2 G2 z2 |
        e2 d2 c2 | (B A) d2 z2 | d2 c2 A2 | (^F G) c2 z2 | (e c) (c G) (G E) | (F d) d2 z2 | d2 e3 d | d2 c2 z2 |]`
  },
  {
    slug: 'poor-little-buttercup',
    name: 'Poor Little Buttercup (가련한 버터컵)',
    m: '3/4', l: '1/8', k: 'C', t: '부드럽게 · 원본 C조(조표 없음) 그대로',
    base: 92,
    b: `(G2 | G2 A2 c2 | B2 A2 G2) | (G2 A2 c2 | B2 A2 G2) | (c2 B2 c2 | d2 c2 A2) | (A6 | G2) z2 G2 |
        (A2 _B2 A2 | F2 E2 D2) | (G2 A2 G2 | E2 D2 C2) | (E2 G2 c2 | B2 A2 B2) | c6- | c4 |]`
  },
  {
    slug: 'hollo-arirang',
    name: '홀로 아리랑',
    m: '3/4', l: '1/8', k: 'G', t: '♩=120 · 원곡 F조(1♭) → Bb 트럼펫 +장2도 이조(G조, 1♯)',
    base: 120,
    b: `D E G2 G2 | A B B2 A2 | G2 (A G) E/2 D/2 E | D4 z2 | (B d) d2 d2 | B B A2 G2 |
        B B A2 G A | A4 z2 | d2 d2 d2 | B2 A2 G2 | B2 (A G) E/2 D/2 E | D4 z2 |
        G2 G2 A2 | B2 A2 G2 | E3 D E G | B4 z2 | D E G2 G2 | A B B2 A2 |
        G2 (A G) E/2 D/2 E | D4 z2 | (B d) d2 d2 | B2 A2 G2 | B B A2 G A | A4 z2 |
        d2 d2 d2 | B2 A2 G2 | B B A G E/2 D/2 E | D4 z2 | G2 G2 A2 | B2 A2 G2 |
        E3 D E G | G4 z2 | d2 d2 d2 | B2 A2 G2 | B B A G E/2 D/2 E | D4 z2 |
        G2 G2 A2 | B2 A2 G2 | E3 D E G | G6 |]`
  },
  {
    slug: 'seomjip-baby',
    name: '섬집 아기',
    m: '6/8', l: '1/8', k: 'F', t: '조금 느리게 · 원곡 F조(1♭) 그대로',
    base: 76,
    b: `C F G A G F | G3- G2 z | A2 F (G F) D | C3- C2 z | C F G A G F | G3- G2 z | A2 F (G D) E | F3- F2 z |
        G G G F G A | F3- F2 z | d2 d c2 A | G3- G2 z | c A G F G A | D3- D2 z | C2 F (E F) G | F3- F2 z |]`
  }
];
