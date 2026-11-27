'use client';

type Props = {
  href: string;
  slug: string;
  productId: string;
  rank: number;
  className?: string;
  children: React.ReactNode;
};

/** 쿠팡으로 나가는 링크. 누를 때 어떤 상품이 눌렸는지 서버에 기록한다 */
export default function ProductLink({ href, slug, productId, rank, className, children }: Props) {
  function track() {
    try {
      const body = JSON.stringify({ slug, productId, rank, query: window.location.search });
      navigator.sendBeacon?.('/api/click', new Blob([body], { type: 'application/json' }));
    } catch {
      /* 기록 실패는 무시 */
    }
  }
  return (
    <a href={href} target="_blank" rel="sponsored nofollow noopener" className={className} onClick={track}>
      {children}
    </a>
  );
}
