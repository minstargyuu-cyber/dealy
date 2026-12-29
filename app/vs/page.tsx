import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumb from '@/components/Breadcrumb';
import { VERSUS } from '@/lib/versus/list';

export const metadata: Metadata = {
  title: '뭐가 다른가요',
  description:
    '무선청소기와 로봇청소기, 에어프라이어와 전자레인지, 세럼과 크림. 둘 중 뭘 사야 할지 헷갈리는 짝들을 견주어 두었어요. 결론부터 한 줄로 적었습니다.',
  alternates: { canonical: '/vs' },
};

export default function VersusIndexPage() {
  return (
    <>
      <Breadcrumb items={[{ name: '홈', href: '/' }, { name: '뭐가 다른가요', href: '/vs' }]} />
      <p className="eyebrow">비교</p>
      <h1 className="title">둘 중 뭘 사야 할까</h1>
      <div className="prose">
        <p>
          둘 다 팔리고 있다는 건 둘 다 맞는 사람이 있다는 뜻이에요. 그래서{' '}
          <strong>누가 어느 쪽을 사야 하는지</strong>부터 한 줄로 적었습니다. 읽다가 어느 쪽인지
          정해지면, 그 자리에서 바로 골라 보실 수 있어요.
        </p>
      </div>
      <ul className="rows">
        {VERSUS.map((v, i) => (
          <li className="row" key={v.slug}>
            <Link href={`/vs/${v.slug}`}>
              <span className="row-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="row-name">
                {v.pair}
                <span className="row-desc">{v.summary}</span>
              </span>
              <span className="row-arrow" aria-hidden>
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
