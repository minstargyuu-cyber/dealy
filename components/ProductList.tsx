import type { Product } from '@/lib/recommend/filter';
import ProductLink from './ProductLink';
import SaveButton from './SaveButton';

const price = (n: number) => `${n.toLocaleString('ko-KR')}원`;

export function Photo({ product }: { product: Product }) {
  return (
    <div className="product-img">
      {product.image ? (
        // 쿠팡이 준 이미지 주소를 그대로 사용
        // eslint-disable-next-line @next/next/no-img-element
        <img src={product.image} alt={product.name} width={400} height={400} loading="lazy" referrerPolicy="no-referrer" />
      ) : (
        <span className="ph">IMAGE</span>
      )}
    </div>
  );
}

export function Meta({ product }: { product: Product }) {
  return (
    <>
      <div className="product-meta">
        <span className="price">{price(product.price)}</span>
        {product.isRocket && <span className="badge">로켓배송</span>}
      </div>
    </>
  );
}

/** 상품을 한 줄씩 보여 주는 목록 */
export default function ProductList({
  products,
  slug,
  startRank = 1,
}: {
  products: Product[];
  slug: string;
  startRank?: number;
}) {
  return (
    <ul className="others-list">
      {products.map((p, i) => (
        <li key={`${p.id}-${i}`}>
          <Photo product={p} />
          <div>
            <h3 className="product-name">{p.name}</h3>
            <Meta product={p} />
            <div className="product-actions">
              <ProductLink href={p.url} slug={slug} productId={p.id} rank={startRank + i} className="cta ghost">
                제품 보러 가기
              </ProductLink>
              <SaveButton product={p} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
