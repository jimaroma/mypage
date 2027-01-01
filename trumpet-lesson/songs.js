// 🎵 애창곡 — 전체 악보 이미지에서 옮긴 연주 가능한 곡 (2026-12-19 갱신)
// 모든 곡은 Bb 트럼펫 '기보음' 기준. 각 곡의 조(key)와 이조 사유를 t 필드에 적는다.
window.TRUMPET_SONGS = [
  {
    slug: 'nella-fantasia',
    name: 'Nella Fantasia',
    m: '4/4', l: '1/8', k: 'C', t: 'Solo',
    base: 76,
    yt: 'https://www.youtube.com/watch?v=V_VPLLQIBEA',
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
    yt: 'https://www.youtube.com/watch?v=DRrTujHaHis',
    b: `G2 | c6 G3/2 c/2 | e8 | c4 e3 c | G3 z G2 |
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
    yt: 'https://www.youtube.com/watch?v=Rmr20GmR6dk',
    b: `F4 (E D) F E | D2 d2 (B d3) | A4 F2 D2 | E6 z2 | F4 (E D) F E | D2 d2 (B d3) | A2 (F D) E2 E E | D6 z2 |
        c3 d e2 A2 | A3 B A2 d2 | d2 B2 G2 B2 | A6 z2 | F4 (E D) F E | D2 d2 (B d3) | A2 (F D) E2 E E | D8 |]`
  },
  {
    slug: 'minuet-in-g',
    name: 'Minuet In G (G장조 미뉴엣)',
    m: '3/4', l: '1/8', k: 'D', t: 'Poco allegro · 원본 D조(2♯) Bb 트럼펫용 이조 악보 그대로',
    base: 112,
    yt: 'https://www.youtube.com/watch?v=Vem9J34I6oM',
    b: `|: A2 (D E) F G | A2 D2 D2 | B2 (G A) B c | d2 D2 D2 | G2 (A G) F E | F2 (A F) E D | [1 C2 (D E) F D | E6 :| [2 E2 (F E) D C | D6 |]
        f2 (d e) f d | e2 (A B) c A | d2 (B c) d A | ^G2 (F ^G) E2 | (E F) (^G A) (B c) | d2 c2 B2 | c2 E2 ^G2 | A4 z2 |
        A2 (D C) D2 | B2 (D C) D2 | A2 G2 F2 | (E D) C D E2 | (A, B,) (C D) (E F) | G2 F2 E2 | (F A) D2 C2 | D6 |]`
  },
  {
    slug: 'amazing-grace-f',
    name: 'Amazing Grace (F조 · Bb 이조판)',
    m: '3/4', l: '1/8', k: 'F', t: '느리게 · 원곡 F조(1♭) Bb 트럼펫용 이조 악보 그대로(실음 Eb조)',
    base: 72,
    yt: 'https://www.youtube.com/watch?v=pH8p-8DMTE4',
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
    yt: 'https://www.youtube.com/watch?v=m-QtGS6NG8M',
    b: `G2 G3 c | (c B) B2 z2 | F2 F3 A | (A G) G2 z2 | E2 A2 G2 | (G ^F) =F2 z2 | F2 E2 D2 | A2 G2 z2 |
        e2 d2 c2 | (B A) d2 z2 | d2 c2 A2 | (^F G) c2 z2 | e c c G (G E) | (F d) d2 z2 | d2 e3 d | d2 c2 z2 |]`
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
    yt: 'https://www.youtube.com/watch?v=yiPkin5fM34',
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
    yt: 'https://www.youtube.com/watch?v=muMcFEVpajw',
    b: `C F G A G F | G3- G2 z | A2 F (G F) D | C3- C2 z | C F G A G F | G3- G2 z | A2 F (G D) E | F3- F2 z |
        G G G F G A | F3- F2 z | d2 d c2 A | G3- G2 z | c A G F G A | D3- D2 z | C2 F (E F) G | F3- F2 z |]`
  },
  {
    slug: 'gukgi-gyeongrye',
    name: '국기에 대한 경례',
    m: '4/4', l: '1/8', k: 'C', t: 'Bb 트럼펫 3전조 교본 · ①개방음 C조 → ②1번 피스톤 Bb조(2♭) → ③1·2번 피스톤 A조(3♯) · 스타카토·페르마타',
    base: 88,
    yt: 'https://www.youtube.com/watch?v=dQmrfq6C2bQ',
    b: `[K:C] C4 G4 | G3 c e4 | G4 c4 | c3 e g4 | .e2 .g3/2 .e/2 c G .G2 | .e2 .g3/2 .e/2 c g e c | .G2 .G3/2 .G/2 G4 | C4 G4 | G3 c e4 | G4 c4 | c3 e g4 | .g2 .g3/2 .g/2 g e c e | .g2 .g3/2 .g/2 .g2 e c | .G2 .G3/2 .G/2 .G2 .e2 | !fermata!c8 || [K:Bb] C4 G4 | G3 c e4 | G4 c4 | c3 e g4 | .e2 .g3/2 .e/2 c G .G2 | .e2 .g3/2 .e/2 c g e c | .G2 .G3/2 .G/2 G4 | C4 G4 | G3 c e4 | G4 c4 | c3 e g4 | .g2 .g3/2 .g/2 g e c e | .g2 .g3/2 .g/2 .g2 e c | .G2 .G3/2 .G/2 .G2 .e2 | !fermata!c8 || [K:A] C4 G4 | G3 c e4 | G4 c4 | c3 e g4 | .e2 .g3/2 .e/2 c G .G2 | .e2 .g3/2 .e/2 c g e c | .G2 .G3/2 .G/2 G4 | C4 G4 | G3 c e4 | G4 c4 | c3 e g4 | .g2 .g3/2 .g/2 g e c e | .g2 .g3/2 .g/2 .g2 e c | .G2 .G3/2 .G/2 .G2 .e2 | !fermata!c8 |]`
  },
  {
    slug: 'gibbeuda-guju',
    name: '기쁘다 구주 오셨네 (찬송가 115장)',
    m: '2/4', l: '1/8', k: 'C', t: 'ANTIOCH · 원보 C조(조표 없음) 그대로 · C4~C5 19마디',
    base: 92,
    yt: 'https://www.youtube.com/watch?v=7nfisM6r1_A',
    b: `c2 B3/2 A/2 | G3 F | E2 D2 | C3 G | A3 A | B2 z B | c3 c | c B A G | G3/2 F/2 E c | c B A G | G3/2 F/2 E E | E E E E/2 F/2 | G3 F/2 E/2 | D D D D/2 E/2 | F3 E/2 D/2 | C c2 A | G3/2 F/2 E F | E2 D2 | C4 |]`
  },
  {
    slug: 'besame-mucho',
    name: 'Besame Mucho (베사메 무초)',
    m: '4/4', l: '1/8', k: 'F', t: 'Moderato · 원보 1♭(Dm) 그대로 · 20마디(세뇨는 14마디~)',
    base: 88,
    yt: 'https://www.youtube.com/shorts/dtdBn0fPMuk',
    b: `z G B d f e2 d- | d e2 f- f d3 | z G B d f e2 d- | d e2 f- f2 z2 | z G B d f e2 d- | d e2 f f z d/2 e/2 f/2 ^f/2 |
g g z g z f z e | z _e z d- d2 z G | z D z c z B z A | z c z B z A z G | z B z A z G z F | z2 A B- B2 A2 | z2 A B- B2 A2 |
D3 D D4 | z4 (3D2E2F2 | G4 G4 | z8 | (3G2G2G2 (3A2A2A2 | (3B2B2B2 (3^c2d2e2 | A8 |]`
  },
  {
    slug: 'eoneu-60dae',
    name: '어느 60대 노부부의 이야기',
    m: '4/4', l: '1/8', k: 'D', t: '원곡 C → Bb 이조(D조) · D.S. 반영(1~50 → 26~41 → 51~54) · 70마디',
    base: 80,
    yt: 'https://www.youtube.com/watch?v=ps7CUSkoduk',
    b: `z6 A A | A3 A- A2 G G | F E D4 z d | B2 B c d d c B | A6 z A | A3 A- A A G F | E6 z2 | E E E F G G F E | D6 A A | A3 A- A2 z G | F E D4 z d | B2 B c d d c B- | B A- A4 z A/2 A/2 | A3 A A A G F | E6 z2 | z E/2 E/2 E E/2 F/2 z G/2 F/2- F E | D6 z2 | z2 A A A A- A G | F E E4 z d | B2 B c d d c B- | B A- A4 z A/2 A/2 | A3 A A A G F | E6 z2 | z E/2 E/2 E E/2 F/2 z G/2 F/2- F E | D6 z B/2 c/2 | d3 d e d- d B | A6 z A/2 A/2 | A4 A2 G F/2 E/2 | F2- F3/2 G/2 A2 z B/2 c/2 | d3 d e d d B | A6 z B/2 B/2 | B4 (3B2d2f2 | e6 z2 | z8 | z2 (3AAA A2 (3GFE | D6 z d | B3 c d d c B | A6 z F/2 G/2 | A4 z A G F | E6 z2 | z E/2 E/2 E/2 E/2 E/2 F/2 z G/2 F/2- F E | D6 z2 | z2 (3AAA- A2 G F | E D- D4 z d | B3 B/2 c/2 d2 c B | A6 z F/2 G/2 | A4 z A G F | E6 z2 | z E/2 E/2 (3EEF G2 F E | D6 z B/2 c/2 ||
        d3 d e d- d B | A6 z A/2 A/2 | A4 A2 G F/2 E/2 | F2- F3/2 G/2 A2 z B/2 c/2 | d3 d e d d B | A6 z B/2 B/2 | B4 (3B2d2f2 | e6 z2 | z8 | z2 (3AAA A2 (3GFE | D6 z d | B3 c d d c B | A6 z F/2 G/2 | A4 z A G F | E6 z2 | z E/2 E/2 E/2 E/2 E/2 F/2 z G/2 F/2- F E ||
        z E/2 E/2 (3EEF G2 F E | D6 z2 | z E/2 E/2 (3EEF G2 F E | D6 z2 |]`
  },
  {
    slug: 'libertango',
    name: 'Libertango',
    m: '4/4', l: '1/8', k: 'D', t: 'C 트럼펫 원보 → Bb 이조(D조, 2♯) · ♩=152 · 앞 15마디·뒤 16마디 쉼표는 1마디 z8로 간결화 · 2026-12-19 원보 8단 1:1 재전사(16분음표·셋잇단·임시표 ♯♭♮ 반영 · 51마디 수록) · 2026-12-19 밤 새 원본 사진 1:1 재검증으로 타이 4곳 보완·26마디 리듬(z2 d/2 c/2)·48마디 ♭(_b)·타이 보정',
    base: 152,
    yt: 'https://www.youtube.com/watch?v=q8xEE_NMr9c',
    b: `z8 | z4 z2 z d/2 c/2 | f8- | f F3 e d c B | c8- |
        c6 z2 | e8- | e F3 d c B ^A | B8- | B6 B c | d8- | d B3 d c d B |
        c8- | c6 z C | c c7- | c c c2 c d c B | c8 | z _b g f e d c F | A7 =C/2 B,/2 |
        ^A, B, F A G/2 F/2 E2 F | G8- | G4 z4 | (3GFG G6 | z B A G/2 A/2 A G/2 F/2- F E | F8 |
        z4 z2 F d/2 c/2 | f8- | f F z F e d c B | c8- | c4 z4 | e8- | e F2 F d c B ^A |
        B8- | B4 z2 B c | d8- | d B2 B d c d B | c8- | c6 z C | c8- |
        c e2 c c d c B | c8 | z C/2 D/2 E/2 F/2 G/2 ^G/2 A/2 ^A/2 B/2 c/2 d/2 e/2 f/2 g/2 | a6 z =c/2 B/2 | ^A B f a g/2 f/2 e2 f |
        g6 z2 | z8 | g f g6 | z _b a g a- a g/2 f/2- f/2 e/2 | f6 z2 | z8 | z8 |]`
  },
  {
    slug: 'woman-in-love',
    name: 'Woman in Love',
    m: '4/4', l: '1/8', k: 'Bb', t: '♩=90 · 원보 2♭(Bb조) 그대로 · 원보 53마디 완곡(앞 1~4·끝 52~53 멀티쉼표는 1마디 z8로 간결화 → 47마디 수록, 중간 2/4 변박 4곳, 셋잇단음표 포함)',
    base: 90,
    yt: 'https://www.youtube.com/watch?v=Mf5ZVO12xWM',
    b: `z8 | z d d d c B A G- | G2 z B A2 F D- | D2 z G F G F D- | D6 z2 | z ^G G G G c B =G- |
G2 z G G A2 B- | B B2 B B d c A- | A6 z2 | z d d d c B A G- | G2 z B A2 F D- |
D2 z G F G F D- | D6 z2 | z c c c c d e d- | d/2 c/2 B z B c d e d- | d/2 c/2 B- B2 z4 |
z8 | z G G G ^F G A B | B2 z B A B A G- | G B2 B A B c d- | d4 z4
M:2/4
| z2 (3zcd
M:4/4
| f6- (3fed | f8 | (3e2d2c2 (3e2d2c2 | d6 z2 | (3cde d6 | z8
M:2/4
| z4
M:4/4
| z d d d c B c d | d2 z d c d c d- | d4 z4 | z8
M:2/4
| z2 (3zcd
M:4/4
| f6- (3fed | e8 | (3e2d2c2 (3e2d2c2 | d8 | z8 | z B B B A B c d- | d4 z4
M:2/4
| z2 (3zcd
M:4/4
| f6- (3fed | e8 | (3e2d2c2 (3e2d2c2 | A8 | z8 |]`
  },
  {
    slug: 'when-a-child-is-born',
    name: 'When a child is born',
    m: '4/4', l: '1/8', k: 'F', t: '원보 1♭(F조) 4/4 그대로 · 37마디 완곡(1~3·36~37마디 온쉼표 포함, 앞 4마디 픽업)',
    base: 80,
    yt: 'https://www.youtube.com/watch?v=SBqdfigYJdQ',
    b: `z8 | z8 | z8 | z4 z C F/2 G/2 A- | A2 z2 G A/2 B/2- B E | F2 z2 z C F A/2 c/2- |
c2 z2 d e d A | G2 z2 z2 z d/2 c/2 | d c/2 B/2- B2 e f g e/2 c/2- | c2 z2 A3/2 G/2- G F |
c2 z2 G A/2 B/2- B E | F2 z2 z C/2 F/2- F G/2 A/2- | A2 z2 G/2 A3/2 B E/2 F/2- | F2 z2 z C/2 F/2- F A/2 c/2- |
c2 z2 d e d A/2 A/2 | G2 z2 z2 z d/2 c/2 | d c/2 B/2- B2 e f/2 f/2 g e/2 c/2- | c2 z2 A3/2 G/2- G F/2 c/2- |
c2 z2 G A/2 B/2- B E | F4 z C/2 F/2- F G/2 A/2- | A2 z2 G3/2 A/2 B E/2 F/2- | F2 z2 z C/2 F/2- F A/2 c/2- |
c2 z2 d e- e/2 d/2 A/2 A/2- | A G- G2 z2 z d/2 c/2 | d c/2 B/2- B2 e f g3/2 e/2 | c2 z2 A3/2 G/2- G F/2 c/2- |
c2 z2 G A/2 B/2- B E | F4 z C/2 F/2- F G/2 A/2- | A2 z2 G/2 A3/2 B3/2 E/2 | F4 z C F A/2 c/2- |
c2 z2 d e d/2 A A/2- | A/2 G3/2 z2 z3/2 d/2- d d/2 c/2 | d f/2 B/2- B2 e f g3/2 e/2 | c4 A3/2 G/2- G F/2 d/2- |
d c- c2 G A/2 B/2- B E | z8 | z8 |]`
  },
  {
    slug: 'my-heart-will-go-on',
    name: 'My Heart Will Go On',
    m: '4/4', l: '1/8', k: 'G', t: 'Moderato ♩=100 · Arr. Steve Poposki · 원보 G조(1♯) 4/4 · 앞 1~12마디 멀티쉼표는 z8 1마디로 간결화 · 13~74마디 완곡(63마디 수록)',
    base: 100,
    yt: 'https://www.youtube.com/watch?v=YL0wopu5JUA',
    b: `z8 | G3 G G2 G2 | F2 G2- G3 G | F2 G4 A2 | B4 A4 |
G3 G G2 G2 | F2 G4 G2 | D8 | z8 |
G3 G G3 G | F2 G4 G2 | F2 G4 A2 | B4 A4 |
G3 G G2 G2 | F2 G4 G2 | D8 | z8 | G8 | G6 D2 |
d4 c2 B2 | A4 B2 c2 | A4 A2 G2 | F2 G4 F2 | E6- E F/2 E/2 |
D4 C4 | G8 | A6 D2 | d4 c2 B A- |
A4 B2 c2 | B4 A2 G2 | F2 G4 F2 | F2 G4 A2 | B4 A4 |
G6 z2 | G3 G G2 G2 | F2 G4 G2 | F2 G4 A2 | B4 A4 |
G2 G4 G2 | F2 G2- G3 G | D8 | z8 |
G3 G G3 G | F2 G4 G2 | F2 G4 A2 | B4 A4 |
G3 G G2 G2 | F2 G4 G2 | D8 | z8 | G8 | A6 D2 |
d4 c2 B2 | A4 B2 c2 | B4 A2 G2 | F2 G4 F2 | E8 |
D4 C4 | G8 | A6 D2 | d4 c2 B A- | A4 B2 c2 | B4 A2 G2 |]`
  },
  {
    slug: 'sweet-dreams',
    name: 'Sweet Dreams',
    m: '4/4', l: '1/8', k: 'F', t: '원보 1♭(F조) 4/4 · 1페이지 보이는 73마디까지 수록 · 앞 8마디 멀티쉼표는 1마디(z8)로 간결화 · 중간 2마디·6마디·끝 7마디(73~79) 멀티쉼표도 각각 z8 1마디로 간결화 · 2/4·3/4 변박 2곳 · 임시표 E♭·C♯ 포함',
    base: 88,
    yt: 'https://www.youtube.com/watch?v=v-NtwUp8akg',
    b: `z8 | z2 F2 F2 D2 | F F2 E E2 z2 | F F D F F2 D F | F G2 E E2 z2 | F F D F F2 D F | F F2 E E4 | F2 D F F D z2 | F F G F F E E2 | F F D2 F2 D F | F F E6 | F F D F F2 D F | F F G2 E4 | F F D F F2 D F | F F2 E E4 | z F2 F _E D F F
M:2/4
| D2 z2
M:4/4
| F F G F F D2 z | d8 | d4 ^c4 | F6 A2 | B8 | z8 | z2 F2 F2 D2 | F F2 E E2 z2 | F F D F F2 D F | F F2 E E4 | F2 D F F2 D F | F G2 E E2 z2 | F D F F D2 z2 | F F G F F E E2 | F F D2 F2 D F | F D E4 z2 | F F D2 F2 D F | F G3 E4 | F F D2 F2 D F | F E E2 z4 | F F D2 F2 D F | F G3 F2 E2 | D6 z2 | z8 | z2 z2 z2 c/2 f/2 d/2 c/2 | d8 | d4 B2 c2 | c B A D D4 | D4 z A c d | d8- | d4 _a g f d- | d8- | d8 | z2 F2 F2 E2 | F F2 E E2 z2
M:3/4
| F F D F D F
M:4/4
| F F G2 E2 z2 | F F D F F2 D2 | F F2 E E2 z2 | F2 D F F D z2 | F F G F F E E2 | F2 D4 z2 | z8 |]`
  },
  {
    slug: 'my-way',
    name: 'My Way',
    m: '4/4', l: '1/8', k: 'F', t: '유튜브 My Way by Frank Sinatra (Trumpet Cover) — Mr.B\'s Covers 영상의 악보를 1~83마디 1:1 전사 · 원보 조표 1♭ 기보 F조(Bb 트럼펫 기준, 실음 E♭조 — 프랭크 시나트라 원곡보다 반음↑) · 4/4 ♩=76 · 전 83마디 모두 4/4(변칙 박자 없음) · 셋잇단음표 12곳(34·40·44·49·57·60·62·63·64·65·66·68마디, 34·62·66마디는 4분 셋잇단) · 임시표 F♯(6·22·50마디), B♮(11·12·27·35·36·55·63·64마디) · 표기 slower(72)·a little faster(75)·slower(78), mp(2마디 픽업)·mf(18·46마디 픽업)·f(34·62마디), 악센트(41·64·66마디), 스타카토(11마디 C5 두 음) · 72~77·78~83마디는 한 줄 6마디 · 도돌이표·1·2번 괄호 없음',
    base: 76,
    yt: 'https://youtu.be/Esf5t7z1YgA',
    b: `z8 | z4 z2 z C | A4 z3/2 C/2 A3/2 C/2 | A4 z3/2 C/2 A/2 G3/2 | A4 z3/2 C/2 A G |
        G ^F- F2 z2 z D | B4 z D B/2 A B/2- | B4 z D B A |
        B2 z2 z3/2 C/2 c G | B A- A2 z2 z F | c4 z3/2 =B/2 c c | c2- c z z =B2 c/2 d/2 |
        c2 z B- B2 B A | c B- B2 z2 c2 | A4 z C B3/2 A/2 | G2 z2 E2 F/2 G3/2 |
        z G- G6 | F4 z2 z C | A2 z2 z c- c A/2 G/2 | A4 z3/2 C/2 A/2 G/2 A- |
        A2 z2 z G A3/2 G/2 | G ^F- F2 z2 z D | B2 z2 B/2 A3/2 B3/2 A/2 | B2 z2 z3/2 D/2 B A |
        B2 z2 z c/2 c/2- c3/2 G/2 | B A- A2 z2 z F | c4- c =B- B c/2 B/2 |
        c2 z2 z D A c | B2 z2 z3/2 G/2 B3/2 A/2 | c B- B2 z2 z B | A4 z B B3/2 A/2 |
        G2 z2 E2 F/2 G/2 z | z G- G6 | F4 (3A2B2c2 | c4 z d c3/2 =B/2 |
        c2 z2 z =B c3/2 d/2 | d2 z2 e3/2 e/2 d3/2 c/2 | c4 z d e f | d4 z3/2 d/2 f d |
        e4 z2 (3e f g | g2 z2 z a- a e/2 g/2 | f2- f z z f f3/2 d/2 | d4 z d g3/2 f/2 |
        e4 z2 (3e f g | g8 | f4 z2 z C | A4- A3/2 C/2 A3/2 G/2 |
        A4- A3/2 C/2 A3/2 G/2 | A2- A z2 z (3C A G | G ^F- F4 z D | B4 z3/2 D/2 B3/2 A/2 |
        B4- B3/2 D/2 B3/2 A/2 | B4- B c- c3/2 G/2 | B2 A2 z2 z F | c2 z2 z =B c/2 B3/2 |
        c2 z2 z2 d A/2 c/2 | B4 z2 (3B B A | c B- B2 z2 z c | A4 z C B A |
        G4 z2 (3E F G | z2 G6 | F3 A (3A2B2c2 | c4 z2 (3d c =B |
        c2 z2 z2 (3=B c d | d4 z2 (3e d c | d2 z2 (3d2e2f2 | f4 z2 f g/2 f/2 |
        e4 z2 (3e f g | g4 z g a g | f4 z2 z/2 f/2 f/2 f/2 | f4- f z f f/2 g/2 |
        e2 z2 z e f/2 g/2 z | g8 | f6 z2 | z8 | z8 | z8 |
        z8 | z8 | z4 E2 F/2 G3/2 | G8 | F4- F z z2 | z8 |]`
  },
  {
    slug: 'buglers-holiday',
    name: 'Bugler\'s Holiday (트럼펫 부는 휴일)',
    m: '2/4', l: '1/8', k: 'C', t: 'Allegro vivo · 원보 C조(조표 없음) 그대로 · 1페이지 9단 A·B·C 섹션 44마디 수록 · 꾸밈음(트릴)·스타카토·악센트 표시는 제외 · 원보 21마디는 1.5박 인쇄라 4분음표로 보정 · 24마디 온마디 쉼표',
    base: 132,
    yt: 'https://www.youtube.com/watch?v=hpSfagmd6EU',
    b: `G G/2 G/2 B G | B G/2 B/2 d z | B B/2 B/2 d B | d B/2 d/2 f z | z d/2 d/2 g d | f d/2 d/2 d g | f d g d | f d z2 | G z c z | e z g2 | f/2 f/2 f/2 f/2 f f | f e d c | G z B z | d z f2 | e/2 e/2 e/2 e/2 e d | c z z2 | G z c z | e z g2 | f/2 f/2 f/2 f/2 f f | f e d c | A/2 A/2 A/2 A/2 A2 | G A B d | c z z2 | z4 | G c f g | f/2 f/2 f/2 f/2 f f | f e d c | G2 A2 | d2 f2 | f/2 f/2 f/2 f/2 f d | c z z2 | G2 c2 | e2 g2 | f/2 f/2 f/2 f/2 f f | f e d c | G/2 G/2 G/2 G/2 G2 | G A B d | c z z2 | z2 d d | g2 c3/2 c/2 | e2 G3/2 G/2 | B4 | B g/2 g/2 g f | d/2 d/2 e d c/2 c/2 |]`
  },
  {
    slug: 'you-raise-me-up',
    name: 'You Raise Me Up',
    m: '4/4', l: '1/8', k: 'E', t: '트럼펫정현지 연주 · 원보 E조(♯4) 그대로 · 20마디부터 [K:F#] F♯조(♯6) → 48마디 E조 복귀 → 49마디 [K:D] D조(♯2) → 53마디 [K:G] G조(♯1) · 원보 인쇄 마디 1~30·48~69(중간 31~47은 빠진 판본) · 인쇄 52·60마디는 3박, 59마디는 3.75박, 끝 69마디는 2박으로 인쇄되어 원보 그대로 수록',
    base: 66,
    yt: 'https://youtu.be/jZInx9U7Ido',
    b: `z8 | z4 z3/2 B,/2 B, E | G2 z3/2 F/2 F3/2 E/2 E3/2 C/2 | B,/2 E3/2 z2 z3/2 E/2 E/2 G3/2 | B2 z3/2 E/2 c B B/2 B/2 G | F4 z3/2 B/2 B d | e2 z3/2 d/2 d3/2 c/2 (3BAB | B2 G2 z3/2 E/2 B A | G2 z3/2 G/2 G F/2 E/2 D D | E E3 z3/2 B/2 c d | e2 z3/2 e/2 d3/2 c/2- c B/2 A/2 | B2 G2 z3/2 B/2 f e/2 e/2- | e2 z3/2 e/2 d3/2 c/2- c B/2 A/2 | B4 z2 B d | e2 z3/2 e/2 d3/2 c/2- c B/2 A/2 | B2 G2 z3/2 E/2 B A/2 A/2 | G2 z3/2 G/2 G F/2 E/2 D2 | E E3 z4 | z8 | [K:F#] z8 | z8 | z4 z3/2 c/2 d e | f2 z3/2 f/2 e3/2 d/2- d c/2 B/2 | c3/2 A/2 F2 z3/2 c/2 g f/2 g/2 | f2 z3/2 e/2 e3/2 d/2- d c/2 B/2 | c4 z2 c B/2 A/2 | A2 z3/2 A/2 B A B/2 B/2 d | c2 f2 z3/2 C/2 c3/2 B/2 | A2 z3/2 A/2 A3/2 G/2 F =E/2 F/2 | F4 z4 | [K:E] z4 z =d e f | [K:D] g3 f f/2 e/2 e d/2 c/2 d | d2 B2 z3/2 d/2 a/2 g g/2 | a/2 g3/2 g f f/2 e/2 e d c/2 d/2 | d2 z3/2 b/2- b/2 a/2- a/2 g/2 | [K:G] g3 f f/2 e/2 e d/2 c/2 d | d2 g2 z3/2 D/2 d/2 c c/2 | B2 z3/2 B/2 c3/2 B/2 A/2 G G/2- | G/2 G3 z z d/2 e f | g3 f f/2 e/2 e d/2 c/2 d | d2 e2 z3/2 d/2 a2 | g/2 g3/2 z f/2 f/2 e/2 e d/2 c/2 d- | d/2 d3/2 z/2 z3/2 d f | g3 f f/2 e/2 e/2 d/2 c3/2 d/2 | d2 g2 z3/2 D/2 d/2 c/2 c | B2 z3/2 B/2 B A/2 G/2 F G- | G G3- G4 | z4 z3/2 D/2 G B | B4 B3 c | B3/2 A/2 A/2 G/2 G/2 F/2- F3 G- | G G3- G4- | G4 |]`
  },
  {
    slug: 'yeotsarang-trumpet',
    name: '옛사랑을 위한 트럼펫 (꽃피는 봄이 오면 OST)',
    m: '4/4', l: '1/8', k: 'F', t: '영화 《꽃피는 봄이 오면》 OST · 조성우 작곡 · 나팔나팔 트럼펫(B♭) 반주악보(b1) 56마디 중 트럼펫 멜로디 10~25·34~49마디를 1:1 전사 · 앞 1~9마디(1마디 1/4 픽업 쉼표 포함)·26~33마디·50~56마디의 온쉼표는 각각 z8 1마디로 간결화(35마디 수록) · 원보 1♭ F조(실음 E♭조) 4/4 · ♩≈64 · 반주 가이드(B.G.) 단은 수록하지 않음',
    base: 64,
    yt: 'https://www.youtube.com/watch?v=c5SLVFxk3pc',
    b: `z8 | z2 e f e2- e A | c8 | z2 c d c2- c F | c6 e/2 f/2 e/2 f/2 | d6 d/2 e/2 d/2 e/2 | c6 F d | c6 D2 |
        F6 F G | A4 z F A d | c6 F E | F4 F E F c- | c2 A4 e/2 f/2 e/2 f/2 | d6 d/2 e/2 d/2 e/2 | c6 F d | c6 D2 | F8 |
        z8 | z2 e f e2- e A | c8 | z2 c d c2- c F | c6 e/2 f/2 e/2 f/2 | d6 d/2 e/2 d/2 e/2 | c6 F d | c6 D2 |
        F6 F G | A4 z F A d | c6 F E | F4 F E F c- | c2 A4 e/2 f/2 e/2 f/2 | d6 d/2 e/2 d/2 e/2 | c6 F d | c6 D2 | F8 | z8 |]`
  },
  {
    slug: 'what-a-wonderful-world',
    name: 'What a Wonderful World',
    m: '4/4', l: '1/8', k: 'G', t: 'Louis Armstrong · Bob Thiele & George David Weiss · Trumpet Covers 악보 영상 37마디 1:1 전사 · 원보 1♯ G조(실음 F조) 4/4 · ♩=65 · [A] 3마디~, [B] 18마디~ · 1마디 온쉼표, 2마디는 점2분쉼표 뒤 D4 F4 픽업 · 셋잇단음표(8분·4분) 다수, 19·21마디 A♯4(^A), 33마디 페르마타 · 33·34마디 마지막 박은 셋잇단 4분+8분(B·B / G·A)',
    base: 65,
    yt: 'https://www.youtube.com/watch?v=BtfnwiOaD1c',
    b: `z8 | z6 D F | G3 B d4 | z e e e d4 | z c c c B4 | z A A A G2- (3GGG- | G2 (3GGG G4 | z2 G G (3F2G2A2 |
        B2- (3BcB A2 (3zDF | G3 B d3 d | e3 e d3 z | c2- (3ccc B3 B | A2- (3ABA G2- (3GGG- | G2 (3GGG G4 | z2 G G (3F2G2A2 |
        G6 z2 | z6 G2 | A A A A A D2 D | c B B ^A B3 G | A A A A A D2 D | c B B ^A B2 B d | e2 e e d3 z | z e e e d4 | z e e e d d3 |
        c2 B2 A2 (3zDF | G3 B d3 d | e3 e d4 | z c c c B3 B | A3 A G2- (3GGG | G2- (3GGG G4 | z2 G G (3F2G2A2 | B8- |
        !fermata!B4 z2 (3B-B B | B2 (3G-G A G4 | z2 G G (3F2G2A2 | G8- | G4 z4 |]`
  },
  {
    slug: 'over-the-rainbow',
    name: 'Over the Rainbow (오즈의 마법사)',
    m: '4/4', l: '1/8', k: 'C', t: '영화 《오즈의 마법사》 · Harold Arlen · Trumpet Covers 악보 영상 36마디 1:1 전사 · 원보 조표 없음 C조(실음 B♭조) 4/4 · [A] 13마디~, [B] 21마디~, [C] 29마디~ · 앞 1~4마디 4마디 멀티쉼표는 z8 1마디로 간결화(33마디 수록) · 23~24마디 A4 붙임줄, 26마디 F♯4(^F)',
    base: 96,
    yt: 'https://www.youtube.com/watch?v=G8rSDQVGrM0',
    b: `z8 | C4 c4 | B2 G A B2 c2 | C4 A4 | G8 | C4 F4 | E2 C D E2 F2 | D2 B, C D2 E2 | C4 z2 z2 |
        C4 c4 | B2 G A B2 c2 | C4 A4 | G8 | C4 F4 | E2 C D E2 F2 | D2 B, C D2 E2 | C6 z G |
        E G E G E G E G | F G F G F G F G | A4- A4- | A6 z G | E G E G E G E G | ^F A ^F A ^F A ^F A | B4 B4 | d4 A4 |
        C4 c4 | B2 G A B2 c2 | C4 A4 | G8 | C4 F4 | E2 C D E2 F2 | D2 B, C D2 E2 | C8 |]`
  },
  {
    slug: 'we-wish-you-a-merry-christmas',
    name: 'We Wish You a Merry Christmas',
    m: '3/4', l: '1/8', k: 'G', t: '크리스마스 캐럴 · 원곡 G조(1♯, 기보음 D4~D5, 실음 F조) 3/4 · ♩≈108 · Best Trumpet Covers 유튜브 쇼츠 악보(2026-12-23)와 같은 G조 표기 · 1절 We wish you a Merry Christmas – 후렴 Good tidings we bring – 2절 Oh, bring us a figgy pudding – 후렴 – 3절 We won\'t go until we get some – 후렴 – 4절 We wish you a Merry Christmas – 후렴 · 픽업 1박 D4 + 64마디(16마디×4절, 후렴 4회)',
    base: 108,
    yt: 'https://www.youtube.com/shorts/PU3A_J6z2pM',
    b: `D2 | G2 G A G F | E2 E2 E2 | A2 A B A G |
        F2 D2 D2 | B2 B c B A | G2 E2 D D | E2 A2 F2 | G4 D2 |
        G2 G2 G2 | F4 F2 | G2 F2 E2 | D4 A2 |
        B2 A2 G2 | d2 D2 D D | E2 A2 F2 | G4 D2 |
        G2 G A G F | E2 E2 E2 | A2 A B A G |
        F2 D2 D2 | B2 B c B A | G2 E2 D D | E2 A2 F2 | G4 D2 |
        G2 G2 G2 | F4 F2 | G2 F2 E2 | D4 A2 |
        B2 A2 G2 | d2 D2 D D | E2 A2 F2 | G4 D2 |
        G2 G A G F | E2 E2 E2 | A2 A B A G |
        F2 D2 D2 | B2 B c B A | G2 E2 D D | E2 A2 F2 | G4 D2 |
        G2 G2 G2 | F4 F2 | G2 F2 E2 | D4 A2 |
        B2 A2 G2 | d2 D2 D D | E2 A2 F2 | G4 D2 |
        G2 G A G F | E2 E2 E2 | A2 A B A G |
        F2 D2 D2 | B2 B c B A | G2 E2 D D | E2 A2 F2 | G4 D2 |
        G2 G2 G2 | F4 F2 | G2 F2 E2 | D4 A2 |
        B2 A2 G2 | d2 D2 D D | E2 A2 F2 | G4 |]`
  },
  {
    slug: 'cinema-paradiso',
    name: 'Cinema Paradiso (시네마 천국)',
    m: '4/4', l: '1/8', k: 'C', t: '영화 《시네마 천국》 Love Theme · 엔니오 모리코네 · C장조(기보음 E4~F5) 4/4 · ♩≈66 · 서정적인 레가토 16마디',
    base: 66,
    b: `E2 G2 c4 | B3 A G4 | F2 A2 d4 | c3 B A4 |
        G2 B2 e4 | d3 c B4 | A2 c2 f4 | e8 |
        e2 d2 c4 | d2 c2 B4 | c2 B2 A4 | B2 A2 G4 |
        F2 A2 d2 c2 | B2 A2 G2 F2 | E2 G2 c2 B2 | c8 |]`
  },
  {
    slug: 'moon-river',
    name: 'Moon River (문 리버)',
    m: '3/4', l: '1/8', k: 'C', t: '영화 《티파니에서 아침을》 OST · 헨리 맨시니 · C장조(기보음 B3~E5) 3/4 · ♩≈84 · 느린 왈츠 40마디',
    base: 84,
    b: `G4 d2 | c6 | B3 A G F | E4 G2 | C6- | C4 D2 | E6- | E6 |
        A4 e2 | d6 | c3 B A G | F4 A2 | G4 c2 | E4 G2 | F6- | F4 G2 |
        E4 G2 | C4 G2 | E4 G2 | C4 G2 | A2 c2 e2 | d2 c2 A2 | G6- | G6 |
        G4 d2 | c6 | B3 A G F | E4 G2 | C4 D2 | E4 G2 | A4 c2 | B6 |
        c2 e2 d2 | c4 G2 | A2 c2 B2 | A4 E2 | F4 A2 | G4 B,2 | C6- | C6 |]`
  },
  {
    slug: 'love-story',
    name: 'Love Story (러브 스토리)',
    m: '4/4', l: '1/8', k: 'Am', t: '영화 《러브 스토리》 OST (Where Do I Begin) · 프란시스 레이 · Am(기보음 B3~C5) 4/4 · ♩≈82 · 16마디',
    base: 82,
    b: `z2 E2 c2 E2 | c2 E2 c2 E2 | z2 E2 c2 B2 | A6 z2 |
        z2 D2 B2 D2 | B2 D2 B2 D2 | z2 D2 B2 A2 | ^G6 z2 |
        z2 C2 A2 C2 | A2 C2 A2 C2 | z2 C2 A2 G2 | F6 z2 |
        z2 B,2 G2 F2 | E4 F4 | E2 c2 B2 ^G2 | A6 z2 |]`
  },
  {
    slug: 'a-time-for-us',
    name: 'A Time for Us (로미오와 줄리엣)',
    m: '4/4', l: '1/8', k: 'Am', t: '영화 《로미오와 줄리엣》 OST · 니노 로타 · Am(기보음 E4~E5) 4/4 · ♩≈76 · 서정 발라드 16마디',
    base: 76,
    b: `E4 A2 c2 | B4 A2 G2 | A4 F4 | E8 |
        E4 A2 c2 | B4 A2 G2 | A4 ^G4 | A8 |
        c4 d2 e2 | d4 c2 B2 | c4 A4 | G8 |
        A4 B2 c2 | B4 A2 ^G2 | A4 E4 | A8 |]`
  },
  {
    slug: 'la-vie-en-rose',
    name: 'La Vie En Rose (라 비 앙 로즈)',
    m: '4/4', l: '1/8', k: 'C', t: '에디트 피아프 · 루이 암스트롱 트럼펫 대표곡 · C장조(기보음 B3~G5) 4/4 · ♩≈80 · 16마디',
    base: 80,
    b: `c4 B2 A2 | G2 E2 C4 | B4 A2 G2 | F2 D2 B,4 |
        A4 G2 F2 | E2 G2 c4 | B4 A2 G2 | G8 |
        c4 B2 A2 | G2 E2 C4 | d4 c2 B2 | A2 F2 D4 |
        e4 d2 c2 | B2 d2 g4 | e4 d2 B2 | c8 |]`
  },
  {
    slug: 'fly-me-to-the-moon',
    name: 'Fly Me to the Moon',
    m: '4/4', l: '1/8', k: 'C', t: '바트 하워드 · 스탠다드 재즈 스윙 입문 1순위 · C장조(기보음 C4~E5) 4/4 · ♩≈112 · 32마디',
    base: 112,
    b: `c2 B2 A2 G2 | F3 G A2 c2 | B2 A2 G2 F2 | E6 z2 |
        A2 G2 F2 E2 | D3 E F2 A2 | G2 F2 E2 D2 | C6 z2 |
        D3 E F2 A2 | c4 B4 | E3 F G2 B2 | A6 z2 |
        D3 D E2 F2 | G4 A4 | E2 G2 c2 E2 | D6 z2 |
        c2 B2 A2 G2 | F3 G A2 c2 | B2 A2 G2 F2 | E6 z2 |
        A2 G2 F2 E2 | D3 E F2 A2 | G2 F2 E2 D2 | C6 z2 |
        D3 E F2 A2 | c4 B4 | e4 d4 | c6 z2 |
        F2 A2 c2 e2 | d4 G4 | c8- | c6 z2 |]`
  },
  {
    slug: 'autumn-leaves',
    name: 'Autumn Leaves (고엽)',
    m: '4/4', l: '1/8', k: 'Em', t: '조셉 코스마 · 스탠다드 재즈 명곡 · Em(1♯, 기보음 B3~C5) 4/4 · ♩≈104 · 32마디',
    base: 104,
    b: `z2 E2 F2 G2 | c6 z2 | z2 D2 E2 F2 | B6 z2 |
        z2 C2 D2 E2 | A6 z2 | z2 B,2 ^C2 ^D2 | E6 z2 |
        z2 E2 F2 G2 | c6 z2 | z2 D2 E2 F2 | B6 z2 |
        z2 C2 D2 E2 | A6 z2 | z2 B,2 ^C2 ^D2 | E6 z2 |
        z2 ^D2 E2 F2 | B,4 B4 | z2 E2 F2 G2 | C4 c4 |
        z2 F2 G2 A2 | B4 B2 A2 | G8- | G6 z2 |
        z2 F2 E2 F2 | G4 E4 | z2 ^D2 E2 F2 | G4 E4 |
        F2 F2 E2 ^D2 | E2 G2 B2 A2 | E8- | E6 z2 |]`
  },
  {
    slug: 'cant-help-falling-in-love',
    name: "Can't Help Falling in Love",
    m: '6/8', l: '1/8', k: 'F', t: "Mr.B's Covers 편곡 기준 · 엘비스 프레슬리 원곡(D조)에서 반음 올린 F장조(1♭) 그대로 · 6/8 · ♩.=67 · 인쇄 1~96마디(앞 4마디 쉼표) · 기보음 D4~E5 · 끝 rit.·페르마타",
    base: 100,
    yt: 'https://youtu.be/wHqcpRxmPCI',
    b: `        z6 | z6 | z6 | z6 | F6 | c6 | F6- |
        F3 z G A | B6 | A6 | G6- | G3 z z C | D6 | E6 |
        F3 z3 | G2 A- A B2 | A6 | G6 | F6- | F3 z3 || F6 |
        c6 | F6- | F z2 z G A | B6 | A6 | G6- | G z2 z z C |
        D6 | E6 | F3 z3 | G2 A- A B2 | A6 | G6 | F6- |
        F z z z3 | E2 A- A c e | d3 z3 | E2 A- A c e | d3 z3 |
        E2 A- A c e | d3 z3 | c2 c- c3- | c2 A- A c A | B6 | z6 |
        F6 | c6 | F6- | F z z G2 A | B6 | A6 | G6- |
        G z2 z z C | D6 | E6 | F6 | G2 A- A B2 | A6 |
        G6 | F6- | F3 z3 || E2 A- A c e | d3 z3 | E2 A- A c e |
        d3 z3 | E2 A- A c e | d3 z3 | c2 c- c3- | c2 A- A c A | B6- |
        B z z z3 || D6 | c6 | F6- | F z z G2 A | B6 | A6 |
        G6- | G z2 z z C | D6 | E6 | F6 | G2 A- A B2 |
        A6 | G6 | F6- | F z2 z z C | D6 | E6 | F3- F2 z |
        G2 A- A B2 | A3- A2 z | G3- G2 z | F6- | !fermata!F6 |]`
  },
  {
    slug: 'let-it-be',
    name: 'Let It Be (비틀즈)',
    m: '4/4', l: '1/8', k: 'C', t: '더 비틀즈 · 1절과 후렴 · C장조(기보음 C4~G5) 4/4 · ♩≈76 · 16마디',
    base: 76,
    b: `G2 G2 G2 A2 | E2 G2 G2 c2 | d2 e2 e2 e2 | d2 d2 c2 c2 |
        e2 e2 f2 e2 | e2 d2 z2 e2 | d2 d2 c2 c2 | c8 |
        e4 d4 | c4 A4 | G2 c2 e2 g2 | e4 d2 c2 |
        e2 e2 f2 e2 | e2 d2 z2 e2 | d2 d2 c2 c2 | c8 |]`
  },
  {
    slug: 'yesterday',
    name: 'Yesterday (비틀즈)',
    m: '4/4', l: '1/8', k: 'F', t: '더 비틀즈 · 서정적인 롱톤 발라드 · F장조(1♭, 기보음 C4~F5) 4/4 · ♩≈84 · 16마디',
    base: 84,
    b: `G2 F2 F4 | z2 A2 B2 ^c2 | d2 e2 f2 e2 | d6 d2 |
        d2 c2 B2 A2 | G4 F2 A2 | G4 F2 D2 | F4 z2 C2 |
        D2 F2 A2 G2 | F6 F2 | A4 A4 | G4 F4 |
        E4 D4 | C4 z2 A2 | G2 F2 F4- | F8 |]`
  },
  {
    slug: 'sarang-euro',
    name: '사랑으로 (해바라기)',
    m: '4/4', l: '1/8', k: 'C', t: '해바라기 · 따뜻하고 편안한 한국 명곡 · C장조(기보음 B3~C5) 4/4 · ♩≈78 · 16마디',
    base: 78,
    b: `E2 G2 A2 G2 | E2 C2 D4 | D2 E2 G2 E2 | D8 |
        E2 G2 A2 c2 | G2 E2 D2 C2 | D2 E2 D2 B,2 | C8 |
        c2 c2 B2 A2 | G2 E2 G4 | A2 A2 G2 E2 | D8 |
        E2 G2 A2 c2 | G2 E2 D2 C2 | D2 E2 D2 B,2 | C8 |]`
  },
  {
    slug: 'gwanghwamun-yeonga',
    name: '광화문 연가 (이문세)',
    m: '4/4', l: '1/8', k: 'C', t: '이영훈 작곡 · 이문세 대표 서정 발라드 · C장조(기보음 C4~E5) 4/4 · ♩≈74 · 16마디',
    base: 74,
    b: `E2 G2 A2 G2 | c4 B2 A2 | G2 E2 D2 C2 | D8 |
        E2 G2 A2 c2 | d4 c2 A2 | G2 E2 D2 E2 | C8 |
        e2 e2 d2 c2 | A2 c2 G4 | A2 c2 d2 c2 | d8 |
        e2 d2 c2 A2 | G2 E2 D2 C2 | D2 E2 G2 E2 | C8 |]`
  },
  {
    slug: 'ave-maria-schubert',
    name: 'Ave Maria (슈베르트)',
    m: '4/4', l: '1/8', k: 'F', t: '프란츠 슈베르트 · 트럼펫 롱톤과 호흡 연습 명곡 · F장조(1♭, 기보음 E4~D5) 4/4 · ♩≈60 · 16마디',
    base: 60,
    b: `F6 G2 | F4 z2 A2 | G3 F E2 G2 | F4 z4 |
        A6 B2 | A4 G2 F2 | E2 F2 G2 A2 | G4 z4 |
        c6 d2 | c4 B2 A2 | G3 A B2 G2 | A4 z4 |
        F6 G2 | A4 G2 F2 | G4 E4 | F8 |]`
  },
  {
    slug: 'jupiter-holst',
    name: 'Jupiter (홀스트 행성 중 목성)',
    m: '3/4', l: '1/8', k: 'C', t: '구스타프 홀스트 《행성》 중 목성 테마 · C장조(기보음 C4~E5) 3/4 · ♩≈76 · 장엄한 25마디',
    base: 76,
    b: `z4 E2 | G2 A4 | A2 c2 B2 | G4 c2 | d2 c4 | B2 A2 B2 | G4 E2 |
        G2 A4 | A2 c2 B2 | G4 c2 | d2 c4 | B2 A2 G2 | A4 A2 |
        c2 d4 | d2 e2 d2 | c4 B2 | A2 G4 | E2 G2 A2 | G4 E2 |
        G2 A4 | A2 c2 B2 | G4 c2 | d2 c4 | B2 A2 G2 | C6 |]`
  },
  {
    slug: 'ode-to-joy',
    name: '환희의 송가 (베토벤 9번)',
    m: '4/4', l: '1/8', k: 'C', t: '루트비히 판 베토벤 교향곡 9번 "합창" 테마 · C장조(기보음 G3~G4) 4/4 · ♩≈108 · 16마디',
    base: 108,
    b: `E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | E3 D D4 |
        E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | D3 C C4 |
        D2 D2 E2 C2 | D2 E F E2 C2 | D2 E F E2 D2 | C2 D2 G,4 |
        E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | D3 C C4 |]`
  },
  {
    slug: 'havana',
    name: 'Havana (Camila Cabello)',
    m: '4/4', l: '1/8', k: 'Am', t: 'Camila Cabello 《Havana》 · Trumpet Guy 《Trumpet Sheet Music Play Along!》 영상(e6gfB18LN78) 악보를 프레임과 마디별 1:1 대조해 전사 · 원보 조표 없음 A단조(Bb 트럼펫 기보, 실음 G단조) 4/4 · ♩≈104 · 앞 1~3마디 3마디 멀티쉼표는 z8 1마디로 간결화(91마디 수록, 원보 인쇄 93마디) · 음역 B3~A5 · C5 픽업 · 붙임줄 15곳 · 스타카토 26곳',
    base: 104,
    yt: 'https://youtu.be/e6gfB18LN78',
    b: `z8 | z6 z c |
        e e c c .A2 z2 | z e d e f e d c | e e c c .A2 z2 | z e d e f e d c |
        e e c c .A2 z2 | z e d e f e d c | e c z e d e d c | e B z c B c B3/2 e/2 |
        a a/2 a/2 e e/2 e/2 f e d e | z3 e d e d3/2 e/2 | a a/2 a/2 e e/2 e/2 f e d e | z3 e d e d3/2 e/2 |
        A A/2 A/2 A B c B A B- | B2 z e d e d3/2 e/2 | a a/2 a/2 e e/2 e/2 f e d e | z2 z e d e d A |
        G A2 G A d e/2 d/2 c | d B2 G G G G G | A E z e d d d c | e B3 z A/2 A/2 A/2 A/2 A |
        G A2 G A d e/2 d/2 c | d B2 G G G G G | A E z A .E3/2 E/2 c B | z .A .A .A .A .A .A c |
        e e c c e2 c B- | B e d e f e d c | e e c c e2 c B- | B e d e f e d c |
        e e c c e2 c B- | B e d e f e d c |
        e c z e d e d c | e B z c B c B3/2 e/2 | a a/2 a/2 e e/2 e/2 f e d e | z3 e d e d3/2 e/2 | a a/2 a/2 e e/2 e/2 f e d e |
        z3 e d e d3/2 e/2 | A A/2 A/2 A B c B A B- | B2 z e d e d3/2 e/2 | a a/2 a/2 e e/2 e/2 f e d e | z2 z e d e d A |
        G A2 G A d e/2 d/2 c | d B2 G G G G G | A E z E D D D C | E B,3 z A/2 A/2 A/2 A/2 A | G A2 G A d e/2 d/2 c |
        d B2 G G G G G | A E z A .E3/2 E/2 c B | z .A .A .A .A .A .A c | e e c c e2 c B- | B e d e f e d c |
        e e c c e2 c B- | B e d e f e d c | e e c c e2 c B- | B e d e f e d c | e c z e d e d c | e B z c B c B c |
        g f e e- e c/2 c/2 c c | .d2 z d/2 d/2 d d e e | a g/2 e/2 a/2 g/2 e- e c c c | .B2 z d/2 d/2 d d e e | g f e e- e c/2 c/2 c c |
        .d2 z d/2 d/2 d d e e | a g/2 e/2 a/2 g/2 e- e c c c | .B2 z d/2 d/2 d d e e | A3 G A e d c | d B3 z3 G | A3 G A e d c |
        d B .G4 z G | A3 G A e d c | d B3 z3 G | A3 G A e d c | d B z2 .A .A .A c | e e c c e2 c B- |
        B e d e f e d c | e e c c e2 c B- | B e d e f e d c | e e c c e2 c B- | B e d e f e d c | e c z e d e d c |
        e B z c B c B c | A3 G A e d c | d B3 z3 G | A3 G A e d c | d B .G4 z G | A3 G A e d c |
        d B3 z2 z G | A3 G A e d c | d B z c B c B c | A6 z2 |]`
  },
];
