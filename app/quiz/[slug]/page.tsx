import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Quiz, { type QuizRoute } from '@/components/Quiz';
import { ALL_ITEMS, getItem } from '@/lib/quiz';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return ALL_ITEMS.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item) return {};
  return {
    title: `나에게 맞는 ${item.name} 찾기`,
    description: `질문 ${item.questions.length}가지에 답하면 조건에 맞는 ${item.name}을(를) 찾아 드립니다.`,
    alternates: { canonical: `/quiz/${item.choose?.options[0]?.slug ?? slug}` },
  };
}

export default async function QuizPage({ params }: Props) {
  const { slug } = await params;
  const item = getItem(slug);
  if (!item) notFound();
  const choose = item.choose && {
    text: item.choose.text,
    hint: item.choose.hint,
    options: item.choose.options.flatMap((o) => {
      const it = getItem(o.slug);
      const route: QuizRoute | null = it ? { slug: it.slug, itemName: it.name, questions: it.questions } : null;
      return route ? [{ label: o.label, route }] : [];
    }),
  };
  return <Quiz slug={item.slug} category={item.category} itemName={item.name} questions={item.questions} alt={item.alt} choose={choose} />;
}
