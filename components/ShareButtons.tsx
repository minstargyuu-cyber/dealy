'use client';

import { useState } from 'react';

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* 취소하면 아래 복사로 넘어가지 않는다 */
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('아래 주소를 복사해 주세요', url);
    }
  }

  return (
    <button type="button" className="btn" onClick={share}>
      {copied ? '주소를 복사했어요' : '결과 공유하기'}
    </button>
  );
}
