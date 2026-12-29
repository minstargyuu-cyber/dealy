import Link from 'next/link';
import { breadcrumbLd, type Crumb } from '@/lib/schema';

export type { Crumb };

/**
 * 길 안내(빵부스러기). 화면에 보이는 줄과 검색엔진이 읽는 BreadcrumbList 를 한곳에서 만든다.
 *
 * 왜 한 부품에 묶었는가: 구조화 데이터는 **화면에 있는 것을 설명하는 자리**이지 없는 것을
 * 지어내는 자리가 아니다. 표시와 표식이 따로 놀면 둘 중 하나가 반드시 낡는다.
 *
 * 마지막 칸은 지금 보고 있는 화면이라 링크를 걸지 않는다. href 는 주소를 적기 위해서만 쓴다.
 * 그래서 이 부품은 한 단계 위로 가던 ← 링크를 대신한다 (바로 위 칸이 그대로 링크다).
 */
export default function Breadcrumb({ items }: { items: Crumb[] }) {
  const last = items.length - 1;

  return (
    <nav className="crumbs" aria-label="현재 위치">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd(items)) }}
      />
      {items.map((c, i) =>
        i === last ? (
          <span key={c.href} className="crumbs-here" aria-current="page">
            {c.name}
          </span>
        ) : (
          <span key={c.href}>
            <Link href={c.href}>{c.name}</Link>
            <span className="crumbs-sep" aria-hidden>
              ›
            </span>
          </span>
        ),
      )}
    </nav>
  );
}
