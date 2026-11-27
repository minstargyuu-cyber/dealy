import type { Item, Question } from '../types';
import { conditionQuestion } from '../condition';
import { budgetQuestion as budget, hideBudget } from './beauty';

/** 중고·전시·리퍼를 고를 수 없는 게이밍 소품은 늘 새 제품만 */
const USED = ['중고', '전시', '리퍼', '렌탈', '렌털', '반품', 'b급', 's급', 'a급', '사용감', '리뉴얼'];

/** 본체가 아닌 주변 소품 */
const PARTS = ['교체용', '호환', '부품', '스티커', '보호필름', '필름', '케이스만', '파우치', '청소', '클리너'];

const wireless = (priority: number, exclusive = false, withWired = true): Question => ({
  id: 'conn',
  exclusive,
  text: '연결은 어떻게 하실 건가요?',
  hint: '무선은 책상이 깔끔하고, 유선은 충전 걱정이 없고 값이 저렴해요.',
  priority,
  options: [
    { value: 'wireless', label: '선 없는 무선', keyword: '무선', match: ['무선', 'wireless', '2.4ghz', '블루투스', '라이트스피드', '트리플모드'], reason: '무선' },
    withWired
      ? { value: 'wired', label: '충전 걱정 없는 유선', keyword: '유선', match: ['유선'], avoid: ['무선', 'wireless'], reason: '유선' }
      : { value: 'any', label: '유선도 괜찮아요' },
  ],
});

export const digitalItems: Item[] = [
  {
    slug: 'laptop',
    category: 'digital',
    name: '노트북',
    tagline: '쓰임새만 알면 고르기 쉬워요',
    baseKeyword: '노트북',
    mustInclude: ['노트북', '그램', '갤럭시북', '맥북', 'macbook'],
    exclude: [...PARTS, '가방', '거치대', '스탠드', '쿨러', '쿨링패드', '키스킨', '키보드커버', '노트북용', '충전기', '어댑터', '배터리', '도킹', '허브', '받침대', '파티션', '책상', '테이블'],
    questions: [
      conditionQuestion(['win10', '윈도우10', 'windows10', 'windows 10']),
      {
        id: 'use',
        exclusive: true,
        text: '주로 무엇을 하실 건가요?',
        priority: 3,
        options: [
          { value: 'office', label: '문서 · 인강 · 영상 보기', keyword: '사무용', match: ['사무용', '인강', '학생', '가성비', '셀러론', 'n100', 'n200', 'i3', '라이젠3'], avoid: ['rtx', '게이밍'], reason: '문서·인강용' },
          { value: 'light', label: '들고 다니는 가벼운 것', keyword: '경량', match: ['경량', '초경량', '그램', '슬림', '울트라북', '1kg', '갤럭시북'], reason: '가벼운 휴대용' },
          { value: 'game', label: '게임 · 영상 편집', keyword: '게이밍', match: ['게이밍', 'rtx', '지포스', 'gtx', '라데온'], reason: '게임·영상편집용' },
          { value: 'mac', label: '맥북이 좋아요', keyword: '맥북', match: ['맥북', 'macbook', '애플'], need: ['맥북', 'macbook'], solo: true, reason: '맥북' },
        ],
      },
      {
        id: 'size',
        exclusive: true,
        text: '화면 크기는요?',
        hint: '들고 다니면 14인치 이하, 집에서 주로 쓰면 15~16인치가 편해요.',
        priority: 2,
        options: [
          { value: 'small', label: '14인치 이하, 가볍게', keyword: '14인치', match: ['13인치', '13.3', '13.6', '14인치', '14형', '13형'], avoid: ['16인치', '17인치', '15.6', '16형'], reason: '14인치 이하' },
          { value: 'large', label: '15~16인치, 넓은 화면', keyword: '16인치', match: ['15.6', '15인치', '15.3', '16인치', '16형', '15형'], avoid: ['13인치', '14인치', '13.3'], reason: '15~16인치 큰 화면' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'os',
        text: '윈도우가 깔려 있어야 하나요?',
        hint: '윈도우가 없는 제품(프리도스)은 싸지만 직접 설치해야 해요.',
        priority: 1,
        options: [
          { value: 'win', label: '네, 받자마자 바로 쓰게', keyword: '윈도우', match: ['윈도우', 'win11', 'windows', 'win 11'], avoid: ['프리도스', 'freedos', '미포함'], reason: '윈도우 포함' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'multi',
        text: '프로그램이나 인터넷 창을 여러 개 켜 두시나요?',
        hint: '창을 많이 띄우면 메모리가 넉넉해야 느려지지 않아요. 잘 모르겠다면 "한두 개"를 고르세요.',
        priority: 1,
        options: [
          { value: 'yes', label: '네, 여러 개 켜 놓고 써요', keyword: '16GB', match: ['16gb', '32gb', '16g', '32g'], reason: '메모리 넉넉한 16GB' },
          { value: 'no', label: '한두 개 정도예요' },
        ],
      },
      // 70만 원 이하 맥북은 없다 (2026-11-27 실제 재고 확인)
      hideBudget(budget(700_000, 1_500_000), { low: ['mac'] }, 'use'),
    ],
    guide: {
      title: '노트북, 쓰임새가 사양을 정합니다',
      body: [
        '노트북은 비싼 것보다 쓰임새에 맞는 것이 좋습니다. 문서와 인강 위주라면 높은 사양이 필요 없고, 게임이나 영상 편집을 하려면 그래픽카드(RTX)가 있는 제품을 고르세요.',
        '자주 들고 다니면 1kg대 14인치 이하가 편하고, 집에서 주로 쓰면 15~16인치가 눈이 덜 피로합니다. 윈도우가 없는 제품은 값이 싼 대신 직접 설치해야 합니다.',
        '질문에 답하시면 쓰임새와 예산에 맞는 노트북을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'gamingmouse',
    category: 'digital',
    name: '게이밍 마우스',
    tagline: '손에 맞아야 실력이 나옵니다',
    baseKeyword: '게이밍 마우스',
    mustInclude: ['마우스'],
    exclude: [...PARTS, '마우스패드', '패드', '장패드', '번지', '그립테이프', '스케이트', '피트', '충전독', '케이블만', '손목', '받침', '키보드 세트', '세트'],
    questions: [
      wireless(3, true),
      {
        id: 'weight',
        text: '무게는 어떤 쪽이 좋으세요?',
        hint: '가벼울수록 빠르게 움직이고 손목이 덜 피로해요.',
        priority: 2,
        options: [
          { value: 'light', label: '최대한 가벼운 초경량', keyword: '초경량', match: ['초경량', '경량', '라이트'], reason: '초경량' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'game',
        text: '주로 어떤 게임을 하세요?',
        hint: '모르시면 쓰실 분께 "배그나 발로란트 같은 게임 하니?"라고 물어보세요.',
        priority: 1,
        options: [
          { value: 'fps', label: '총 쏘는 게임 (배그 · 발로란트)', keyword: 'FPS', match: ['fps', 'e스포츠', 'esports', '배그', '발로란트'], reason: 'FPS 게임용' },
          { value: 'any', label: '여러 가지 / 잘 모르겠어요' },
        ],
      },
      {
        id: 'hand',
        text: '쓰실 분의 손 크기는 어떤 편이에요?',
        hint: '손에 맞지 않으면 오래 쥐었을 때 손목이 아파요. 선물이라 모르시면 "잘 모르겠어요"를 고르세요.',
        priority: 1,
        options: [
          { value: 'small', label: '작은 편 (여성 · 학생)', keyword: '소형', match: ['소형', '미니', '스몰', 'small'], avoid: ['대형', '라지'], reason: '작은 손에 맞는 크기' },
          { value: 'large', label: '큰 편', keyword: '대형', match: ['대형', '라지', 'large'], avoid: ['미니', '소형'], reason: '큰 손에 맞는 크기' },
          { value: 'any', label: '잘 모르겠어요' },
        ],
      },
      budget(20_000, 50_000),
    ],
    guide: {
      title: '게이밍 마우스, 연결 방식과 무게부터',
      body: [
        '요즘 게이밍 무선 마우스는 유선만큼 반응이 빨라 선이 걸리적거리지 않는 무선을 많이 고릅니다. 충전이 번거롭다면 유선이 값도 저렴합니다.',
        '총 쏘는 게임을 한다면 60g 안팎의 초경량 마우스가 손목 부담이 적고 조준이 빠릅니다.',
        '질문에 답하시면 게임 스타일과 예산에 맞는 마우스를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'gamingkeyboard',
    category: 'digital',
    name: '게이밍 키보드',
    tagline: '치는 맛과 반응 속도, 둘 다',
    baseKeyword: '게이밍 키보드',
    mustInclude: ['키보드'],
    exclude: [...PARTS, ...USED, '키캡만', '키캡세트', '손목받침', '팜레스트', '스위치만', '윤활', '케이블만', '키스킨', '덮개', '커버', '태블릿', '아이패드', '건반', '피아노', '마우스 세트', '세트'],
    questions: [
      {
        id: 'type',
        exclusive: true,
        text: '어떤 키보드를 원하세요?',
        hint: '기계식은 치는 맛이, 자석축은 반응 속도가, 멤브레인은 조용함이 장점이에요.',
        priority: 3,
        options: [
          { value: 'mech', label: '또각또각 치는 맛 기계식', keyword: '기계식', match: ['기계식', '청축', '갈축', '적축', '흑축', '저소음적축'], avoid: ['멤브레인'], reason: '기계식' },
          { value: 'magnetic', label: '반응 빠른 자석축 (래피드 트리거)', keyword: '래피드트리거', match: ['자석축', '래피드트리거', '래피드 트리거', '마그네틱', '홀이펙트', '래피드'], reason: '자석축 래피드 트리거' },
          { value: 'membrane', label: '조용하고 저렴한 멤브레인', keyword: '멤브레인', match: ['멤브레인', '펜타그래프'], avoid: ['기계식', '청축'], reason: '조용한 멤브레인' },
          { value: 'quiet', label: '잘 모르겠어요 (가족과 지내서 조용한 게 좋아요)', keyword: '저소음', match: ['저소음', '저소음적축', '무소음', '적축'], avoid: ['청축'], reason: '조용한 저소음' },
        ],
      },
      {
        id: 'size',
        exclusive: true,
        text: '숫자 키패드가 필요하세요?',
        hint: '숫자 키가 없는 텐키리스는 마우스를 움직일 공간이 넓어져요.',
        priority: 2,
        options: [
          { value: 'tkl', label: '아니요, 작은 텐키리스', keyword: '텐키리스', match: ['텐키리스', '87키', 'tkl', '75%', '75배열', '미니배열', '60%', '68키', '84키'], avoid: ['풀배열', '104키', '108키'], reason: '텐키리스' },
          { value: 'full', label: '네, 숫자키 있는 풀배열', keyword: '풀배열', match: ['풀배열', '104키', '108키', '106키'], avoid: ['텐키리스', '87키'], reason: '풀배열' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      wireless(1, false, false),
      budget(30_000, 80_000),
    ],
    guide: {
      title: '게이밍 키보드, 축과 크기를 먼저 정하세요',
      body: [
        '기계식은 축 색깔마다 소리와 느낌이 다릅니다. 청축은 시끄럽고 경쾌하고, 적축과 저소음적축은 조용합니다. 가족과 함께 지낸다면 적축이나 멤브레인이 무난합니다.',
        '요즘 FPS 게이머에게는 누르는 깊이를 조절할 수 있는 자석축(래피드 트리거) 키보드가 인기입니다. 책상이 좁다면 숫자 키가 없는 텐키리스를 고르세요.',
        '질문에 답하시면 취향과 예산에 맞는 키보드를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'gamingheadset',
    category: 'digital',
    name: '게이밍 헤드셋',
    tagline: '발소리까지 들리게',
    baseKeyword: '게이밍 헤드셋',
    mustInclude: ['헤드셋'],
    exclude: [...PARTS, ...USED, '이어패드', '이어쿠션', '쿠션', '거치대', '스탠드', '케이블만', '커버', '헤드밴드만'],
    questions: [
      wireless(3, true),
      {
        id: 'sound',
        text: '게임 소리에서 중요한 점은요?',
        priority: 2,
        options: [
          { value: 'surround', label: '방향이 잘 들리는 7.1 서라운드', keyword: '7.1', match: ['7.1', '서라운드', '입체음향', '공간음향'], reason: '7.1 서라운드' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'mic',
        text: '친구와 음성 채팅을 자주 하세요?',
        hint: '게임하면서 이야기를 많이 하면 마이크 품질이 중요해요.',
        priority: 1,
        options: [
          { value: 'mic', label: '네, 마이크가 깨끗했으면', keyword: '노이즈캔슬링', match: ['노이즈캔슬링', '노이즈 캔슬링', '노이즈', '탈착식 마이크', 'enc'], reason: '노이즈 캔슬링 마이크' },
          { value: 'any', label: '거의 안 해요' },
        ],
      },
      budget(30_000, 70_000),
    ],
    guide: {
      title: '게이밍 헤드셋, 오래 써도 편한 것으로',
      body: [
        '게이밍 헤드셋은 몇 시간씩 쓰기 때문에 무게와 귀 쿠션이 중요합니다. 무선은 자유롭지만 무게가 조금 더 나갑니다.',
        '총 쏘는 게임에서는 적의 위치를 듣기 좋은 7.1 서라운드 제품을, 친구와 음성 채팅을 자주 한다면 노이즈 캔슬링 마이크가 있는 제품을 고르세요.',
        '질문에 답하시면 게임 스타일과 예산에 맞는 헤드셋을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'monitor',
    category: 'digital',
    name: '모니터',
    tagline: '하루 종일 보는 화면이니까',
    baseKeyword: '모니터',
    mustInclude: ['모니터'],
    exclude: [...PARTS, '모니터암', '받침대', '받침', '거치대', '선반', '스탠드만', '케이블', '젠더', '모니터등', '라이트바', '가림막', '후드', '베이비', '아기', '홈캠', '카메라', '혈압', '인바디'],
    questions: [
      conditionQuestion(),
      {
        id: 'use',
        exclusive: true,
        text: '주로 무엇을 하실 건가요?',
        priority: 3,
        options: [
          { value: 'game', label: '게임 (화면이 부드러운 고주사율)', keyword: '게이밍 165Hz', match: ['144hz', '165hz', '180hz', '200hz', '240hz', '게이밍'], reason: '고주사율 게이밍' },
          { value: 'office', label: '업무 · 공부 · 영상', keyword: 'IPS', match: ['ips', '사무용', '업무용', '75hz', '100hz', '120hz', '아이케어'], reason: '업무·영상용' },
          { value: 'sharp', label: '사진 · 영상 편집 (선명한 고해상도)', keyword: '4K', match: ['4k', 'uhd', 'qhd', 'wqhd', '3840'], reason: '고해상도' },
        ],
      },
      {
        id: 'size',
        exclusive: true,
        text: '크기는 어느 정도가 좋으세요?',
        priority: 2,
        options: [
          { value: '24', label: '24인치 (책상이 좁아요)', keyword: '24인치', match: ['24인치', '23.8', '24형', '60cm', '61cm'], avoid: ['27인치', '32인치'], reason: '24인치' },
          { value: '27', label: '27인치 (가장 무난)', keyword: '27인치', match: ['27인치', '27형', '68cm', '68.6'], avoid: ['24인치', '32인치'], reason: '27인치' },
          { value: '32', label: '32인치 이상 (크게)', keyword: '32인치', match: ['32인치', '34인치', '32형', '80cm', '81cm', '86cm'], avoid: ['24인치', '27인치'], reason: '32인치 이상' },
        ],
      },
      {
        id: 'stand',
        text: '높이나 각도를 바꿀 수 있어야 하나요?',
        hint: '오래 앉아 있다면 화면을 눈높이에 맞출 수 있어야 목과 어깨가 덜 아파요.',
        priority: 1,
        options: [
          { value: 'pivot', label: '네, 높이 · 회전 조절', keyword: '피벗', match: ['피벗', '높낮이', '스위블', '엘더블'], reason: '높이·회전 조절' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      budget(120_000, 250_000),
    ],
    guide: {
      title: '모니터, 용도와 책상 크기로',
      body: [
        '게임용이라면 화면이 부드럽게 움직이는 144Hz 이상 고주사율 제품을, 업무와 영상 위주라면 색이 고른 IPS 패널을, 사진·영상 편집이라면 4K처럼 해상도가 높은 제품을 고르세요.',
        '책상 깊이가 60cm 안팎이라면 24~27인치가 눈과 목이 편합니다. 오래 앉아 있다면 높이 조절이 되는 스탠드가 자세에 도움이 됩니다.',
        '질문에 답하시면 용도와 공간에 맞는 모니터를 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'tablet',
    category: 'digital',
    name: '태블릿',
    tagline: '인강, 필기, 영상까지 한 대로',
    baseKeyword: '태블릿',
    mustInclude: ['태블릿', '아이패드', 'ipad', '갤럭시탭', '패드'],
    exclude: [...PARTS, '케이스', '거치대', '펜촉', '펜만', '키보드케이스', '충전기', '액정', 'lcd', '어린이', '키즈', '유아', '판타블렛', '펜타블렛', '와콤', '드로잉패드', '마우스패드', '패드만', '쿨링패드'],
    questions: [
      conditionQuestion(),
      {
        id: 'brand',
        exclusive: true,
        text: '어떤 태블릿을 생각하세요?',
        hint: '아이폰을 쓰면 아이패드, 갤럭시폰을 쓰면 갤럭시탭이 사진·메모 연동이 편해요.',
        priority: 3,
        options: [
          { value: 'ipad', label: '아이패드', keyword: '아이패드', match: ['아이패드', 'ipad'], need: ['아이패드', 'ipad'], solo: true, reason: '아이패드' },
          { value: 'galaxy', label: '갤럭시탭', keyword: '갤럭시탭', match: ['갤럭시탭', '갤럭시 탭', 'galaxy tab'], need: ['갤럭시탭', '갤럭시 탭', 'galaxy tab'], solo: true, reason: '갤럭시탭' },
          { value: 'value', label: '값이 저렴한 가성비 (샤오미 · 레노버)', keyword: '가성비', match: ['샤오미', '레드미', '레노버', '샤오신', '가성비'], reason: '가성비 태블릿' },
        ],
      },
      {
        id: 'use',
        text: '주로 무엇을 하실 건가요?',
        priority: 2,
        options: [
          { value: 'pen', label: '펜으로 필기 · 공부', keyword: '펜', match: ['펜슬', 's펜', '펜 포함', '필기', '펜'], reason: '펜 필기' },
          { value: 'video', label: '영상 · 인강 보기', keyword: '인강', match: ['인강', '동영상', '영상', '스피커'], reason: '영상·인강용' },
          { value: 'any', label: '두루두루' },
        ],
      },
      {
        id: 'size',
        exclusive: true,
        text: '화면 크기는요?',
        priority: 1,
        options: [
          { value: 'mid', label: '11인치 안팎 (들고 다니기 좋게)', keyword: '11인치', match: ['10.1', '10.4', '10.9', '11인치', '11형', '10.5', '10.6'], avoid: ['12.4', '12.9', '13인치', '14.6'], reason: '11인치 안팎' },
          { value: 'large', label: '12인치 이상 (크게)', keyword: '13인치', match: ['12.1', '12.4', '12.7', '12.9', '13인치', '13형', '14.6'], avoid: ['10.1', '10.9', '11인치', '8.7', '8.3'], reason: '12인치 이상 큰 화면' },
          { value: 'any', label: '상관없어요' },
        ],
      },
      {
        id: 'storage',
        text: '사진, 영상, 인강을 많이 저장하시나요?',
        hint: '태블릿은 나중에 저장 공간을 늘릴 수 없는 경우가 많아 처음에 정해야 해요.',
        priority: 1,
        options: [
          { value: 'big', label: '네, 넉넉했으면 해요', keyword: '256GB', match: ['256gb', '512gb', '256g', '1tb'], reason: '넉넉한 저장 공간' },
          { value: 'basic', label: '아니요, 기본이면 돼요' },
        ],
      },
      budget(300_000, 700_000),
    ],
    guide: {
      title: '태블릿, 쓰는 폰과 용도로 고르세요',
      body: [
        '태블릿은 지금 쓰는 휴대폰과 같은 쪽을 고르면 사진, 메모, 앱이 바로 이어져 편합니다. 영상과 인강 위주라면 가성비 태블릿으로도 충분합니다.',
        '필기를 많이 한다면 펜이 함께 들어 있는지(갤럭시탭은 대부분 포함, 아이패드는 따로 구매) 꼭 확인하세요. 들고 다니면 11인치 안팎이 가볍습니다.',
        '질문에 답하시면 쓰임새와 예산에 맞는 태블릿을 찾아 드립니다.',
      ],
    },
  },
  {
    slug: 'smartwatch',
    category: 'digital',
    name: '스마트워치',
    tagline: '손목 위의 건강 비서',
    baseKeyword: '스마트워치',
    mustInclude: ['워치', '스마트밴드', '미밴드', '갤럭시핏', '갤럭시 핏'],
    // '케이스'는 넣지 않는다. 정품 애플워치·갤럭시워치 이름이 "알루미늄 케이스", "스테인리스 케이스"다
    // (2026-11-26 실제 응답 확인). 액세서리는 호환·보호·풀커버 같은 말로 걸러진다
    exclude: [...PARTS, '스트랩', '시계줄', '교체밴드', '밴드만', '케이스만', '풀커버', '액정', '충전기', '충전독', '거치대', '키즈', '어린이', '유아', '보호', '강화유리'],
    questions: [
      conditionQuestion(),
      {
        id: 'phone',
        exclusive: true,
        text: '어떤 스마트워치를 찾으세요?',
        hint: '애플워치는 아이폰에서만, 갤럭시워치는 안드로이드폰에서 제대로 쓸 수 있어요. 러닝·등산을 많이 한다면 운동 특화 워치가 배터리와 GPS가 낫습니다.',
        priority: 3,
        options: [
          { value: 'iphone', label: '아이폰 → 애플워치', keyword: '애플워치', match: ['애플워치', '애플 워치', 'apple watch'], need: ['애플워치', '애플 워치', 'apple watch'], solo: true, reason: '애플워치' },
          { value: 'galaxy', label: '갤럭시폰 → 갤럭시워치', keyword: '갤럭시워치', match: ['갤럭시워치', '갤럭시 워치', 'galaxy watch'], need: ['갤럭시워치', '갤럭시 워치', 'galaxy watch', '갤럭시핏', '갤럭시 핏'], solo: true, reason: '갤럭시워치' },
          {
            value: 'sport',
            label: '운동 특화 (가민 · 순토 · 폴라)',
            keyword: '가민',
            match: ['가민', 'garmin', '순토', 'suunto', '폴라', 'polar', '어메이즈핏', 'amazfit', '코로스', 'coros'],
            need: ['가민', 'garmin', '순토', 'suunto', '폴라', 'polar', '어메이즈핏', 'amazfit', '코로스', 'coros'],
            solo: true,
            reason: '운동 특화 워치',
          },
          { value: 'band', label: '가볍고 저렴한 스마트밴드', keyword: '스마트밴드', match: ['스마트밴드', '미밴드', '갤럭시핏', '갤럭시 핏'], need: ['스마트밴드', '미밴드', '갤럭시핏', '갤럭시 핏', '스마트 밴드'], solo: true, reason: '가벼운 스마트밴드' },
        ],
      },
      {
        id: 'use',
        text: '주로 어디에 쓰실 건가요?',
        hint: '가장 자주 쓸 기능 하나를 골라 주세요. 그 기능이 좋은 제품부터 보여 드려요.',
        priority: 2,
        options: [
          { value: 'health', label: '수면 · 심박 같은 건강 관리', keyword: '건강', match: ['수면', '심박', '혈중산소', '건강', '스트레스'], reason: '건강 관리' },
          { value: 'sport', label: '운동 · 러닝 기록', keyword: 'GPS', match: ['gps', '운동', '러닝', '스포츠', '아웃도어'], reason: '운동·러닝' },
          { value: 'any', label: '알림 확인 정도' },
        ],
      },
      {
        id: 'call',
        text: '휴대폰 없이도 통화가 돼야 하나요?',
        priority: 1,
        options: [
          { value: 'lte', label: '네, 워치만으로 통화 (LTE)', keyword: 'LTE', match: ['lte', '셀룰러', 'esim'], reason: 'LTE 단독 통화' },
          { value: 'any', label: '아니요, 블루투스면 돼요' },
        ],
      },
      // 실제 재고 기준 (2026-11-27): 애플워치는 35만 원부터, 갤럭시워치는 11만 원부터 시작한다
      hideBudget(budget(200_000, 450_000), {
        low: ['iphone', 'galaxy'], // 20만 원 이하 애플워치·갤럭시워치는 없다
        mid: ['band'], // 20만 원 넘는 스마트밴드는 없다
        high: ['sport', 'band'], // 45만 원 넘는 운동 워치·스마트밴드는 없다
      }),
    ],
    guide: {
      title: '스마트워치, 쓰는 휴대폰이 먼저입니다',
      body: [
        '스마트워치는 휴대폰과 짝을 이뤄야 제 기능을 합니다. 아이폰이면 애플워치, 갤럭시폰이면 갤럭시워치를 고르세요. 알림과 걸음 수 정도면 가벼운 스마트밴드로 충분합니다.',
        '러닝을 한다면 GPS가 들어간 제품을, 휴대폰 없이 통화하려면 LTE(셀룰러) 모델을 고르세요. LTE 모델은 통신사 요금이 따로 듭니다.',
        '질문에 답하시면 휴대폰과 쓰임새에 맞는 스마트워치를 찾아 드립니다.',
      ],
    },
  },
];
