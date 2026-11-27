import type { Metadata } from 'next';
import SnsFeed, { type SnsSlide } from '@/components/sns/SnsFeed';
import { resolvePick } from '@/lib/blog/resolve';
import { SNS_ITEMS } from '@/lib/sns/items';
import { DISCLOSURE } from '@/lib/site';

export const revalidate = 600;

export const metadata: Metadata = {
  title: 'SNS 핫템',
  description: '요즘 SNS에서 많이 보이는 그 상품, 짧은 영상으로 보고 바로 찾아보세요.',
  alternates: { canonical: '/sns' },
};

export default async function SnsPage() {
  const slides: SnsSlide[] = await Promise.all(
    SNS_ITEMS.map(async (s) => {
      const r = await resolvePick({ note: s.title, keyword: s.product.keyword, match: s.product.match, count: 1 });
      return { id: s.id, title: s.title, caption: s.caption, credit: s.credit, video: s.video, product: r.products[0] ?? null };
    }),
  );
  return (
    <div className="sns-page">
      <header className="sns-head">
        <p className="eyebrow">SNS 핫템</p>
        <h1 className="title">요즘 SNS에서 자꾸 보이는 그거</h1>
        <p className="lead">짧은 영상으로 보고, 마음에 들면 바로 찾아보세요. 위아래로 넘겨 보세요.</p>
      </header>
      {slides.length > 0 ? <SnsFeed slides={slides} /> : <p className="reason">곧 첫 영상이 올라와요.</p>}
      <p className="sns-disclosure">{DISCLOSURE}</p>
    </div>
  );
}
