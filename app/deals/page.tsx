import type { Metadata } from 'next';
import Link from 'next/link';
import ProductCard from '@/components/home/ProductCard';
import { goldboxList } from '@/lib/coupang/snapshot';

export const revalidate = 600;

export const metadata: Metadata = {
  title: '오늘의 초특가',
  description: '오늘의 초특가 상품을 한눈에 모았어요. 매일 오전 7시 30분에 바뀝니다.',
  alternates: { canonical: '/deals' },
};

export default function DealsPage() {
  const all = goldboxList();
  const deals = all.filter((p) => p.price > 0 && p.url && p.image);
  return (
    <div className="deals-page">
      <Link href="/" className="back">
        ← 처음으로
      </Link>
      <p className="eyebrow">오늘의 초특가</p>
      <h1 className="title">오늘의 초특가</h1>
      <p className="lead">매일 오전 7시 30분에 새로 열리는 하루 특가예요. 수량이 정해져 있어 일찍 마감될 수 있어요.</p>
      {deals.length > 0 ? (
        <>
          <ul className="card-grid">
            {deals.map((p, i) => (
              <li key={p.id}>
                <ProductCard product={p} slug="goldbox" rank={i + 1} badge="초특가" spark />
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="reason">오늘의 초특가를 불러오는 중이에요. 조금 뒤에 다시 와 주세요.</p>
      )}
    </div>
  );
}
