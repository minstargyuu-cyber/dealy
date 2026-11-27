import type { Metadata } from 'next';
import GuessGame from '@/components/GuessGame';

export const metadata: Metadata = {
  title: '화장품 생각 맞히기',
  description: '마음속으로 떠올린 화장품을 질문 몇 개로 맞혀 드립니다. 토너부터 고데기까지, 한번 시험해 보세요.',
  alternates: { canonical: '/game/beauty' },
};

export default function BeautyGamePage() {
  return <GuessGame />;
}
