// D조 틴휘슬 연주곡 & 기초 루틴 ABC 악보
// 관습적 기보: D4(MIDI 62) ~ D6(MIDI 86) 범위 (실제 D 휘슬 소리는 1옥타브 위 D5 ~ D7)
window.TW_ROUTINES = [
  {
    id: 'r1',
    name: '1. D 장음계 천천히 (1옥타브)',
    desc: '6개 구멍을 모두 막는 낮은 레(D)부터 하나씩 떼며 깔끔한 소리를 익혀요.',
    m: '4/4', l: '1/4', k: 'D', base: 72,
    b: `D E F G |\nA B c d |]`
  },
  {
    id: 'r2',
    name: '2. 1옥타브 ↔ 2옥타브 호흡 전환',
    desc: '바람 속도를 조금 높여 옥타브를 점프하는 연습! (높은 레는 맨 위 구멍만 떼요)',
    m: '4/4', l: '1/4', k: 'D', base: 76,
    b: `D d D d |\nE e E e |\nF f F f |\nG g G g |]`
  },
  {
    id: 'r3',
    name: '3. D 메이저 아르페지오 (레-파#-라-레)',
    desc: '화음 음정을 귀로 익히며 손가락 이동을 매끄럽게 다듬어요.',
    m: '4/4', l: '1/4', k: 'D', base: 80,
    b: `D F A d |\nA F D2 |\nE G B e |\nB G E2 |\nD F A d |\nd4 |]`
  },
  {
    id: 'r4',
    name: '4. 아일랜드 기본 장식음 (Cut & Tap 감각)',
    desc: '같은 음을 혀(텅잉) 대신 윗손가락을 순간적으로 톡 쳤다가 떼며 구분해요.',
    m: '4/4', l: '1/8', k: 'D', base: 76,
    b: `A2 B A A2 B A |\nG2 A G G2 A G |\nF2 G F E2 F E |\nD8 |]`
  },
  {
    id: 'r5',
    name: '5. 크로스핑거링 (C♮ · F♮ 연습)',
    desc: 'D 휘슬에서 C내추럴(○●●○○○)과 F내추럴(●●◐○○○)을 부드럽게 연결해요.',
    m: '4/4', l: '1/4', k: 'G', base: 72,
    b: `G A B =c |\nd =c B A |\nG A B d |\n=c B A G |\nD E =F G |\nA =F E D |]`
  },
  {
    id: 'r6',
    name: '6. 지그 (Jig · 6/8박자) 리듬 타기',
    desc: '강-약-약 중-약-약! 아이리시 춤곡의 6/8박자 탄력을 익혀요.',
    m: '6/8', l: '1/8', k: 'D', base: 92,
    b: `D E F G A B |\nA F D E F D |\nG A B A G F |\nE F D D3 |]`
  },
  {
    id: 'r7',
    name: '7. 릴 (Reel · 4/4박자) 8분음표 연속',
    desc: '고른 박자로 8분음표를 물 흐르듯 이어 부는 릴 주법 기초!',
    m: '4/4', l: '1/8', k: 'D', base: 88,
    b: `D E F A d A F D |\nE F G B e B G E |\nF A d f e d c B |\nA F E F D4 |]`
  },
  {
    id: 'r8',
    name: '8. 2옥타브 고음부 (G~d\') 안정화',
    desc: '고음에서도 날카롭게 찢어지지 않고 맑고 동그란 톤을 유지해요.',
    m: '4/4', l: '1/4', k: 'D', base: 72,
    b: `d e f g |\na b c' d' |\nc' b a g |\nf e d2 |]`
  }
];

window.TW_SONGS = [
  {
    slug: 'amazing-grace',
    name: 'Amazing Grace (나 같은 죄인 살리신)',
    tag: 'G조(1#) · 틴휘슬 입문 대표곡',
    m: '3/4', l: '1/4', k: 'G', base: 76,
    b: `D | G2 B/2G/2 | B2 A | G2 E | D2 D | G2 B/2G/2 | B2 A | d3- | d2 B |
        d2 B/2G/2 | B2 A | G2 E | D2 D | G2 B/2G/2 | B2 A | G3- | G2 |]`
  },
  {
    slug: 'danny-boy',
    name: 'Danny Boy (아 목동아)',
    tag: 'G조(1#) · 아일랜드 대표 서정 발라드',
    m: '4/4', l: '1/4', k: 'G', base: 68,
    b: `z F G | A2 G A d c A G | F E3 z G A | B2 A B d B G E | A3 z F G |
        A2 G A d c A G | F E3 z F G | A2 B c B2 A G | G3 z d e |
        f2 e f e d B G | A E3 z d e | f2 e f e d B G | A3 z d d |
        g2 f e d e B G | F E3 z F G | A2 B c B2 A G | G3 |]`
  },
  {
    slug: 'sally-gardens',
    name: 'Down by the Sally Gardens',
    tag: 'D조(2#) · 틴휘슬 초급 필수곡',
    m: '4/4', l: '1/8', k: 'D', base: 78,
    b: `D E | F3 G F2 E D | E2 F2 A2 B c | d3 c B2 A F | E6 D E |
        F3 G F2 E D | E2 F2 A2 B c | d2 B2 A2 F E | D6 B c |
        d3 c B2 A B | d2 c2 B2 A F | A2 B2 d2 e d | B6 D E |
        F3 G F2 E D | E2 F2 A2 B c | d2 B2 A2 F E | D6 |]`
  },
  {
    slug: 'kesh-jig',
    name: 'The Kesh Jig (케쉬 지그)',
    tag: 'G조(1#) · 아이리시 세션 국민 지그',
    m: '6/8', l: '1/8', k: 'G', base: 108,
    b: `G3 G A B | A B A A B d | e d d g d d | e d B d B A |
        G3 G A B | A B A A B d | e d d g d B | A G F G3 |
        B3 d B d | e g e d B G | B3 d B G | A B A A G A |
        B3 d B d | e g e d B d | g f g a g e | d B G G3 |]`
  },
  {
    slug: 'scarborough-fair',
    name: 'Scarborough Fair (스카보로 페어)',
    tag: 'E 도리안(2#) · 중세 포크 명곡',
    m: '3/4', l: '1/4', k: 'D', base: 80,
    b: `E2 E | B2 B | F3/2 G/2 F | E3 | z B d | e2 d | B c A | B3- | B2 z |
        e2 e | e2 d | B2 A | G2 F | E3- | E2 G | B2 A | G2 F | E3- | E3 |]`
  },
  {
    slug: 'auld-lang-syne',
    name: 'Auld Lang Syne (작별)',
    tag: 'G조(1#) · 스코틀랜드 전통 민요',
    m: '4/4', l: '1/4', k: 'G', base: 80,
    b: `D | G3 A G2 B | A3 G A2 B | G3 G B2 d | e4 z e |
        d3 B B2 G | A3 G A2 B | G3 E E2 D | G4 z e |
        d3 B B2 G | A3 G A2 e | d3 B B2 d | e4 z g |
        d3 B B2 G | A3 G A2 B | G3 E E2 D | G4 z |]`
  },
  {
    slug: 'loch-lomond',
    name: 'Loch Lomond (로크 로몬드)',
    tag: 'G조(1#) · 스코틀랜드 대표 민요',
    m: '4/4', l: '1/8', k: 'G', base: 84,
    b: `D E | G2 G A B2 B A | G2 G E D2 D E | G2 G G B2 d2 | e6 d2 |
        e2 e d B2 B G | A2 A G E2 D E | G2 B d e2 d B | A6 D E |
        G2 G A B2 B A | G2 G E D2 D E | G2 G G B2 d2 | e6 d e |
        g2 e d B2 B G | A2 A G E2 D E | G2 B d e2 d B | G6 |]`
  },
  {
    slug: 'greensleeves',
    name: 'Greensleeves (푸른 옷소매)',
    tag: 'E 도리안(1#) · 르네상스 영국 민요',
    m: '6/8', l: '1/8', k: 'G', base: 92,
    b: `e | g2 a b2 ^c'/2b/2 | a2 f d2 e/2f/2 | g2 e e2 ^d/2e/2 | f2 d B2 e |
        g2 a b2 ^c'/2b/2 | a2 f d2 e/2f/2 | g3/2 f/2 e ^d2 ^c/2^d/2 | e3 e2 z |
        d'3 d'2 ^c'/2b/2 | a2 f d2 e/2f/2 | g2 e e2 ^d/2e/2 | f2 d B2 z |
        d'3 d'2 ^c'/2b/2 | a2 f d2 e/2f/2 | g3/2 f/2 e ^d2 ^c/2^d/2 | e3 e2 |]`
  },
  {
    slug: 'swallowtail-jig',
    name: 'Swallowtail Jig (스왈로우테일 지그)',
    tag: 'E 도리안(2#) · 가장 신나는 지그',
    m: '6/8', l: '1/8', k: 'D', base: 108,
    b: `G E E B E E | G E E B A G | F D D A D D | d c B A G F |
        G E E B E E | G E E B2 c | d c B A G F | G E E E3 |
        B c d e2 f | e2 f e d B | B c d e2 f | e d B d3 |
        B c d e2 f | e2 f e d B | d c B A G F | G E E E3 |]`
  },
  {
    slug: 'star-of-county-down',
    name: 'Star of the County Down',
    tag: 'E 단조(1#) · 아일랜드 인기곡',
    m: '4/4', l: '1/8', k: 'G', base: 96,
    b: `B d | e2 e2 e2 f g | a2 a2 g2 e2 | d2 B2 d2 B2 | e6 B d |
        e2 e2 e2 f g | a2 a2 g2 e2 | d2 B2 d2 B2 | e6 b2 |
        d'2 d'2 d'2 b2 | a2 a2 g2 e2 | d2 B2 d2 B2 | e6 B d |
        e2 e2 e2 f g | a2 a2 g2 e2 | d2 B2 d2 B2 | e6 |]`
  },
  {
    slug: 'arirang-d',
    name: '아리랑 (본조 아리랑)',
    tag: 'G장조(1#) · 9/8박자 · 한국 전통 민요',
    m: '9/8', l: '1/8', k: 'G', base: 92,
    b: `D3- D2 E E2 F | G3- G2 A G2 A | B3 A B A G2 F | D3- D2 E D E z |
        G3- G2 A G2 A | B2 A G2 E D2 E | G3- G2 A G3 | G3- G3 z3 |
        d6 d3 | d3 A3 G3 | A3 G2 A E2 D | D3- D2 E D E z |
        G3- G2 A G2 A | B2 A G2 E D2 E | G3- G2 A G3 | G3- G3 z3 |]`
  },
  {
    slug: 'hollo-arirang-d',
    name: '홀로 아리랑',
    tag: 'D장조(2#) · 한돌 작사·작곡',
    m: '3/4', l: '1/8', k: 'D', base: 112,
    b: `A B d2 d2 | e f f2 e2 | d2 (e d) B/2 A/2 B | A4 z2 | (f a) a2 a2 | f f e2 d2 |
        f f e2 d e | e4 z2 | a2 a2 a2 | f2 e2 d2 | f2 (e d) B/2 A/2 B | A4 z2 |
        d2 d2 e2 | f2 e2 d2 | B3 A B d | f4 z2 | A B d2 d2 | e f f2 e2 |
        d2 (e d) B/2 A/2 B | A4 z2 | (f a) a2 a2 | f2 e2 d2 | f f e2 d e | e4 z2 |
        a2 a2 a2 | f2 e2 d2 | f f e d B/2 A/2 B | A4 z2 | d2 d2 e2 | f2 e2 d2 |
        B3 A B d | d4 z2 | a2 a2 a2 | f2 e2 d2 | f f e d B/2 A/2 B | A4 z2 |
        d2 d2 e2 | f2 e2 d2 | B3 A B d | d6 |]`
  }
];
