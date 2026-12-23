import {codeNightChapters} from '../react/codeNightChapters.mjs';

const frames = [
  {"src": "assets/images/code-night/cover-front.webp", "width": 1536, "height": 2048, "members": "NIGHT", "alt": "앞표지 · 제복을 입고 중앙 계단에 선 다섯 멤버"},
  {"src": "assets/images/code-night/ch01-01.webp", "width": 1024, "height": 1536, "members": "DOHA", "alt": "짙은 남색 정복에 금빛 견장을 두르고 계단에 선 도하"},
  {"src": "assets/images/code-night/ch01-02.webp", "width": 1122, "height": 1402, "members": "WOOHYUN", "alt": "계단 난간에 기대 베레모를 고쳐 쓰는 우현"},
  {"src": "assets/images/code-night/ch01-03.webp", "width": 1024, "height": 1536, "members": "JIWOO", "alt": "햇살이 비치는 회랑에서 흰 정복 차림으로 선 지우"},
  {"src": "assets/images/code-night/ch01-04.webp", "width": 1024, "height": 1536, "members": "IHWAN", "alt": "하늘색 정복을 입고 모자를 든 채 웃으며 걷는 이환"},
  {"src": "assets/images/code-night/ch01-05.webp", "width": 1122, "height": 1402, "members": "TAEHOON", "alt": "검은 장갑을 끼며 카메라를 바라보는 태훈"},
  {"src": "assets/images/code-night/ch01-06.webp", "width": 1536, "height": 1024, "members": "DOHA · WOOHYUN", "alt": "계단 앞에서 검은 서류철을 함께 살피는 도하와 우현"},
  {"src": "assets/images/code-night/ch01-07.webp", "width": 1536, "height": 1024, "members": "IHWAN · JIWOO · TAEHOON", "alt": "햇살이 길게 들어오는 회랑을 걷는 이환, 지우와 태훈"},
  {"src": "assets/images/code-night/ch01-08.webp", "width": 1536, "height": 1024, "members": "NIGHT", "alt": "대형 휘장 아래 계단에 나란히 선 다섯 멤버"},
  {"src": "assets/images/code-night/ch02-01.webp", "width": 1122, "height": 1402, "members": "DOHA", "alt": "어두운 격납고에서 무전기를 든 도하"},
  {"src": "assets/images/code-night/ch02-02.webp", "width": 1024, "height": 1536, "members": "WOOHYUN", "alt": "전투기 옆 장비 상자에 한 발을 올린 우현"},
  {"src": "assets/images/code-night/ch02-03.webp", "width": 1122, "height": 1402, "members": "JIWOO", "alt": "검은 장갑을 낀 손으로 얼굴을 가리는 천을 올리는 지우"},
  {"src": "assets/images/code-night/ch02-04.webp", "width": 1024, "height": 1536, "members": "IHWAN", "alt": "헬멧을 들고 전투기 계단을 내려오는 이환"},
  {"src": "assets/images/code-night/ch02-05.webp", "width": 1122, "height": 1402, "members": "TAEHOON", "alt": "태블릿을 든 채 헤드셋에 손을 댄 태훈"},
  {"src": "assets/images/code-night/ch02-06.webp", "width": 1536, "height": 1024, "members": "DOHA · TAEHOON", "alt": "태블릿 화면을 보며 작전을 확인하는 도하와 태훈"},
  {"src": "assets/images/code-night/ch02-07.webp", "width": 1536, "height": 1024, "members": "WOOHYUN · JIWOO · IHWAN", "alt": "전투기를 배경으로 장비 상자 곁에 모인 우현, 지우와 이환"},
  {"src": "assets/images/code-night/ch02-08.webp", "width": 1536, "height": 1024, "members": "NIGHT", "alt": "푸른 조명이 비치는 격납고를 함께 걸어 나오는 다섯 멤버"},
  {"src": "assets/images/code-night/ch03-01.webp", "width": 1024, "height": 1536, "members": "DOHA", "alt": "해 질 무렵 테라스 난간에 기댄 도하"},
  {"src": "assets/images/code-night/ch03-02.webp", "width": 1122, "height": 1402, "members": "WOOHYUN", "alt": "당구대에 걸터앉아 군번줄을 쥔 우현"},
  {"src": "assets/images/code-night/ch03-03.webp", "width": 1024, "height": 1536, "members": "JIWOO", "alt": "흰 티셔츠 차림으로 물병을 들고 앉은 지우"},
  {"src": "assets/images/code-night/ch03-04.webp", "width": 1122, "height": 1402, "members": "IHWAN", "alt": "빨간 냉장고 옆에서 음료수 캔을 들고 웃는 이환"},
  {"src": "assets/images/code-night/ch03-05.webp", "width": 1536, "height": 1024, "members": "TAEHOON", "alt": "갈색 가죽 소파에 비스듬히 기대앉은 태훈"},
  {"src": "assets/images/code-night/ch03-06.webp", "width": 1536, "height": 1024, "members": "WOOHYUN · TAEHOON", "alt": "당구대에서 자세를 잡는 우현과 큐를 들고 지켜보는 태훈"},
  {"src": "assets/images/code-night/ch03-07.webp", "width": 1536, "height": 1024, "members": "DOHA · JIWOO · IHWAN", "alt": "노을이 지는 테라스에서 음료를 들고 모인 도하, 지우와 이환"},
  {"src": "assets/images/code-night/ch03-08.webp", "width": 1536, "height": 1024, "members": "NIGHT", "alt": "전구가 켜진 야외 라운지에 모인 다섯 멤버"},
  {"src": "assets/images/code-night/ch04-01.webp", "width": 1024, "height": 1536, "members": "DOHA", "alt": "금빛 휘장 아래 아이보리색 예복을 입고 선 도하"},
  {"src": "assets/images/code-night/ch04-02.webp", "width": 1122, "height": 1402, "members": "WOOHYUN", "alt": "금실 장식이 있는 검은 예복에 보타이를 매만지는 우현"},
  {"src": "assets/images/code-night/ch04-03.webp", "width": 1024, "height": 1536, "members": "JIWOO", "alt": "흰 장갑을 끼고 연회장 발코니에 선 지우"},
  {"src": "assets/images/code-night/ch04-04.webp", "width": 1536, "height": 1024, "members": "IHWAN", "alt": "샹들리에 아래 그랜드피아노를 연주하는 이환"},
  {"src": "assets/images/code-night/ch04-05.webp", "width": 1122, "height": 1402, "members": "TAEHOON", "alt": "은빛 견장이 달린 예복을 입고 보타이를 잡은 태훈"},
  {"src": "assets/images/code-night/ch04-06.webp", "width": 1536, "height": 1024, "members": "JIWOO · TAEHOON", "alt": "흰 장갑을 낀 지우가 태훈의 보타이를 고쳐 주는 모습"},
  {"src": "assets/images/code-night/ch04-07.webp", "width": 1536, "height": 1024, "members": "DOHA · WOOHYUN · IHWAN", "alt": "연회장에서 함께 잔을 드는 도하, 우현과 이환"},
  {"src": "assets/images/code-night/ch04-08.webp", "width": 1536, "height": 1024, "members": "NIGHT", "alt": "샹들리에 아래 정찬 예복을 입고 나란히 선 다섯 멤버"},
  {"src": "assets/images/code-night/cover-back.webp", "width": 1536, "height": 2048, "members": "NIGHT", "alt": "뒤표지 · 연회장의 다섯 멤버와 TOGETHER, WE ARE NIGHT 문구"}
];

export const codeNightPages=frames.map((page,i)=>{
  const group=Math.floor((i-1)/8);
  if(!codeNightChapters[group])return {...page,title:i===0?'FRONT COVER':'BACK COVER'};
  return {...page,chapter:String(group+1).padStart(2,'0'),title:codeNightChapters[group].title};
});

export const codeNightBehind = [
  {"src": "assets/images/code-night/behind-01.webp", "width": 1536, "height": 1024, "members": "도하 · 우현", "alt": "기밀 서류철 속 점심 메뉴를 펼쳐 보이며 웃는 도하와 우현"},
  {"src": "assets/images/code-night/behind-02.webp", "width": 1536, "height": 1024, "members": "이환 · 지우 · 태훈", "alt": "모자를 눈까지 눌러쓴 이환과 옆에서 장난치는 지우, 태훈"},
  {"src": "assets/images/code-night/behind-03.webp", "width": 1536, "height": 1024, "members": "도하 · 태훈", "alt": "태블릿에 띄운 치킨과 피자 주문 화면을 보여 주며 웃는 도하와 태훈"},
  {"src": "assets/images/code-night/behind-04.webp", "width": 1536, "height": 1024, "members": "우현 · 이환 · 지우", "alt": "우현의 헬멧을 잡은 이환과 두 팔을 모은 지우"},
  {"src": "assets/images/code-night/behind-05.webp", "width": 1536, "height": 1024, "members": "우현 · 태훈", "alt": "당구대에 엎드린 우현과 큐를 든 채 웃는 태훈"},
  {"src": "assets/images/code-night/behind-06.webp", "width": 1536, "height": 1024, "members": "도하 · 지우 · 이환", "alt": "지우의 어깨에 기댄 이환과 음료를 마시는 도하"},
  {"src": "assets/images/code-night/behind-07.webp", "width": 1536, "height": 1024, "members": "지우 · 태훈", "alt": "태훈의 보타이를 만지며 웃는 지우"},
  {"src": "assets/images/code-night/behind-08.webp", "width": 1536, "height": 1024, "members": "NIGHT", "alt": "촬영을 마치고 서로 어깨를 감싸며 포즈를 취한 다섯 멤버"}
];
