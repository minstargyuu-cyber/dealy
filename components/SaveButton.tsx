'use client';

import { useEffect, useState } from 'react';
import { isSaved, readSaved, SAVED_EVENT, toggleSaved } from '@/lib/saved/store';

type Props = {
  product: { id: string; name: string; image: string; url: string; price: number };
};

/**
 * 담아두기 하트.
 *
 * 상품 카드는 카드 전체가 쿠팡으로 가는 링크라, 이 버튼은 링크 **바깥에** 겹쳐 둔다.
 * 링크 안에 넣으면 하트를 누를 때마다 쿠팡으로 나간다.
 *
 * 담긴 여부는 브라우저에만 있어서 서버가 그린 화면에는 없다.
 * 그래서 처음에는 안 담긴 모양으로 그리고, 화면이 뜬 뒤에 맞춘다.
 */
export default function SaveButton({ product }: Props) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const sync = () => setOn(isSaved(readSaved(), product.id));
    sync();
    // 같은 화면의 다른 하트나 머릿말 개수와 어긋나지 않게 한다
    window.addEventListener(SAVED_EVENT, sync);
    return () => window.removeEventListener(SAVED_EVENT, sync);
  }, [product.id]);

  function click(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setOn(isSaved(toggleSaved(product), product.id));
  }

  return (
    <button
      type="button"
      className={`save-btn${on ? ' on' : ''}`}
      onClick={click}
      aria-pressed={on}
      aria-label={on ? '담아둔 것에서 빼기' : '담아두기'}
      title={on ? '담아둔 것에서 빼기' : '담아두기'}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 20.3 4.6 13a4.7 4.7 0 0 1 0-6.7 4.7 4.7 0 0 1 6.7 0l.7.7.7-.7a4.7 4.7 0 0 1 6.7 0 4.7 4.7 0 0 1 0 6.7Z"
          fill={on ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
