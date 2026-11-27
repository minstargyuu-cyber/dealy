'use client';

import { useEffect, useRef, useState } from 'react';
import ProductLink from '@/components/ProductLink';
import type { Product } from '@/lib/recommend/filter';
import type { SnsVideo } from '@/lib/sns/items';

export type SnsSlide = {
  id: string;
  title: string;
  caption: string;
  credit?: string;
  video?: SnsVideo;
  product: Product | null;
};

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

/** 쇼츠처럼 위아래로 넘기는 세로 영상 목록. 화면에 들어온 영상만 재생한다 */
export default function SnsFeed({ slides }: { slides: SnsSlide[] }) {
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { threshold: 0.6 },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [slides.length]);

  return (
    <div className="sns-feed">
      {slides.map((s, i) => (
        <section key={s.id} id={s.id} data-i={i} ref={(el) => void (refs.current[i] = el)} className="sns-slide" aria-label={s.title}>
          <div className="sns-frame">
            <Media slide={s} playing={i === active} muted={muted} />
            {s.video && 'file' in s.video && (
              <button type="button" className="sns-mute" onClick={() => setMuted((m) => !m)} aria-label={muted ? '소리 켜기' : '소리 끄기'}>
                {muted ? '🔇' : '🔊'}
              </button>
            )}
            <div className="sns-copy">
              <h2>{s.title}</h2>
              <p>{s.caption}</p>
              {s.credit && <span className="sns-credit">{s.credit}</span>}
            </div>
            {s.product && (
              <ProductLink href={s.product.url} slug={`sns-${s.id}`} productId={s.product.id} rank={1} className="sns-product">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.product.image} alt="" width={112} height={112} referrerPolicy="no-referrer" />
                <span className="sns-pinfo">
                  <span className="sns-pname">{s.product.name}</span>
                  <b>{won(s.product.price)}</b>
                </span>
                <span className="sns-go">제품 보러 가기</span>
              </ProductLink>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

function Media({ slide, playing, muted }: { slide: SnsSlide; playing: boolean; muted: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing]);

  const video = slide.video;
  if (video && 'file' in video) {
    return <video ref={ref} className="sns-media" src={video.file} poster={video.poster} muted={muted} loop playsInline preload="metadata" />;
  }
  if (video && 'youtube' in video) {
    // 화면에 들어온 영상만 불러온다 (유튜브 창을 한꺼번에 띄우면 느려진다)
    return playing ? (
      <iframe
        className="sns-media"
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtube)}?autoplay=1&mute=1&loop=1&playlist=${encodeURIComponent(video.youtube)}&playsinline=1&rel=0`}
        title={slide.title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img className="sns-media cover" src={`https://i.ytimg.com/vi/${encodeURIComponent(video.youtube)}/hqdefault.jpg`} alt="" width={480} height={360} />
    );
  }
  // 영상 준비 중: 상품 사진을 천천히 움직여 보여 준다
  return (
    <div className="sns-media sns-placeholder">
      {slide.product && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={slide.product.image} alt="" width={400} height={400} referrerPolicy="no-referrer" />
      )}
      <span className="sns-soon">영상 준비 중</span>
    </div>
  );
}
