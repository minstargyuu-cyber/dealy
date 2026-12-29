import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import Icon from '@/components/Icon';
import NavTabs from '@/components/NavTabs';
import SavedLink from '@/components/SavedLink';
import Wordmark from '@/components/Wordmark';
import {
  ANALYTICS_TOKEN,
  DISCLOSURE,
  GOOGLE_SITE_VERIFICATION,
  NAVER_SITE_VERIFICATION,
  OG_IMAGE,
  OG_IMAGE_ALT,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from '@/lib/site';
import './fonts.css';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description:
    '좋은 가격에는 이유가 있다. AI 맞춤 추천이 질문 몇 가지로 내 상황에 맞는 상품과 고른 이유를 함께 보여 드립니다.',
  openGraph: {
    siteName: SITE_NAME,
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE] },
  verification: {
    google: GOOGLE_SITE_VERIFICATION,
    // 네이버 표식은 받아서 적어 넣기 전까지는 붙이지 않는다
    ...(NAVER_SITE_VERIFICATION
      ? { other: { 'naver-site-verification': NAVER_SITE_VERIFICATION } }
      : {}),
  },
};

export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <a href="#main" className="skip-link">
          본문으로 건너뛰기
        </a>
        <div className="promo">
          <Link href="/ai">
            <span>뭘 사야 할지 고민이라면? AI 맞춤 추천이 1분 만에 찾아 드려요</span>
            <b>AI 추천 받기 ›</b>
          </Link>
        </div>
        <header className="site-header">
          <Link href="/" className="wordmark" aria-label={SITE_NAME}>
            <Wordmark />
          </Link>
          <form className="header-search" action="/search" role="search">
            <Icon name="search" size={18} />
            <input name="q" type="search" placeholder="선크림, 노트북, 부모님 선물을 검색해 보세요" aria-label="상품 검색" />
          </form>
          <SavedLink />
          <Link href="/ai" className="header-cta">
            AI 맞춤 추천
          </Link>
        </header>
        <NavTabs />
        <main id="main" className="site-main">
          {children}
        </main>
        <footer className="site-footer">
          <div className="wide">
            <span className="wordmark">
              <Wordmark />
            </span>
            <p className="slogan">{SITE_TAGLINE}</p>
            <p className="disclosure">{DISCLOSURE}</p>
            <p className="fineprint">상품 정보와 가격은 바뀔 수 있으니 구매 전에 상품 페이지에서 확인해 주세요.</p>
            <p className="footer-links">
              <Link href="/vs">뭐가 다른가요</Link>
              <Link href="/term">용어 사전</Link>
              <Link href="/about">소개</Link>
              <Link href="/privacy">개인정보처리방침</Link>
            </p>
          </div>
        </footer>
        {/* 방문자 수 집계. 토큰이 없으면 아무것도 붙지 않는다 (lib/site.ts 참고) */}
        {ANALYTICS_TOKEN ? (
          <script
            defer
            type="module"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: ANALYTICS_TOKEN })}
          />
        ) : null}
      </body>
    </html>
  );
}
