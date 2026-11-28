import PriceSpark from '@/components/PriceSpark';
import SaveButton from '@/components/SaveButton';
import ProductLink from '@/components/ProductLink';
import type { Product } from '@/lib/recommend/filter';

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

type Props = {
  product: Product;
  /** 클릭 기록에 남길 구역 이름 */
  slug: string;
  rank: number;
  badge?: string;
  /** 순위 배지면 'rank', 1~3위면 'rank top' */
  badgeClass?: string;
  meta?: React.ReactNode;
  /** 최근 3달 가격 그래프를 붙인다 */
  spark?: boolean;
};

/** 쿠팡 실제 상품 카드 (사진 · 배지 · 이름 · 가격) */
export default function ProductCard({ product: p, slug, rank, badge, badgeClass, meta, spark }: Props) {
  return (
    // 하트는 링크 바깥에 둔다. 안에 넣으면 누를 때마다 쿠팡으로 나간다
    <span className="card-wrap">
      <ProductLink href={p.url} slug={slug} productId={p.id} rank={rank} className="card">
      <span className="card-img">
        {/* 쿠팡이 준 실제 상품 이미지 */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.image} alt={p.name} width={400} height={400} loading="lazy" referrerPolicy="no-referrer" />
        {badge && <span className={`card-badge ${badgeClass ?? ''}`}>{badge}</span>}
      </span>
      {meta && <span className="card-meta">{meta}</span>}
      <span className="card-name">{p.name}</span>
      <span className="card-price">
        {won(p.price)}
        {p.isRocket && <span className="card-rocket">로켓배송</span>}
      </span>
      {spark && <PriceSpark id={p.id} />}
      </ProductLink>
      <SaveButton product={p} />
    </span>
  );
}
