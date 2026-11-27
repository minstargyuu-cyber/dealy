'use client';

import { useEffect, useState } from 'react';
import { nextGoldboxChange } from '@/lib/home/time';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * 다음 골드박스 교체(한국 시각 07:30)까지 남은 시간을 1초마다 보여 준다.
 * 목표 시각을 매번 브라우저에서 다시 계산해서, 캐시된 페이지나 오래 열어 둔 탭에서도 07:30이 지나면 다음 날로 넘어간다.
 */
export default function Countdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const left = Math.max(0, Math.floor((nextGoldboxChange(now) - now) / 1000));
  const text = `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)} 남음`;
  // 서버에서 그린 시각과 1초 차이가 날 수 있어 경고를 끈다
  return <span suppressHydrationWarning>{text}</span>;
}
