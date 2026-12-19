// 🎺 루틴곡 — 트럼펫 기초 연습 루틴 (2026-12-19 추가)
// 사진 악보(악보 2·4·5·6·7·8·9)를 Bb 트럼펫 '기보음' 기준 ABC로 그대로 옮겼다.
// L:1/8 기준 — 8분음표 = X, 4분음표 = X2, 2분음표 = X4, 온음표 = X8, 온쉼표 = z8, 셋잇단 8분음표 = (3XXX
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
  }
];
