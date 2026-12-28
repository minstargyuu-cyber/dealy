import type { Metadata } from 'next';
import Link from 'next/link';
import { CATEGORY_IMAGES } from '@/lib/home/data';
import { CATEGORIES, getItemsByCategory, type Category } from '@/lib/quiz';

// 저장본이 빌드에 묶이므로 다시 구울 일이 없다. 값이 바뀌면 GitHub Actions 가 커밋하고
// 그 커밋이 사이트를 다시 짓는다. 그래서 ISR(revalidate) 대신 통째로 정적이다.

export const metadata: Metadata = {
  title: 'AI 맞춤 추천 — 카테고리 고르기',
  description: '찾는 제품을 고르면 질문 몇 가지로 딱 맞는 상품을 골라 드려요.',
  alternates: { canonical: '/ai' },
};

// 선물(시즌)과 노트북·게이밍(객단가)을 앞에 둔다
const ORDER: Category[] = ['gift', 'digital', 'beauty', 'health', 'home'];

export default function AiPage() {
  return (
    <div className="ai-page">
      <p className="eyebrow">AI 맞춤 추천</p>
      <h1 className="title">어떤 제품을 찾으세요?</h1>
      <p className="lead">찾는 제품을 고르면 질문 몇 가지로 딱 맞는 상품을 골라 드려요. 평균 1분이면 끝나요.</p>

      <div className="ai-cats">
        {ORDER.map((c) => {
          const items = getItemsByCategory(c);
          return (
            <section key={c} className="ai-cat" aria-labelledby={`cat-${c}`}>
              <Link href={`/${c}`} className="ai-cat-head">
                <span className="ai-cat-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={CATEGORY_IMAGES[c]} alt="" width={152} height={152} />
                </span>
                <span>
                  <b id={`cat-${c}`}>{CATEGORIES[c].name}</b>
                  <span>{CATEGORIES[c].description}</span>
                </span>
              </Link>
              <div className="chips">
                {items.map((i) => (
                  <Link key={i.slug} className="chip" href={`/quiz/${i.slug}`}>
                    {i.name}
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
