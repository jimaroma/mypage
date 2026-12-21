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
    b: `F4 (E D) F E | D2 d2 (B d3) | F4 F2 D2 | E6 z2 | F4 (E D) F E | D2 d2 (B d3) | A2 (F D) E2 E E | D6 z2 |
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
    name: 'Amazing Grace (1) (F조 · Bb 이조판)',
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
    b: `C2 B3/2 A/2 | G3 F | E2 D2 | C3 G | A3 A | B2 z A | C3 C | c B A G | G3/2 F/2 E c | c B A G | G3/2 F/2 E E | E E E E/2 F/2 | G3 F/2 E/2 | D D D D/2 E/2 | F3 E/2 D/2 | E c2 A | G3/2 F/2 E F | E2 D2 | C4 |]`
  },
  {
    slug: 'amazing-grace-g',
    name: 'Amazing Grace (2) (G조 · 운지 표기판)',
    m: '3/4', l: '1/8', k: 'G', t: '느리게 · 원보 G조(1♯) 3/4 · 3음 슬러 장식·1·2번 괄호(2절 반복)',
    base: 72,
    yt: 'https://www.youtube.com/watch?v=fP3A0z0c5U8',
    b: `(D G) |: G4 (B A/2 G/2) | B2 z2 (B A) | G4 E2 | D2 z2 (D G) | G4 (B A/2 G/2) | B2 z2 (A B) | d6- | d2 z2 (B d) | d4 (B A/2 G/2) | B2 z2 (B A) | G4 E2 | D2 z2 (D G) | G2 z2 (B A/2 G/2) | B2 z2 A2 | G6- | G2 z2 (D G) | G4 (B A/2 G/2) | B2 z2 (B A) | G4 E2 | D2 z2 (D G) | G4 (B A/2 G/2) | B2 z2 (A B) | d6- | d2 z2 (B d) | G4 (B A/2 G/2) | B2 z2 (B A) | G4 E2 | D2 z2 (D G) | E2 z2 (B A/2 G/2) | G4 A2 | [1 G6- | G2 z2 (D G) :| [2 G6- | G4 |]`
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
    b: `z8 | z8 | z8 | z4 z C F/2 G/2 A- | A2 z2 G A/2 B/2- B e | F2 z2 z C F A/2 c/2- |
c2 z2 d e d A | G2 z2 z2 z d/2 c/2 | d c/2 B/2- B2 e f g e/2 c/2- | c2 z2 A3/2 G/2- G F |
c2 z2 G A/2 B/2- B e | F2 z2 z C/2 F/2- F G/2 A/2- | A2 z2 G/2 A3/2 B e/2 f/2- | F2 z2 z C/2 F/2- F A/2 c/2- |
c2 z2 d e d A/2 A/2 | G2 z2 z2 z d/2 c/2 | d c/2 B/2- B2 e f/2 f/2 g e/2 c/2- | c2 z2 A3/2 G/2- G F/2 c/2- |
c2 z2 G A/2 B/2- B e | F4 z C/2 F/2- F G/2 A/2- | A2 z2 G3/2 A/2 B e/2 f/2- | F2 z2 z C/2 F/2- F A/2 c/2- |
c2 z2 d e- e/2 d/2 A/2 A/2- | A G- G2 z2 z d/2 c/2 | d c/2 B/2- B2 e f g3/2 e/2 | c2 z2 A3/2 G/2- G F/2 c/2- |
c2 z2 G A/2 B/2- B e | F4 z C/2 F/2- F G/2 A/2- | A2 z2 G/2 A3/2 B3/2 e/2 | F4 z C F A/2 c/2- |
c2 z2 d e d/2 A A/2- | A/2 G3/2 z2 z3/2 d/2- d d/2 c/2 | d f/2 B/2- B2 e f g3/2 e/2 | c4 A3/2 G/2- G F/2 d/2- |
d c- c2 G A/2 B/2- B e | z8 | z8 |]`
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
| F F G F F D2 z | d8 | d4 ^c4 | F6 A2 | B8 | z8 | z2 F2 F2 D2 | F F2 E E2 z2 | F F D F F2 D F | F F2 E E4 | F2 D F F2 D F | F G2 E E2 z2 | F D F F D2 z2 | F F G F F E E2 | F F D2 F2 D F | F D E4 z2 | F F D2 F2 D F | F G3 E4 | F F D2 F2 D F | F E E2 z4 | F F D2 F2 D F | F G3 F2 E2 | D6 z2 | z8 | z2 z2 z2 c/2 f/2 d/2 c/2 | d8 | d4 B2 c2 | c B A D D4 | D4 z A c d | d8 | B4 a g f d | B8 | B8 | z2 F2 F2 E2 | F F2 E E2 z2
M:3/4
| F F D F D F
M:4/4
| F F G2 E2 z2 | F F D F F2 D2 | F F2 E E2 z2 | F2 D F F D z2 | F F G F F E E2 | F2 D4 z2 | z8 |]`
  },
  {
    slug: 'my-way',
    name: 'My Way',
    m: '4/4', l: '1/8', k: 'D', t: '원곡 C → Bb 이조(D조) · 1·2번 괄호 포함 완곡(도입 8분 픽업 + 1~43마디 + 1번 괄호 44 + 2번 괄호 45 = 반복 포함 72마디 재생) · ♩=76 · 14·30마디 I did it 4분 트리플렛, 32마디 Yes there were 8분 트리플렛 · 원보 24마디(3박 인쇄)는 점2분음표로 4/4 보정 · 23마디 화음(D+G)은 멜로디 G만 수록',
    base: 76,
    yt: 'https://www.youtube.com/watch?v=LJlySPDETg8',
    b: `z4 z2 z A, | F4 z A, F E | F4 z A, F E | F4 z E F E | E2 ^D4 z B, | G4 z B, G F | G4 z B, G F | G4 z A E E | G2 F4 z ^G | A4 z ^G A B | A4 z B F A | G4 z G G F | A2 G4 z G | F4 z A, G F | E4 (3C2 D2 E2 | E8 | D6 z A, |: F4 z A, F E | F4 z A, F E | F4 z E F E | E2 ^D4 z B, | G4 B, B, G F | G4 z B, G F | G4 z A A F | F6 z ^G | A4 z ^G A B | A4 z B A A | G4 z G G F | A2 G4 z G | F4 z A, G F | E4 (3C2 D2 E2 | E8 | D4 F2 (3F G A | A4- A B A ^G | A4- A ^G A B | B4 A A B A | B4- B B c d | d4- d B d B | c4- c c d e | e4- e f c e | d4- d B c d | d4- d B d B | c4- c c d e | !fermata!e8 | [1 d6 z A, :| [2 d6 z2 |]`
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
    b: `z8 | z4 z3/2 B,/2 B E | G2 z3/2 F/2 F3/2 E/2 E3/2 C/2 | B,/2 E3/2 z2 z3/2 E/2 E/2 G3/2 |
        B2 z3/2 E/2 c B B/2 B/2 G | F4 z3/2 B/2 B d | e2 z3/2 d/2 d3/2 c/2 (3BAB | B2 G2 z3/2 E/2 B A |
        G2 z3/2 G/2 G F/2 E/2 D D | E E3 z3/2 B/2 c d | e2 z3/2 e/2 d3/2 c/2- c B/2 A/2 | B2 G2 z3/2 B/2 f e/2 e/2- |
        e2 z3/2 e/2 d3/2 c/2- c B/2 A/2 | B4 z2 B d | e2 z3/2 e/2 d3/2 c/2- c B/2 A/2 | B2 G2 z3/2 E/2 B A/2 A/2 |
        G2 z3/2 G/2 G F/2 E/2 D2 | E E3 z4 | z8 | [K:F#] z8 |
        z8 | z4 z3/2 c/2 d e | f2 z3/2 f/2 e3/2 d/2- d c/2 B/2 | c3/2 A/2 F2 z3/2 c/2 g f/2 g/2 |
        f2 z3/2 e/2 e3/2 d/2- d c/2 B/2 | c4 z2 c B/2 A/2 | A2 z3/2 A/2 B A B/2 B/2 d | c2 f2 z3/2 C/2 c3/2 B/2 |
        A2 z3/2 A/2 A3/2 G/2 F =E/2 F/2 | F4 z4 | [K:E] z4 z =d e f | [K:D] g3 f f/2 e/2 e d/2 c/2 d |
        d2 B2 z3/2 d/2 a/2 g g/2 | a/2 g3/2 g f f/2 e/2 e d c/2 d/2 | d2 z3/2 b/2- b/2 a/2- a/2 g/2 | [K:G] g3 f f/2 e/2 e d/2 c/2 d |
        d2 g2 z3/2 D/2 d/2 c c/2 | B2 z3/2 B/2 c3/2 B/2 A/2 G G/2- | G/2 G3 z z d/2 e f | g3 f f/2 e/2 e d/2 c/2 d |
        d2 e2 z3/2 d/2 a2 | g/2 g3/2 z f/2 f/2 e/2 e d/2 c/2 d- | d/2 d3/2 z/2 z3/2 d f | g3 f f/2 e/2 e/2 d/2 c3/2 d/2 |
        d2 g2 z3/2 D/2 d/2 c/2 c | B2 z3/2 B/2 B A/2 G/2 F G- | G G3- G4 | z4 z3/2 D/2 G B |
        B4 B3 c | B3/2 A/2 A/2 G/2 G/2 F/2- F3 G- | G G3- G4- | G4 |]`
  }
];
