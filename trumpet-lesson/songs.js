// 🎵 애창곡 — 전체 악보 이미지에서 옮긴 연주 가능한 2곡 (Nella Fantasia, Il Silenzio)
// Nella Fantasia: 원본 악보(1~7, 10~13번째 줄; 빨간 X로 표시된 8·9번째 중복 줄 제외)을 마디별로 판독해 옮김.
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
  }
];
