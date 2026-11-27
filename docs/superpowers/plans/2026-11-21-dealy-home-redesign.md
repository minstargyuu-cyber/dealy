# DEALY. 홈 리디자인 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Figma 시안(오늘의집 스타일) 첫 화면, 새 `/ai` 카테고리 페이지, 방향제·디퓨저 질문지, 게임용 마우스 고민 카드를 실제 쿠팡 저장본 데이터로 구현한다.

**Architecture:** 데이터 선택(대표 사진, 카운트다운 시각, 홈 카드 목록)은 `lib/home/`의 순수 함수로 두고 Vitest로 검증한다. 화면은 서버 컴포넌트(`app/page.tsx`, `app/ai/page.tsx`)가 그 함수만 부르고, 카운트다운만 클라이언트 컴포넌트다. 스타일은 기존 `app/globals.css`의 토큰 값을 새 디자인 토큰으로 바꾸고 홈 전용 클래스를 추가한다.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Vitest. 저장소는 git이 아니므로 커밋 단계 없음.

**Spec:** `docs/superpowers/specs/2026-11-21-dealy-home-redesign-design.md`, 문구는 `docs/design/tone-and-manner.md`

## Global Constraints

- 색: 흰 `#FFFFFF`, 구역 `#F6F7F9`, 오렌지 `#FF5A2C`/`#E8461A`, 특가 빨강 `#F0353D`, 글자 `#16181D`/`#5F6672`/`#9AA1AC`, 선 `#E9ECEF`, 오렌지 옅은 배경 `#FFF1EA`
- 글꼴: Noto Sans KR(400/500/700), 로고만 Inter 900. 명조체 제거
- 모서리: 큰 블록 24~28px, 카드 14~18px, 배지 6px
- 용어: AI 맞춤 추천 / AI 맞춤 찾기 / AI 추천 시작하기 / 오늘의 특가 / 오늘의 득템 찬스(배너 옆 카드 배지만) / 골드박스 / 고민 해결 / 지금 가장 많이 찾는 상품. `AI` 대문자, 브랜드 `DEALY.`
- 금지 표현: 최저가, 최대 할인, 효능 단정
- 상품 사진은 쿠팡 저장본의 실제 이미지만. 없으면 점선 칸
- 쿠팡을 새로 부르지 않는다(저장본만 읽는다). `.env.local`은 읽지 않는다
- 폰 375px에서 가로 스크롤 없음

## Review Focus

1. 저장본이 비어 있거나 특정 목록이 없을 때 — 홈의 각 구역은 숨겨지고 페이지는 200으로 뜬다 (Task 2, Task 6 테스트)
2. 한국 시각 07:30 직전·직후의 카운트다운 — 07:29:59면 1초 남음, 07:30:00이면 다음 날 07:30까지 (Task 2 테스트)
3. 대표 사진 후보 상품에 이미지가 비어 있을 때 — 그다음 상품으로 넘어가고, 하나도 없으면 `null` (Task 2 테스트)
4. 방향제 질문지에 차량용 액세서리·리필 전용 같은 엉뚱한 상품 — exclude로 걸러진다 (Task 3 테스트)
5. 건강 카테고리 베스트에 식품이 섞이는 문제 — 건강·선물 베스트 후보에서 1024·1014·1012가 빠진다 (Task 1 테스트)

---

### Task 1: 잘못된 카테고리 베스트 번호 끄기

**Files:**
- Modify: `lib/coupang/keywords.ts` (`CATEGORY_BEST`)
- Test: `lib/coupang/refresh.test.ts`

**Interfaces:**
- Produces: `CATEGORY_BEST` = `{ beauty: [1010], home: [1016, 1013], gift: [1010], health: [], digital: [1016] }`; `BEST_CATEGORIES`는 그대로 두되 1012·1014·1024에 "(식품)", "(유아)", "(확인 필요)" 주석

- [ ] **Step 1: 실패하는 테스트** — `it('건강·선물 베스트 후보에 식품·유아 목록을 쓰지 않는다')`: `expect(CATEGORY_BEST.health).toEqual([])`, `expect(CATEGORY_BEST.gift).not.toContain(1012)`, `not.toContain(1014)`, `not.toContain(1024)`, 그리고 `seedKeywords()`에 `best:1012`/`best:1014`/`best:1024`가 없다
- [ ] **Step 2:** `npx vitest run lib/coupang/refresh.test.ts` → FAIL
- [ ] **Step 3:** 맵 수정
- [ ] **Step 4:** 같은 명령 → PASS, 전체 `npx vitest run` PASS

### Task 2: 홈 데이터 함수 (`lib/home/`)

**Files:**
- Create: `lib/home/data.ts`, `lib/home/data.test.ts`

**Interfaces:**
- Consumes: `readSnapshot`, `bestKey`, `GOLDBOX_KEY`, `trendingList`, `preorderList`, `goldboxList` (`lib/coupang/snapshot.ts`, `keys.ts`)
- Produces:
  - `nextGoldboxChange(now: number): number` — 다음 한국 시각 07:30의 ms
  - `pickPhoto(keys: string[], file?: string): Product | null` — 저장본에서 keys 순서대로 목록을 보고 `image`와 `url`이 있는 첫 상품
  - `SHORTCUTS: Shortcut[]` — `{ label, href, kind: 'photo' | 'icon', photoKeys?: string[], icon?: IconName, tone?: 'brand' }` 10개, 순서·문구는 스펙 4번
  - `AI_PICKS: AiPick[]` — `{ label, sub, href, photoKeys }` 4개: 노트북·컴퓨터(`/digital`, ['노트북','best:1016']), 선물(`/gift`, ['선물세트','best:1010']), 스킨케어·화장품(`/beauty`, ['best:1010']), 방향제·디퓨저(`/quiz/diffuser`, ['디퓨저'])
  - `IconName = 'zap'|'quiz'|'heart'|'pill'|'search'|'clock'|'shield'|'bulb'|'refresh'|'chevron'|'menu'`

- [ ] **Step 1: 실패하는 테스트**
  - `nextGoldboxChange`: KST 2026-11-21 07:29:59 → 1초 뒤; 07:30:00 → 24시간 뒤; 23:00 → 다음 날 07:30
  - `pickPhoto`: 임시 저장본에서 첫 상품 image가 빈 문자열이면 두 번째 상품, 모든 키가 없으면 `null`
  - `SHORTCUTS.length === 10`, 라벨 순서 `['오늘의 특가','AI 추천','선물','노트북','게이밍','스킨케어','영양제','주방가전','생활가전','고민 해결']`, `AI 추천`과 `고민 해결`은 `kind: 'icon'`
  - `AI_PICKS.map(p => p.label)` = `['노트북·컴퓨터','선물','스킨케어·화장품','방향제·디퓨저']`, 모든 href가 실제 경로(카테고리 키 또는 `getItem` 존재)
- [ ] **Step 2:** `npx vitest run lib/home/data.test.ts` → FAIL
- [ ] **Step 3:** 구현 (`lastDailyKst`는 `lib/coupang/refresh.ts`의 것을 재사용해 `+ 24h`)
- [ ] **Step 4:** PASS

### Task 3: 방향제·디퓨저 질문지

**Files:**
- Modify: `lib/quiz/items/home2.ts` (품목 추가), `lib/quiz/tips.ts`, `lib/all.test.ts` (품목 수 36→37)

**Interfaces:**
- Produces: 품목 `slug: 'diffuser'`, `category: 'home'`, `name: '방향제 · 디퓨저'`, `baseKeyword: '디퓨저'`

- 질문 4개 + 예산(`budget(10_000, 30_000)`):
  - `space` (p3, exclusive) "어디에 두실 건가요?": 거실(keyword '대용량', match ['대용량','거실','500ml','300ml']) / 침실(keyword '침실', match ['침실','수면','릴렉스','라벤더']) / 욕실·화장실(keyword '화장실', match ['화장실','욕실','탈취']) / 차(keyword '차량용', match ['차량용','송풍구','차량'])
  - `scent` (p2) "어떤 향이 좋으세요?": 은은한 꽃 향 / 상큼한 시트러스 / 차분한 우디·머스크 / 상관없어요 — gift.ts의 match 목록 재사용
  - `form` (p1) "어떤 형태가 편하세요?": 리드 디퓨저(match ['디퓨저','리드']) / 캔들(['캔들','향초']) / 뿌리는 스프레이(['스프레이','룸스프레이','미스트']) / 상관없어요
- `mustInclude: ['디퓨저','방향제','캔들','향초','룸스프레이','차량용']`, `exclude: ['리필만','리필액만','스틱만','공병','빈병','샘플','증정','거치대','홀더만']`
- 새 reason마다 tips 추가 (테스트가 누락·미사용 tip을 잡는다)

- [ ] **Step 1: 실패하는 테스트** — `it('디퓨저: 차량용을 고르면 차량용 상품이 1순위, 리필 전용은 제외')`: 상품 `['프리미엄 차량용 송풍구 방향제', '리드 디퓨저 리필액만 500ml', '대용량 거실 디퓨저 500ml']`에 `{space:'car', scent:'any', form:'any', budget:'mid'}`로 `rankProducts(filterProducts(...))` → 첫 상품 이름에 '차량용', '리필액만'은 없음. 품목 수 37
- [ ] **Step 2:** `npx vitest run lib/all.test.ts` → FAIL
- [ ] **Step 3:** 품목·tips 추가
- [ ] **Step 4:** 전체 `npx vitest run` PASS

### Task 4: 게임용 마우스 고민 카드

**Files:**
- Modify: `lib/concerns.ts` (`gamer-gift` 항목 교체)

- `slug: 'gaming-mouse'`, `title: '게임용 마우스, 뭘 사야 할지 고민돼요'`, `short: '손 크기 → 무선·유선 → 무게'`
- steps 3개 (모두 `gamingmouse`): 무선 초경량(`conn:'wireless', weight:'light', game:'fps', hand:'any', budget:'mid'`) / 가성비 유선(`conn:'wired', weight:'any', game:'any', hand:'any', budget:'low'`) / 손이 작다면 소형(`conn:'any', weight:'light', game:'any', hand:'small', budget:'mid'`) — 값은 `digital.ts` 마우스 질문의 실제 option value에 맞출 것
- 기존 "모든 고민 단계가 유효한 답으로 풀린다" 테스트가 검증한다

- [ ] **Step 1:** 교체 후 `npx vitest run lib/all.test.ts` → PASS (값이 틀리면 이 테스트가 FAIL)

### Task 5: 디자인 토큰·레이아웃(헤더·탭·푸터)

**Files:**
- Modify: `app/globals.css`, `app/layout.tsx`
- Create: `components/Icon.tsx` (`Icon({ name: IconName, size?: number, className?: string })`, Figma와 같은 lucide 경로, `stroke="currentColor"`)

- 폰트: `Noto_Sans_KR` 400/500/700 + `Inter` 900(`--font-logo`). `Noto_Serif_KR` 제거, `--serif`는 sans로
- 맨 위 띠(검정): "뭘 사야 할지 고민이라면? AI 맞춤 추천이 1분 만에 찾아 드려요" + "AI 추천 받기 ›"(→ `/ai`)
- 헤더: 로고 `DEALY`+오렌지 `.`, 검색창(`/search`로 GET 폼, placeholder "선크림, 노트북, 부모님 선물을 검색해 보세요"), "AI 맞춤 추천" 버튼(→ `/ai`)
- 탭: 홈 · 오늘의 특가 · AI 맞춤 찾기(`/ai`) · 고민 해결 · 선물 · 노트북·게이밍 · 스킨케어 · 건강 · 주방·가전 — 현재 경로면 오렌지 밑줄(탭은 `components/NavTabs.tsx` 클라이언트, `usePathname`)
- 푸터: 로고, 슬로건, 수수료 고지, "상품 정보와 가격은 쿠팡에서 제공하며, 실제 가격·재고와 다를 수 있으니 쿠팡에서 확인해 주세요."
- 휴대폰(<720px): 검색창 한 줄 아래로, 탭 가로 스크롤, 하단 고정 "AI 맞춤 추천 받기"(홈에서만, Task 6에서 렌더)

- [ ] **Step 1:** `npx tsc --noEmit` 통과
- [ ] **Step 2:** 개발 서버에서 `/quiz/suncream`, `/result/...`, `/concern/dry`가 200이고 깨지지 않는지 스크린샷 확인 (기존 클래스는 새 토큰으로 자연히 바뀐다)

### Task 6: 첫 화면

**Files:**
- Modify: `app/page.tsx`
- Create: `components/home/ProductCard.tsx`, `components/home/Countdown.tsx`('use client', `target: number` → `HH:MM:SS 남음`, 1초 간격)

**Interfaces:**
- Consumes: Task 2의 모든 export, `CONCERNS`, `ProductLink`
- `ProductCard({ product, slug, rank, badge, meta?, rankTone? })`

- 구역 순서와 문구는 스펙 "첫 화면 구성" 1~10 그대로. 배너 사진 3장: `pickPhoto(['best:1016'])`(에어팟 같은 1순위), `pickPhoto(['노트북'])`, `pickPhoto(['best:1010'])`
- 오른쪽 카드: 사전 예약 있으면 사전 예약 1순위, 없으면 특가 1순위 + 배지 "오늘의 득템 찬스" + `<Countdown target={nextGoldboxChange(Date.now())} />`
- AI 맞춤 추천 칸: 라벨 "AI 맞춤 추천", 제목 "어떤 제품을 찾으세요?", 설명 "질문 몇 가지면 충분해요. 꼭 필요한 것만, 좋은 가격에 골라 드려요.", 카드 4개(`AI_PICKS`), 버튼 "다른 카테고리도 AI 맞춤 추천 받기 →"(→ `/ai`)
- 고민 해결: `CONCERNS`에서 `dry`, `itchy`, `study-laptop`, `gaming-mouse` 순, 사진은 각 첫 단계 품목의 검색어 저장본 1순위
- 저장본이 비면 각 구역 숨김(특가·순위), 바로가기·AI 칸·고민 카드는 점선 사진으로 항상 표시

- [ ] **Step 1:** `npx tsc --noEmit` 통과, `curl localhost:3000/` 200
- [ ] **Step 2:** PC 1440·폰 375 스크린샷: Figma 시안과 구역 순서 일치, 폰 가로 스크롤 없음(`scrollWidth === innerWidth`)

### Task 7: `/ai` 카테고리 페이지

**Files:**
- Create: `app/ai/page.tsx`
- Modify: `app/sitemap.ts` (`/ai` 추가)

- 제목 "AI 맞춤 추천", 부제 "찾는 제품을 고르면 질문 몇 가지로 딱 맞는 상품을 골라 드려요"
- 카테고리 5개(`order: gift, digital, beauty, health, home`) 각각 사진 카드 + 그 아래 품목 칩(품목 이름 → `/quiz/{slug}`), 사진은 `pickPhoto([item.baseKeyword ... , 'best:…'])`
- metadata title "AI 맞춤 추천 — 카테고리 고르기"

- [ ] **Step 1:** `curl localhost:3000/ai` 200, 품목 링크 37개 존재(`grep -c '/quiz/'`)
- [ ] **Step 2:** 폰 375 스크린샷, 가로 스크롤 없음

### Task 8: 최종 검증

- [ ] `npx vitest run` 전체 PASS, `npx tsc --noEmit` 통과
- [ ] `/`, `/ai`, `/deals`, `/concern/gaming-mouse`, `/quiz/diffuser`, `/gift` 200
- [ ] README의 품목 표에 디퓨저, 페이지 표에 `/ai` 추가
