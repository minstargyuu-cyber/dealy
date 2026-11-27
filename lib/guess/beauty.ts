/**
 * 화장품 맞히기 게임의 정답표.
 * 제품마다 "확실히 그렇다(yes)"와 "경우에 따라 다르다(maybe)" 특징을 적는다.
 * 적지 않은 특징은 "아니다"로 본다.
 */

export const QUESTIONS = {
  face: '얼굴에 쓰는 건가요?',
  eye: '눈가나 눈 주변에 쓰는 건가요?',
  lip: '입술에 쓰는 건가요?',
  hair: '머리카락에 쓰는 건가요?',
  scalp: '두피 관리와 관련이 있나요?',
  body: '몸(목 아래)에 쓰는 건가요?',
  hand: '손에 쓰는 건가요?',
  foot: '발에 쓰는 건가요?',
  nail: '손톱이나 발톱에 쓰는 건가요?',
  lash: '속눈썹에 쓰는 건가요?',
  brow: '눈썹에 쓰는 건가요?',
  cheek: '볼(뺨)에 쓰는 건가요?',
  skincare: '피부를 가꾸고 관리하는 제품인가요?',
  makeup: '꾸미기 위한 메이크업 제품인가요?',
  cleansing: '씻거나 닦아서 깨끗하게 하는 용도인가요?',
  remover: '화장이나 매니큐어를 지우는 용도인가요?',
  sun: '자외선을 막아 주나요?',
  scent: '좋은 향기를 내는 게 주된 목적인가요?',
  tool: '바르는 내용물이 아니라 도구나 기기인가요?',
  electric: '전기나 건전지를 쓰나요?',
  men: '주로 남성이 쓰는 건가요?',
  liquid: '물처럼 묽은 액체인가요?',
  creamy: '크림이나 로션처럼 부드럽고 되직한 제형인가요?',
  oil: '오일(기름) 제형인가요?',
  gel: '젤 제형인가요?',
  solid: '단단한 고체이거나 스틱 형태인가요?',
  powder: '가루 형태인가요?',
  sheet: '시트나 스티커처럼 붙이는 건가요?',
  spray: '뿌려서 쓰는 건가요?',
  foam: '거품이 나나요?',
  rinse: '쓰고 나서 물로 씻어내나요?',
  daily: '거의 매일 쓰는 건가요?',
  night: '주로 자기 전에 쓰나요?',
  special: '가끔 특별히 관리할 때 쓰는 건가요?',
  color: '바르면 색이 입혀지나요?',
  cover: '잡티나 결점을 가려 주나요?',
  moisturize: '촉촉하게 보습하는 게 주된 역할인가요?',
  exfoliate: '각질을 없애 주나요?',
  applicator: '솔이나 브러시가 달려 있나요?',
  pencil: '연필이나 펜처럼 생겼나요?',
  compact: '거울이 달린 납작한 케이스에 들어 있나요?',
  firststep: '세안 후 가장 먼저 쓰는 건가요?',
  concentrated: '적은 양만 쓰는 고농축 제품인가요?',
  bath: '샤워하거나 목욕할 때 쓰나요?',
  styling: '머리 모양을 만드는 데 쓰나요?',
  heat: '뜨거운 열이 나나요?',
  wind: '바람이 나오나요?',
  disposable: '한 번 쓰고 버리나요?',
  shine: '반짝임이나 윤기를 더해 주나요?',
  shave: '면도와 관련이 있나요?',
  hairremove: '털을 없애는 용도인가요?',
  peel: '굳힌 뒤에 떼어 내나요?',
  base: '메이크업의 바탕(첫 단계)에 쓰나요?',
  finish: '메이크업 마지막에 고정하거나 마무리하는 용도인가요?',
  wipe: '닦아 내는 방식으로 쓰나요?',
  massage: '문지르거나 마사지하듯 쓰나요?',
  odor: '땀 냄새를 막아 주나요?',
  soak: '욕조 물에 풀어서 쓰나요?',
  jar: '단지 모양 통에서 떠서 쓰나요?',
  tube: '튜브를 짜서 쓰나요?',
  dropper: '스포이드로 덜어 쓰나요?',
  partial: '얼굴 전체가 아니라 일부분에만 쓰나요?',
  contour: '얼굴 윤곽을 또렷하게 잡아 주나요?',
} as const;

export type Tag = keyof typeof QUESTIONS;

export type GuessProduct = {
  id: string;
  name: string;
  group: string;
  yes: Tag[];
  maybe: Tag[];
  /** 쿠팡 검색어 (없으면 name) */
  kw?: string;
  /** 이어서 할 수 있는 맞춤 추천 질문 */
  quiz?: string;
  /** 쿠팡 상품명에 있으면 제외할 단어 */
  not?: string[];
};

type Extra = Pick<GuessProduct, 'kw' | 'quiz' | 'not'>;

const tags = (s: string) => (s.trim() ? (s.trim().split(/\s+/) as Tag[]) : []);
const p = (id: string, name: string, group: string, yes: string, maybe = '', extra: Extra = {}): GuessProduct => ({
  id,
  name,
  group,
  yes: tags(yes),
  maybe: tags(maybe),
  ...extra,
});

const G = {
  skin: '기초 스킨케어',
  cleanse: '클렌징',
  sun: '선케어',
  pack: '마스크 · 팩',
  base: '베이스 메이크업',
  point: '색조 메이크업',
  hair: '헤어',
  body: '바디',
  nail: '네일',
  scent: '향수',
  tool: '뷰티 도구 · 기기',
  men: '남성',
};

export const BEAUTY_PRODUCTS: GuessProduct[] = [
  // 기초 스킨케어
  p('toner', '토너', G.skin, 'face skincare liquid daily firststep', 'moisturize wipe', { not: ['패드'] }),
  p('essence', '에센스', G.skin, 'face skincare liquid daily', 'moisturize', { not: ['헤어', '선'] }),
  p('serum', '세럼', G.skin, 'face skincare concentrated daily', 'liquid gel dropper moisturize', { quiz: 'serum' }),
  p('ampoule', '앰플', G.skin, 'face skincare concentrated dropper special', 'liquid daily', { not: ['헤어', '두피'] }),
  p('lotion', '로션', G.skin, 'face skincare creamy daily moisturize', 'liquid body', { kw: '페이스 로션', not: ['바디', '핸드'] }),
  p('cream', '크림', G.skin, 'face skincare creamy daily moisturize jar', 'night', { quiz: 'cream' }),
  p('eyecream', '아이크림', G.skin, 'face eye skincare creamy concentrated partial daily', 'jar tube moisturize'),
  p('mist', '미스트', G.skin, 'face skincare liquid spray', 'moisturize daily', { kw: '페이스 미스트', not: ['바디', '헤어'] }),
  p('faceoil', '페이스 오일', G.skin, 'face skincare oil', 'concentrated dropper night moisturize daily'),
  p('tonerpad', '토너 패드', G.skin, 'face skincare wipe disposable daily', 'firststep exfoliate sheet'),

  // 클렌징
  p('cfoam', '클렌징 폼', G.cleanse, 'face cleansing foam rinse daily tube', 'creamy', { quiz: 'cleanser' }),
  p('coil', '클렌징 오일', G.cleanse, 'face cleansing oil rinse remover', 'daily liquid massage', { quiz: 'cleanser' }),
  p('cwater', '클렌징 워터', G.cleanse, 'face cleansing liquid wipe remover', 'daily', { quiz: 'cleanser' }),
  p('cbalm', '클렌징 밤', G.cleanse, 'face cleansing jar rinse remover', 'solid oil massage creamy', { quiz: 'cleanser' }),
  p('cgel', '클렌징 젤', G.cleanse, 'face cleansing gel rinse', 'foam daily tube remover'),
  p('ctissue', '클렌징 티슈', G.cleanse, 'face cleansing wipe disposable remover'),
  p('lipeye', '립앤아이 리무버', G.cleanse, 'face eye lip cleansing liquid wipe remover partial', 'oil'),
  p('peelgel', '필링 젤', G.cleanse, 'face exfoliate gel rinse special', 'cleansing skincare tube massage'),
  p('fscrub', '페이스 스크럽', G.cleanse, 'face exfoliate rinse special massage', 'cleansing creamy tube skincare', { not: ['바디'] }),

  // 선케어
  p('suncream', '선크림', G.sun, 'face sun creamy daily tube', 'skincare body', { quiz: 'suncream' }),
  p('sunstick', '선스틱', G.sun, 'face sun solid', 'daily body'),
  p('suncushion', '선쿠션', G.sun, 'face sun compact', 'color cover makeup daily'),
  p('sunspray', '선스프레이', G.sun, 'sun spray body', 'face liquid'),

  // 마스크 · 팩
  p('sheetmask', '시트 마스크', G.pack, 'face skincare sheet disposable special moisturize', 'night', { kw: '마스크팩' }),
  p('washoff', '워시오프 팩', G.pack, 'face skincare special rinse', 'jar creamy exfoliate tube'),
  p('sleeping', '슬리핑 팩', G.pack, 'face skincare night moisturize', 'jar creamy special'),
  p('peeloff', '필오프 팩', G.pack, 'face skincare special peel', 'gel tube'),
  p('nosepack', '코팩', G.pack, 'face sheet peel disposable special partial', 'exfoliate skincare'),
  p('eyepatch', '아이 패치', G.pack, 'face eye skincare sheet disposable partial', 'special moisturize'),
  p('modeling', '모델링 팩', G.pack, 'face skincare special peel powder'),

  // 베이스 메이크업
  p('foundation', '파운데이션', G.base, 'face makeup color cover base', 'liquid creamy daily'),
  p('cushion', '쿠션', G.base, 'face makeup color cover base compact', 'sun daily', { kw: '쿠션 파운데이션', not: ['선쿠션'] }),
  p('bbcc', 'BB · CC크림', G.base, 'face makeup color cover base creamy tube', 'sun skincare daily', { kw: '비비크림' }),
  p('primer', '프라이머', G.base, 'face makeup base', 'cover creamy gel tube'),
  p('concealer', '컨실러', G.base, 'face makeup color cover partial', 'eye solid applicator pencil'),
  p('powder', '루스 파우더', G.base, 'face makeup powder finish', 'color cover'),
  p('pact', '파우더 팩트', G.base, 'face makeup finish compact', 'powder color cover'),
  p('toneup', '톤업 크림', G.base, 'face base creamy tube color', 'makeup skincare sun daily', { not: ['선크림'] }),
  p('fixer', '메이크업 픽서', G.base, 'face makeup spray finish liquid'),

  // 색조 메이크업
  p('lipstick', '립스틱', G.point, 'lip makeup color solid partial', 'shine'),
  p('tint', '립 틴트', G.point, 'lip makeup color liquid partial', 'applicator'),
  p('gloss', '립글로스', G.point, 'lip makeup shine applicator partial', 'color liquid'),
  p('lipbalm', '립밤', G.point, 'lip skincare moisturize solid partial daily', 'color tube jar'),
  p('eyeshadow', '아이섀도', G.point, 'eye makeup color partial', 'powder compact shine'),
  p('eyeliner', '아이라이너', G.point, 'eye makeup color pencil partial', 'liquid applicator'),
  p('mascara', '마스카라', G.point, 'eye lash makeup color applicator partial'),
  p('eyebrow', '아이브로우', G.point, 'brow makeup color pencil partial', 'applicator powder'),
  p('blusher', '블러셔', G.point, 'cheek makeup color partial', 'powder compact'),
  p('highlighter', '하이라이터', G.point, 'makeup shine partial', 'cheek powder compact color contour'),
  p('shading', '쉐딩', G.point, 'makeup color contour partial', 'powder compact cheek'),

  // 헤어
  p('shampoo', '샴푸', G.hair, 'hair cleansing foam rinse bath daily', 'liquid', { not: ['탈모'] }),
  p('conditioner', '린스 · 컨디셔너', G.hair, 'hair rinse bath creamy daily', '', { kw: '헤어 컨디셔너' }),
  p('treatment', '헤어 트리트먼트', G.hair, 'hair rinse bath creamy tube', 'special daily concentrated'),
  p('hairessence', '헤어 에센스 · 오일', G.hair, 'hair shine', 'oil concentrated daily liquid', { kw: '헤어 에센스' }),
  p('hairpack', '헤어 팩', G.hair, 'hair rinse bath creamy jar special'),
  p('hairdye', '염색약', G.hair, 'hair color special rinse', 'creamy tube'),
  p('hairspray', '헤어 스프레이', G.hair, 'hair spray styling'),
  p('wax', '헤어 왁스', G.hair, 'hair styling jar', 'solid creamy men'),
  p('lossshampoo', '탈모 샴푸', G.hair, 'hair scalp cleansing foam rinse bath daily', '', { kw: '두피 볼륨 샴푸' }),
  p('scalptonic', '두피 토닉', G.hair, 'hair scalp liquid', 'spray daily massage'),

  // 바디
  p('bodywash', '바디워시', G.body, 'body cleansing foam rinse bath daily', 'liquid'),
  p('bodylotion', '바디로션', G.body, 'body skincare creamy moisturize', 'daily'),
  p('bodyoil', '바디오일', G.body, 'body skincare oil moisturize', 'massage'),
  p('bodyscrub', '바디 스크럽', G.body, 'body exfoliate rinse bath special massage', 'jar'),
  p('handcream', '핸드크림', G.body, 'hand skincare creamy moisturize tube', 'daily partial'),
  p('footcream', '풋크림', G.body, 'foot skincare creamy moisturize tube', 'exfoliate night partial'),
  p('deodorant', '데오드란트', G.body, 'body odor', 'spray solid daily partial'),
  p('hairremoval', '제모 크림', G.body, 'body hairremove creamy rinse special', 'tube'),
  p('bathbomb', '입욕제', G.body, 'body bath soak', 'solid powder scent special'),

  // 네일
  p('polish', '매니큐어', G.nail, 'nail makeup color applicator liquid partial'),
  p('gelnail', '젤 네일', G.nail, 'nail makeup color applicator gel', 'electric special'),
  p('nailremover', '네일 리무버', G.nail, 'nail remover liquid wipe', 'cleansing'),
  p('nailsticker', '네일 스티커', G.nail, 'nail makeup color sheet', 'disposable'),
  p('cuticleoil', '큐티클 오일', G.nail, 'nail skincare oil moisturize', 'applicator dropper hand'),

  // 향수
  p('perfume', '향수', G.scent, 'scent spray liquid concentrated', 'body daily', { not: ['고체', '차량', '섬유'] }),
  p('bodymist', '바디 미스트', G.scent, 'scent spray liquid body', 'moisturize'),
  p('solidperfume', '고체 향수', G.scent, 'scent solid', 'partial jar'),

  // 뷰티 도구 · 기기
  p('puff', '메이크업 퍼프', G.tool, 'tool face', 'makeup base compact'),
  p('brush', '메이크업 브러시', G.tool, 'tool face applicator', 'makeup'),
  p('curler', '뷰러', G.tool, 'tool eye lash', 'makeup'),
  p('cottonpad', '화장솜', G.tool, 'tool face wipe disposable', 'skincare'),
  p('falselash', '인조 속눈썹', G.tool, 'tool eye lash disposable sheet', 'makeup'),
  p('iron', '고데기', G.tool, 'tool hair electric heat styling'),
  p('dryer', '헤어 드라이기', G.tool, 'tool hair electric heat wind daily', 'styling'),
  p('guasha', '괄사', G.tool, 'tool face massage solid', 'body skincare'),
  p('ledmask', 'LED 마스크', G.tool, 'tool face electric skincare', 'special daily'),
  p('cdevice', '클렌징 기기', G.tool, 'tool face electric cleansing', 'massage daily', { kw: '진동 클렌저' }),

  // 남성
  p('razor', '면도기', G.men, 'tool shave hairremove', 'men electric face body daily'),
  p('shavingfoam', '쉐이빙 폼', G.men, 'shave foam face rinse', 'men'),
  p('aftershave', '애프터쉐이브', G.men, 'shave face skincare liquid', 'men scent'),
  p('menallinone', '남성 올인원', G.men, 'face skincare men creamy daily moisturize', '', { kw: '남성 올인원 로션' }),
];

export const BEAUTY_GROUPS: string[] = Object.values(G);

export function getGuessProduct(id: string): GuessProduct | undefined {
  return BEAUTY_PRODUCTS.find((x) => x.id === id);
}
