import Link from 'next/link';
import Icon from '@/components/Icon';
import ProductLink from '@/components/ProductLink';
import SiteSchema from '@/components/SiteSchema';
import Countdown from '@/components/home/Countdown';
import HeroSlider, { type SlideView } from '@/components/home/HeroSlider';
import ProductCard from '@/components/home/ProductCard';
import { goldboxList, preorderList, trendingList } from '@/lib/coupang/snapshot';
import { pinnedPosts } from '@/lib/blog/posts';
import { AI_PICKS, HERO_SLIDES, isGoldboxFresh, SHORTCUTS } from '@/lib/home/data';

// 특가·순위·사진은 저장본에서 읽으므로 10분마다 새로 그린다
// 저장본이 빌드에 묶이므로 다시 구울 일이 없다. 값이 바뀌면 GitHub Actions 가 커밋하고
// 그 커밋이 사이트를 다시 짓는다. 그래서 ISR(revalidate) 대신 통째로 정적이다.

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;
/** 뷰티, 가전디지털, 주방 베스트를 번갈아 (식품·유아 목록은 뺀다) */
const TRENDING_CATEGORIES = [1010, 1016, 1013];

function SectionHead({ title, sub, more }: { title: string; sub?: React.ReactNode; more?: string }) {
  return (
    <div className="sec-head">
      <div>
        <h2 className="sec-title">{title}</h2>
        {sub && <p className="sec-sub">{sub}</p>}
      </div>
      {more && (
        <Link href={more} className="sec-more">
          더보기 ›
        </Link>
      )}
    </div>
  );
}

export default function HomePage() {
  const posts = pinnedPosts().slice(0, 3).map((post) => ({ post }));
  const dealAll = goldboxList();
  const deals = dealAll.filter((p) => p.price > 0 && p.url && p.image);
  const preorders = preorderList().filter((p) => p.url && p.image);
  const trendingAll = trendingList(TRENDING_CATEGORIES, 8);
  const trending = trendingAll.filter((p) => p.image);
  // 오늘 07:30 이후에 받은 특가만 "오늘의 초특가"로 보여 준다. 지난 특가는 확인 날짜를 붙이고 카운트다운을 끈다
  const fresh = isGoldboxFresh(dealAll.checkedAt, Date.now());
  const pre = preorders[0];
  const side = pre ?? (fresh ? deals[0] : undefined);
  const slides: SlideView[] = HERO_SLIDES;

  return (
    <div className="home">
      <SiteSchema />
      {/* 배너 + 특가(또는 사전 예약) */}
      <section className={`wide hero-row${side ? '' : ' solo'}`} aria-label="추천">
        <HeroSlider slides={slides} />
        {side && (() => {
          const body = (
            <>
              <span className="deal-side-top">
                <span className="deal-badge">{pre ? '사전 예약' : '오늘의 득템 찬스'}</span>
                {!pre && (
                  <span className="deal-timer">
                    <Countdown />
                  </span>
                )}
              </span>
              <span className="deal-side-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={side.image} alt={side.name} width={288} height={288} referrerPolicy="no-referrer" />
              </span>
              <span className="deal-side-name">{side.name}</span>
              <span className="deal-side-price">{won(side.price)}</span>
              <span className="deal-side-more">{pre ? '가장 먼저 만나는 신제품 ›' : '오늘의 초특가 모두 보기 ›'}</span>
            </>
          );
          // 사전 예약은 쿠팡으로 바로 나가므로 클릭 기록과 제휴 표시가 붙는 링크로
          return pre ? (
            <ProductLink href={side.url} slug="preorder" productId={side.id} rank={1} className="deal-side">
              {body}
            </ProductLink>
          ) : (
            <Link href="/deals" className="deal-side">
              {body}
            </Link>
          );
        })()}
      </section>

      {/* 카테고리별 상품 찾기 */}
      <section className="wide cat-sec" aria-labelledby="cats">
        <h2 id="cats" className="sec-title">
          카테고리별 상품 찾기
        </h2>
        <nav className="cat-row" aria-label="카테고리">
          {SHORTCUTS.map((s) => (
            <Link key={s.label} href={s.href} className="cat-item">
              {s.special ? (
                <span className={`cat-special ${s.special.tone}`}>{s.special.text ?? <Icon name={s.special.icon ?? 'heart'} size={28} />}</span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="cat-img" src={s.image} alt="" width={144} height={144} loading="lazy" />
              )}
              <span className="cat-label">{s.label}</span>
            </Link>
          ))}
        </nav>
      </section>

      {/* AI 맞춤 추천 */}
      <section className="wide" aria-labelledby="ai-box">
        <div className="ai-box">
          <div className="ai-head">
            <div>
              <p className="ai-label">AI 맞춤 추천</p>
              <h2 id="ai-box" className="ai-title">
                어떤 제품을 찾으세요?
              </h2>
              <p className="ai-sub">질문 몇 가지면 충분해요. 꼭 필요한 것만, 좋은 가격에 골라 드려요.</p>
            </div>
          </div>
          <ul className="ai-picks">
            {AI_PICKS.map((p) => (
              <li key={p.label}>
                <Link href={p.href} className="ai-pick">
                  <span className="ai-pick-text">
                    <b>{p.label}</b>
                    <span>{p.sub}</span>
                    <em>AI 추천 시작 →</em>
                  </span>
                  <span className="ai-pick-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.label} width={176} height={176} loading="lazy" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/ai" className="ai-more">
            다른 카테고리도 AI 맞춤 추천 받기 →
          </Link>
        </div>
      </section>

      {/* 오늘의 초특가 */}
      {deals.length > 0 && (
        <section className="wide sec" aria-label="오늘의 초특가">
          <SectionHead
            title={fresh ? '오늘의 초특가' : '최근 초특가'}
            more="/deals"
            sub={fresh ? '매일 오전 7시 30분에 바뀌어요' : '새 특가를 받는 중이에요'}
          />
          <ul className="card-grid">
            {deals.slice(0, 4).map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} slug="goldbox" rank={i + 1} badge="초특가" meta={fresh ? <Countdown /> : undefined} spark />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 고민 해결 (이번 시즌 에디터 추천 글) */}
      <section className="wide sec" aria-label="고민 해결">
        <SectionHead title="고민 해결" sub="DEALY. 에디터가 고민별로 필요한 제품을 골라 드려요" more="/concern" />
        <ul className="home-posts">
          {posts.map(({ post }) => (
            <li key={post.slug}>
              <Link href={`/concern/${post.slug}`} className="acover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.cover.image} alt="" width={800} height={500} loading="lazy" />
                <span className="acover-text">
                  <span className="tag">{post.tag}</span>
                  <b>{post.title}</b>
                  <span>{post.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 지금 가장 많이 찾는 상품 */}
      {trending.length > 0 && (
        <section className="wide sec" aria-label="지금 가장 많이 찾는 상품">
          <SectionHead
            title="지금 가장 많이 찾는 상품"
            sub="카테고리 베스트 순위 · 매일 새로 받아요"
          />
          <div className="chips filter">
            <span className="chip on">전체</span>
            <Link className="chip" href="/beauty">
              뷰티
            </Link>
            <Link className="chip" href="/digital">
              가전 · 디지털
            </Link>
            <Link className="chip" href="/home">
              주방
            </Link>
          </div>
          <ul className="card-grid">
            {trending.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} slug="trending" rank={i + 1} badge={`${i + 1}위`} badgeClass={i < 3 ? 'rank top' : 'rank'} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 휴대폰 하단 고정 버튼 */}
      <div className="sticky-cta">
        <Link href="/ai">AI 맞춤 추천 받기</Link>
      </div>
    </div>
  );
}
