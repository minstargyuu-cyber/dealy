import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import { BLOG_POSTS, BLOG_TAGS, feedPosts, pinnedPosts, type BlogPost, type BlogTag } from '@/lib/blog/posts';
import { leadProducts, resolvePost } from '@/lib/blog/resolve';
import type { Product } from '@/lib/recommend/filter';

export const metadata: Metadata = {
  title: '고민 해결',
  description: '겨울나기, 연말 선물, 먹거리까지. DEALY. 에디터가 고민별로 필요한 제품을 이유와 함께 골라 드려요.',
  alternates: { canonical: '/concern' },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;
const md = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8, 10))}`;
/** 오늘로부터 7일 안에 올라온 글 */
const isNew = (d: string) => Date.now() - Date.parse(d + 'T00:00:00+09:00') < 7 * 24 * 60 * 60 * 1000;

/** 표지 A안: 분위기 사진 위에 제목 */
function Cover({ post, big }: { post: BlogPost; big?: boolean }) {
  return (
    <Link href={`/concern/${post.slug}`} className={`acover ${big ? 'big' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={post.cover.image} alt="" width={800} height={500} />
      <span className="acover-text">
        <span className="tag">{post.tag}</span>
        <b>{post.title}</b>
        <span>{post.summary}</span>
      </span>
    </Link>
  );
}

export default async function ConcernLandingPage({ searchParams }: Props) {
  const raw = (await searchParams).tag;
  const tag = typeof raw === 'string' && (BLOG_TAGS as string[]).includes(raw) ? (raw as BlogTag) : undefined;
  const pinned = pinnedPosts().slice(0, 3);
  const feed = feedPosts(tag);

  // 요즘 인기 고민 해결템: 글마다 상품 칸의 1순위를 돌아가며 모은다. 누르면 그 글의 해당 칸으로 간다
  const leads = await Promise.all(BLOG_POSTS.map(async (post) => ({ post, items: leadProducts(post, await resolvePost(post)) })));
  const popular: { product: Product; post: BlogPost; anchor: string }[] = [];
  for (let round = 0; popular.length < 6 && round < 6; round++) {
    for (const { post, items } of leads) {
      const it = items[round];
      if (it && !popular.some((x) => x.product.id === it.product.id)) popular.push({ ...it, post });
      if (popular.length >= 6) break;
    }
  }

  return (
    <div className="blog-home">
      <Breadcrumb items={[{ name: '홈', href: '/' }, { name: '고민 해결', href: '/concern' }]} />
      <header className="blog-head">
        <h1 className="title">고민 해결</h1>
        <p className="lead">고민을 고르면 DEALY. 에디터가 필요한 제품을 이유와 함께 골라 드려요.</p>
      </header>

      {pinned.length > 0 && (
        <section className="blog-sec" aria-labelledby="pinned">
          <h2 id="pinned" className="sec-title">
            이번 시즌 에디터 추천
          </h2>
          <div className="pin-grid">
            {pinned.map((p, i) => (
              <Cover key={p.slug} post={p} big={i === 0} />
            ))}
          </div>
        </section>
      )}

      {popular.length > 0 && (
        <section className="blog-sec" aria-labelledby="popular">
          <h2 id="popular" className="sec-title">
            요즘 인기 고민 해결템
          </h2>
          <p className="sec-sub">누르면 에디터가 왜 골랐는지 읽고, 비슷한 상품과 비교해 볼 수 있어요</p>
          <ul className="pop-strip">
            {popular.map(({ product: p, post, anchor }) => (
              <li key={p.id}>
                <Link href={`/concern/${post.slug}#${anchor}`} className="pop-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image} alt={p.name} width={400} height={400} loading="lazy" referrerPolicy="no-referrer" />
                  <span className="pop-tag">{post.tag} · {post.title.split(/[,?]/)[0]}</span>
                  <span className="pop-name">{p.name}</span>
                  <span className="pop-price">{won(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="blog-sec" aria-labelledby="feed">
        <h2 id="feed" className="sec-title">
          새 글 · 매주 업데이트
        </h2>
        <nav className="chips" aria-label="분류">
          <Link className={`chip ${tag ? '' : 'on'}`} href="/concern" scroll={false}>
            전체
          </Link>
          {BLOG_TAGS.map((t) => (
            <Link key={t} className={`chip ${tag === t ? 'on' : ''}`} href={`/concern?tag=${encodeURIComponent(t)}`} scroll={false}>
              {t}
            </Link>
          ))}
        </nav>
        {feed.length === 0 ? (
          <p className="notice">이 분류의 글은 곧 올라와요.</p>
        ) : (
          <ul className="feed-grid">
            {feed.map((p) => (
              <li key={p.slug}>
                <Link href={`/concern/${p.slug}`} className="feed-card">
                  <span className="feed-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.cover.image} alt="" width={480} height={300} loading="lazy" />
                  </span>
                  <span className="feed-meta">
                    {isNew(p.date) && <em>NEW</em>}
                    {p.tag} · {md(p.date)}
                  </span>
                  <b>{p.title}</b>
                  <span className="feed-sum">{p.summary}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
