'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readSaved, SAVED_EVENT } from '@/lib/saved/store';

/**
 * 머릿말의 담아둔 목록 입구.
 *
 * 개수는 브라우저에만 있는 값이라 서버가 그린 화면에는 없다.
 * 처음에는 숫자 없이 그리고 화면이 뜬 뒤에 채운다 (그래야 어긋나지 않는다).
 */
export default function SavedLink() {
  const [n, setN] = useState(0);

  useEffect(() => {
    const sync = () => setN(readSaved().length);
    sync();
    window.addEventListener(SAVED_EVENT, sync);
    // 다른 탭에서 담았을 때도 맞춘다
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SAVED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <Link href="/saved" className="saved-link" aria-label={n > 0 ? `담아둔 상품 ${n}개` : '담아둔 상품'}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 20.3 4.6 13a4.7 4.7 0 0 1 0-6.7 4.7 4.7 0 0 1 6.7 0l.7.7.7-.7a4.7 4.7 0 0 1 6.7 0 4.7 4.7 0 0 1 0 6.7Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
      {n > 0 && <span className="saved-count">{n}</span>}
    </Link>
  );
}
