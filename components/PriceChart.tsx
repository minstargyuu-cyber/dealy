import { priceSummary, type PriceTrack } from '@/lib/coupang/price-history';

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;
const md = (d: string) => `${Number(d.slice(5, 7))}.${Number(d.slice(8, 10))}`;

/**
 * 날짜별 가격 변동 그래프.
 * 기록은 이 상품이 우리 추천 목록에 들어온 날부터라서, 기간을 "3달"로 적지 않고 실제 기록 기간으로 적는다.
 */
export default function PriceChart({ track }: { track?: PriceTrack }) {
  const summary = priceSummary(track, Date.now());
  const pts = summary?.points ?? [];
  if (!summary || pts.length < 2) {
    return (
      <div className="price-chart empty">
        <p className="pc-title">가격 변동</p>
        <p className="pc-note">이 상품의 가격을 매일 기록하고 있어요. 며칠 뒤부터 그래프로 보여 드릴게요.</p>
      </div>
    );
  }
  const period = summary.spanLabel;
  const W = 320;
  const H = 110;
  const pad = 8;
  const prices = pts.map((p) => p[1]);
  const lo = Math.min(...prices);
  const hi = Math.max(...prices);
  const span = hi - lo || 1;
  const x = (i: number) => pad + (i * (W - pad * 2)) / (pts.length - 1);
  const y = (v: number) => pad + ((hi - v) * (H - pad * 2)) / span;
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p[1]).toFixed(1)}`).join(' ');
  const now = prices.at(-1)!;
  const verdict =
    now === lo ? `기록한 ${period} 중 가장 낮은 가격이에요` : now === hi ? `기록한 ${period} 중 가장 높은 가격이에요` : `최저가보다 ${won(now - lo)} 비싸요`;

  return (
    <div className="price-chart">
      <div className="pc-head">
        <p className="pc-title">가격 변동 · 최근 {period}</p>
        <p className={`pc-verdict ${now === lo ? 'good' : ''}`}>{verdict}</p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`기록한 ${period} 가격: 최저 ${won(lo)}, 최고 ${won(hi)}, 오늘 ${won(now)}`}>
        <path d={`${line} L${x(pts.length - 1)},${H - pad} L${x(0)},${H - pad} Z`} className="pc-area" />
        <path d={line} className="pc-line" />
        <circle cx={x(pts.length - 1)} cy={y(now)} r={4} className="pc-dot" />
      </svg>
      <div className="pc-foot">
        <span>
          {md(pts[0][0])} ~ {md(pts.at(-1)![0])}
        </span>
        <span>
          최저 {won(lo)} · 최고 {won(hi)}
        </span>
      </div>
    </div>
  );
}
