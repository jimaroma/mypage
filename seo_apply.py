# -*- coding: utf-8 -*-
"""mypage 사이트 검색·AI 노출 기본 정비 (1회 실행용)"""
import os, re, json, html

ROOT = os.path.dirname(os.path.abspath(__file__))
BASE = "https://jimaroma.github.io/mypage"

# 앱별 소개 문구: (제목, meta description, 문단 리스트, 대상/활용 한 줄)
APPS = {
 "blocks-3d": (
   "🧱 쌓기나무 & 위·앞·옆 모양 3D",
   "터치로 쌓기나무를 쌓고 위·앞·옆에서 본 모양을 바로 확인하는 초등 수학 3D 교구입니다. 3면도 미션 퀴즈로 공간 감각을 키워요.",
   ["쌓기나무를 손가락으로 쌓으면 위·앞·옆 세 방향에서 본 모양이 실시간으로 그려집니다.",
    "3면도 미션 퀴즈로 '쌓은 나무를 세 방향에서 보면 어떻게 보일까'를 놀이처럼 익혀요.",
    "화면을 돌려 360°로 살펴볼 수 있어, 머릿속으로만 그리던 입체를 눈으로 확인하며 배웁니다."],
   "대상 · 초등 2~4학년 수학 '쌓기나무' 단원, 도형 감각 수업"),
 "circuit-lab": (
   "⚡ 꼬마 전구 회로 실험실",
   "전지와 전구를 직렬·병렬로 연결하고 스위치를 눌러 밝기 변화를 비교하는 초등 6학년 과학 회로 실험실입니다.",
   ["전지 1.5V를 직렬·병렬로 연결해 보며 전구 밝기가 어떻게 달라지는지 바로 볼 수 있습니다.",
    "스위치를 여닫고 전구를 옮기며 회로가 끊기는 조건도 실험해요.",
    "6문항 밝기 퀴즈로 배운 내용을 바로 확인합니다."],
   "대상 · 초등 6학년 과학 '전기 회로' 단원"),
 "clock": (
   "🕰️ 시계 읽기 & 시간 계산 놀이터",
   "시계 바늘을 직접 돌려 시·분 읽기와 시간 계산을 익히는 초등 수학 시계 학습 놀이터입니다. 학년 맞춤 퀴즈도 있어요.",
   ["시계 바늘을 손으로 돌리면 숫자와 눈금이 함께 움직여 시각을 읽는 감각이 붙습니다.",
    "'시간 계산'에서는 몇 시간 뒤·몇 분 전을 구하고, '시계 퀴즈'로 다시 확인해요.",
    "학년 맞춤 설정이 있어 1학년(정시)부터 3학년(분 단위)까지 쓸 수 있습니다."],
   "대상 · 초등 1~3학년 수학 '시각과 시간' 단원"),
 "constellation": (
   "✨ 별자리 탐험대",
   "별을 이어 계절별 별자리 13종을 익히고 북극성 찾기까지 해 보는 초등 천문 인터랙티브 교구입니다.",
   ["별을 손가락으로 이어 별자리를 완성하면 나만의 밤하늘 도감이 채워집니다.",
    "계절별 하늘에서 북극성을 찾고, 별자리 퀴즈로 이름과 모양을 다시 확인해요.",
    "교사용 힌트가 있어 수업 중에 함께 보며 진행하기 좋습니다."],
   "대상 · 초등 과학 '별과 별자리' 단원, 계절 학습"),
 "cube": (
   "🧊 직육면체와 전개도",
   "직육면체를 접고 펴며 전개도 6가지를 익히는 초등 4학년 수학 3D 공간지각 교구입니다.",
   ["3D 직육면체를 돌려 보며 면·모서리·꼭짓점을 세고, 전개도를 접어 상자가 되는 과정을 눈으로 따라갑니다.",
    "전개도 6가지를 하나씩 불러 어떤 면이 서로 마주 보는지 확인해요.",
    "1990년대 전국교육용SW 공모전에서 대상을 받은 '직육면체와 전개도'를 웹으로 다시 만든 앱입니다."],
   "대상 · 초등 4학년 수학 '직육면체' 단원"),
 "earth-3d": (
   "🌋 지층 습곡·단층 & 화산 단면 3D",
   "땅속 힘으로 지층이 습곡·단층이 되는 모습과 화산 단면을 3D로 관찰하는 지구과학 교구입니다.",
   ["지층에 힘을 가하면 습곡과 단층이 어떻게 생기는지 3D 단면으로 바로 보입니다.",
    "화산 단면에서는 마그마가 올라와 분출하는 과정을 관찰할 수 있어요.",
    "드래그해 360° 돌려 볼 수 있어 교실 TV나 태블릿에 띄워 함께 보기 좋습니다."],
   "대상 · 초등 3~4학년 과학 '지층과 화석', '화산과 지진' 단원"),
 "english": (
   "🧠 교실 영어 · 뇌새김",
   "초등 교실에서 바로 쓰는 영어 100문장을 듣고 따라 말하며 익히는 교실 영어 학습 앱입니다.",
   ["교실에서 자주 쓰는 영어 100문장을 단계별로 듣고 따라 말합니다.",
    "문장을 보고·듣고·말하는 순서로 반복하며, 커튼 암기와 연속 듣기로 몸에 붙여요.",
    "문장이 큼직하게 나와 스피커 없이 화면만으로도 수업에 쓸 수 있습니다."],
   "대상 · 초등 영어 수업, 아침 활동, 교실 영어 환경 만들기"),
 "fraction-rhythm": (
   "🎵 전체와 부분 · 분수 리듬 박스",
   "막대를 등분하면 분수가 리듬이 되는 초등 3~4학년 분수 학습 앱입니다. 리듬을 만들고 듣고 미션으로 확인해요.",
   ["막대를 2등분·3등분하면 분수가 되고, 그 칸을 누르면 리듬이 됩니다.",
    "소리로 분수를 느끼니 '전체와 부분' 개념이 훨씬 쉽게 붙어요.",
    "리듬 미션과 '몇 분의 몇?' 문제로 스스로 확인합니다."],
   "대상 · 초등 3~4학년 수학 '분수' 단원, 음악 창작 활동"),
 "fraction-scale": (
   "⚖️ 양팔 저울 & 분수 피자 놀이터",
   "피자 조각을 양팔 저울에 올려 수평을 맞추며 분수의 크기를 비교하는 초등 3~5학년 수학 앱입니다.",
   ["왼쪽 접시에 1/2 피자가 있으면 오른쪽에 다른 조각을 올려 똑같이 맞춥니다.",
    "저울이 기울고 수평이 되는 걸 보며 1/2과 2/4가 같다는 것을 몸으로 익혀요.",
    "자유 실험과 수평 미션 두 가지로 되어 있습니다."],
   "대상 · 초등 3~5학년 수학 '분수와 소수' 단원"),
 "game": (
   "🎡 모두의 룰렛",
   "명단을 넣고 룰렛을 돌려 모임 순서와 당첨자를 정하는 무료 추첨 도구입니다.",
   ["이름 명단을 넣고 돌리기만 하면 순서나 당첨자가 정해집니다.",
    "스페이스바로도 돌릴 수 있고, 소리로 결과를 알려 줘요.",
    "수업 모둠 정하기, 회식 자리 정하기처럼 바로 쓸 수 있습니다."],
   "대상 · 교실 모둠 편성, 모임 진행"),
 "hangeul": (
   "🏫 신나는 한글교실",
   "자음·모음부터 쓰기·낱말놀이까지, 보고 듣고 쓰고 말하는 초등 한글 학습 앱입니다.",
   ["자음과 모음을 보고·듣고·따라 쓰며 한글을 익힙니다.",
    "커튼 암기와 연속 듣기로 반복하고, 말해보기로 직접 발음해 봐요.",
    "스티커 북으로 진도가 쌓여 아이가 스스로 이어서 하게 됩니다."],
   "대상 · 초등 1학년 한글 입문, 한글 미해득 학생 지도"),
 "korea-map": (
   "🗺️ 한반도 17개 시·도 지도 퍼즐",
   "한반도 17개 시·도를 퍼즐로 맞추고 지역 특징을 익히는 초등 사회 학습 앱입니다.",
   ["지도 위 시·도를 눌러 이름과 특징을 확인하고, 퍼즐로 위치를 맞춰 봅니다.",
    "지역 퀴즈로 배운 것을 다시 확인해요.",
    "초등 사회 '우리 국토' 단원과 아침 자습에 쓰기 좋습니다."],
   "대상 · 초등 3~4학년 사회 '우리 국토의 모습' 단원"),
 "korean-ru": (
   "🏫 러시아 한국어교실",
   "러시아어 친구를 위한 한국어 교실. 자모·낱말·회화를 한국어와 러시아어로 함께 듣고 말합니다.",
   ["러시아어를 쓰는 친구가 한국어를 처음 배울 때 쓰는 앱입니다.",
    "자음·모음의 이름과 소리를 함께 듣고, 낱말과 회화를 러시아어 설명과 함께 익혀요.",
    "커튼 암기·연속 듣기·말해보기로 반복하며, 한국어와 러시아어를 골라 들을 수 있습니다."],
   "대상 · 러시아어권 한국어 학습자, 다문화 학급"),
 "machine-3d": (
   "⚙️ 지레 · 도르래 · 기어 3D",
   "지레·도르래·기어를 3D로 조작하며 힘과 거리의 관계를 익히는 초등 과학 교구입니다.",
   ["지레의 받침점을 옮기고, 도르래를 걸고, 기어를 맞물려 보며 힘이 언제 작아지는지 관찰합니다.",
    "수치가 바로 바뀌어 '일의 원리'가 눈에 보입니다.",
    "화면을 돌려 360°로 확인할 수 있어 원리를 입체로 이해하게 됩니다."],
   "대상 · 초등 5~6학년 과학, 중학교 '힘과 운동' 맛보기"),
 "magnet-lab": (
   "🧲 자석과 나침반 실험실",
   "자석을 끌어 나침반 바늘과 철가루가 움직이는 모습을 관찰하는 초등 3학년 과학 앱입니다.",
   ["자석을 손가락으로 끌면 나침반 바늘이 따라 돌고 철가루가 반응합니다.",
    "N·S극을 뒤집고 자석을 하나 더 붙여 인력과 척력을 비교해 보세요.",
    "초등 3학년 과학 '자석의 이용' 단원에 맞춰 만들었습니다."],
   "대상 · 초등 3학년 과학 '자석의 이용' 단원"),
 "melody-maker": (
   "🎹 나만의 리듬 & 멜로디 작곡기",
   "컬러 칸을 찍어 리듬과 멜로디를 만드는 초등 음악 창작 앱입니다. 바로 연주하고 다시 만들 수 있어요.",
   ["색깔 칸을 톡톡 찍으면 그 자리에 음이 놓이고, 연주 버튼을 누르면 바로 소리가 납니다.",
    "빠르기를 바꾸고 비우고 다시 만들며 놀이처럼 작곡해요.",
    "초등 음악 '창작' 활동과 쉬는 시간 놀이에 씁니다."],
   "대상 · 초등 음악 창작 활동"),
 "moon-3d": (
   "🌕 달의 위상 · 일식·월식 3D",
   "달의 위상 변화와 일식·월식을 우주 시점과 지구 밤하늘로 동시에 보는 3D 천문 시뮬레이터입니다.",
   ["우주에서 본 달의 위치와 지구에서 본 밤하늘 모양이 동시에 움직입니다.",
    "왜 초승달과 보름달이 생기는지, 일식과 월식은 언제 일어나는지 직접 돌려 보며 확인해요.",
    "위에서 보기와 입체 보기, 태양 빛 방향을 바꿔 가며 관찰할 수 있습니다."],
   "대상 · 초등 5~6학년 과학 '달' 단원"),
 "object": (
   "🧮 구체물 자동생성도구",
   "사칙연산을 구체물로 놓고 묶고 나누며 익히는 초등 수학 교구입니다. 문제를 자동으로 만들어 줍니다.",
   ["수를 구체물로 놓고 묶고 나누며 덧셈·뺄셈·곱셈·나눗셈의 뜻을 익힙니다.",
    "격자에 놓인 사물을 세고 옮기는 동안 계산이 손끝에서 일어나요.",
    "1990년대 전국교육용SW 공모전에서 대상을 받은 '구체물 자동생성도구'를 웹으로 다시 만든 앱입니다."],
   "대상 · 초등 1~2학년 수학, 사칙연산 입문"),
 "optics-3d": (
   "🔦 빛의 반사·굴절 & 렌즈 3D",
   "거울 반사, 물·유리에서의 굴절, 볼록·오목 렌즈를 3D로 조작하는 빛 실험 교구입니다.",
   ["광선의 각도를 바꾸며 거울에서 반사되는 각과 물·유리에서 꺾이는 굴절을 눈으로 확인합니다.",
    "볼록렌즈와 오목렌즈를 지나면 빛이 모이고 퍼지는 것도 바로 보여요.",
    "입사각을 직접 바꿔 볼 수 있어 '입사각과 반사각은 같다'를 스스로 발견합니다."],
   "대상 · 초등 4학년 과학 '빛' 단원, 중학교 '빛의 굴절'"),
 "personality": (
   "🌱 마음씨앗 챌린지 30",
   "사자소학 30일 인성 챌린지. 하루 한 문장을 읽고 실천하며 마음나무를 키우는 초등 인성교육 앱입니다.",
   ["사자소학 30일 중 오늘의 문장을 읽고, 실천하고, 마음나무에 물을 줍니다.",
    "30일을 채우면 도감과 나무가 완성돼요.",
    "학급별 댓글로 서로의 실천을 나누고, 교사 화면에서 학급 진도를 확인할 수 있습니다."],
   "대상 · 초등 인성교육, 학급 30일 챌린지"),
 "pingpong": (
   "🏓 연수피클볼클럽 복식 자동배정",
   "탁구·피클볼 복식 대진을 자동으로 짜 주는 클럽용 도구입니다. 회원 명단만 넣으면 순서가 나옵니다.",
   ["회원 명단을 넣고 인원만 정하면 복식 대진과 순서가 자동으로 짜입니다.",
    "같은 사람끼리 계속 붙지 않게 배정하고, 경기 결과를 기록하면 다음 대진에 반영돼요.",
    "클럽 게시판에 붙일 수 있게 대진표를 이미지로 내보낼 수 있습니다."],
   "대상 · 동호회·클럽 복식 경기 운영"),
 "rc-flight-sim": (
   "🛩️ RC비행기 조종 체험 시뮬레이션",
   "RC 비행기를 3D로 조종하며 이륙과 착륙을 연습하는 무료 비행 체험 시뮬레이터입니다.",
   ["활주로에서 이륙해 공중을 날고 다시 착륙하는 과정을 3D로 연습합니다.",
    "키보드나 화면 조작으로 방향과 고도를 바꾸고, 추적 시점과 조종석 시점을 오갈 수 있어요.",
    "실제 RC 비행기를 날리기 전에 감을 잡는 용도로 씁니다."],
   "대상 · RC 비행기 입문자, 항공·과학 동아리"),
 "rc-plane": (
   "✈️ RC 비행기 공방",
   "스카이 서퍼 1480mm PNP 조립을 단계별 사진으로 따라가는 RC 비행기 공방입니다. 무게중심과 배선까지 정리했어요.",
   ["국민 첫 RC로 불리는 스카이 서퍼 1480mm를 PNP로 조립하는 과정을 단계별 사진으로 담았습니다.",
    "부품 확인부터 날개·꼬리 조립, 서보 배선, 무게중심(CG) 맞추기까지 순서대로 볼 수 있어요.",
    "비행 원리를 3D로 설명하는 부분도 함께 들어 있습니다."],
   "대상 · RC 비행기 첫 조립, 1인 1메이커 수업"),
 "recorder": (
   "🪈 교실 리코더 · 계이름 연습기",
   "리코더 운지법을 눌러 소리를 내고 동요를 따라 연주하는 초등 음악 앱입니다. 계이름과 메트로놈도 있어요.",
   ["화면의 구멍을 눌러 운지하면 그 음이 소리로 납니다.",
    "계이름을 보며 동요를 따라 연주하고, 메트로놈에 맞춰 박자를 익혀요.",
    "리코더를 처음 잡는 3~4학년 음악 수업에 맞췄습니다."],
   "대상 · 초등 3~4학년 음악 '리코더' 단원"),
 "scoreboard": (
   "⏱️ 우리 반 모둠 점수판 & 타이머",
   "모둠 점수판과 타이머, 퀴즈 부저를 한 화면에 담은 교실용 도구입니다. 크게 보기로 TV에 띄워 쓰세요.",
   ["모둠별 점수를 올리고 내리고, 타이머와 퀴즈 부저까지 한 화면에서 씁니다.",
    "'크게 보기'로 교실 TV에 띄우면 뒷자리에서도 잘 보여요.",
    "밝은 테마와 어두운 테마를 골라 쓸 수 있습니다."],
   "대상 · 모든 학년 교실 수업, 모둠 활동"),
 "shorttrack": (
   "📐 쇼트트랙 · 독학교실",
   "쇼트트랙을 혼자 배우는 12주 커리큘럼. 자세·코너링·추진 원리를 정리한 독학 앱입니다.",
   ["쇼트트랙을 처음 시작하는 사람이 12주 동안 혼자 따라 할 수 있게 만든 커리큘럼입니다.",
    "기본 자세부터 코너 넘기기, 체중 이동, 추진 원리까지 단계별로 정리했어요.",
    "3D 시뮬레이션과 함께 보면 동작이 훨씬 쉽게 이해됩니다."],
   "대상 · 쇼트트랙 입문자, 동계 스포츠 자기주도 학습"),
 "shorttrack-3d": (
   "⛸️ 쇼트트랙 3D시뮬레이션",
   "오른발 넘기기와 체중 이동, 반발력 추진 원리를 3D로 보는 쇼트트랙 코너링 시뮬레이터입니다.",
   ["코너에서 몸을 어느 쪽으로 기울이고 오른발을 어떻게 넘기는지 3D로 보여 줍니다.",
    "체중 이동과 반발력이 추진력으로 바뀌는 원리를 시점을 바꿔 가며 관찰해요.",
    "피자 커팅기 비유로 코너 동작을 설명하는 부분도 있습니다."],
   "대상 · 쇼트트랙 입문자, 체육 수업"),
 "solar": (
   "🪐 3D 태양계 탐험대",
   "행성을 직접 배치하고 3D 태양계를 돌려 보는 초등 천문 교구입니다. 행성 도감 8개를 채워요.",
   ["행성을 끌어다 태양 주위에 놓으면 공전이 시작됩니다.",
    "크기와 순서를 맞춰 보며 태양계 구조를 익히고, 행성 도감 8개를 채워요.",
    "교사용 정답 보기로 수업 중에 바로 확인할 수 있습니다."],
   "대상 · 초등 5~6학년 과학 '태양계와 별' 단원"),
 "uilsin": (
   "🏓 우일신 탁구클럽 자동배정",
   "우일신 탁구클럽 회원 명단과 대진을 자동으로 관리하는 클럽 운영 도구입니다.",
   ["회원 명단과 순위, 결석 예정을 관리하고 대진을 자동으로 짜 줍니다.",
    "구글 시트와 연결하면 여러 기기에서 같은 명단을 실시간으로 봐요.",
    "대진표는 이미지로 만들어 카카오톡으로 공유할 수 있습니다."],
   "대상 · 우일신 탁구클럽 회원·운영진"),
 "work": (
   "🗓️ 패턴 근무 일정",
   "주·야·비·연 6일 순환 근무를 넣으면 달력에 자동으로 펼쳐 주는 교대 근무 일정 도구입니다.",
   ["주간·야간·비번·연가 6일 패턴을 한 번 정하면 달력에 알아서 채워집니다.",
    "근무표를 보며 약속을 잡기 쉬워요.",
    "교대 근무 일정을 직접 관리하는 분께 맞춰 만들었습니다."],
   "대상 · 교대 근무자, 6일 순환 근무표"),
}

CSS = """
#app-about{max-width:760px;margin:56px auto 64px;padding:22px 22px 20px;background:#fff;color:#2b2b2b;border-radius:14px;box-shadow:0 2px 16px rgba(0,0,0,.13);font-family:Pretendard,system-ui,-apple-system,'Malgun Gothic',sans-serif;line-height:1.75;font-size:15px;text-align:left;position:relative;z-index:2}
#app-about h2{font-size:19px;margin:0 0 12px;color:#2b2b2b}
#app-about p{margin:0 0 10px}
#app-about .app-about-meta{font-size:14px;color:#666;margin-top:14px}
#app-about .app-about-link{margin:14px 0 0;font-size:14px;color:#666}
#app-about a{color:#44398A;text-decoration:underline}
"""

def section(app, title, paras, meta):
    ps = "\n      ".join(f"<p>{html.escape(p)}</p>" for p in paras)
    return f"""
    <!-- 검색·AI 노출용 앱 소개 (정적 텍스트) -->
    <section id="app-about" aria-labelledby="app-about-title">
      <h2 id="app-about-title">📘 이 앱은?</h2>
      {ps}
      <p class="app-about-meta">{html.escape(meta)}</p>
      <p class="app-about-link"><a href="../apps.html">← 웹앱 콘텐츠 목록 30종 보기</a> · <a href="../">만든 사람 정암 서병태</a></p>
    </section>
    <style>{CSS}</style>
"""

def add_head(s, desc, canon):
    out = s
    if desc and not re.search(r'name=["\']description["\']', out, re.I):
        t = re.search(r'</title>', out, re.I)
        tag = f'\n    <meta name="description" content="{html.escape(desc, quote=True)}">'
        if t:
            out = out[:t.end()] + tag + out[t.end():]
        else:
            out = out.replace('<head>', '<head>' + tag, 1)
    if canon and not re.search(r'rel=["\']canonical["\']', out, re.I):
        t = re.search(r'</title>', out, re.I)
        tag = f'\n    <link rel="canonical" href="{canon}">'
        out = out[:t.end()] + tag + out[t.end():] if t else out.replace('<head>', '<head>' + tag, 1)
    return out

def add_favicon(s, prefix):
    if 'rel="icon"' in s:
        return s
    t = re.search(r'</title>', s, re.I)
    tag = f'\n    <link rel="icon" type="image/svg+xml" href="{prefix}favicon.svg">'
    return s[:t.end()] + tag + s[t.end():] if t else s

changed = []
# 1) 앱 페이지
for app, (title, desc, paras, meta) in APPS.items():
    p = os.path.join(ROOT, app, 'index.html')
    if not os.path.exists(p):
        continue
    s = open(p, encoding='utf-8').read()
    orig = s
    s = add_head(s, desc, f"{BASE}/{app}/")
    s = add_favicon(s, "../")
    if 'id="app-about"' not in s:
        s = s.replace('</body>', section(app, title, paras, meta) + '    </body>') if '</body>' in s else s + section(app, title, paras, meta)
    if s != orig:
        open(p, 'w', encoding='utf-8').write(s)
        changed.append(app)

# 2) 루트 페이지
ROOTPAGES = {
 'index.html': dict(
   title="정암 서병태 — 초등 교육용 웹앱 30종 · 수학·과학·한글 교실",
   desc="32년 교육에 몸담은 정암 서병태가 직접 만든 초등 교육용 웹앱 30종을 한곳에 모았습니다. 쌓기나무·직육면체·신나는 한글교실·쇼트트랙까지 무료로 바로 실행해 보세요.",
   canon=f"{BASE}/"),
 'apps.html': dict(
   title="초등 교육용 웹앱 30종 모음 | 정암 서병태",
   desc="쌓기나무 3D, 직육면체와 전개도, 신나는 한글교실, 별자리 탐험대까지. 초등 수학·과학·국어·음악 수업에 쓰는 웹앱 30종을 무료로 바로 실행해 보세요.",
   canon=f"{BASE}/apps.html"),
 'achievement.html': dict(
   title="SW교육 공적 | 정암 서병태",
   desc="1990년대 전국교육용SW 공모전 대상작부터 교육부·교육청 표창까지, 정암 서병태가 교육 현장에서 쌓은 SW교육 공적을 정리한 기록입니다.",
   canon=f"{BASE}/achievement.html"),
 'my_history.html': dict(
   title="교육가족에게 전하는 글 | 정암 서병태",
   desc="32년 교육 현장을 마치며 교육가족에게 전하는 글. 교사·교육연구사·교감·교장으로 지낸 시간을 돌아봅니다.",
   canon=f"{BASE}/my_history.html"),
 'app_diffusion.html': dict(
   title="APP 개발 및 보급 현황 | 정암 서병태",
   desc="직접 개발해 학교와 교실에 보급한 교육용 앱과 그 보급 현황을 정리한 목록입니다.",
   canon=f"{BASE}/app_diffusion.html"),
}
for f, d in ROOTPAGES.items():
    p = os.path.join(ROOT, f)
    s = open(p, encoding='utf-8').read(); orig = s
    if '<html' in s and 'lang=' not in s.split('>')[0]:
        s = s.replace('<html', '<html lang="ko"', 1)
    if '<title>' in s:
        s = re.sub(r'<title>.*?</title>', f'<title>{d["title"]}</title>', s, count=1, flags=re.S)
    s = add_head(s, d['desc'], d['canon'])
    s = add_favicon(s, "")
    # og 갱신
    s = re.sub(r'(<meta property="og:title" content=")[^"]*(")', r'\g<1>' + d['title'] + r'\g<2>', s)
    if 'property="og:description"' in s:
        s = re.sub(r'(<meta property="og:description" content=")[^"]*(")', r'\g<1>' + html.escape(d['desc'], quote=True) + r'\g<2>', s)
    if s != orig:
        open(p, 'w', encoding='utf-8').write(s); changed.append(f)

# 3) app_diffusion 이미지 alt
p = os.path.join(ROOT, 'app_diffusion.html')
s = open(p, encoding='utf-8').read()
if 'alt=' not in s:
    n = [0]
    def repl(m):
        n[0] += 1
        return m.group(0).replace('<img', f'<img alt="정암 서병태 개발 앱 아이콘 {n[0]}"', 1)
    s = re.sub(r'<img\s', repl, s)
    open(p, 'w', encoding='utf-8').write(s)

# 4) sitemap.xml
URLS = [(f"{BASE}/", "1.0", "weekly")] 
URLS += [(f"{BASE}/{f}", "0.9" if f == "apps.html" else "0.6", "monthly") for f in
         ["apps.html", "achievement.html", "my_history.html", "app_diffusion.html"]]
URLS += [(f"{BASE}/{a}/", "0.8", "monthly") for a in APPS]
sm = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
for u, pr, cf in URLS:
    sm.append(f'  <url><loc>{u}</loc><lastmod>2026-12-08</lastmod><changefreq>{cf}</changefreq><priority>{pr}</priority></url>')
sm.append('</urlset>\n')
open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write("\n".join(sm))

# 5) robots.txt (구글은 도메인 루트의 것만 읽음 — 참고용)
open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(
    "User-agent: *\nAllow: /\n\nSitemap: https://jimaroma.github.io/mypage/sitemap.xml\n")

# 6) favicon.svg
open(os.path.join(ROOT, 'favicon.svg'), 'w', encoding='utf-8').write(
"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#44398A"/>
  <text x="32" y="44" font-family="Pretendard,system-ui,'Malgun Gothic',sans-serif"
        font-size="34" font-weight="800" fill="#ffffff" text-anchor="middle">정</text>
</svg>
""")

print("수정:", len(changed), "개", changed[:6], "...")
print("sitemap URL 수:", len(URLS))
