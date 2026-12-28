import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_NAME } from '@/lib/site';
import { TERMS } from '@/lib/terms/list';

export const metadata: Metadata = {
  title: '용어 사전',
  description:
    'SPF, 무기자차, WPI, 보장균수, 헤파 등급, 주사율. 살 때 마주치는 말들을 짧게 풀어 두었어요. 광고에서 자주 틀리게 쓰이는 부분도 함께 적었습니다.',
  alternates: { canonical: '/term' },
};

export default function TermIndexPage() {
  return (
    <>
      <Link href="/" className="back">
        ← 처음으로
      </Link>
      <p className="eyebrow">용어 사전</p>
      <h1 className="title">살 때 마주치는 말들</h1>
      <div className="prose">
        <p>
          상품 설명에 적힌 말을 모르면 무엇을 견주어야 할지도 알기 어려워요. {SITE_NAME}이 추천하면서
          자주 쓰는 말들을 짧게 풀어 두었습니다. <strong>광고에서 자주 틀리게 쓰이는 부분</strong>도
          함께 적었어요.
        </p>
      </div>
      <div className="rows">
        {TERMS.map((t) => (
          <Link key={t.slug} href={`/term/${t.slug}`} className="row">
            <span className="row-name">{t.word}</span>
            <span className="row-desc">{t.summary}</span>
            <span className="row-arrow">›</span>
          </Link>
        ))}
      </div>
    </>
  );
}
