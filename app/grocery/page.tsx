import type { Metadata } from 'next';
import Link from 'next/link';
import ProductCard from '@/components/home/ProductCard';
import { bestPool } from '@/lib/coupang/snapshot';
import { filterGrocery, GROCERY_GROUPS } from '@/lib/home/grocery';

// 저장본이 빌드에 묶이므로 다시 구울 일이 없다. 값이 바뀌면 GitHub Actions 가 커밋하고
// 그 커밋이 사이트를 다시 짓는다. 그래서 ISR(revalidate) 대신 통째로 정적이다.

export const metadata: Metadata = {
  title: '오늘 장보기 — 달걀·우유·채소',
  description: '달걀, 우유, 채소처럼 매일 사는 신선식품 중 지금 많이 사는 상품을 한눈에 모았어요.',
  alternates: { canonical: '/grocery' },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function GroceryPage({ searchParams }: Props) {
  const raw = (await searchParams).c;
  const group = GROCERY_GROUPS.find((g) => g.key === raw);
  const all = bestPool([1012]);
  const list = filterGrocery(
    all.filter((p) => p.image && p.url && p.price > 0),
    group,
  );

  return (
    <div className="grocery">
      <p className="eyebrow">오늘 장보기</p>
      <h1 className="title">달걀·우유·채소, 매일 사는 것만 모았어요</h1>
      <p className="lead">지금 많이 사는 신선식품 순위예요. 순위는 매일 새로 바뀌어요.</p>

      <nav className="chips" aria-label="분류" style={{ marginTop: 20 }}>
        <Link className={`chip ${group ? '' : 'on'}`} href="/grocery" scroll={false}>
          전체
        </Link>
        {GROCERY_GROUPS.map((g) => (
          <Link key={g.key} className={`chip ${group?.key === g.key ? 'on' : ''}`} href={`/grocery?c=${g.key}`} scroll={false}>
            {g.label}
          </Link>
        ))}
      </nav>

      {list.length === 0 ? (
        <p className="notice">이 분류의 상품을 가져오는 중이에요. 조금 뒤에 다시 와 주세요.</p>
      ) : (
        <ul className="card-grid">
          {list.slice(0, 40).map((p, i) => (
            <li key={`${p.id}-${i}`}>
              <ProductCard product={p} slug="grocery" rank={i + 1} badge={`${i + 1}위`} badgeClass={i < 3 ? 'rank top' : 'rank'} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
