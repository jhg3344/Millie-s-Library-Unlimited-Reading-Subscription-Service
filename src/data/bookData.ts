import { BookChapter } from '../types';

export const BOOK_CHAPTERS: BookChapter[] = [
  {
    id: 'demian',
    title: '데미안',
    originalTitle: 'Demian',
    author: '헤르만 헤세 (Hermann Hesse)',
    coverImage: `${import.meta.env.BASE_URL}src/assets/images/book_cover_demian_1793685888846.jpg`,
    quote: '새는 알을 깨고 나오려 힘겹게 싸운다. 알은 세계다. 태어나려는 자는 하나의 세계를 파괴해야 한다.',
    themeColor: '#059669', // Emerald
    bgHex: '#ECFDF5', // Crisp Mint
    bgLightHex: '#D1FAE5',
    featureTitle: '방황하는 청춘을 깨우는 성장 소설의 고전',
    featureDesc:
      '어린 싱클레어가 데미안을 만나 선과 악의 경계를 넘어 진정한 자아를 찾아가는 헤르만 헤세의 대표작입니다. 밀리의 서재 구독만으로 종이책 구매 부담 없이 완역본과 42만 회원의 밑줄 기록을 즉시 만나보세요.',
    stats: [
      { label: '구독 혜택', value: '첫 달 0원 즉시 열람' },
      { label: '완독 예상 시간', value: '3시간 40분' },
      { label: '함께 읽는 회원', value: '42만+ 서재 소장' },
    ],
    sampleExcerpt: {
      chapterTitle: '제1장 두 개의 세계',
      paragraphs: [
        '그 시절 내가 받은 느낌을 서술하자면 하나의 이야기로 시작해야 마땅할 것이다. 그것은 안락과 질서, 따스함과 밝음으로 가득 찬 우리 부모님의 집이라는 세계와, 그 밖에서 꿈틀거리는 혼돈과 어둠의 또 다른 세계였다.',
        '새는 알에서 나오려고 투쟁한다. 알은 세계이다. 태어나려는 자는 하나의 세계를 깨뜨려야 한다. 알을 깨고 나온 새는 신에게로 날아간다. 그 신의 이름은 아브락사스다.',
        '누구든 자기 자신 외에는 아무것도 될 수 없다. 스스로의 운명을 온전히 찾아내고 그것을 온몸으로 살아내는 것, 그것만이 진정한 인간의 소명이다.',
      ],
    },
  },
  {
    id: 'don-quixote',
    title: '돈키호테',
    originalTitle: 'Don Quixote',
    author: '미겔 데 세르반테스 (Miguel de Cervantes)',
    coverImage: `${import.meta.env.BASE_URL}src/assets/images/book_cover_don_quixote_1793685889885.jpg`,
    quote: '이룰 수 없는 꿈을 꾸고, 이루어질 수 없는 사랑을 하며, 이길 수 없는 적과 싸움을 벌이다.',
    themeColor: '#D97706', // Amber
    bgHex: '#FFF1F2', // Soft Baby Pink / Rose
    bgLightHex: '#FFE4E6',
    featureTitle: '이상을 향해 돌진하는 세계 최초의 근대 소설',
    featureDesc:
      '풍차를 거인이라 부르며 모험에 나서는 기사 돈키호테와 산초의 유쾌하고도 묵직한 여정. 1,280쪽에 이르는 방대한 완역본도 밀리 구독자라면 추가 비용 없이 전자책과 챗북 해설로 가볍게 완독할 수 있습니다.',
    stats: [
      { label: '구독 혜택', value: '정가 3만 원대 → 무제한' },
      { label: '수록 분량', value: '1,280페이지 완역본' },
      { label: '완독 서포트', value: '185만+ 하이라이트 공유' },
    ],
    sampleExcerpt: {
      chapterTitle: '풍차를 향해 돌진하는 기사',
      paragraphs: [
        '운명이 우리를 그 어떤 사람도 꿈꾸지 못했던 영광으로 이끌고 있구나, 산초여. 저기 서른 명이 넘는 거인들이 보이지 않느냐? 나는 저들과 싸워 모조리 목숨을 빼앗을 생각이다.',
        '"나리, 저것들은 거인이 아니라 풍차입니다. 팔처럼 보이는 것은 바람에 돌아가며 맷돌을 돌리는 날개일 뿐입니다." 산초가 말했다.',
        '"너는 이런 모험에 대해 잘 모르는구나. 저들은 사악한 마법사가 둔갑시킨 거인들이다. 두려우면 물러서 있거라. 나는 당장 돌진할 테니!" 돈키호테는 로시난테의 옆구리를 세차게 찼다.',
      ],
    },
  },
  {
    id: 'old-man-sea',
    title: '노인과 바다',
    originalTitle: 'The Old Man and the Sea',
    author: '어니스트 헤밍웨이 (Ernest Hemingway)',
    coverImage: `${import.meta.env.BASE_URL}src/assets/images/book_cover_old_man_sea_1793685889586.jpg`,
    quote: '인간은 파괴될 수는 있어도 패배할 수는 없다.',
    themeColor: '#0284C7', // Sky Blue
    bgHex: '#F0F9FF', // Serene Sky Blue
    bgLightHex: '#E0F2FE',
    featureTitle: '굴복하지 않는 인간의 존엄을 그린 퓰리처상 걸작',
    featureDesc:
      '여든나흘 만에 낚은 거대한 청새치와 망망대해에서 사투를 벌이는 늙은 어부 산티아고의 이야기입니다. 밀리의 서재 구독 한 번으로 전자책과 전문 성우 오디오북을 자유롭게 오가며 깊은 여운을 누려보세요.',
    stats: [
      { label: '구독 혜택', value: '전자책·오디오북 동시 제공' },
      { label: '오디오북 재생', value: '2시간 15분 성우 낭독' },
      { label: '밀리 완독 지수', value: '94% · 평점 4.9 / 5.0' },
    ],
    sampleExcerpt: {
      chapterTitle: '먼바다에서의 사투',
      paragraphs: [
        '그는 멕시코 만류에서 조각배를 타고 홀로 고기잡이를 하는 노인이었다. 고기를 단 한 마리도 낚지 못한 채 이미 여든나흘 날이 흘러가고 있었다.',
        '바다는 때로 다정하고 매우 아름답게 보이지만, 사실은 대단히 잔인해질 수 있다. 노인은 늘 바다를 ‘라 마르(la mar)’라고 여겼다. 사람들이 스페인어로 바다를 사랑할 때 부르는 이름이었다.',
        '"인간은 패배하도록 만들어지지 않았어." 그가 말했다. "인간은 파괴될 수는 있어도 결코 패배할 수는 없다."',
      ],
    },
  },
];
