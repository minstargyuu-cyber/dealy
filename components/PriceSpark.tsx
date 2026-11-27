import { priceHistory, priceSummary } from '@/lib/coupang/price-history';

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

/** 상품 카드용 작은 가격 그래프 (우리가 기록한 기간). 기록이 하루뿐이면 "가격 기록 중" */
export default function PriceSpark({ id }: { id: string }) {
  const s = priceSummary(priceHistory(id), Date.now());
  if (!s || s.points.length < 2) return <span className="spark-wait">가격 기록 중</span>;
  const W = 120;
  const H = 30;
  const span = s.hi - s.lo || 1;
  const x = (i: number) => 2 + (i * (W - 4)) / (s.points.length - 1);
  const y = (v: number) => 3 + ((s.hi - v) * (H - 6)) / span;
  const d = s.points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ');
  // 기록은 이 상품이 우리 목록에 들어온 날부터라서, 실제 기록 기간으로 적는다
  const label = s.isLowest ? `${s.spanLabel} 최저가` : s.now === s.hi && s.hi > s.lo ? `${s.spanLabel} 최고가` : `${s.spanLabel} 최저 ${won(s.lo)}`;
  return (
    <span className={`spark ${s.isLowest ? 'low' : ''}`} title={`기록한 ${s.spanLabel} 중 최저 ${won(s.lo)} · 최고 ${won(s.hi)}`}>
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden>
        <path d={d} />
        <circle cx={x(s.points.length - 1)} cy={y(s.now)} r={2.6} />
      </svg>
      <em>{label}</em>
    </span>
  );
}
