'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/', label: '홈' },
  { href: '/deals', label: '오늘의 초특가' },
  { href: '/ai', label: 'AI 맞춤 찾기' },
  { href: '/sns', label: 'SNS 핫템' },
  { href: '/concern', label: '고민 해결' },
  { href: '/gift', label: '선물' },
  { href: '/grocery', label: '장보기' },
  { href: '/digital', label: '노트북 · 게이밍' },
  { href: '/beauty', label: '스킨케어' },
  { href: '/health', label: '건강' },
  { href: '/home', label: '주방 · 가전' },
];

export default function NavTabs() {
  const path = usePathname();
  const active = (href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(href + '/'));
  return (
    <nav className="tabs-wrap" aria-label="주요 메뉴">
      <div className="tabs">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={active(t.href) ? 'page' : undefined}>
            {t.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
