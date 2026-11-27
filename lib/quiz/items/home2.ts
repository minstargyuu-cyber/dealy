import type { Item } from '../types';
import { budgetQuestion as budget } from './beauty';

const SPARE = ['호환', '교체용', '리필', '소모품', '세정제', '클리너', '거치대', '받침', '스티커', '부품'];

export const homeItems2: Item[] = [
  {
    slug: 'ricecooker',
    category: 'home',
    name: '전기밥솥',
    tagline: '매일 먹는 밥맛을 위해',
    baseKeyword: '전기밥솥',
    mustInclude: ['밥솥'],
    exclude: [...SPARE, '내솥', '패킹', '밥솥용', '커버만', '주걱', '찜판', '보온밥통', '가마솥', '뚝배기'],
    questions: [
      {
        id: 'family',
        exclusive: true,
        text: '몇 분이 함께 드시나요?',
        priority: 3,
        options: [
          { value: 'small', label: '1~2명', keyword: '3인용', match: ['1인용', '2인용', '3인용', '미니', '소형'], avoid: ['10인용', '8인용', '6인용', '대용량'], reason: '1~2인 가구' },
          { value: 'mid', label: '3~4명', keyword: '6인용', match: ['4인용', '5인용', '6인용'], avoid: ['10인용', '3인용', '1인용', '미니'], reason: '3~4인 가구' },
          { value: 'large', label: '5명 이상', keyword: '10인용', match: ['8인용', '10인용', '대용량'], avoid: ['3인용', '1인용', '미니', '6인용'], reason: '5인 이상 가구' },
        ],
      },
      {
        id: 'type',
        text: '어떤 밥을 좋아하세요?',
        hint: '압력밥솥은 찰지고, 일반 밥솥은 고슬고슬합니다.',
        priority: 2,
        options: [
          { value: 'pressure', label: '찰지고 쫀득한 밥', keyword: 'IH 압력', match: ['압력', 'ih'], reason: '찰진 압력밥솥' },
          { value: 'normal', label: '고슬고슬한 밥', keyword: '일반', match: ['일반', '비압력', '전기보온'], avoid: ['압력'], reason: '고슬한 일반 밥솥' },
        ],
      },
      {
        id: 'extra',
        text: '더 챙기고 싶은 점이 있나요?',
        priority: 1,
        options: [
          { value: 'steel', label: '코팅 걱정 없는 스테인리스 내솥', keyword: '스테인리스', match: ['스테인리스', '스텐', '스테인레스'], reason: '스테인리스 내솥' },
          { value: 'lowsugar', label: '잡곡밥과 저당 기능', keyword: '저당', match: ['저당', '잡곡', '현미'], reason: '저당·잡곡 기능' },
          { value: 'any', label: '없어요' },
        ],
      },
      budget(50_000, 100_000),
    ],
    guide: {
      title: '전기밥솥, 인원수와 밥맛 취향으로',
      body: [
        '밥솥은 가족 수보다 한 단계 큰 용량을 고르면 손님이 올 때도 여유가 있습니다. 다만 너무 크면 소량 취사 때 밥맛이 떨어집니다.',
        '찰진 밥을 좋아하면 IH 압력밥솥을, 고슬고슬한 밥이나 볶음밥용이라면 일반 밥솥을 고르세요.',
        '질문에 답하시면 인원수와 밥맛 취향에 맞는 밥솥을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'humidifier',
    category: 'home',
    name: '가습기',
    tagline: '건조한 계절, 숨 쉬기 편하게',
    baseKeyword: '가습기',
    mustInclude: ['가습기'],
    exclude: [...SPARE, '살균제', '필터만', '교체필터', '아로마오일', '오일만', '가습기용'],
    questions: [
      {
        id: 'type',
        exclusive: true,
        text: '어떤 방식이 좋으세요?',
        hint: '가열식은 위생적이고 따뜻하며, 초음파식은 조용하고 전기료가 적게 듭니다.',
        priority: 3,
        options: [
          { value: 'heat', label: '물을 끓여 위생적인 가열식', keyword: '가열식', match: ['가열식', '가열'], reason: '위생적인 가열식' },
          { value: 'ultra', label: '조용하고 전기료 적은 초음파식', keyword: '초음파', match: ['초음파'], reason: '초음파식' },
          { value: 'natural', label: '세균 걱정 적은 기화식', keyword: '기화식', match: ['기화식', '자연기화', '복합식'], reason: '기화식' },
        ],
      },
      {
        id: 'room',
        exclusive: true,
        text: '어디에 두실 건가요?',
        priority: 2,
        options: [
          { value: 'small', label: '침실이나 책상 위', keyword: '미니', match: ['미니', '소형', '탁상', '무선', 'usb', '침실'], reason: '방·책상용' },
          { value: 'large', label: '거실처럼 넓은 곳', keyword: '대용량', match: ['대용량', '대형', '4l', '5l', '6l', '7l', '10l', '거실'], reason: '거실용 대용량' },
        ],
      },
      {
        id: 'care',
        text: '더 중요한 쪽은요?',
        priority: 1,
        options: [
          { value: 'wash', label: '통째로 씻기 쉬운 것', keyword: '통세척', match: ['통세척', '세척', '분리', '스테인리스', '스텐'], reason: '세척 편의' },
          { value: 'quiet', label: '잘 때도 조용한 것', keyword: '저소음', match: ['저소음', '무소음', '수면'], reason: '저소음' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(50_000, 150_000),
    ],
    guide: {
      title: '가습기, 방식이 관리의 절반입니다',
      body: [
        '가습기는 가습 방식에 따라 위생, 소음, 전기료가 크게 달라집니다.',
        '아이가 있거나 위생이 최우선이면 가열식을, 조용하고 저렴한 유지비를 원하면 초음파식을, 세균 걱정을 줄이고 싶다면 기화식을 고르세요.',
        '질문에 답하시면 방식과 공간에 맞는 가습기를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'airpurifier',
    category: 'home',
    name: '공기청정기',
    tagline: '집 안 공기를 눈에 보이지 않게 지킵니다',
    baseKeyword: '공기청정기',
    mustInclude: ['공기청정기'],
    exclude: [...SPARE, '필터만', '필터세트', '정품필터', '커버만', '차량용'],
    questions: [
      {
        id: 'area',
        exclusive: true,
        text: '어느 정도 넓이에 쓰실 건가요?',
        priority: 3,
        options: [
          { value: 'room', label: '방 하나', keyword: '소형', match: ['소형', '미니', '원룸', '10평', '침실', '탁상'], reason: '방 하나용' },
          { value: 'living', label: '거실 (20평 안팎)', keyword: '20평', match: ['15평', '16평', '18평', '20평', '24평', '거실'], reason: '거실용' },
          { value: 'wide', label: '넓은 집 (30평 이상)', keyword: '30평', match: ['30평', '35평', '40평', '대형', '대용량'], reason: '30평 이상' },
        ],
      },
      {
        id: 'pet',
        text: '반려동물이나 알레르기가 있으신가요?',
        hint: '털과 알레르기가 있다면 필터 성능이 가장 중요해요.',
        priority: 2,
        options: [
          { value: 'yes', label: '네, 있어요', keyword: '펫', match: ['펫', '반려', '알레르기', '털'], reason: '반려동물·알레르기 대응' },
          { value: 'no', label: '아니요' },
        ],
      },
      {
        id: 'feature',
        text: '더 중요한 쪽은요?',
        priority: 1,
        options: [
          { value: 'quiet', label: '밤에도 조용한 것', keyword: '저소음', match: ['저소음', '무소음', '수면'], reason: '저소음' },
          { value: 'smart', label: '휴대폰으로 조작하는 것', keyword: 'IoT', match: ['iot', '앱', '스마트', '와이파이', 'wifi'], reason: '스마트 기능' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(100_000, 300_000),
    ],
    guide: {
      title: '공기청정기, 평수보다 넉넉하게',
      body: [
        '공기청정기는 실제 사용 공간보다 1.5배 정도 넓은 평수용을 고르면 약한 바람으로도 충분해 소음이 줄어듭니다.',
        '반려동물이 있다면 털과 냄새에 강한 펫 전용 필터 제품을 고르세요. 필터 교체 비용도 함께 확인하면 좋습니다.',
        '질문에 답하시면 넓이와 생활에 맞는 공기청정기를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'hairdryer',
    category: 'home',
    name: '헤어드라이기',
    tagline: '아침 시간을 줄여 주는 바람',
    baseKeyword: '헤어드라이기',
    mustInclude: ['드라이기', '드라이어'],
    exclude: [...SPARE, '홀더', '노즐만', '디퓨저만', '애견', '펫', '강아지', '신발', '건조기', '핸드드라이어', '손건조'],
    questions: [
      {
        id: 'point',
        text: '드라이기에서 가장 중요한 점은요?',
        priority: 3,
        options: [
          { value: 'fast', label: '빨리 마르는 강한 바람', keyword: '항공모터', match: ['bldc', '항공모터', '초고속', '고속', '강풍', '2000w', '1800w'], reason: '강한 바람' },
          { value: 'care', label: '머릿결 손상이 적은 것', keyword: '음이온', match: ['음이온', '저온', '온도조절', '플라즈마', '케어'], reason: '머릿결 보호' },
          { value: 'light', label: '가볍고 접히는 것', keyword: '접이식', match: ['접이식', '경량', '가벼운', '미니', '여행용', '휴대용'], reason: '가볍고 접이식' },
        ],
      },
      {
        id: 'hair',
        text: '머리 길이와 숱은 어떠세요?',
        priority: 2,
        options: [
          { value: 'long', label: '길거나 숱이 많아요', keyword: '대풍량', match: ['대풍량', '강풍', '전문가용', '2000w'], reason: '긴 머리·많은 숱' },
          { value: 'short', label: '짧거나 보통이에요' },
        ],
      },
      {
        id: 'noise',
        text: '소음이 신경 쓰이시나요?',
        priority: 1,
        options: [
          { value: 'quiet', label: '네, 조용했으면 해요', keyword: '저소음', match: ['저소음', '조용'], reason: '저소음' },
          { value: 'any', label: '괜찮아요' },
        ],
      },
      budget(30_000, 70_000),
    ],
    guide: {
      title: '헤어드라이기, 바람 세기와 열 사이에서',
      body: [
        '드라이기는 뜨거운 열보다 강한 바람으로 말리는 제품이 머릿결에 좋습니다. BLDC 모터 제품이 바람이 세고 수명이 깁니다.',
        '머리가 길거나 숱이 많다면 풍량이 큰 제품을, 여행이나 운동 갈 때 들고 다닌다면 접이식을 고르세요.',
        '질문에 답하시면 머리 상태와 쓰임새에 맞는 드라이기를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'robotvacuum',
    category: 'home',
    name: '로봇청소기',
    tagline: '청소는 맡기고 시간은 돌려받기',
    baseKeyword: '로봇청소기',
    mustInclude: ['로봇청소기'],
    exclude: [...SPARE, '필터만', '교체필터', '브러시', '브러쉬', '먼지봉투', '걸레패드', '배터리', '창문', '유리창', '수영장', '충전기', '더스트백'],
    questions: [
      {
        id: 'mop',
        text: '물걸레질도 함께 필요하세요?',
        priority: 3,
        options: [
          { value: 'both', label: '네, 먼지 흡입과 물걸레 모두', keyword: '물걸레', match: ['물걸레', '올인원'], reason: '물걸레 겸용' },
          { value: 'vac', label: '먼지 흡입만 잘하면 돼요', match: ['흡입', '진공'], reason: '흡입 중심' },
        ],
      },
      {
        id: 'station',
        text: '먼지통과 걸레 관리는 어떻게 하고 싶으세요?',
        hint: '자동 스테이션이 있으면 몇 주 동안 손댈 일이 거의 없지만 값이 올라가요.',
        priority: 2,
        options: [
          { value: 'auto', label: '알아서 비우고 빨아 줬으면', keyword: '올인원 스테이션', match: ['스테이션', '자동비움', '올인원', '자동세척', '직배수'], reason: '자동 비움·세척' },
          { value: 'manual', label: '직접 해도 괜찮아요' },
        ],
      },
      {
        id: 'home',
        text: '집에 해당하는 점이 있나요?',
        priority: 1,
        options: [
          { value: 'pet', label: '반려동물이 있어요', keyword: '펫', match: ['펫', '반려', '털'], reason: '반려동물 털 대응' },
          { value: 'sill', label: '문턱이 많아요', keyword: '문턱', match: ['문턱', '등반'], reason: '문턱 넘기' },
          { value: 'none', label: '해당 없어요' },
        ],
      },
      budget(200_000, 600_000),
    ],
    guide: {
      title: '로봇청소기, 스테이션이 편의를 좌우합니다',
      body: [
        '로봇청소기는 본체 성능만큼 스테이션(충전 거치대) 기능이 중요합니다. 먼지를 자동으로 비우고 걸레를 빨아 주는 제품은 손이 거의 가지 않습니다.',
        '반려동물이 있다면 털 엉킴 방지 브러시가 있는 제품을, 문턱이 있다면 등반 높이를 확인하세요.',
        '질문에 답하시면 집과 관리 방식에 맞는 로봇청소기를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'coffeemachine',
    category: 'home',
    name: '커피머신',
    tagline: '집에서 마시는 한 잔의 여유',
    baseKeyword: '커피머신',
    mustInclude: ['커피머신', '커피메이커', '에스프레소머신'],
    exclude: [...SPARE, '캡슐만', '호환캡슐', '디스케일러', '보관함', '탬퍼', '포터필터', '피처', '필터만', '종이필터'],
    questions: [
      {
        id: 'type',
        exclusive: true,
        text: '어떤 방식이 좋으세요?',
        priority: 3,
        options: [
          { value: 'capsule', label: '캡슐을 넣고 버튼만 누르는', keyword: '캡슐', match: ['캡슐'], reason: '간편한 캡슐식' },
          { value: 'auto', label: '원두를 갈아 주는 전자동', keyword: '전자동', match: ['전자동', '원두', '그라인더'], avoid: ['캡슐'], reason: '원두 전자동' },
          { value: 'drip', label: '넉넉하게 내려 두는 드립', keyword: '드립', match: ['드립', '커피메이커'], avoid: ['캡슐', '전자동'], reason: '드립식' },
          { value: 'semi', label: '직접 내리는 에스프레소', keyword: '반자동', match: ['반자동', '에스프레소'], avoid: ['캡슐'], reason: '반자동 에스프레소' },
        ],
      },
      {
        id: 'milk',
        text: '라떼도 자주 드시나요?',
        hint: '우유 거품 기능이 없으면 라떼는 따로 거품기를 사야 해요.',
        priority: 2,
        options: [
          { value: 'yes', label: '네, 우유 거품이 필요해요', keyword: '우유거품', match: ['우유', '거품', '스팀', '라떼', '밀크'], reason: '우유 거품 기능' },
          { value: 'no', label: '아메리카노면 충분해요' },
        ],
      },
      {
        id: 'size',
        text: '놓을 자리가 넉넉한가요?',
        priority: 1,
        options: [
          { value: 'slim', label: '아니요, 작고 슬림해야 해요', keyword: '미니', match: ['미니', '소형', '슬림', '컴팩트'], reason: '슬림한 크기' },
          { value: 'any', label: '네, 넉넉해요' },
        ],
      },
      budget(100_000, 300_000),
    ],
    guide: {
      title: '커피머신, 편의와 맛 사이에서',
      body: [
        '커피머신은 방식에 따라 손이 가는 정도와 맛, 한 잔당 비용이 달라집니다.',
        '간편함이 최우선이면 캡슐식을, 원두 향을 즐기고 싶다면 전자동을, 여러 잔을 한 번에 내려 두려면 드립식을 고르세요.',
        '질문에 답하시면 방식과 취향에 맞는 커피머신을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'microwave',
    category: 'home',
    name: '전자레인지',
    tagline: '매일 쓰는 만큼, 쓰기 편하게',
    baseKeyword: '전자레인지',
    mustInclude: ['전자레인지', '전자렌지'],
    exclude: [...SPARE, '용기', '덮개', '커버만', '선반', '찜기', '전용', '렌지대', '수납장', '레인지대', '그릇', '뚜껑'],
    questions: [
      {
        id: 'size',
        exclusive: true,
        text: '어느 정도 크기가 필요하세요?',
        priority: 3,
        options: [
          { value: 'small', label: '1~2인용 소형 (20L 안팎)', keyword: '20L', match: ['17l', '19l', '20l', '소형', '미니', '1인'], avoid: ['32l', '대용량'], reason: '소형 20L' },
          { value: 'mid', label: '가장 무난한 크기 (23L 안팎)', keyword: '23L', match: ['23l', '24l', '25l'], reason: '표준 23L' },
          { value: 'large', label: '큰 접시도 들어가는 대용량', keyword: '32L', match: ['30l', '32l', '35l', '대용량'], avoid: ['20l', '미니', '소형'], reason: '대용량' },
        ],
      },
      {
        id: 'type',
        text: '어떻게 쓰실 건가요?',
        priority: 2,
        options: [
          { value: 'basic', label: '데우기와 해동만', match: ['다이얼', '기본', '심플'], avoid: ['오븐', '광파', '복합'], reason: '데우기 전용' },
          { value: 'oven', label: '오븐과 그릴 요리까지', keyword: '오븐 복합', match: ['오븐', '그릴', '복합', '광파', '에어프라이'], reason: '오븐·그릴 복합' },
        ],
      },
      {
        id: 'inside',
        text: '내부는 어떤 쪽이 좋으세요?',
        priority: 1,
        options: [
          { value: 'flat', label: '회전판 없이 닦기 쉬운 것', keyword: '플랫', match: ['플랫', '무회전', '인버터'], reason: '회전판 없는 플랫' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(90_000, 130_000),
    ],
    guide: {
      title: '전자레인지, 용량과 내부 구조를 보세요',
      body: [
        '전자레인지는 20L, 23L, 32L가 대표 용량입니다. 편의점 도시락이나 큰 접시를 자주 데운다면 23L 이상이 편합니다.',
        '회전판이 없는 플랫형은 내부를 닦기 쉽고 큰 그릇도 걸리지 않습니다. 오븐 요리까지 하려면 복합형을 고르세요.',
        '질문에 답하시면 크기와 쓰임새에 맞는 전자레인지를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'electricblanket',
    category: 'home',
    name: '전기요 · 전기장판',
    tagline: '겨울밤을 따뜻하게',
    baseKeyword: '전기요',
    mustInclude: ['전기요', '전기장판', '전기매트', '카본매트', '탄소매트'],
    exclude: [...SPARE, '커버만', '보관', '가방', '조절기만', '컨트롤러', '온수매트'],
    questions: [
      {
        id: 'size',
        exclusive: true,
        text: '어떤 크기가 필요하세요?',
        priority: 3,
        options: [
          { value: 'single', label: '혼자 쓰는 싱글', keyword: '싱글', match: ['싱글', '1인'], avoid: ['더블', '퀸', '킹', '2인'], reason: '싱글 크기' },
          { value: 'double', label: '둘이 쓰는 더블 · 퀸', keyword: '퀸', match: ['더블', '퀸', '킹', '2인'], avoid: ['싱글', '1인용'], reason: '더블·퀸 크기' },
        ],
      },
      {
        id: 'tech',
        text: '전자파가 걱정되시나요?',
        priority: 2,
        options: [
          { value: 'carbon', label: '네, 전자파 적은 제품으로', keyword: '카본', match: ['카본', '탄소', '무전자파', 'dc', 'emf'], reason: '전자파 적은 카본' },
          { value: 'any', label: '크게 신경 쓰지 않아요' },
        ],
      },
      {
        id: 'care',
        text: '세탁은 어떻게 하고 싶으세요?',
        priority: 1,
        options: [
          { value: 'wash', label: '세탁기에 빨 수 있었으면', keyword: '워셔블', match: ['워셔블', '세탁', '물세탁'], reason: '세탁 가능' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(40_000, 80_000),
    ],
    guide: {
      title: '전기요, 크기와 세탁 여부를 먼저',
      body: [
        '전기요는 침대 크기에 맞추되, 두 사람이 쓴다면 좌우 온도를 따로 조절할 수 있는 제품이 편합니다.',
        '전자파가 걱정된다면 카본(탄소) 열선 제품을, 위생이 중요하다면 세탁기 사용이 가능한 워셔블 제품을 고르세요.',
        '질문에 답하시면 크기와 관리 방식에 맞는 전기요를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'diffuser',
    category: 'home',
    name: '방향제 · 디퓨저',
    tagline: '들어서는 순간 기분 좋은 집',
    baseKeyword: '디퓨저',
    // '차량용' 하나만으로는 충전기·청소기까지 들어와서, 향 제품을 뜻하는 말만 둔다
    mustInclude: ['디퓨저', '방향제', '캔들', '향초', '룸스프레이'],
    exclude: ['리필만', '리필액만', '스틱만', '공병', '빈병', '샘플', '증정', '거치대', '홀더만', '충전기', '청소기', '가습기', '블랙박스', '시거잭'],
    questions: [
      {
        id: 'space',
        exclusive: true,
        text: '어디에 두실 건가요?',
        hint: '공간 크기에 따라 알맞은 용량과 향의 세기가 달라요.',
        priority: 3,
        options: [
          { value: 'living', label: '넓은 거실', keyword: '대용량', match: ['대용량', '거실', '500ml', '300ml'], reason: '넓은 거실용' },
          { value: 'bedroom', label: '침실', keyword: '침실', match: ['침실', '수면', '릴렉스', '라벤더'], reason: '침실용 은은한 향' },
          { value: 'bath', label: '욕실 · 화장실', keyword: '화장실', match: ['화장실', '욕실', '탈취'], reason: '욕실·화장실 탈취' },
          { value: 'car', label: '차 안', keyword: '차량용', match: ['차량용', '송풍구', '차량'], reason: '차량용' },
        ],
      },
      {
        id: 'scent',
        text: '어떤 향이 좋으세요?',
        hint: '처음이라면 호불호가 적은 은은한 향이 무난해요.',
        priority: 2,
        options: [
          { value: 'floral', label: '은은한 꽃 향', keyword: '플로럴', match: ['플로럴', '로즈', '장미', '체리블라썸', '벚꽃', '프리지아'], reason: '꽃 향' },
          { value: 'woody', label: '차분한 우디 · 시트러스', keyword: '우디', match: ['우디', '시트러스', '머스크', '샌달우드', '베르가못', '자몽'], reason: '우디·시트러스 향' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'form',
        text: '어떤 형태가 편하세요?',
        priority: 1,
        options: [
          { value: 'reed', label: '꽂아 두는 리드 디퓨저', match: ['디퓨저', '리드'], reason: '리드 디퓨저' },
          { value: 'candle', label: '불을 켜는 캔들', match: ['캔들', '향초'], reason: '캔들' },
          { value: 'spray', label: '뿌리는 룸스프레이', match: ['스프레이', '룸스프레이', '미스트'], reason: '룸스프레이' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(10_000, 30_000),
    ],
    guide: {
      title: '방향제·디퓨저, 공간 크기부터 정하세요',
      body: [
        '넓은 거실은 용량이 큰 리드 디퓨저가, 좁은 욕실은 탈취 기능이 있는 제품이 잘 맞습니다. 차에는 송풍구에 끼우는 차량용을 고르세요.',
        '향은 처음이라면 은은한 꽃 향이나 우디 향처럼 호불호가 적은 쪽이 무난합니다. 캔들은 불을 켜야 하니 아이나 반려동물이 있다면 디퓨저가 안전합니다.',
        '질문에 답하시면 공간과 향에 맞는 제품을 찾아 드립니다.',
      ],
    },
  },
];
