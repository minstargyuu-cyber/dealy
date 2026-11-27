# 질문형 쿠팡 상품 추천 사이트

질문 몇 가지에 답하면 쿠팡 파트너스 API로 상품을 찾아 추천합니다.

## 내 컴퓨터에서 보기

폴더 맨 위의 **`1.실행.bat`** 을 더블클릭하면 사이트가 켜지고 브라우저가 열립니다.
검은 창을 닫으면 사이트와 쿠팡 자동 갱신이 함께 꺼집니다.

직접 명령으로 켜려면:

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다.

## 쿠팡 키 연결

1. `.env.example` 파일을 복사해 `.env.local` 로 이름을 바꿉니다.
2. `COUPANG_ACCESS_KEY`, `COUPANG_SECRET_KEY` 에 쿠팡 파트너스 Open API 키를 넣습니다.
3. 서버를 껐다 다시 켭니다.

키가 비어 있으면 화면 확인용 예시 상품이 표시됩니다. `.env.local` 은 외부에 공유하지 마세요.

## 쿠팡 상품 미리 받아두기 (중요)

쿠팡 검색 API는 **시간당 사용 횟수가 정해져 있고, 초과가 3회 쌓이면 파트너스 이용이 제한됩니다.**
그래서 방문자가 올 때마다 쿠팡을 부르지 않고, 정해 둔 검색어를 한도 안에서 미리 받아 `data/coupang-snapshot.json` 에 저장합니다. 화면은 이 파일만 읽습니다.

- 받아 두는 목록 (`lib/coupang/keywords.ts`)
  1. 쿠팡 카테고리 베스트 6개 (뷰티·식품·주방·생활·가전디지털·건강식품, 한 번에 100개씩, 하루 한 번)
  2. 골드박스 오늘의 특가 (매일 오전 7시 30분 이후 한 번, 첫 화면과 `/deals`)
  3. 검증 상품 이름, 품목 기본 검색어, "답 하나 + 품목" 검색어 (한 번에 10개씩)
- 결과 화면은 검색 결과와 카테고리 베스트를 합쳐, 품목 조건에 맞는 것만 골라 순위를 매깁니다. 베스트 상품은 같은 조건이면 먼저 보입니다.
- 결과 화면은 답에 해당하는 저장본 여러 개를 합쳐서 고릅니다.
- 서버가 켜져 있으면 한 시간마다 자동으로 몇 개씩 받습니다 (기본: 한 시간 최대 5회). 아직 없는 것 → 중요한 것 → 오래된 것 순서입니다.
- 쿠팡이 한도 초과를 알려 오면 알려 준 시각까지 저장본에 기록해 두고 부르지 않습니다.
- 직접 검색(`/search`)은 저장해 둔 상품 안에서 찾습니다.
- 받는 횟수는 `.env.local` 의 `COUPANG_CALLS_PER_RUN`, `COUPANG_CALLS_PER_HOUR` 로 바꿉니다. 쿠팡 한도를 확인한 뒤에만 올리세요.

지금 바로 한 번 받고 싶으면 서버를 켠 상태에서 http://localhost:3000/api/refresh 를 엽니다. 한도는 똑같이 지켜집니다.

## 자주 바꾸는 곳

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 사이트 이름, 고지 문구 | `lib/site.ts` |
| 스킨케어 품목의 질문·검색어·제외 단어 | `lib/quiz/items/beauty.ts` |
| 주방·가전 품목의 질문·검색어·제외 단어 | `lib/quiz/items/home.ts`, `home2.ts` (방향제·디퓨저 포함) |
| 선물(부모님·친구·연인·배우자) 질문·검색어·제외 단어 | `lib/quiz/items/gift.ts` |
| 영양제(유산균·콜라겐·종합비타민) 질문·검색어 | `lib/quiz/items/health.ts` |
| 노트북·게이밍(노트북·마우스·키보드·헤드셋·모니터) 질문·검색어 | `lib/quiz/items/digital.ts` |
| 고민 해결 (고민별 제품 순서와 설명) | `lib/concerns.ts` |
| 첫 화면 바로가기 10칸, AI 맞춤 추천 카드 4개 | `lib/home/data.ts` |
| AI 맞춤 추천 카테고리 페이지 (`/ai`) | `app/ai/page.tsx` |
| 문구 규칙 (톤앤매너) | `docs/design/tone-and-manner.md` |
| 미리 확인해 둔 상품과 설득 문구 | `lib/picks/` 의 `suncream.ts`, `serum.ts`, `cream.ts`, `cleanser.ts`, `airfryer.ts` |
| 색과 글꼴 | `app/globals.css` 맨 위 |
| 미리 받아 둘 쿠팡 검색어 | `lib/coupang/keywords.ts` |
| 쿠팡 호출 횟수 (기본 한 시간 5회) | `.env.local` 의 `COUPANG_CALLS_PER_HOUR` |

## 확인

```bash
npm test
npm run build
```

## 배포 (Vercel)

1. 이 폴더를 GitHub 저장소에 올립니다.
2. vercel.com 에서 저장소를 불러옵니다.
3. 환경 변수에 `COUPANG_ACCESS_KEY`, `COUPANG_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`(실제 주소)을 넣고 배포합니다.

참고: Vercel은 서버에 파일을 쓸 수 없어서 `data/coupang-snapshot.json` 갱신이 그대로는 동작하지 않습니다. 배포할 때 저장본을 외부 저장소(Vercel KV, Blob 등)로 옮기고, 한 시간마다 `/api/refresh` 를 부르도록 Vercel Cron 을 설정해야 합니다 (`CRON_SECRET` 필요).
