/*!
 * WordMatch — 「낱말-그림 매칭」 공용 모듈 (4쌍 · 위아래 3줄 배치)
 * 신나는 한글교실(hangeul) · 러시아 한국어교실(korean-ru)에서 함께 쓴다.
 * 그림은 모두 이 파일 안의 손그림 SVG(글자 없음)이며, 이모지에 기대지 않는다.
 *   WordMatch.mount(element, {key:'hangeul', hint:'en'|'ru', hintDefault:true, ...})
 *
 * 배치(스마트폰 세로 360~390px 기준)
 *   1줄 : 낱말 카드 4개 (가로 4열)
 *   2줄 : 놓을 곳(picture 슬롯) 4개 — 1줄 낱말 바로 아래, 열마다 세로 카드로 묶음
 *   3줄 : 섞인 그림 카드 4개 — 아래에서 위로 끌어다 놓거나 탭 매칭
 *   그림 카드·놓을 곳은 라이트/다크 모두 흰 바탕이라 어두운 화면에서도 선명하다.
 */
(function () {
  'use strict';
  if (window.WordMatch) return;

  var N = 4; /* 한 세트 = 4쌍 */

  /* =====================================================================
     1. 그림 카드 — 순수 일러스트 SVG (viewBox 0 0 100 100, 글자 없음)
     ===================================================================== */
  var ST = 'stroke="#2F3B4A" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  /* 사람 그림은 80px 카드에서도 한눈에 구분되도록 선을 굵게 */
  var PS = 'stroke="#2F3B4A" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"';
  var FACE = '#FBD9B6';
  var EYE = '#2F3B4A';

  function eye(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 2.1) + '" fill="' + EYE + '"/>';
  }
  function smile(x, y, w) {
    return '<path d="M' + (x - w) + ' ' + y + ' q' + w + ' 4.4 ' + (w * 2) + ' 0" stroke="' + EYE +
      '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  }
  function specs(cx1, cx2, cy, r) {
    return '<circle cx="' + cx1 + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + EYE + '" stroke-width="2.8"/>' +
      '<circle cx="' + cx2 + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + EYE + '" stroke-width="2.8"/>' +
      '<path d="M' + (cx1 + r) + ' ' + cy + ' H' + (cx2 - r) + '" stroke="' + EYE + '" stroke-width="2.8"/>';
  }

  var PIC = {

    /* ---------- 학교 공간 ---------- */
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

    /* ---------- 급식·음식 ---------- */
    milk:
      '<rect x="33" y="42" width="34" height="42" rx="3" fill="#FFFFFF" ' + ST + '/>' +
      '<path d="M33 42 V26 L50 15 L67 26 V42 Z" fill="#FFFFFF" ' + ST + '/>' +
      '<path d="M50 15 V42" stroke="#C7D2DE" stroke-width="2.5"/>' +
      '<path d="M33 42 H67" stroke="#C7D2DE" stroke-width="2.5"/>' +
      '<rect x="33" y="56" width="34" height="14" fill="#3B82F6"/>' +
      '<path d="M38 63 H62" stroke="#BFDBFE" stroke-width="3" stroke-linecap="round"/>',

    water:
      '<path d="M26 20 H74 L67.5 85.5 C67 89.5 63.4 92.5 59.4 92.5 H40.6 C36.6 92.5 33 89.5 32.5 85.5 Z" fill="#FFFFFF" ' + ST + '/>' +
      '<path d="M28.4 44 H71.6 L66.4 84.4 C66.2 87.4 63.7 89.6 60.7 89.6 H39.3 C36.3 89.6 33.8 87.4 33.6 84.4 Z" fill="#5BB8EE"/>' +
      '<ellipse cx="50" cy="44" rx="21" ry="4.4" fill="#AFE1FA"/>' +
      '<path d="M37 27 H63" stroke="#E8F2FA" stroke-width="4.4" stroke-linecap="round"/>' +
      '<path d="M38 55 L36.5 76" stroke="#E3F5FE" stroke-width="4.6" stroke-linecap="round"/>' +
      '<circle cx="59" cy="72" r="3" fill="#8FD3F4"/><circle cx="54" cy="79" r="2.2" fill="#AFE1FA"/>',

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

    /* ---------- 학용품 ---------- */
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

    book:
      '<path d="M5 21 C20 15 38 17 50 27 C62 17 80 15 95 21 L93 84 C79 78 62 80 50 90 C38 80 21 78 7 84 Z" fill="#2F6FE0" ' + ST + '/>' +
      '<path d="M11 26 C24 21 39 23 50 31 C61 23 76 21 89 26 L87 78 C75 73 61 75 50 83 C39 75 25 73 13 78 Z" fill="#FDF6E6" stroke="none"/>' +
      '<path d="M50 31 V83" stroke="#C9B589" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path d="M17 40 H42 M17 50 H42 M17 60 H36" stroke="#9DB4D0" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M58 40 H83 M58 50 H83 M58 60 H65" stroke="#9DB4D0" stroke-width="3.4" stroke-linecap="round"/>',

    backpack:
      '<path d="M30 26 C30 12 70 12 70 26" fill="none" stroke="#2F3B4A" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="20" y="24" width="60" height="66" rx="18" fill="#3F7FD6" ' + ST + '/>' +
      '<rect x="30" y="52" width="40" height="26" rx="8" fill="#63A0E8" ' + ST + '/>' +
      '<path d="M30 60 H70" stroke="#2F3B4A" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M50 24 V38" stroke="#2F3B4A" stroke-width="3" stroke-linecap="round"/>' +
      '<rect x="45" y="34" width="10" height="8" rx="2" fill="#FBBF24" ' + ST + '/>' +
      '<path d="M24 40 C16 52 16 70 22 84" stroke="#2F3B4A" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M76 40 C84 52 84 70 78 84" stroke="#2F3B4A" stroke-width="3" fill="none" stroke-linecap="round"/>',

    /* ---------- 사람 (80px에서도 구분되게: 단발+앞치마 / 넥타이 / 안경+책 / 둘 / 풍선 / 은발+지팡이) ---------- */
    mom:
      /* 단발머리 + 앞치마 */
      '<path d="M33 45 C30.5 22 38 10 50 10 C62 10 69.5 22 67 45 C64 38 63.2 32 62.4 27 C56 21 44 21 37.6 27 C36.8 32 36 38 33 45 Z" fill="#5A3B22" ' + PS + '/>' +
      '<circle cx="50" cy="29" r="13.4" fill="' + FACE + '" ' + PS + '/>' +
      '<path d="M36.8 27 C38 14 62 14 63.2 27 C57 20 43 20 36.8 27 Z" fill="#5A3B22"/>' +
      eye(45, 30) + eye(55, 30) + smile(50, 35, 5) +
      '<circle cx="35.8" cy="34" r="2.2" fill="#FBBF24" stroke="#2F3B4A" stroke-width="1.4"/>' +
      '<circle cx="64.2" cy="34" r="2.2" fill="#FBBF24" stroke="#2F3B4A" stroke-width="1.4"/>' +
      '<path d="M37 44 H63 L73 83 H27 Z" fill="#F0739B" ' + PS + '/>' +
      '<path d="M42 47 H58 L61 80 H39 Z" fill="#FFF8E7" ' + PS + '/>' +
      '<path d="M42 56 H58" stroke="#E2C79A" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M45 64 H55" stroke="#E2C79A" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M37 49 L27 67 M63 49 L73 67" ' + PS + '/>' +
      '<path d="M43 83 V91 M57 83 V91" ' + PS + '/>' +
      '<path d="M39 92 H48 M52 92 H61" stroke="#2F3B4A" stroke-width="6" stroke-linecap="round"/>',

    dad:
      /* 짧은 머리 + 넥타이 */
      '<circle cx="50" cy="30" r="13.8" fill="' + FACE + '" ' + PS + '/>' +
      '<path d="M37.6 26 C38.6 12.5 61.4 12.5 62.4 26 C58 19.5 54 22 50 20.6 C46 22 42 19.5 37.6 26 Z" fill="#2B2118"/>' +
      eye(45, 30) + eye(55, 30) +
      '<path d="M43 36.6 Q50 33.4 57 36.6" stroke="#2F3B4A" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M47 41.2 Q50 43.4 53 41.2" stroke="#2F3B4A" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M37 44 H63 L67 77 H33 Z" fill="#3E7CB1" ' + PS + '/>' +
      '<path d="M45 44 L50 51 L55 44" fill="#FFF8E7" ' + PS + '/>' +
      '<path d="M50 49 L54.5 57 L50 72 L45.5 57 Z" fill="#E8412F" ' + PS + '/>' +
      '<path d="M37 48 L28 68 M63 48 L72 68" ' + PS + '/>' +
      '<path d="M38 77 H62 L61 92 H52 L50 84 L48 92 H39 Z" fill="#33445C" ' + PS + '/>',

    teacher:
      /* 안경 + 책을 든 선생님 (짧은 머리) */
      '<path d="M35 25 C35 11.5 65 11.5 65 25 L64 31 H36 Z" fill="#2F3B4A" ' + PS + '/>' +
      '<circle cx="50" cy="29" r="13.4" fill="' + FACE + '" ' + PS + '/>' +
      '<circle cx="44" cy="29.5" r="4.7" fill="#FFFFFF" stroke="#2F3B4A" stroke-width="2.4"/>' +
      '<circle cx="56" cy="29.5" r="4.7" fill="#FFFFFF" stroke="#2F3B4A" stroke-width="2.4"/>' +
      '<path d="M48.7 29.5 H51.3" stroke="#2F3B4A" stroke-width="2.4"/>' +
      '<circle cx="44" cy="29.7" r="1.7" fill="#2F3B4A"/>' +
      '<circle cx="56" cy="29.7" r="1.7" fill="#2F3B4A"/>' +
      smile(50, 37.8, 4.2) +
      '<path d="M37 44 H63 L69 83 H31 Z" fill="#2FA38C" ' + PS + '/>' +
      '<path d="M45 44 L50 52 L55 44" fill="#FFF8E7" ' + PS + '/>' +
      '<path d="M38 47 L30 66 M62 47 L70 55" ' + PS + '/>' +
      '<g transform="rotate(-14 66 61)">' +
      '<path d="M55 54 q6 -3.4 11 0 q5 -3.4 11 0 v15 q-6 -3.4 -11 0 q-5 -3.4 -11 0 Z" fill="#FFF8E7" ' + PS + '/>' +
      '<path d="M66 54 v15" stroke="#2F3B4A" stroke-width="2.2"/>' +
      '<path d="M57.5 59 H63 M57.5 63.5 H63 M69 59 H74.5 M69 63.5 H74.5" stroke="#9DB4D0" stroke-width="2" stroke-linecap="round"/>' +
      '</g>' +
      '<path d="M44 83 V91 M56 83 V91" ' + PS + '/>' +
      '<path d="M40 92 H48 M52 92 H60" stroke="#2F3B4A" stroke-width="6" stroke-linecap="round"/>',

    friend:
      /* 어깨동무한 두 친구 */
      '<circle cx="29" cy="32" r="11.6" fill="' + FACE + '" ' + PS + '/>' +
      '<path d="M17.4 31 C17.4 17 40.6 17 40.6 31 C34 23.5 23 23.5 17.4 31 Z" fill="#3B2B20"/>' +
      eye(25, 32, 2) + eye(33, 32, 2) + smile(29, 36.5, 4.2) +
      '<path d="M19 44 H39 L42 75 H16 Z" fill="#38B48B" ' + PS + '/>' +
      '<path d="M39 48 L52 57" ' + PS + '/>' +
      '<path d="M21 75 V90 M37 75 V90" ' + PS + '/>' +
      '<path d="M16 91 H25 M33 91 H42" stroke="#2F3B4A" stroke-width="5.6" stroke-linecap="round"/>' +
      '<circle cx="71" cy="30" r="11.6" fill="' + FACE + '" ' + PS + '/>' +
      '<path d="M59.4 29 C59.4 15 82.6 15 82.6 29 C76 21.5 65 21.5 59.4 29 Z" fill="#6B4A2A"/>' +
      eye(67, 30, 2) + eye(75, 30, 2) + smile(71, 34.5, 4.2) +
      '<path d="M61 42 H81 L84 73 H58 Z" fill="#F2A65A" ' + PS + '/>' +
      '<path d="M61 46 L48 57" ' + PS + '/>' +
      '<path d="M62 73 V88 M78 73 V88" ' + PS + '/>' +
      '<path d="M57 89 H66 M74 89 H83" stroke="#2F3B4A" stroke-width="5.6" stroke-linecap="round"/>',

    sibling:
      /* 작은 키 + 빨간 풍선 */
      '<path d="M62 34 Q58 46 55 56" stroke="#8A94A6" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="70" cy="23" rx="11" ry="13" fill="#EF4444" ' + PS + '/>' +
      '<path d="M70 36 l-3.4 4.6 h6.8 Z" fill="#C0281F" stroke="#2F3B4A" stroke-width="2" stroke-linejoin="round"/>' +
      '<circle cx="43" cy="48" r="11.6" fill="' + FACE + '" ' + PS + '/>' +
      '<path d="M31.4 47 C31.4 33.5 54.6 33.5 54.6 47 C48 39.5 37 39.5 31.4 47 Z" fill="#3B2B20"/>' +
      eye(39, 48, 2) + eye(47, 48, 2) + smile(43, 52.5, 4.2) +
      '<path d="M34 60 H52 L56 82 H30 Z" fill="#7FB6EF" ' + PS + '/>' +
      '<path d="M52 62 L55 56" ' + PS + '/>' +
      '<path d="M35 82 V90 M51 82 V90" ' + PS + '/>' +
      '<path d="M31 91 H39 M47 91 H55" stroke="#2F3B4A" stroke-width="5.4" stroke-linecap="round"/>',

    grandma:
      /* 은발 뽀글머리 + 땋은머리 + 안경 + 지팡이 */
      '<circle cx="50" cy="9" r="7" fill="#EDF1F6" ' + PS + '/>' +
      '<path d="M35 24 C35 10.5 65 10.5 65 24 L64 31 H36 Z" fill="#EDF1F6" ' + PS + '/>' +
      '<circle cx="50" cy="29" r="13.4" fill="' + FACE + '" ' + PS + '/>' +
      specs(43.8, 56.2, 29.5, 5.4) +
      smile(50, 36.5, 4.2) +
      '<path d="M38 34.5 l-2.4 2 M62 34.5 l2.4 2" stroke="#C08B5C" stroke-width="2.2" stroke-linecap="round"/>' +
      '<path d="M37 44 H63 L69 84 H31 Z" fill="#A78BDB" ' + PS + '/>' +
      '<path d="M44 49 H56 L58 82 H42 Z" fill="#FFFFFF" opacity=".78"/>' +
      '<path d="M37 48 L28 66" ' + PS + '/>' +
      '<path d="M63 48 L71 62" ' + PS + '/>' +
      '<path d="M77 48 Q83 58 80.5 66 L75.5 94" stroke="#9A6437" stroke-width="4.8" fill="none" stroke-linecap="round"/>' +
      '<path d="M72 94 H79" stroke="#9A6437" stroke-width="5.4" stroke-linecap="round"/>' +
      '<path d="M43 84 V91 M57 84 V91" ' + PS + '/>' +
      '<path d="M39 92 H48 M52 92 H61" stroke="#2F3B4A" stroke-width="5.6" stroke-linecap="round"/>',

    /* ---------- 동물·자연 ---------- */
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
     2. 낱말 사전 (영어 / 러시아어 / 키릴 발음) — 32낱말
     ===================================================================== */
  var W = {
    '학교': { en: 'school', ru: 'школа', cyr: 'хак-кё', pic: 'school' },
    '교실': { en: 'classroom', ru: 'класс', cyr: 'кё-силь', pic: 'classroom' },
    '복도': { en: 'hallway', ru: 'коридор', cyr: 'пок-то', pic: 'corridor' },
    '화장실': { en: 'restroom', ru: 'туалет', cyr: 'хва-джан-силь', pic: 'restroom' },
    '급식실': { en: 'cafeteria', ru: 'столовая', cyr: 'кып-щик-силь', pic: 'cafeteria' },
    '강당': { en: 'auditorium', ru: 'зал', cyr: 'кан-дан', pic: 'hall' },

    '우유': { en: 'milk', ru: 'молоко', cyr: 'у-ю', pic: 'milk' },
    '물': { en: 'water', ru: 'вода', cyr: 'муль', pic: 'water' },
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
    '책': { en: 'book', ru: 'книга', cyr: 'чхэк', pic: 'book' },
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

  /* 8세트 × 4쌍 = 32낱말 (기존 30낱말 + 책·물) */
  var SETS = [
    { id: 'school', em: '🏫', ko: '우리 학교', ru: 'Наша школа', words: ['학교', '교실', '복도', '화장실'] },
    { id: 'meal', em: '🍚', ko: '급식실', ru: 'Столовая', words: ['급식실', '식판', '우유', '물'] },
    { id: 'snack', em: '🥄', ko: '수저·간식', ru: 'Еда', words: ['숟가락', '젓가락', '사과', '빵'] },
    { id: 'supply1', em: '✏️', ko: '학용품 1', ru: 'Школьные вещи', words: ['연필', '지우개', '색연필', '책'] },
    { id: 'supply2', em: '🎒', ko: '학용품 2', ru: 'В сумке', words: ['가위', '공책', '가방', '강당'] },
    { id: 'family', em: '👨‍👩‍👧', ko: '가족', ru: 'Семья', words: ['엄마', '아빠', '동생', '할머니'] },
    { id: 'people', em: '🧑‍🏫', ko: '사람·동물', ru: 'Люди и звери', words: ['선생님', '친구', '강아지', '고양이'] },
    { id: 'nature', em: '🌳', ko: '동물·자연', ru: 'Природа', words: ['토끼', '해', '구름', '나무'] }
  ];

  /* =====================================================================
     3. 스타일 (한 번만 주입)
     ===================================================================== */
  var CSS = '' +
    '.wm-root{--bg:#FFFFFF;--panel:#EFF5FE;--card:#FFFFFF;--line:#CBD9EA;--word:#E6F1FF;--wordb:#8CBEF0;' +
    '--text:#152B4B;--muted:#64748B;--accent:#2563EB;--accent2:#1D4ED8;--okbg:#ECFDF3;--badbg:#FEF2F2;' +
    '--picbg:#FFFFFF;--picline:#BBD2EA;' +
    'position:relative;max-width:640px;margin:0 auto;color:var(--text);' +
    "font-family:'Jua','Noto Sans KR',system-ui,-apple-system,sans-serif;}" +
    '.dark .wm-root{--card:#1E293B;--line:#46566F;--word:#1C3355;--wordb:#60A5FA;--text:#E6EDF7;--muted:#A3B2C7;' +
    '--okbg:#06281A;--badbg:#3A1015;--picbg:#FFFFFF;--picline:#D3DEEA;}' +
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
    '.wm-sets{display:flex;flex-wrap:wrap;gap:5px;padding:1px 1px 6px;margin-bottom:2px;}' +
    '.wm-set{flex:0 0 auto;font-size:11px;font-weight:800;padding:6px 9px;border-radius:999px;' +
    'background:var(--card);border:1.5px solid var(--line);color:var(--muted);min-height:30px;line-height:1;}' +
    '.wm-set.on{background:var(--accent);border-color:var(--accent);color:#fff;}' +
    '.wm-legend{display:flex;align-items:center;justify-content:center;gap:5px;margin:0 0 7px;' +
    "font-family:'Noto Sans KR',sans-serif;font-size:10.5px;font-weight:800;color:var(--muted);letter-spacing:-.2px;}" +
    '.wm-legend b{color:var(--wordb);font-size:12px;line-height:1;}' +
    '.wm-legend span{white-space:nowrap;}' +
    /* ---- 3줄 × 4열 판 ---- */
    '.wm-board{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 5px;align-items:start;}' +
    '.wm-col{display:flex;flex-direction:column;gap:5px;padding:3px;border-radius:15px;' +
    'background:var(--card);border:2px solid var(--line);box-shadow:0 1px 3px rgba(21,43,75,.07);min-width:0;}' +
    '.wm-col.ok{border-color:#22C55E;background:var(--okbg);}' +
    '.wm-col.bad{border-color:#EF4444;background:var(--badbg);}' +
    '.wm-word{width:100%;min-height:46px;border-radius:10px;background:var(--word);border:2px solid var(--wordb);' +
    'color:var(--text);display:flex;flex-direction:column;align-items:center;justify-content:center;' +
    'padding:3px 1px;line-height:1.05;gap:0;overflow:hidden;}' +
    '.wm-word:active{transform:scale(.97);}' +
    '.wm-word .k{font-size:clamp(14px,4.5vw,18px);letter-spacing:-.6px;white-space:nowrap;font-weight:400;}' +
    ".wm-word .hint{font-family:'Noto Sans KR',sans-serif;font-size:8px;font-weight:700;line-height:1.2;" +
    'color:var(--muted);max-width:100%;overflow:hidden;margin-top:1px;display:-webkit-box;' +
    '-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word;}' +
    /* 놓을 곳 : 다크모드에서도 흰 바탕 */
    '.wm-slot{position:relative;width:100%;aspect-ratio:1/1;border-radius:12px;border:2.5px dashed var(--picline);' +
    'background:var(--picbg);display:grid;place-items:center;overflow:hidden;touch-action:none;' +
    'transition:border-color .15s,background .15s;}' +
    ".wm-slot .ph{font-family:'Noto Sans KR',sans-serif;font-size:9px;font-weight:800;color:#B9C7D8;}" +
    '.wm-slot.hover{border-color:var(--accent);background:#DBEAFE;}' +
    '.wm-slot.filled{border-style:solid;border-color:var(--wordb);}' +
    '.wm-slot.ok{border-style:solid;border-color:#22C55E;background:#F0FDF4;}' +
    '.wm-slot.bad{border-style:solid;border-color:#EF4444;background:#FEF2F2;animation:wmShake .4s;}' +
    ".wm-slot .mark{position:absolute;right:1px;bottom:1px;width:21px;height:21px;border-radius:50%;" +
    'background:#fff;border:2px solid;display:grid;place-items:center;font-size:12px;line-height:1;z-index:3;' +
    "font-family:'Noto Sans KR',sans-serif;}" +
    '.wm-slot.ok .mark{color:#16A34A;border-color:#22C55E;}.wm-slot.bad .mark{color:#DC2626;border-color:#EF4444;}' +
    /* 그림 카드 : 다크모드에서도 흰 바탕 + 진한 테두리 */
    '.wm-card{width:100%;aspect-ratio:1/1;border-radius:14px;background:var(--picbg);border:2px solid var(--picline);' +
    'display:grid;place-items:center;padding:0;overflow:hidden;touch-action:none;' +
    'user-select:none;-webkit-user-select:none;box-shadow:0 2px 5px rgba(21,43,75,.10);' +
    'transition:transform .12s,box-shadow .12s,border-color .12s;}' +
    '.wm-card svg{width:100%;height:100%;display:block;pointer-events:none;}' +
    '.wm-card:active{transform:scale(.97);}' +
    '.wm-card.sel{border-color:var(--accent);box-shadow:0 0 0 3px rgba(37,99,235,.35);transform:translateY(-2px);}' +
    '.wm-card.from-slot{width:100%;height:100%;aspect-ratio:auto;border:0;background:transparent;' +
    'padding:0;border-radius:9px;box-shadow:none;}' +
    '.wm-hole{width:100%;aspect-ratio:1/1;border-radius:14px;border:2px dashed var(--picline);opacity:.45;}' +
    '.wm-card.ghost{position:fixed;z-index:9999;pointer-events:none;opacity:.96;' +
    'transform:scale(1.08) rotate(-3deg);box-shadow:0 10px 24px rgba(0,0,0,.28);}' +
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
    var old = document.getElementById('wm-style-v1');
    if (old) old.parentNode.removeChild(old);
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

  function blank() { return [null, null, null, null]; }
  function resets() { return [null, null, null, null]; }

  function newState(opts) {
    return {
      set: 0,
      slots: blank(),
      sel: null,
      res: resets(),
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
      var raw = localStorage.getItem('wm_v2_' + key);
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
      localStorage.setItem('wm_v2_' + key, JSON.stringify({ set: st.set, done: st.done, hint: st.hint }));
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

    var off = { suppress: false, drag: null };

    function inst() { return SETS[st.set]; }
    function words() { return inst().words; }
    function hintText(w) {
      if (!opts.hint || opts.hint === 'none') return '';
      if (opts.hint === 'en') return w.en || '';
      if (opts.hint === 'ru') return w.ru ? (w.ru + (w.cyr ? ' · ' + w.cyr : '')) : '';
      return '';
    }
    function allOk() {
      for (var i = 0; i < N; i++) { if (st.res[i] !== 'ok') return false; }
      return true;
    }
    function filled() {
      for (var i = 0; i < N; i++) { if (st.slots[i] === null) return false; }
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
      for (var k = 0; k < N; k++) if (st.res[k] === 'ok') score++;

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

      h += '<div class="wm-legend"><span>낱말 아래 빈칸에</span><b>↓</b><span>그림 4장을 넣어요</span></div>';

      /* 1·2줄: 낱말 + 놓을 곳(열마다 한 카드) / 3줄: 섞인 그림 카드 */
      h += '<div class="wm-board">';
      S.words.forEach(function (ko, i) {
        var w = W[ko] || {};
        var c = st.slots[i], r = st.res[i], ht = st.hint ? hintText(w) : '';
        h += '<div class="wm-col' + (r ? ' ' + r : '') + '">' +
          '<button type="button" class="wm-word" data-act="say" data-ko="' + ko + '" aria-label="' + ko + ' 듣기">' +
          '<span class="k">' + ko + '</span>' +
          (ht ? '<span class="hint">' + ht + '</span>' : '') +
          '</button>' +
          '<div class="wm-slot' + (c !== null ? ' filled' : '') + (r ? ' ' + r : '') +
          '" data-act="slot" data-i="' + i + '" role="button" tabindex="0" aria-label="' + ko + ' 그림 칸">' +
          (c !== null ? '<div class="wm-card from-slot" data-card="' + c + '">' + cardSVG(c) + '</div>'
            : '<span class="ph">그림</span>') +
          (r === 'ok' ? '<span class="mark">✓</span>' : r === 'bad' ? '<span class="mark">✗</span>' : '') +
          '</div>' +
          '</div>';
      });
      st.order.forEach(function (cid) {
        var used = st.slots.indexOf(cid) !== -1;
        h += used ? '<div class="wm-hole" aria-hidden="true"></div>'
          : '<div class="wm-card' + (st.sel === cid ? ' sel' : '') + '" data-card="' + cid +
          '" role="button" tabindex="0" aria-label="그림 카드">' + cardSVG(cid) + '</div>';
      });
      h += '</div>';

      h += '<div class="wm-bar">' +
        '<div class="wm-score">맞힌 그림<b>' + score + '/' + N + '</b></div>' +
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

      h += '<div class="wm-foot">낱말을 누르면 발음을 들려줘요. 맨 아래 그림을 낱말 밑 빈칸으로 끌어다 넣거나, ' +
        '그림을 누른 뒤 빈칸을 누르세요.<br>' + (opts.foot2 || '') + '</div>';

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
      st.msg = { good: true, text: '<span>🎉 <b>' + N + '/' + N + '</b> 모두 맞혔어요! 잘했어요!</span><span>' + s.em + '</span>' };
      paint();
      confetti();
    }
    function check() {
      if (!filled()) {
        st.msg = { good: false, text: '빈칸이 남아 있어요. 그림 ' + N + '장을 모두 넣어 주세요.' };
        paint();
        var rows = el.querySelectorAll('.wm-slot:not(.filled)');
        for (var i = 0; i < rows.length; i++) {
          rows[i].style.animation = 'none';
          (function (n) { setTimeout(function () { n.style.animation = 'wmShake .4s'; }, 20 * i); })(rows[i]);
        }
        return;
      }
      var score = 0;
      for (var i = 0; i < N; i++) {
        st.res[i] = st.slots[i] === i ? 'ok' : 'bad';
        if (st.res[i] === 'ok') score++;
      }
      st.msg = {
        good: score === N,
        text: score === N ? '<span>🎉 <b>' + N + '/' + N + '</b> 모두 맞혔어요!</span><span>' + inst().em + '</span>'
          : '<span><b>' + score + '/' + N + '</b> 맞혔어요. 틀린 그림은 다시 넣어 보세요.</span>'
      };
      paint();
      beep(score === N);
      if (score === N) { finishSet(); return; }
      setTimeout(function () {
        for (var j = 0; j < N; j++) {
          if (st.res[j] === 'bad') { st.slots[j] = null; st.res[j] = null; }
        }
        paint();
      }, 950);
    }
    function retry() {
      st.slots = blank();
      st.res = resets();
      st.sel = null;
      st.msg = null;
      st.order = shuffled(N);
      paint();
    }
    function goSet(i) {
      if (i === st.set) return;
      st.set = i;
      st.slots = blank();
      st.res = resets();
      st.sel = null;
      st.msg = null;
      st.order = shuffled(N);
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
          st.res = resets();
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
      g.style.width = Math.max(r.width, 70) + 'px';
      g.style.height = Math.max(r.height, 70) + 'px';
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
    if (!st.order || st.order.length !== N) st.order = shuffled(N);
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
