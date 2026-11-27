'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import Icon from '@/components/Icon';

export type SlideView = {
  eyebrow: string;
  title: [string, string];
  sub: string;
  cta: string;
  href: string;
  bg: string;
  chips: { label: string; href: string }[];
};

const INTERVAL = 5000;

/** 첫 화면 큰 배너: 5초마다 왼쪽으로 넘어가고, 점·화살표·손가락으로 넘길 수 있다 */
export default function HeroSlider({ slides }: { slides: SlideView[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  // 마우스를 올려 잠깐 멈추는 것(paused)과, 방문자가 버튼으로 아예 멈춘 것(stopped)을 따로 둔다
  const [stopped, setStopped] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n]);

  useEffect(() => {
    if (paused || stopped || n < 2) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const id = window.setTimeout(() => go(i + 1), INTERVAL);
    return () => window.clearTimeout(id);
  }, [i, paused, stopped, n, go]);

  return (
    <div
      className="hero-slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
        touchX.current = null;
      }}
      aria-roledescription="carousel"
    >
      <div className="hero-track" style={{ transform: `translateX(-${i * 100}%)` }}>
        {slides.map((s, k) => (
          <section
            key={s.href}
            className="hero-slide"
            aria-roledescription="slide"
            aria-label={`${k + 1} / ${n}`}
            aria-hidden={k !== i}
            style={{ backgroundImage: `url(${s.bg})` }}
          >
            <div className="hero-copy">
              <span className="banner-eyebrow">{s.eyebrow}</span>
              {k === 0 ? (
                <h1 className="banner-title">
                  {s.title[0]}
                  <br />
                  {s.title[1]}
                </h1>
              ) : (
                <h2 className="banner-title">
                  {s.title[0]}
                  <br />
                  {s.title[1]}
                </h2>
              )}
              <p className="banner-sub">{s.sub}</p>
              <Link href={s.href} className="banner-btn" tabIndex={k === i ? 0 : -1}>
                {s.cta} <Icon name="chevron" size={16} />
              </Link>
              {s.chips.length > 0 && (
                <ul className="banner-chips">
                  {s.chips.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} tabIndex={k === i ? 0 : -1}>
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ))}
      </div>
      {n > 1 && (
        <>
          <button type="button" className="hero-arrow prev" aria-label="이전 배너" onClick={() => go(i - 1)}>
            <Icon name="chevron" size={18} />
          </button>
          <button type="button" className="hero-arrow next" aria-label="다음 배너" onClick={() => go(i + 1)}>
            <Icon name="chevron" size={18} />
          </button>
          <button
            type="button"
            className="hero-pause"
            aria-label={stopped ? '배너 자동 넘김 켜기' : '배너 자동 넘김 멈추기'}
            aria-pressed={stopped}
            onClick={() => setStopped((v) => !v)}
          >
            <span aria-hidden>{stopped ? '▶' : '❙❙'}</span>
          </button>
          <div className="hero-dots">
            {slides.map((s, k) => (
              <button key={s.href} type="button" aria-label={`${k + 1}번째 배너`} aria-current={k === i} onClick={() => go(k)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
