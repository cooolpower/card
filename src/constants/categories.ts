import type { CardAccentTheme, SpendCategory } from '../types/card';

export interface CategoryMeta {
  readonly id: SpendCategory;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly sampleMerchants: readonly string[];
}

export const SPEND_CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'dining',
    label: '식비 · 외식',
    shortLabel: '식비/외식',
    description: '일반음식점 · 한식/중식/일식/양식 · 패스트푸드',
    sampleMerchants: ['일반 식당', '맥도날드', '버거킹', '롯데리아', '아웃백', '빕스', '서브웨이'],
  },
  {
    id: 'cafe',
    label: '카페 · 베이커리',
    shortLabel: '카페/베이커리',
    description: '커피전문점 · 제과점 · 디저트/아이스크림',
    sampleMerchants: [
      '스타벅스',
      '투썸플레이스',
      '이디야',
      '메가MGC커피',
      '컴포즈커피',
      '폴 바셋',
      '커피빈',
      '파리바게뜨',
      '뚜레쥬르',
      '배스킨라빈스',
    ],
  },
  {
    id: 'mart',
    label: '편의점 · 마트 · 백화점',
    shortLabel: '편의점/마트',
    description: '편의점 · 대형마트 · 기업형 슈퍼(SSM) · 백화점 · 창고형마트',
    sampleMerchants: [
      'GS25',
      'CU',
      '세븐일레븐',
      '이마트24',
      '이마트',
      '홈플러스',
      '롯데마트',
      '코스트코',
      '이마트 에브리데이',
      'GS더프레시',
      '롯데백화점',
      '신세계백화점',
      '현대백화점',
      '다이소',
    ],
  },
  {
    id: 'shopping',
    label: '온라인 쇼핑',
    shortLabel: '온라인 쇼핑',
    description: '오픈마켓 · 소셜커머스 · 종합몰 · 전문몰 · 간편결제',
    sampleMerchants: [
      '쿠팡',
      '네이버페이(쇼핑)',
      '11번가',
      'G마켓',
      'SSG닷컴',
      '무신사',
      '컬리',
      '오늘의집',
    ],
  },
  {
    id: 'delivery_sub',
    label: '배달 · 구독',
    shortLabel: '배달/구독',
    description: '배달앱 · OTT · 음원 · 멤버십 정기구독',
    sampleMerchants: [
      '배달의민족',
      '쿠팡이츠',
      '요기요',
      '넷플릭스',
      '유튜브 프리미엄',
      '쿠팡 와우',
      '네이버플러스',
      '멜론/스포티파이',
    ],
  },
  {
    id: 'transit',
    label: '대중교통 · 주유 · 차량',
    shortLabel: '교통/주유',
    description: '버스 · 지하철 · 택시 · 철도 · 주유소 · 전기차 충전 · 하이패스',
    sampleMerchants: [
      '티머니/캐시비(후불교통)',
      '카카오T',
      '일반 택시',
      'KTX/SRT',
      'SK에너지',
      'GS칼텍스',
      'S-OIL',
      '전기차 충전',
      '하이패스/주차',
    ],
  },
  {
    id: 'telecom',
    label: '통신 · 공과금',
    shortLabel: '통신/공과금',
    description: '이동통신요금 · 알뜰폰 · 아파트관리비 · 도시가스 · 전기/세금',
    sampleMerchants: [
      'LG U+',
      'SKT',
      'KT',
      '알뜰폰(MVNO)',
      '아파트관리비',
      '한전(전기요금)',
      '도시가스',
      '국세/지방세',
    ],
  },
  {
    id: 'medical_beauty',
    label: '의료 · 뷰티',
    shortLabel: '의료/뷰티',
    description: '병·의원 · 치과/한의원 · 약국 · H&B · 미용실 · 동물병원',
    sampleMerchants: [
      '일반 병·의원',
      '약국',
      '한의원/치과',
      '동물병원',
      '올리브영',
      '준오헤어/미용실',
      '화장품숍',
    ],
  },
  {
    id: 'culture',
    label: '문화 · 여가',
    shortLabel: '문화/여가',
    description: '영화관 · 도서 · 공연/티켓 · 테마파크 · 스포츠/헬스',
    sampleMerchants: [
      'CGV',
      '롯데시네마',
      '메가박스',
      '교보문고',
      '예스24',
      '인터파크 티켓',
      '에버랜드/롯데월드',
      '헬스장/필라테스',
    ],
  },
  {
    id: 'travel',
    label: '여행 · 항공 · 해외',
    shortLabel: '여행/해외',
    description: '항공사 · 숙박앱 · 면세점 · 해외 직구 · 해외 현지 결제',
    sampleMerchants: [
      '대한항공',
      '아시아나항공',
      '야놀자',
      '여기어때',
      '아고다',
      '면세점',
      '해외 직구',
      '해외 오프라인',
    ],
  },
  {
    id: 'education',
    label: '교육 · 육아',
    shortLabel: '교육/육아',
    description: '학원 · 학습지/교습소 · 온라인 강의 · 키즈카페 · 대학 등록금',
    sampleMerchants: ['학원', '학습지/교습소', '인강/클래스101', '키즈카페', '대학 등록금'],
  },
  {
    id: 'all',
    label: '가전 · 생활 · 기타',
    shortLabel: '가전/생활',
    description: '가전 구독/렌탈 · 가구/인테리어 · 세탁/생활서비스 · 보험 · 일반 가맹점',
    sampleMerchants: [
      'LG전자 구독',
      'LG베스트샵',
      '삼성스토어',
      '이케아',
      '세탁소/생활서비스',
      '보험료',
      '일반 가맹점',
    ],
  },
];

export const QUICK_AMOUNTS: readonly number[] = [5000, 10000, 30000, 50000, 100000];

export const CARD_ACCENT_OPTIONS: readonly {
  readonly id: CardAccentTheme;
  readonly label: string;
}[] = [
  { id: 'navy', label: '미드나잇 네이비' },
  { id: 'emerald', label: '에메랄드 그린' },
  { id: 'violet', label: '로열 바이올렛' },
  { id: 'amber', label: '골드 앰버' },
  { id: 'rose', label: '코랄 로즈' },
  { id: 'slate', label: '티타늄 슬레이트' },
];

export function getCategoryLabel(category: SpendCategory): string {
  const matched = SPEND_CATEGORIES.find((item) => item.id === category);
  return matched ? matched.label : '기타';
}
