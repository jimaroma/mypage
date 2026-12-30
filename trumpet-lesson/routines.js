// 🎺 루틴곡 — 트럼펫 기초 연습 루틴 (2026-12-19 추가 · 2026-12-22 물결형 슬러 워밍업 · 2026-12-25 리듬 트레이닝 · 2026-12-30 12장조 스케일 추가)
// 사진 악보(악보 2·4·5·6·7·8·9)를 Bb 트럼펫 '기보음' 기준 ABC로 그대로 옮겼다.
// 8번 물결형 슬러 워밍업은 유튜브 〈웨스턴심포니 이준석 · 트럼펫 레슨(매일 해야하는 연습)〉(mxYuQ_2qngk)의
// 칠판 계이름 1~7번(도미솔라도라솔미도 → 반음씩 하행)을 기보음 그대로 옮겼다.
// L:1/8 기준 — 8분음표 = X, 4분음표 = X2, 2분음표 = X4, 온음표 = X8, 온쉼표 = z8, 셋잇단 8분음표 = (3XXX
// 10번 12장조 스케일은 Daily Scales 〈All 12 Major Scales · Bb Trumpet Fingering Chart〉(01wBohMIZ_A)의
// 4도권 순서(C F B♭ E♭ A♭ D♭ G♭ B E A D G) 그대로, L:1/4 · 4분음표 · 각 조 1옥타브 상행 8음+하행 7음(으뜸음 2분음표)+2박 쉼.
// [K:...] 로 조를 바꾸는 절마다 스테이지 뷰의 진행 칩·조표가 그 조에 맞춰 바뀐다. 부호는 Bb 트럼펫 기보음.
window.TRUMPET_ROUTINES = [
  {
    slug: 'long-tone',
    name: '롱톤 루틴',
    m: '4/4', l: '1/8', k: 'C', t: '악보 2 · ♩=60 · 솔→도 반음 하행',
    base: 60,
    desc: '중저음 솔에서 도까지 반음씩 내려가며, 각 음을 2분음표 2개 → 온음표 1개로 길게 불고 한 마디 쉽니다.',
    b: `G4 G4 | G8 | z8 | ^F4 F4 | ^F8 | z8 | F4 F4 | F8 | z8 | E4 E4 | E8 | z8 |
        _E4 E4 | _E8 | z8 | D4 D4 | D8 | z8 | _D4 D4 | _D8 | z8 | C4 C4 | C8 | z8 |]`
  },
  {
    slug: 'lip-slur-slow',
    name: '초급 립슬러 — 느린 슬러',
    m: '4/4', l: '1/8', k: 'C', t: '악보 4 · ♩=60 · 열린 운지 도-솔-도',
    base: 60,
    desc: '열린 운지로 도-솔-도(올라가기)와 도-솔-도(내려오기)를 슬러로 끊기지 않게 이어 붙입니다. 한 마디 불고 한 마디 쉽니다.',
    b: `(C2 G2 c4) | z8 | (c2 G2 C4) | z8 | (C2 G2 c4) | z8 | (c2 G2 C4) | z8 |]`
  },
  {
    slug: 'lip-slur-harmonic',
    name: '초급 립슬러 — 배음 슬러',
    m: '4/4', l: '1/8', k: 'C', t: '악보 5 · ♩=60 · 열린 운지 · 2번 · 1번',
    base: 60,
    desc: '같은 운지(열린 운지·2번·1번)를 유지한 채 배음 사이를 한 호흡에 이어서 올라갔다 내려오고, 마지막 음을 페르마타로 길게 유지합니다.',
    b: `(C G c e g e c G | !fermata!C8) | z8 |
        (B, ^F B ^d ^f d B F | !fermata!B,8) | z8 |
        (_B, F _B d f d B F | !fermata!_B,8) | z8 |]`
  },
  {
    slug: 'single-tonguing',
    name: '싱글 텅잉 루틴',
    m: '4/4', l: '1/8', k: 'C', t: '악보 6 · ♩=60 · 솔→도 반음 하행',
    base: 60,
    desc: "중저음 솔에서 도까지 반음씩 내려가며, 각 음을 4분음표 4개 → 셋잇단음표 4묶음 → 온음표 1개로 'Tu' 하고 균일하게 텅잉하고 한 마디 쉽니다.",
    b: `G2 G2 G2 G2 | (3GGG (3GGG (3GGG (3GGG | G8 | z8 |
        ^F2 F2 F2 F2 | (3^FFF (3FFF (3FFF (3FFF | ^F8 | z8 |
        F2 F2 F2 F2 | (3FFF (3FFF (3FFF (3FFF | F8 | z8 |
        E2 E2 E2 E2 | (3EEE (3EEE (3EEE (3EEE | E8 | z8 |
        _E2 E2 E2 E2 | (3_EEE (3EEE (3EEE (3EEE | _E8 | z8 |
        D2 D2 D2 D2 | (3DDD (3DDD (3DDD (3DDD | D8 | z8 |
        _D2 D2 D2 D2 | (3_DDD (3DDD (3DDD (3DDD | _D8 | z8 |
        C2 C2 C2 C2 | (3CCC (3CCC (3CCC (3CCC | C8 | z8 |]`
  },
  {
    slug: 'joy-phrase',
    name: '한 호흡의 프레이즈 — 환희의 송가',
    m: '4/4', l: '1/8', k: 'C', t: '악보 7 · C조 · 한 호흡 프레이즈',
    base: 72,
    desc: '베토벤 〈환희의 송가〉 선율 4마디를 한 호흡으로 이어 붙이고(한 호흡의 프레이즈), 같은 선율을 다시 한 호흡으로 붙입니다(다음 프레이즈).',
    b: `(E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | E3 D D4) |
        (E2 E2 F2 G2 | G2 F2 E2 D2 | C2 C2 D2 E2 | D3 C C4) |]`
  },
  {
    slug: 'blow-rest-half',
    name: '불고 쉬기 — 2분음표',
    m: '4/4', l: '1/8', k: 'C', t: '악보 8 · ♩=60 · 도도 → 쉼 → 레레 → 쉼',
    base: 60,
    desc: '도도(한 마디) → 쉼(한 마디) → 레레 → 쉼. 두 번째 2분음표와 쉼 마디에 페르마타를 붙여 소리와 쉼을 길게 유지합니다.',
    b: `C4 !fermata!C4 | !fermata!z8 | D4 !fermata!D4 | !fermata!z8 |]`
  },
  {
    slug: 'blow-rest-quarter',
    name: '불고 쉬기 — 4분음표',
    m: '4/4', l: '1/8', k: 'C', t: '악보 9 · ♩=60 · 한 마디 불고 한 마디 쉬기',
    base: 60,
    desc: '한 마디(4초) 불고 한 마디(4초) 쉽니다. 도 → 레 → 미 → 파 순서로 4분음표 4개씩 불고 한 마디 쉽니다.',
    b: `C2 C2 C2 C2 | z8 | D2 D2 D2 D2 | z8 | E2 E2 E2 E2 | z8 | F2 F2 F2 F2 | z8 |]`
  },
  {
    slug: 'wave-slur-warmup',
    name: '물결형 슬러 워밍업 — 1~7번',
    m: '4/4', l: '1/8', k: 'C', t: '유튜브 강의 · ♩=60 · 1번 도→7번 ♭솔 반음 하행', base: 60,
    yt: 'https://youtu.be/mxYuQ_2qngk',
    desc: '웨스턴심포니 이준석 선생님의 〈트럼펫 레슨(매일 해야하는 연습)〉에서 옮긴 물결형 슬러 워밍업. 1번 도미솔라도라솔미도부터 7번 ♭솔♭시♭레♭미♭솔♭미♭레♭시♭솔까지 반음씩 내려가는 7개 패턴입니다. 첫 음만 텅잉하고 끝까지 슬러로 이어 불며 마지막 음은 길게(페르마타) 유지합니다. ① 저음 시작은 풍선·아코디언 물통에서 공기가 스스로 빠지듯 세게 밀지 말고 편하게 시작 ② 내려갈 때도 호흡을 뒤로 물리지 말고 올라갈 때와 같은 압력으로 계속 밀기(해가 뜨고 지듯) ③ 매일 본 연주 전 최소 10~15분, 컨디션이 안 좋은 날은 30분~1시간 워밍업하세요. 가포지션(대체 운지) 병행: 미(E4)=3번, 솔(G4)=1·3번, 파♯/솔♭(F♯4·G♭)=1·2·3번.',
    b: `(C2 E2 G2 A2 | c2 A2 G2 E2 | !fermata!C8) | z8 |
        (B,2 ^D2 ^F2 ^G2 | B2 ^G2 ^F2 ^D2 | !fermata!B,8) | z8 |
        (_B,2 D2 F2 G2 | _B2 G2 F2 D2 | !fermata!_B,8) | z8 |
        (A,2 ^C2 E2 ^F2 | A2 ^F2 E2 ^C2 | !fermata!A,8) | z8 |
        (_A,2 C2 _E2 F2 | _A2 F2 _E2 C2 | !fermata!_A,8) | z8 |
        (G,2 B,2 D2 E2 | G2 E2 D2 B,2 | !fermata!G,8) | z8 |
        (_G,2 _B,2 _D2 _E2 | _G2 _E2 _D2 _B,2 | !fermata!_G,8) | z8 |]`
  },
  {
    slug: 'rhythm-training-15',
    name: '리듬 트레이닝 7종 — Part 15',
    m: '4/4', l: '1/8', k: 'C', t: '유튜브 강의 · ♩=80 · 16분음표·셋잇단·점8분음표 7패턴', base: 80,
    yt: 'https://youtube.com/shorts/I3su8RNwIKc',
    desc: "〈Rhythm Training Part 15〉(@reeveswongpiano) 쇼츠의 7가지 리듬 패턴을 기보음 솔(G4 · 열린 운지) 한 음으로 옮긴 텅잉·리듬 루틴입니다. ① 16분음표 4개(1 e & a) ② 16·16·8분음표(1 e &) ③ 8분음표 셋잇단(1 trip let) ④ 8·16·16분음표(1 & a) ⑤ 8분음표 2개(1 &) ⑥ 16분+점8분음표(1 e) ⑦ 점8분+16분음표(1 a) 순서로 각 마디 4박씩 'Tu' 텅잉으로 박자를 정확히 쪼개 연습합니다.",
    b: `G/2G/2G/2G/2 G/2G/2G/2G/2 G/2G/2G/2G/2 G/2G/2G/2G/2 |
        G/2G/2G G/2G/2G G/2G/2G G/2G/2G |
        (3GGG (3GGG (3GGG (3GGG |
        GG/2G/2 GG/2G/2 GG/2G/2 GG/2G/2 |
        GG GG GG GG |
        G/2G3/2 G/2G3/2 G/2G3/2 G/2G3/2 |
        G3/2G/2 G3/2G/2 G3/2G/2 G3/2G/2 |]`
  },
  {
    slug: 'all-12-major-scales',
    name: 'All 12 Major Scales — 12장조 스케일 (4도권)',
    m: '4/4', l: '1/4', k: 'C', t: 'Daily Scales · ♩=80 · 4도권 C→F→B♭→E♭→A♭→D♭→G♭→B→E→A→D→G · 1옥타브', base: 80,
    yt: 'https://www.youtube.com/watch?v=01wBohMIZ_A',
    noAccHint: true,
    desc: 'Daily Scales의 〈All 12 Major Scales · Bb Trumpet Fingering Chart〉처럼 4도권 순서(C → F → B♭ → E♭ → A♭ → D♭ → G♭ → B → E → A → D → G)로 12개 장조를 한 옥타브씩 올라갔다 내려오는 스케일 루틴입니다. ♩=80 4분음표, 꼭대기 으뜸음 다음 내려오는 마지막 으뜸음은 2분음표로 길게 불고 2박 쉬어 숨을 고릅니다. 🎬 스테이지 뷰를 켜면 가로로 흐르는 악보와 함께 지금 음의 운지대로 금빛 트럼펫 밸브 1·2·3이 실제로 눌리는 모습이 보입니다.',
    b: `[K:C] C D E F | G A B c | B A G F | E D C2 | z2 |
        [K:F] F G A B | c d e f | e d c B | A G F2 | z2 |
        [K:Bb] B, C D E | F G A B | A G F E | D C B,2 | z2 |
        [K:Eb] E F G A | B c d e | d c B A | G F E2 | z2 |
        [K:Ab] A, B, C D | E F G A | G F E D | C B, A,2 | z2 |
        [K:Db] D E F G | A B c d | c B A G | F E D2 | z2 |
        [K:Gb] G A B c | d e f g | f e d c | B A G2 | z2 |
        [K:B] B, C D E | F G A B | A G F E | D C B,2 | z2 |
        [K:E] E F G A | B c d e | d c B A | G F E2 | z2 |
        [K:A] A, B, C D | E F G A | G F E D | C B, A,2 | z2 |
        [K:D] D E F G | A B c d | c B A G | F E D2 | z2 |
        [K:G] G, A, B, C | D E F G | F E D C | B, A, G,2 | z2 |]`
  }
];
