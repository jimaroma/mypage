/*!
 * WordMatch — 「낱말-그림 매칭」 공용 모듈
 * 신나는 한글교실(hangeul) · 러시아 한국어교실(korean-ru)에서 함께 쓴다.
 * 그림은 모두 이 파일 안의 손그림 SVG(글자 없음)이며, 이모지에 기대지 않는다.
 *   WordMatch.mount(element, {key:'hangeul', hint:'en'|'ru', hintDefault:true, ...})
 */
(function () {
  'use strict';
  if (window.WordMatch) return;

  /* =====================================================================
     1. 그림 카드 — 30개 순수 일러스트 SVG (viewBox 0 0 100 100, 글자 없음)
     ===================================================================== */
  var ST = 'stroke="#2F3B4A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  var FACE = '#FBD9B6';
  var EYE = '#2F3B4A';

  function eye(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 1.9) + '" fill="' + EYE + '"/>';
  }
  function smile(x, y, w) {
    return '<path d="M' + (x - w) + ' ' + y + ' q' + w + ' 4 ' + (w * 2) + ' 0" stroke="' + EYE + '" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  }

  var PIC = {

    /* ---------- 세트 1 · 우리 학교 ---------- */
    school:
      '<rect x="8" y="40" width="84" height="52" rx="5" fill="#FCE9A8" ' + ST + '/>' +
      '<path d="M50 6 L94 40 H6 Z" fill="#EF5A4C" ' + ST + '/>' +
      '<path d="M50 6 V19" ' + ST + '/>' +
      '<path d="M50 11 L66 16 L50 21 Z" fill="#3B82F6" ' + ST + '/>' +
      '<rect x="15" y="50" width="17" height="13" rx="2" fill="#8FD3F4" ' + ST + '/>' +
      '<rect x="68" y="50" width="17" height="13" rx="2" fill="#8FD3F4" ' + ST + '/>' +
      '<rect x="15" y="70" width="17" height="13" rx="2" fill="#8FD3F4" ' + ST + '/>' +
      '<rect x="68" y="70" width="17" height="13" rx="2" fill="#8FD3F4" ' + ST + '/>' +
      '<rect x="42" y="62" width="16" height="30" rx="2" fill="#9A6437" ' + ST + '/>' +
      '<circle cx="54.5" cy="77" r="1.7" fill="#FCE9A8"/>',

    classroom:
      '<rect x="6" y="9" width="88" height="45" rx="5" fill="#C8894E" ' + ST + '/>' +
      '<rect x="12" y="15" width="76" height="33" rx="2" fill="#1E7A52"/>' +
      '<path d="M20 24 H46 M20 32 H60 M20 40 H38" stroke="#DFF7E6" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="20" y="54" width="16" height="5" rx="1.5" fill="#E8412F"/>' +
      '<rect x="10" y="62" width="36" height="7" rx="2" fill="#F5C36B" ' + ST + '/>' +
      '<path d="M15 69 V86 M41 69 V86" ' + ST + '/>' +
      '<rect x="13" y="73" width="10" height="12" rx="2" fill="#8FD3F4" ' + ST + '/>' +
      '<rect x="54" y="62" width="36" height="7" rx="2" fill="#F5C36B" ' + ST + '/>' +
      '<path d="M59 69 V86 M85 69 V86" ' + ST + '/>' +
      '<rect x="57" y="73" width="10" height="12" rx="2" fill="#8FD3F4" ' + ST + '/>',

    corridor:
      '<path d="M4 6 H96 L60 22 H40 Z" fill="#EFF3F9" ' + ST + '/>' +
      '<path d="M4 6 L40 22 V76 L4 94 Z" fill="#FBEDCF" ' + ST + '/>' +
      '<path d="M96 6 L60 22 V76 L96 94 Z" fill="#F3E2BE" ' + ST + '/>' +
      '<rect x="40" y="22" width="20" height="54" fill="#FDF6E6"/>' +
      '<rect x="43" y="34" width="14" height="42" rx="1" fill="#A9764A" ' + ST + '/>' +
      '<path d="M6 24 L19 31 V70 L6 80 Z" fill="#C08A55" ' + ST + '/>' +
      '<path d="M27 32 L35 36 V65 L27 69 Z" fill="#C08A55" ' + ST + '/>' +
      '<path d="M94 24 L81 31 V70 L94 80 Z" fill="#C08A55" ' + ST + '/>' +
      '<path d="M73 32 L65 36 V65 L73 69 Z" fill="#C08A55" ' + ST + '/>' +
      '<path d="M76 29 L87 24 V40 L76 45 Z" fill="#9FD3F0" ' + ST + '/>' +
      '<path d="M40 76 H60 L96 94 H4 Z" fill="#C9D7E8" ' + ST + '/>' +
      '<path d="M14 84 H86" stroke="#ADC0D6" stroke-width="2.5"/>' +
      '<path d="M50 76 V94" stroke="#ADC0D6" stroke-width="2.5"/>',

    restroom:
      '<rect x="18" y="8" width="64" height="84" rx="6" fill="#2F74D8" ' + ST + '/>' +
      '<rect x="24" y="14" width="52" height="66" rx="3" fill="#7FB6EF"/>' +
      '<circle cx="41" cy="31" r="5.5" fill="#FFFFFF"/>' +
      '<path d="M41 37 L49 55 H33 Z" fill="#FFFFFF"/>' +
      '<path d="M38 55 V66 M44 55 V66" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round"/>' +
      '<circle cx="61" cy="31" r="5.5" fill="#FFFFFF"/>' +
      '<path d="M56.5 37 H65.5 V51 H63 V66 H59.5 V51 H56.5 Z" fill="#FFFFFF"/>' +
      '<circle cx="72" cy="52" r="2.8" fill="#FDE68A" stroke="#2F3B4A" stroke-width="1.5"/>',

    cafeteria:
      '<path d="M25 24 q6 -7 0 -13 M35 26 q6 -7 0 -13 M63 24 q6 -7 0 -13" stroke="#9FB3C8" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="12" y="32" width="34" height="12" rx="3" fill="#E2E8F0" ' + ST + '/>' +
      '<circle cx="21" cy="38" r="4.2" fill="#FFF8E7" stroke="#C9B589" stroke-width="2"/>' +
      '<circle cx="32" cy="38" r="4.2" fill="#F4A261" stroke="#C97B3A" stroke-width="2"/>' +
      '<circle cx="41" cy="38" r="3" fill="#7FC17F"/>' +
      '<rect x="54" y="32" width="34" height="12" rx="3" fill="#E2E8F0" ' + ST + '/>' +
      '<circle cx="63" cy="38" r="4.2" fill="#FFF8E7" stroke="#C9B589" stroke-width="2"/>' +
      '<circle cx="74" cy="38" r="4.2" fill="#7FC17F" stroke="#4E9A55" stroke-width="2"/>' +
      '<path d="M83 37 v3" stroke="#9AA8B8" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="4" y="44" width="92" height="9" rx="3" fill="#E8B27C" ' + ST + '/>' +
      '<path d="M14 53 V72 M86 53 V72" ' + ST + '/>' +
      '<rect x="4" y="72" width="92" height="8" rx="3" fill="#CFA06C" ' + ST + '/>' +
      '<path d="M14 80 V90 M86 80 V90" ' + ST + '/>',

    hall:
      '<rect x="4" y="6" width="92" height="50" rx="3" fill="#FDF1D6" ' + ST + '/>' +
      '<path d="M4 6 H96 V16 H4 Z" fill="#C0392B"/>' +
      '<path d="M6 16 H30 L26 52 H6 Z" fill="#DC3B31" ' + ST + '/>' +
      '<path d="M94 16 H70 L74 52 H94 Z" fill="#DC3B31" ' + ST + '/>' +
      '<rect x="4" y="56" width="92" height="7" fill="#E0A96D" ' + ST + '/>' +
      '<rect x="8" y="70" width="16" height="9" rx="3" fill="#4A78C8" ' + ST + '/>' +
      '<rect x="28" y="70" width="16" height="9" rx="3" fill="#4A78C8" ' + ST + '/>' +
      '<rect x="48" y="70" width="16" height="9" rx="3" fill="#4A78C8" ' + ST + '/>' +
      '<rect x="68" y="70" width="16" height="9" rx="3" fill="#4A78C8" ' + ST + '/>' +
      '<rect x="8" y="84" width="16" height="9" rx="3" fill="#3A63A8" ' + ST + '/>' +
      '<rect x="28" y="84" width="16" height="9" rx="3" fill="#3A63A8" ' + ST + '/>' +
      '<rect x="48" y="84" width="16" height="9" rx="3" fill="#3A63A8" ' + ST + '/>' +
      '<rect x="68" y="84" width="16" height="9" rx="3" fill="#3A63A8" ' + ST + '/>',

    /* ---------- 세트 2 · 급식·음식 ---------- */
    milk:
      '<rect x="33" y="42" width="34" height="42" rx="3" fill="#FFFFFF" ' + ST + '/>' +
      '<path d="M33 42 V26 L50 15 L67 26 V42 Z" fill="#FFFFFF" ' + ST + '/>' +
      '<path d="M50 15 V42" stroke="#C7D2DE" stroke-width="2.5"/>' +
      '<path d="M33 42 H67" stroke="#C7D2DE" stroke-width="2.5"/>' +
      '<rect x="33" y="56" width="34" height="14" fill="#3B82F6"/>' +
      '<path d="M38 63 H62" stroke="#BFDBFE" stroke-width="3" stroke-linecap="round"/>',

    spoon:
      '<ellipse cx="50" cy="26" rx="12" ry="15" fill="#D7E0EA" stroke="#5B6B84" stroke-width="3"/>' +
      '<ellipse cx="50" cy="26" rx="6" ry="8.5" fill="#EEF3F8"/>' +
      '<path d="M50 41 V86" stroke="#9AA8B8" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M50 42 V85" stroke="#D7E0EA" stroke-width="3" stroke-linecap="round"/>',

    chopsticks:
      '<path d="M26 90 L49 12" stroke="#C98B5A" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M47 90 L71 12" stroke="#B4784A" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M29 78 L34 78" stroke="#E9C9A5" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M52 78 L57 78" stroke="#E9C9A5" stroke-width="3" stroke-linecap="round"/>',

    tray:
      '<g transform="rotate(-5 50 54)">' +
      '<rect x="8" y="26" width="84" height="56" rx="9" fill="#E5EAF0" stroke="#6B7A8C" stroke-width="3"/>' +
      '<rect x="14" y="32" width="36" height="44" rx="6" fill="#F8FAFC" stroke="#9AA8B8" stroke-width="2.5"/>' +
      '<ellipse cx="32" cy="52" rx="13" ry="12" fill="#FFF8E7" stroke="#D9C89B" stroke-width="2.5"/>' +
      '<rect x="56" y="32" width="30" height="20" rx="5" fill="#F8FAFC" stroke="#9AA8B8" stroke-width="2.5"/>' +
      '<circle cx="71" cy="42" r="6" fill="#E88A4A"/>' +
      '<rect x="56" y="56" width="30" height="20" rx="5" fill="#F8FAFC" stroke="#9AA8B8" stroke-width="2.5"/>' +
      '<circle cx="71" cy="66" r="5.5" fill="#6FBF73"/>' +
      '</g>',

    apple:
      '<path d="M50 30 C34 22 20 34 20 52 C20 70 32 88 44 88 C48 88 48 84 50 84 C52 84 52 88 56 88 C68 88 80 70 80 52 C80 34 66 22 50 30 Z" fill="#E8412F" ' + ST + '/>' +
      '<path d="M50 30 V19" stroke="#7A4B2A" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M50 23 C58 11 73 12 75 22 C65 27 54 26 50 23 Z" fill="#3AA757" ' + ST + '/>' +
      '<path d="M35 43 C31 51 32 60 35 66" stroke="#FFB4A8" stroke-width="4" fill="none" stroke-linecap="round"/>',

    bread:
      '<path d="M13 58 C13 34 30 24 50 24 C70 24 87 34 87 58 V83 H13 Z" fill="#E8B06A" ' + ST + '/>' +
      '<path d="M13 58 H87" ' + ST + '/>' +
      '<path d="M30 42 l7 -10 M46 36 l5 -10 M62 42 l7 -10" stroke="#C98B4A" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M26 66 H74" stroke="#F7D9A8" stroke-width="3" stroke-linecap="round"/>',

    /* ---------- 세트 3 · 학용품 ---------- */
    pencil:
      '<g transform="rotate(-38 50 50)">' +
      '<rect x="42" y="14" width="16" height="10" rx="3.5" fill="#F472B6" ' + ST + '/>' +
      '<rect x="42" y="23" width="16" height="7" fill="#9CA3AF" ' + ST + '/>' +
      '<rect x="42" y="29" width="16" height="44" fill="#FBBF24" ' + ST + '/>' +
      '<path d="M46 33 V69" stroke="#FDE39B" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M42 73 L50 90 L58 73 Z" fill="#F6D5A8" ' + ST + '/>' +
      '<path d="M46.6 82 L50 90 L53.4 82 Z" fill="#374151"/>' +
      '</g>',

    eraser:
      '<g transform="rotate(-9 50 52)">' +
      '<rect x="13" y="38" width="74" height="30" rx="5" fill="#F9C7D3" ' + ST + '/>' +
      '<rect x="37" y="38" width="26" height="30" fill="#6AA9F0" ' + ST + '/>' +
      '<path d="M41 45 V61" stroke="#BBDDFB" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M59 45 V61" stroke="#BBDDFB" stroke-width="3" stroke-linecap="round"/>' +
      '</g>',

    colorpencils:
      '<g transform="translate(-12 2) rotate(-17 50 50)">' +
      '<rect x="46" y="22" width="9" height="42" fill="#EF4444" ' + ST + '/>' +
      '<path d="M46 64 L50.5 82 L55 64 Z" fill="#F6D5A8" ' + ST + '/>' +
      '<path d="M48.6 74 L50.5 82 L52.4 74 Z" fill="#EF4444"/>' +
      '</g>' +
      '<g transform="translate(0 0)">' +
      '<rect x="46" y="20" width="9" height="44" fill="#22A06B" ' + ST + '/>' +
      '<path d="M46 64 L50.5 83 L55 64 Z" fill="#F6D5A8" ' + ST + '/>' +
      '<path d="M48.6 75 L50.5 83 L52.4 75 Z" fill="#22A06B"/>' +
      '</g>' +
      '<g transform="translate(12 2) rotate(17 50 50)">' +
      '<rect x="46" y="22" width="9" height="42" fill="#2F6FE0" ' + ST + '/>' +
      '<path d="M46 64 L50.5 82 L55 64 Z" fill="#F6D5A8" ' + ST + '/>' +
      '<path d="M48.6 74 L50.5 82 L52.4 74 Z" fill="#2F6FE0"/>' +
      '</g>',

    scissors:
      '<path d="M24 16 L50 58" stroke="#B8C2CF" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M76 16 L50 58" stroke="#8FA0B4" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M50 58 L34 74" stroke="#DC2626" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M50 58 L66 74" stroke="#2563EB" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="30" cy="79" r="9" fill="none" stroke="#DC2626" stroke-width="6"/>' +
      '<circle cx="70" cy="79" r="9" fill="none" stroke="#2563EB" stroke-width="6"/>' +
      '<circle cx="50" cy="58" r="4.5" fill="#64748B" stroke="#2F3B4A" stroke-width="2"/>',

    notebook:
      '<rect x="22" y="8" width="62" height="84" rx="5" fill="#FFF7E6" stroke="#2F3B4A" stroke-width="3"/>' +
      '<rect x="22" y="8" width="15" height="84" rx="5" fill="#F1DCB4" stroke="#2F3B4A" stroke-width="3"/>' +
      '<circle cx="24" cy="20" r="3.2" fill="#FFFFFF" stroke="#2F3B4A" stroke-width="2.4"/>' +
      '<circle cx="24" cy="36" r="3.2" fill="#FFFFFF" stroke="#2F3B4A" stroke-width="2.4"/>' +
      '<circle cx="24" cy="52" r="3.2" fill="#FFFFFF" stroke="#2F3B4A" stroke-width="2.4"/>' +
      '<circle cx="24" cy="68" r="3.2" fill="#FFFFFF" stroke="#2F3B4A" stroke-width="2.4"/>' +
      '<circle cx="24" cy="84" r="3.2" fill="#FFFFFF" stroke="#2F3B4A" stroke-width="2.4"/>' +
      '<path d="M44 30 H74 M44 44 H74 M44 58 H74 M44 72 H64" stroke="#9DB4D0" stroke-width="3.4" stroke-linecap="round"/>',

    backpack:
      '<path d="M30 26 C30 12 70 12 70 26" fill="none" stroke="#2F3B4A" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="20" y="24" width="60" height="66" rx="18" fill="#3F7FD6" ' + ST + '/>' +
      '<rect x="30" y="52" width="40" height="26" rx="8" fill="#63A0E8" ' + ST + '/>' +
      '<path d="M30 60 H70" stroke="#2F3B4A" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M50 24 V38" stroke="#2F3B4A" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="45" y="34" width="10" height="8" rx="2" fill="#FBBF24" ' + ST + '/>' +
      '<path d="M24 40 C16 52 16 70 22 84" stroke="#2F3B4A" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M76 40 C84 52 84 70 78 84" stroke="#2F3B4A" stroke-width="3" fill="none" stroke-linecap="round"/>',

    /* ---------- 세트 4 · 가족·사람 ---------- */
    mom:
      '<path d="M35 24 C35 8 65 8 65 24 L69 62 C58 55 42 55 31 62 Z" fill="#4A3423" ' + ST + '/>' +
      '<circle cx="50" cy="26" r="12" fill="' + FACE + '" ' + ST + '/>' +
      '<path d="M38 22 C40 10 60 10 62 22 C56 17 44 17 38 22 Z" fill="#4A3423"/>' +
      eye(45.5, 26) + eye(54.5, 26) + smile(50, 31, 5) +
      '<path d="M39 40 H61 L68 74 H32 Z" fill="#F0739B" ' + ST + '/>' +
      '<path d="M40 44 L30 62 M60 44 L70 62" ' + ST + '/>' +
      '<path d="M44 74 V88 M56 74 V88" ' + ST + '/>' +
      '<path d="M40 88 H47 M53 88 H60" stroke="#2F3B4A" stroke-width="5" stroke-linecap="round"/>',

    dad:
      '<circle cx="50" cy="26" r="12" fill="' + FACE + '" ' + ST + '/>' +
      '<path d="M37 24 C37 10 63 10 63 24 C56 18 44 18 37 24 Z" fill="#33261C"/>' +
      eye(45.5, 26) + eye(54.5, 26) + smile(50, 31, 5) +
      '<path d="M40 39 H60 L64 62 H36 Z" fill="#3E7CB1" ' + ST + '/>' +
      '<path d="M50 41 l4 6 -4 12 -4 -12 Z" fill="#E8412F"/>' +
      '<path d="M40 44 L31 64 M60 44 L69 64" ' + ST + '/>' +
      '<path d="M38 62 H62 L60 92 H52 L50 74 L48 92 H40 Z" fill="#33445C" ' + ST + '/>',

    teacher:
      '<circle cx="50" cy="10" r="6" fill="#2F3B4A" ' + ST + '/>' +
      '<path d="M36 22 C36 9 64 9 64 22 L63 31 H37 Z" fill="#2F3B4A" ' + ST + '/>' +
      '<circle cx="50" cy="26" r="12" fill="' + FACE + '" ' + ST + '/>' +
      '<circle cx="44.5" cy="26" r="5.2" fill="none" stroke="' + EYE + '" stroke-width="2.4"/>' +
      '<circle cx="55.5" cy="26" r="5.2" fill="none" stroke="' + EYE + '" stroke-width="2.4"/>' +
      '<path d="M49.7 26 H50.3" stroke="' + EYE + '" stroke-width="2.4"/>' +
      smile(50, 32, 4.5) +
      '<path d="M40 40 H60 L64 70 H36 Z" fill="#2FA38C" ' + ST + '/>' +
      '<path d="M40 46 L34 58 M60 46 L66 58" ' + ST + '/>' +
      '<path d="M33 56 L50 62 L67 56 V75 H33 Z" fill="#FFF8E7" ' + ST + '/>' +
      '<path d="M50 62 V75" stroke="#C9B589" stroke-width="2.6"/>' +
      '<path d="M44 70 V88 M56 70 V88" ' + ST + '/>' +
      '<path d="M40 88 H47 M53 88 H60" stroke="#2F3B4A" stroke-width="5" stroke-linecap="round"/>',

    friend:
      '<circle cx="31" cy="33" r="10.5" fill="' + FACE + '" ' + ST + '/>' +
      '<path d="M21 32 C21 20 41 20 41 32 C36 27 26 27 21 32 Z" fill="#3B2B20"/>' +
      eye(27.5, 33, 1.7) + eye(34.5, 33, 1.7) + smile(31, 37, 4) +
      '<path d="M23 45 H39 L41 72 H21 Z" fill="#7BC47F" ' + ST + '/>' +
      '<path d="M39 50 L52 56" ' + ST + '/>' +
      '<path d="M26 72 V88 M36 72 V88" ' + ST + '/>' +
      '<path d="M22 88 H29 M33 88 H40" stroke="#2F3B4A" stroke-width="4.6" stroke-linecap="round"/>' +
      '<circle cx="69" cy="31" r="10.5" fill="' + FACE + '" ' + ST + '/>' +
      '<path d="M59 30 C59 18 79 18 79 30 C74 25 64 25 59 30 Z" fill="#6B4A2A"/>' +
      eye(65.5, 31, 1.7) + eye(72.5, 31, 1.7) + smile(69, 35, 4) +
      '<path d="M61 43 H77 L79 70 H59 Z" fill="#F2A65A" ' + ST + '/>' +
      '<path d="M61 48 L52 56" ' + ST + '/>' +
      '<path d="M64 70 V86 M74 70 V86" ' + ST + '/>' +
      '<path d="M60 86 H67 M71 86 H78" stroke="#2F3B4A" stroke-width="4.6" stroke-linecap="round"/>',

    sibling:
      '<ellipse cx="71" cy="26" rx="10" ry="12" fill="#F0739B" ' + ST + '/>' +
      '<path d="M71 38 q-5 12 -14 20" stroke="#8A94A6" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="44" cy="42" r="11" fill="' + FACE + '" ' + ST + '/>' +
      '<path d="M33 41 C33 28 55 28 55 41 C50 35 38 35 33 41 Z" fill="#3B2B20"/>' +
      eye(40.5, 42, 1.7) + eye(47.5, 42, 1.7) + smile(44, 46, 4) +
      '<path d="M35 54 H53 L55 78 H33 Z" fill="#7FB6EF" ' + ST + '/>' +
      '<path d="M53 58 L59 50" ' + ST + '/>' +
      '<path d="M37 78 V90 M50 78 V90" ' + ST + '/>' +
      '<path d="M33 90 H40 M47 90 H54" stroke="#2F3B4A" stroke-width="4.6" stroke-linecap="round"/>',

    grandma:
      '<circle cx="50" cy="11" r="6.5" fill="#D8D8D8" ' + ST + '/>' +
      '<path d="M36 22 C36 9 64 9 64 22 L63 31 H37 Z" fill="#D8D8D8" ' + ST + '/>' +
      '<circle cx="50" cy="26" r="12" fill="' + FACE + '" ' + ST + '/>' +
      '<circle cx="44.5" cy="26" r="4.6" fill="none" stroke="' + EYE + '" stroke-width="2.2"/>' +
      '<circle cx="55.5" cy="26" r="4.6" fill="none" stroke="' + EYE + '" stroke-width="2.2"/>' +
      smile(50, 32, 4.5) +
      '<path d="M40 39 H60 L66 78 H34 Z" fill="#A78BDB" ' + ST + '/>' +
      '<path d="M44 48 H56 L58 78 H42 Z" fill="#FFFFFF" opacity=".72"/>' +
      '<path d="M40 44 L30 62" ' + ST + '/>' +
      '<path d="M60 44 L70 54" ' + ST + '/>' +
      '<path d="M74 50 q8 6 5 14 l-3 26" stroke="#9A6437" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M44 78 V90 M56 78 V90" ' + ST + '/>' +
      '<path d="M40 90 H47 M53 90 H60" stroke="#2F3B4A" stroke-width="4.6" stroke-linecap="round"/>',

    /* ---------- 세트 5 · 동물·자연 ---------- */
    puppy:
      '<path d="M76 52 q10 -8 8 -20" stroke="#B9803F" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="54" cy="62" rx="25" ry="16" fill="#E3A76A" ' + ST + '/>' +
      '<path d="M40 76 V88 M62 76 V88" stroke="#B9803F" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="30" cy="42" r="15" fill="#E3A76A" ' + ST + '/>' +
      '<path d="M22 29 q-9 -6 -11 5 q5 9 13 5 Z" fill="#B9803F" ' + ST + '/>' +
      '<ellipse cx="21" cy="46" rx="8.5" ry="6.5" fill="#F8E0C0" ' + ST + '/>' +
      '<circle cx="16.5" cy="44" r="2.6" fill="#2F3B4A"/>' +
      eye(31, 37, 2.2) +
      '<path d="M20 52 q4 3 8 0" stroke="#2F3B4A" stroke-width="2" fill="none" stroke-linecap="round"/>',

    cat:
      '<path d="M30 24 L24 6 L42 17 Z" fill="#9CA3AF" ' + ST + '/>' +
      '<path d="M70 24 L76 6 L58 17 Z" fill="#9CA3AF" ' + ST + '/>' +
      '<circle cx="50" cy="38" r="20" fill="#C3CAD6" ' + ST + '/>' +
      '<ellipse cx="50" cy="76" rx="23" ry="20" fill="#C3CAD6" ' + ST + '/>' +
      '<path d="M27 84 q-15 -4 -12 -20" stroke="#9CA3AF" stroke-width="8" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="43" cy="36" rx="2.6" ry="3.4" fill="#2F3B4A"/>' +
      '<ellipse cx="57" cy="36" rx="2.6" ry="3.4" fill="#2F3B4A"/>' +
      '<path d="M50 42 l3 4 h-6 Z" fill="#F0739B"/>' +
      '<path d="M50 46 q-4 5 -8 1 M50 46 q4 5 8 1" stroke="#2F3B4A" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M32 44 H20 M32 49 H21 M68 44 H80 M68 49 H79" stroke="#8A94A6" stroke-width="2" stroke-linecap="round"/>',

    rabbit:
      '<ellipse cx="39" cy="21" rx="7" ry="17" fill="#F4F5F7" ' + ST + '/>' +
      '<ellipse cx="39" cy="22" rx="3.2" ry="11" fill="#F7BFCB"/>' +
      '<ellipse cx="61" cy="21" rx="7" ry="17" fill="#F4F5F7" ' + ST + '/>' +
      '<ellipse cx="61" cy="22" rx="3.2" ry="11" fill="#F7BFCB"/>' +
      '<circle cx="50" cy="55" r="19" fill="#F4F5F7" ' + ST + '/>' +
      '<ellipse cx="50" cy="82" rx="17" ry="14" fill="#F4F5F7" ' + ST + '/>' +
      '<ellipse cx="43" cy="53" rx="2.6" ry="3.2" fill="#2F3B4A"/>' +
      '<ellipse cx="57" cy="53" rx="2.6" ry="3.2" fill="#2F3B4A"/>' +
      '<path d="M50 59 l3 3.5 h-6 Z" fill="#F0739B"/>' +
      '<path d="M50 63 v3 M50 66 l-3 2 M50 66 l3 2" stroke="#2F3B4A" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<path d="M32 60 H22 M32 65 H23 M68 60 H78 M68 65 H77" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round"/>',

    sun:
      '<circle cx="50" cy="50" r="21" fill="#FBBF24" stroke="#E08D0B" stroke-width="3"/>' +
      '<path d="M50 12 V23 M50 77 V88 M12 50 H23 M77 50 H88 M23 23 L31 31 M69 69 L77 77 M77 23 L69 31 M31 69 L23 77" stroke="#F5A623" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="43" cy="46" r="2.6" fill="#B45309"/>' +
      '<circle cx="57" cy="46" r="2.6" fill="#B45309"/>' +
      '<path d="M43 55 q7 6 14 0" stroke="#B45309" stroke-width="2.8" fill="none" stroke-linecap="round"/>',

    cloud:
      '<path d="M26 72 C15 72 11 59 19 52 C13 41 24 32 33 37 C36 23 57 21 63 36 C75 31 85 42 81 53 C91 57 87 72 76 72 Z" fill="#E8F1FB" stroke="#7C9CBF" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M36 64 q14 -6 28 0" stroke="#B8D2EC" stroke-width="3" fill="none" stroke-linecap="round"/>',

    tree:
      '<path d="M44 54 H56 L59 90 H41 Z" fill="#9A6A3A" ' + ST + '/>' +
      '<path d="M50 4 C67 4 79 16 77 30 C89 36 85 52 71 54 C64 62 36 62 29 54 C15 52 11 36 23 30 C21 16 33 4 50 4 Z" fill="#57B85E" ' + ST + '/>' +
      '<circle cx="38" cy="30" r="4.6" fill="#E8412F"/>' +
      '<circle cx="62" cy="36" r="4.6" fill="#E8412F"/>' +
      '<circle cx="50" cy="48" r="4.6" fill="#E8412F"/>' +
      '<path d="M30 92 H70" stroke="#6FBF73" stroke-width="4" stroke-linecap="round"/>'
  };

  /* =====================================================================
     2. 낱말 사전 (영어 / 러시아어 / 키릴 발음)
     ===================================================================== */
  var W = {
    '학교': { en: 'school', ru: 'школа', cyr: 'хак-кё', pic: 'school' },
    '교실': { en: 'classroom', ru: 'класс', cyr: 'кё-силь', pic: 'classroom' },
    '복도': { en: 'hallway', ru: 'коридор', cyr: 'пок-то', pic: 'corridor' },
    '화장실': { en: 'restroom', ru: 'туалет', cyr: 'хва-джан-силь', pic: 'restroom' },
    '급식실': { en: 'cafeteria', ru: 'столовая', cyr: 'кып-щик-силь', pic: 'cafeteria' },
    '강당': { en: 'auditorium', ru: 'зал', cyr: 'кан-дан', pic: 'hall' },

    '우유': { en: 'milk', ru: 'молоко', cyr: 'у-ю', pic: 'milk' },
    '숟가락': { en: 'spoon', ru: 'ложка', cyr: 'сут-ка-рак', pic: 'spoon' },
    '젓가락': { en: 'chopsticks', ru: 'палочки', cyr: 'чот-ка-рак', pic: 'chopsticks' },
    '식판': { en: 'lunch tray', ru: 'поднос', cyr: 'щик-пхан', pic: 'tray' },
    '사과': { en: 'apple', ru: 'яблоко', cyr: 'са-гва', pic: 'apple' },
    '빵': { en: 'bread', ru: 'хлеб', cyr: 'ппан', pic: 'bread' },

    '연필': { en: 'pencil', ru: 'карандаш', cyr: 'ён-пиль', pic: 'pencil' },
    '지우개': { en: 'eraser', ru: 'ластик', cyr: 'чи-у-гэ', pic: 'eraser' },
    '색연필': { en: 'color pencils', ru: 'цветные карандаши', cyr: 'сэк-ён-пиль', pic: 'colorpencils' },
    '가위': { en: 'scissors', ru: 'ножницы', cyr: 'ка-ви', pic: 'scissors' },
    '공책': { en: 'notebook', ru: 'тетрадь', cyr: 'кон-чхэк', pic: 'notebook' },
    '가방': { en: 'backpack', ru: 'рюкзак', cyr: 'ка-бан', pic: 'backpack' },

    '엄마': { en: 'mom', ru: 'мама', cyr: 'ом-ма', pic: 'mom' },
    '아빠': { en: 'dad', ru: 'папа', cyr: 'ап-па', pic: 'dad' },
    '선생님': { en: 'teacher', ru: 'учитель', cyr: 'сон-сэн-ним', pic: 'teacher' },
    '친구': { en: 'friend', ru: 'друг', cyr: 'чхин-гу', pic: 'friend' },
    '동생': { en: 'little sibling', ru: 'младший', cyr: 'тон-сэн', pic: 'sibling' },
    '할머니': { en: 'grandma', ru: 'бабушка', cyr: 'халь-мо-ни', pic: 'grandma' },

    '강아지': { en: 'puppy', ru: 'щенок', cyr: 'кан-а-джи', pic: 'puppy' },
    '고양이': { en: 'cat', ru: 'кошка', cyr: 'ко-ян-и', pic: 'cat' },
    '토끼': { en: 'rabbit', ru: 'кролик', cyr: 'тхо-кки', pic: 'rabbit' },
    '해': { en: 'sun', ru: 'солнце', cyr: 'хэ', pic: 'sun' },
    '구름': { en: 'cloud', ru: 'облако', cyr: 'ку-рым', pic: 'cloud' },
    '나무': { en: 'tree', ru: 'дерево', cyr: 'на-му', pic: 'tree' }
  };

  var SETS = [
    { id: 'school', em: '🏫', ko: '우리 학교', ru: 'Наша школа', words: ['학교', '교실', '복도', '화장실', '급식실', '강당'] },
    { id: 'food', em: '🍚', ko: '급식·음식', ru: 'Еда', words: ['우유', '숟가락', '젓가락', '식판', '사과', '빵'] },
    { id: 'supply', em: '✏️', ko: '학용품', ru: 'Школьные вещи', words: ['연필', '지우개', '색연필', '가위', '공책', '가방'] },
    { id: 'family', em: '👨‍👩‍👧', ko: '가족·사람', ru: 'Семья', words: ['엄마', '아빠', '선생님', '친구', '동생', '할머니'] },
    { id: 'nature', em: '🐶', ko: '동물·자연', ru: 'Животные и природа', words: ['강아지', '고양이', '토끼', '해', '구름', '나무'] }
  ];

  /* =====================================================================
     3. 스타일 (한 번만 주입)
     ===================================================================== */
  var CSS = '' +
    '.wm-root{--bg:#FFFFFF;--panel:#EFF5FE;--card:#FFFFFF;--line:#CBD9EA;--word:#E6F1FF;--wordb:#8CBEF0;' +
    '--text:#152B4B;--muted:#64748B;--accent:#2563EB;--accent2:#1D4ED8;--okbg:#ECFDF3;--badbg:#FEF2F2;' +
    'position:relative;max-width:640px;margin:0 auto;color:var(--text);' +
    '--pic:60px;--slot:52px;--rh:54px;--rgap:7px;' +
    "font-family:'Jua','Noto Sans KR',system-ui,-apple-system,sans-serif;}" +
    '.dark .wm-root{--bg:#0F172A;--panel:#172033;--card:#1E293B;--line:#3A4B66;--word:#1C3355;--wordb:#3B82F6;' +
    '--text:#E6EDF7;--muted:#94A3B8;--okbg:#06281A;--badbg:#3A1015;}' +
    '@media (max-width:389px){.wm-root{--pic:54px;--slot:47px;--rh:50px;--rgap:6px;}}' +
    '.wm-root *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}' +
    ':where(.wm-root) button{font-family:inherit;cursor:pointer;border:0;background:none;color:inherit;padding:0;' +
    '-webkit-appearance:none;appearance:none;}' +
    '.wm-head{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:6px;}' +
    '.wm-title{font-size:16px;line-height:1.2;}' +
    ".wm-title small{display:block;font-family:'Noto Sans KR',sans-serif;font-size:10.5px;font-weight:700;" +
    'color:var(--muted);margin-top:3px;line-height:1.25;}' +
    '.wm-tools{display:flex;gap:5px;flex:0 0 auto;}' +
    '.wm-tag{font-size:11px;font-weight:800;padding:7px 9px;border-radius:999px;background:var(--card);' +
    'border:1.5px solid var(--line);color:var(--muted);white-space:nowrap;min-height:32px;}' +
    '.wm-tag.on{background:var(--accent);border-color:var(--accent);color:#fff;}' +
    '.wm-sets{display:flex;flex-wrap:wrap;gap:6px;padding:1px 1px 6px;margin-bottom:2px;}' +
    '.wm-set{flex:0 0 auto;font-size:11.5px;font-weight:800;padding:7px 10px;border-radius:999px;' +
    'background:var(--card);border:1.5px solid var(--line);color:var(--muted);min-height:32px;}' +
    '.wm-set.on{background:var(--accent);border-color:var(--accent);color:#fff;}' +
    '.wm-legend{display:flex;align-items:center;justify-content:center;gap:4px;margin:0 0 7px;' +
    "font-family:'Noto Sans KR',sans-serif;font-size:10px;font-weight:800;color:var(--muted);letter-spacing:-.2px;}" +
    '.wm-legend b{color:var(--wordb);font-size:11px;line-height:1;}' +
    '.wm-legend span{white-space:nowrap;}' +
    '.wm-rows{display:flex;flex-direction:column;gap:var(--rgap);}' +
    '.wm-row{display:grid;grid-template-columns:var(--pic) minmax(0,1fr);gap:9px;align-items:center;}' +
    '.wm-left{display:flex;align-items:center;justify-content:center;min-width:0;}' +
    '.wm-left .wm-card{width:100%;height:var(--rh);aspect-ratio:auto;border-radius:12px;' +
    'box-shadow:0 1px 3px rgba(21,43,75,.08);}' +
    '.wm-left .wm-card.sel{border-color:var(--accent);box-shadow:0 0 0 3px rgba(37,99,235,.32);' +
    'transform:translateY(-1px);}' +
    '.wm-hole{width:100%;height:var(--rh);border-radius:12px;border:2px dashed var(--line);opacity:.5;}' +
    '.wm-pair{display:flex;align-items:center;gap:8px;min-width:0;' +
    'height:calc(var(--rh) + 8px);padding:4px 8px 4px 5px;border-radius:14px;' +
    'background:var(--card);border:1.5px solid var(--line);' +
    'box-shadow:0 1px 3px rgba(21,43,75,.07);transition:background .15s,border-color .15s;}' +
    '.wm-row.ok .wm-pair{border-color:#86EFAC;background:var(--okbg);}' +
    '.wm-row.bad .wm-pair{border-color:#FCA5A5;background:var(--badbg);}' +
    '.wm-word{flex:1 1 auto;min-width:0;height:var(--rh);border-radius:10px;background:var(--word);' +
    'border:2px solid var(--wordb);color:var(--text);display:flex;flex-direction:column;' +
    'align-items:center;justify-content:center;padding:2px 5px;line-height:1.1;gap:1px;}' +
    '.wm-word:active{transform:scale(.98);}' +
    '.wm-word .k{font-size:20px;letter-spacing:-.5px;white-space:nowrap;}' +
    ".wm-word .hint{font-family:'Noto Sans KR',sans-serif;font-size:9px;font-weight:700;line-height:1.2;" +
    'color:var(--muted);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
    '@media (max-width:389px){.wm-word .k{font-size:18px;}.wm-word .hint{font-size:8.5px;}}' +
    '.wm-slot{position:relative;flex:0 0 auto;width:var(--slot);height:var(--slot);border-radius:11px;' +
    'border:2.5px dashed var(--line);background:var(--card);display:grid;place-items:center;' +
    'overflow:hidden;touch-action:none;transition:border-color .15s,background .15s;}' +
    ".wm-slot .ph{font-family:'Noto Sans KR',sans-serif;font-size:8.5px;font-weight:800;color:var(--line);}" +
    '.wm-slot.hover{border-color:var(--accent);background:#DBEAFE;}' +
    '.dark .wm-slot.hover{background:#12294A;}' +
    '.wm-slot.filled{border-style:solid;border-color:var(--wordb);}' +
    '.wm-slot.ok{border-style:solid;border-color:#22C55E;background:var(--okbg);}' +
    '.wm-slot.bad{border-style:solid;border-color:#EF4444;background:var(--badbg);animation:wmShake .4s;}' +
    ".wm-slot .mark{position:absolute;right:0;bottom:0;width:20px;height:20px;border-radius:50%;" +
    'background:#fff;border:2px solid;display:grid;place-items:center;font-size:11px;line-height:1;z-index:3;' +
    "font-family:'Noto Sans KR',sans-serif;}" +
    '.wm-slot.ok .mark{color:#16A34A;border-color:#22C55E;}.wm-slot.bad .mark{color:#DC2626;border-color:#EF4444;}' +
    '.wm-card{width:100%;aspect-ratio:1/1;border-radius:12px;background:var(--card);' +
    'border:2px solid var(--line);display:grid;place-items:center;padding:2px;touch-action:none;' +
    'user-select:none;-webkit-user-select:none;transition:transform .12s,box-shadow .12s,border-color .12s;}' +
    '.wm-card svg{width:100%;height:100%;display:block;pointer-events:none;}' +
    '.wm-card.sel{border-color:var(--accent);box-shadow:0 0 0 3px rgba(37,99,235,.35);transform:translateY(-2px);}' +
    '.wm-card.from-slot{width:100%;height:100%;aspect-ratio:auto;border:0;background:transparent;' +
    'padding:0;border-radius:9px;box-shadow:none;}' +
    '.wm-card.ghost{position:fixed;z-index:9999;pointer-events:none;opacity:.96;' +
    'transform:scale(1.1) rotate(-3deg);box-shadow:0 10px 24px rgba(0,0,0,.28);}' +
    '.wm-bar{display:flex;align-items:center;gap:8px;margin-top:10px;}' +
    ".wm-score{font-family:'Noto Sans KR',sans-serif;font-size:10.5px;font-weight:800;" +
    'color:var(--muted);white-space:nowrap;line-height:1.15;text-align:center;flex:0 0 auto;min-width:56px;}' +
    '.wm-score b{display:block;font-size:16px;color:var(--accent);}' +
    '.wm-btn{font-size:13px;font-weight:800;border-radius:14px;padding:11px 12px;min-height:44px;' +
    'white-space:nowrap;transition:transform .08s,box-shadow .08s;}' +
    '.wm-btn.primary{flex:1 1 auto;background:var(--accent);color:#fff;font-size:15px;' +
    'box-shadow:0 3px 0 var(--accent2);}' +
    '.wm-btn.primary:active{transform:translateY(3px);box-shadow:none;}' +
    '.wm-btn.ghost{flex:0 0 auto;background:var(--card);border:1.5px solid var(--line);color:var(--muted);padding:11px 14px;}' +
    '.wm-btn.green{flex:1 1 auto;background:#16A34A;color:#fff;font-size:15px;box-shadow:0 3px 0 #15803D;}' +
    '.wm-btn.green:active{transform:translateY(3px);box-shadow:none;}' +
    '.wm-btn:disabled{opacity:.42;box-shadow:none;}' +
    '.wm-result{margin-top:8px;border-radius:14px;padding:9px 12px;font-size:12.5px;' +
    "font-family:'Noto Sans KR',sans-serif;font-weight:700;display:flex;align-items:center;" +
    'justify-content:space-between;gap:8px;background:var(--panel);border:1px solid var(--line);' +
    'color:var(--muted);}' +
    '.wm-result.good{background:var(--okbg);border-color:#86EFAC;color:#15803D;}' +
    '.dark .wm-result.good{color:#4ADE80;}' +
    '.wm-result b{font-size:15px;}' +
    ".wm-foot{margin-top:8px;font-family:'Noto Sans KR',sans-serif;font-size:10.5px;font-weight:600;" +
    'color:var(--muted);line-height:1.45;text-align:center;}' +
    '.wm-confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:60;}' +
    '.wm-confetti span{position:absolute;top:-12px;width:8px;height:8px;border-radius:2px;' +
    'animation:wmFall 1.4s ease-out forwards;}' +
    '@keyframes wmFall{0%{transform:translateY(0) rotate(0);opacity:1;}100%{transform:translateY(560px) rotate(420deg);opacity:0;}}' +
    '@keyframes wmShake{0%,100%{transform:translateX(0);}25%{transform:translateX(-5px);}75%{transform:translateX(5px);}}';

  function injectCSS() {
    if (document.getElementById('wm-style-v1')) return;
    var s = document.createElement('style');
    s.id = 'wm-style-v1';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* =====================================================================
     4. 음성
     ===================================================================== */
  var koVoice = null;
  function pickVoice() {
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      koVoice = vs.filter(function (v) { return /ko[-_]KR/i.test(v.lang); })[0] ||
        vs.filter(function (v) { return /^ko/i.test(v.lang); })[0] || null;
    } catch (e) { koVoice = null; }
  }
  function speakKo(text) {
    if (!('speechSynthesis' in window)) { return; }
    try { window.speechSynthesis.cancel(); } catch (e) { }
    var u;
    try { u = new SpeechSynthesisUtterance(text); } catch (e) { return; }
    if (!koVoice) pickVoice();
    u.lang = 'ko-KR';
    u.rate = 0.82;
    u.pitch = 1.04;
    if (koVoice) u.voice = koVoice;
    try { window.speechSynthesis.speak(u); } catch (e) { }
  }
  /* =====================================================================
     5. 효과음 (아주 작게)
     ===================================================================== */
  var AC = null;
  function beep(ok) {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      AC = AC || new Ctx();
      if (AC.state === 'suspended') { AC.resume(); }
      var o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine';
      o.frequency.value = ok ? 880 : 240;
      if (ok) { o.frequency.setValueAtTime(1320, AC.currentTime + 0.09); }
      g.gain.value = 0.045;
      o.connect(g); g.connect(AC.destination);
      o.start(); o.stop(AC.currentTime + 0.18);
    } catch (e) { }
  }

  /* =====================================================================
     6. 상태
     ===================================================================== */
  var SESS = {};

  function newState(opts) {
    return {
      set: 0,
      slots: [null, null, null, null, null, null],
      sel: null,
      res: [null, null, null, null, null, null],
      done: {},
      order: null,
      hint: opts.hintDefault === true,
      auto: false,
      msg: null
    };
  }
  function loadState(key, opts) {
    var st = newState(opts);
    try {
      var raw = localStorage.getItem('wm_v1_' + key);
      if (raw) {
        var s = JSON.parse(raw);
        if (typeof s.set === 'number' && s.set >= 0 && s.set < SETS.length) st.set = s.set;
        if (s.done && typeof s.done === 'object') st.done = s.done;
        if (typeof s.hint === 'boolean') st.hint = s.hint;
      }
    } catch (e) { }
    return st;
  }
  function saveState(key, st) {
    try {
      localStorage.setItem('wm_v1_' + key, JSON.stringify({ set: st.set, done: st.done, hint: st.hint }));
    } catch (e) { }
  }

  function shuffled(n) {
    var a = [], i, j, t;
    for (i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) {
      j = Math.floor(Math.random() * (i + 1));
      t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* =====================================================================
     7. 마운트
     ===================================================================== */
  function mount(el, opts) {
    if (!el) return;
    opts = opts || {};
    injectCSS();

    var key = opts.key || 'default';
    var st = SESS[key] || (SESS[key] = loadState(key, opts));

    if (el._wm) { el._wm.paint(); return; }

    var off = { suppress: false, drag: null, timer: null };

    function inst() { return SETS[st.set]; }
    function words() { return inst().words; }
    function hintText(w) {
      if (!opts.hint || opts.hint === 'none') return '';
      if (opts.hint === 'en') return w.en || '';
      if (opts.hint === 'ru') return w.ru ? (w.ru + (w.cyr ? ' · ' + w.cyr : '')) : '';
      return '';
    }
    function allOk() {
      for (var i = 0; i < 6; i++) { if (st.res[i] !== 'ok') return false; }
      return true;
    }
    function filled() {
      for (var i = 0; i < 6; i++) { if (st.slots[i] === null) return false; }
      return true;
    }
    function cardSVG(id) {
      var ko = words()[id];
      var p = W[ko] && W[ko].pic;
      return '<svg viewBox="0 0 100 100" aria-hidden="true">' + (PIC[p] || '') + '</svg>';
    }

    /* ---------------- 렌더 ---------------- */
    function paint() {
      var S = inst(), h = '';
      var score = 0;
      for (var k = 0; k < 6; k++) if (st.res[k] === 'ok') score++;

      h += '<div class="wm-head">' +
        '<div class="wm-title">🧩 낱말과 그림을 짝지어요' +
        '<small>' + (opts.sub || 'Подбери картинку к слову') + '</small></div>' +
        '<div class="wm-tools">' +
        (opts.hint ? '<button type="button" class="wm-tag' + (st.hint ? ' on' : '') +
          '" data-act="hint" aria-pressed="' + (st.hint ? 'true' : 'false') + '">' +
          (opts.hintLabel || '🔤 힌트') + '</button>' : '') +
        '<button type="button" class="wm-tag' + (st.auto ? ' on' : '') +
        '" data-act="auto" aria-pressed="' + (st.auto ? 'true' : 'false') + '">⚡ 바로 확인</button>' +
        '</div></div>';

      h += '<div class="wm-sets">';
      SETS.forEach(function (s, i) {
        h += '<button type="button" class="wm-set' + (i === st.set ? ' on' : '') +
          '" data-act="set" data-i="' + i + '">' +
          (st.done[s.id] ? '✓ ' : '') + s.em + ' ' + s.ko + '</button>';
      });
      h += '</div>';

      /* 좌 → 우 3열: [그림] [놓을 곳] [낱말] — 가운데+오른쪽은 한 쌍으로 묶는다 */
      h += '<div class="wm-legend"><span>그림</span><b>→</b><span>놓을 곳</span><b>→</b><span>낱말</span></div>';
      h += '<div class="wm-rows">';
      S.words.forEach(function (ko, i) {
        var w = W[ko] || {};
        var c = st.slots[i], r = st.res[i], ht = st.hint ? hintText(w) : '';
        var cid = st.order[i];
        var used = st.slots.indexOf(cid) !== -1;
        h += '<div class="wm-row' + (r ? ' ' + r : '') + '">' +
          '<div class="wm-left">' +
          (used ? '<div class="wm-hole" aria-hidden="true"></div>'
            : '<div class="wm-card' + (st.sel === cid ? ' sel' : '') + '" data-card="' + cid +
            '" role="button" tabindex="0" aria-label="그림 카드">' + cardSVG(cid) + '</div>') +
          '</div>' +
          '<div class="wm-pair">' +
          '<div class="wm-slot' + (c !== null ? ' filled' : '') + (r ? ' ' + r : '') +
          '" data-act="slot" data-i="' + i + '" role="button" tabindex="0" ' +
          'aria-label="' + ko + ' 그림 칸">' +
          (c !== null ? '<div class="wm-card from-slot" data-card="' + c + '">' + cardSVG(c) + '</div>'
            : '<span class="ph">picture</span>') +
          (r === 'ok' ? '<span class="mark">✓</span>' : r === 'bad' ? '<span class="mark">✗</span>' : '') +
          '</div>' +
          '<button type="button" class="wm-word" data-act="say" data-ko="' + ko + '" ' +
          'aria-label="' + ko + ' 듣기">' +
          '<span class="k">' + ko + '</span>' +
          (ht ? '<span class="hint">' + ht + '</span>' : '') +
          '</button>' +
          '</div>' +
          '</div>';
      });
      h += '</div>';

      h += '<div class="wm-bar">' +
        '<div class="wm-score">맞힌 그림<b>' + score + '/6</b></div>' +
        (st.auto ? '' : '<button type="button" class="wm-btn ghost" data-act="retry">↺ 다시</button>') +
        (st.auto ? '<button type="button" class="wm-btn ghost" data-act="retry">↺ 다시 풀기</button>'
          : '<button type="button" class="wm-btn primary" data-act="check">정답 확인</button>') +
        '</div>';

      if (st.msg) {
        h += '<div class="wm-result' + (st.msg.good ? ' good' : '') + '">' + st.msg.text + '</div>';
      }
      if (allOk()) {
        h += '<div class="wm-bar"><button type="button" class="wm-btn green" data-act="next">' +
          (st.set < SETS.length - 1 ? '다음 세트 ▶ ' + SETS[st.set + 1].ko : '처음부터 다시 ▶') +
          '</button></div>';
      }

      h += '<div class="wm-foot">낱말을 누르면 발음을 들려줘요. 왼쪽 그림을 가운데 칸으로 끌어다 넣거나, 그림을 누른 뒤 칸을 누르세요.<br>' +
        (opts.foot2 || '') + '</div>';

      el.className = 'wm-root';
      el.innerHTML = h;
    }

    /* ---------------- 조작 ---------------- */
    function place(cardId, slotIdx) {
      var from = st.slots.indexOf(cardId);
      var occ = st.slots[slotIdx];
      if (occ === cardId) { st.sel = null; st.msg = null; paint(); return; }
      if (from !== -1) st.slots[from] = null;
      st.slots[slotIdx] = cardId;
      st.res[slotIdx] = null;
      st.sel = null;
      st.msg = null;
      paint();
      if (st.auto) autoCheck(slotIdx);
    }
    function takeBack(slotIdx) {
      if (st.slots[slotIdx] === null) return;
      st.slots[slotIdx] = null;
      st.res[slotIdx] = null;
      st.msg = null;
      st.sel = null;
      paint();
    }
    function autoCheck(i) {
      var ok = st.slots[i] === i;
      st.res[i] = ok ? 'ok' : 'bad';
      paint();
      beep(ok);
      if (ok) {
        if (allOk()) finishSet();
      } else {
        setTimeout(function () {
          if (st.res[i] !== 'bad') return;
          st.slots[i] = null;
          st.res[i] = null;
          paint();
        }, 750);
      }
    }
    function finishSet() {
      var s = SETS[st.set];
      if (!st.done[s.id]) { st.done[s.id] = true; saveState(key, st); }
      st.msg = { good: true, text: '<span>🎉 <b>6/6</b> 모두 맞혔어요! 잘했어요!</span><span>' + s.em + '</span>' };
      paint();
      confetti();
    }
    function check() {
      if (!filled()) {
        st.msg = { good: false, text: '빈칸이 남아 있어요. 그림 6장을 모두 넣어 주세요.' };
        paint();
        var rows = el.querySelectorAll('.wm-slot:not(.filled)');
        for (var i = 0; i < rows.length; i++) {
          rows[i].style.animation = 'none';
          (function (n) { setTimeout(function () { n.style.animation = 'wmShake .4s'; }, 20 * i); })(rows[i]);
        }
        return;
      }
      var score = 0;
      for (var i = 0; i < 6; i++) {
        st.res[i] = st.slots[i] === i ? 'ok' : 'bad';
        if (st.res[i] === 'ok') score++;
      }
      st.msg = {
        good: score === 6,
        text: score === 6 ? '<span>🎉 <b>6/6</b> 모두 맞혔어요!</span><span>' + inst().em + '</span>'
          : '<span><b>' + score + '/6</b> 맞혔어요. 틀린 그림은 다시 넣어 보세요.</span>'
      };
      paint();
      beep(score === 6);
      if (score === 6) { finishSet(); return; }
      setTimeout(function () {
        for (var j = 0; j < 6; j++) {
          if (st.res[j] === 'bad') { st.slots[j] = null; st.res[j] = null; }
        }
        paint();
      }, 950);
    }
    function retry() {
      st.slots = [null, null, null, null, null, null];
      st.res = [null, null, null, null, null, null];
      st.sel = null;
      st.msg = null;
      st.order = shuffled(6);
      paint();
    }
    function goSet(i) {
      if (i === st.set) return;
      st.set = i;
      st.slots = [null, null, null, null, null, null];
      st.res = [null, null, null, null, null, null];
      st.sel = null;
      st.msg = null;
      st.order = shuffled(6);
      saveState(key, st);
      paint();
    }
    function next() {
      if (st.set < SETS.length - 1) goSet(st.set + 1);
      else {
        st.done = {};
        saveState(key, st);
        goSet(0);
      }
    }
    function confetti() {
      var box = document.createElement('div');
      box.className = 'wm-confetti';
      var cols = ['#FBBF24', '#F87171', '#34D399', '#60A5FA', '#C084FC', '#FB7185'];
      for (var i = 0; i < 16; i++) {
        var s = document.createElement('span');
        s.style.left = (6 + Math.random() * 88) + '%';
        s.style.background = cols[i % cols.length];
        s.style.animationDelay = (i * 45) + 'ms';
        box.appendChild(s);
      }
      el.appendChild(box);
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 2000);
    }

    /* ---------------- 클릭 ---------------- */
    function onClick(e) {
      if (off.suppress) { off.suppress = false; return; }
      var t = e.target;

      var btn = t.closest('[data-act]');
      if (btn && btn.getAttribute('data-act') !== 'slot') {
        var act = btn.getAttribute('data-act');
        if (act === 'say') { speakKo(btn.getAttribute('data-ko')); return; }
        if (act === 'hint') { st.hint = !st.hint; saveState(key, st); paint(); return; }
        if (act === 'auto') {
          st.auto = !st.auto;
          st.res = [null, null, null, null, null, null];
          st.msg = null;
          paint();
          return;
        }
        if (act === 'set') { goSet(parseInt(btn.getAttribute('data-i'), 10)); return; }
        if (act === 'check') { check(); return; }
        if (act === 'retry') { retry(); return; }
        if (act === 'next') { next(); return; }
      }

      var slot = t.closest('.wm-slot');
      if (slot) {
        var i = parseInt(slot.getAttribute('data-i'), 10);
        if (st.sel !== null) place(st.sel, i);
        else takeBack(i);
        return;
      }
      var card = t.closest('.wm-card');
      if (card) {
        var id = parseInt(card.getAttribute('data-card'), 10);
        if (st.slots.indexOf(id) === -1) {
          st.sel = st.sel === id ? null : id;
          paint();
        }
      }
    }

    /* ---------------- 드래그 (Pointer) ---------------- */
    function onDown(e) {
      var card = e.target.closest('.wm-card');
      if (!card || e.button > 0) return;
      off.drag = {
        id: parseInt(card.getAttribute('data-card'), 10),
        el: card,
        x0: e.clientX,
        y0: e.clientY,
        moved: false,
        ghost: null,
        pointerId: e.pointerId
      };
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onUp);
    }
    function makeGhost(d) {
      var g = d.el.cloneNode(true);
      var r = d.el.getBoundingClientRect();
      g.className = 'wm-card ghost';
      g.style.left = r.left + 'px';
      g.style.top = r.top + 'px';
      g.style.width = Math.max(r.width, 62) + 'px';
      g.style.height = Math.max(r.height, 62) + 'px';
      g.style.margin = '0';
      document.body.appendChild(g);
      d.ghost = g;
      d.ox = r.width / 2;
      d.oy = r.height / 2;
      d.el.style.opacity = '.28';
    }
    function onMove(e) {
      var d = off.drag;
      if (!d) return;
      if (!d.moved) {
        if (Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0) < 8) return;
        d.moved = true;
        makeGhost(d);
      }
      if (e.cancelable) e.preventDefault();
      d.ghost.style.left = (e.clientX - d.ox) + 'px';
      d.ghost.style.top = (e.clientY - d.oy) + 'px';
      var under = document.elementFromPoint(e.clientX, e.clientY);
      var slot = under && under.closest ? under.closest('.wm-slot') : null;
      var slots = el.querySelectorAll('.wm-slot');
      for (var i = 0; i < slots.length; i++) slots[i].classList.toggle('hover', slots[i] === slot);
    }
    function onUp(e) {
      var d = off.drag;
      if (!d) return;
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      off.drag = null;
      var slots = el.querySelectorAll('.wm-slot');
      for (var i = 0; i < slots.length; i++) slots[i].classList.remove('hover');

      if (!d.moved) { off.suppress = false; return; }

      if (d.ghost && d.ghost.parentNode) d.ghost.parentNode.removeChild(d.ghost);
      if (d.el) d.el.style.opacity = '';
      off.suppress = true;
      setTimeout(function () { off.suppress = false; }, 120);

      var x = e.clientX, y = e.clientY;
      var under = document.elementFromPoint(x, y);
      var slot = under && under.closest ? under.closest('.wm-slot') : null;
      if (slot) {
        place(d.id, parseInt(slot.getAttribute('data-i'), 10));
      } else {
        var inSlot = st.slots.indexOf(d.id);
        if (inSlot !== -1) takeBack(inSlot);
        else paint();
      }
    }

    /* ---------------- 키보드 ---------------- */
    function onKey(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var card = e.target.closest('.wm-card');
      if (!card) return;
      e.preventDefault();
      card.click();
    }

    el.addEventListener('click', onClick);
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('keydown', onKey);

    el._wm = { paint: paint };
    if (!st.order || st.order.length !== 6) st.order = shuffled(6);
    pickVoice();
    try {
      if (window.speechSynthesis && window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = pickVoice;
      }
    } catch (e) { }
    paint();
  }

  window.WordMatch = {
    mount: mount,
    speak: speakKo,
    stop: function () { try { window.speechSynthesis.cancel(); } catch (e) { } },
    sets: SETS
  };
})();
