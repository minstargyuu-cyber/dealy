'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import type { SavedNow } from '@/lib/saved/lookup';
import { markSeen, readSaved, removeSaved, SAVED_EVENT, type SavedItem } from '@/lib/saved/store';

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`;

type Row = SavedItem & { now?: SavedNow };

/** 담았을 때보다 싸졌는가 */
function dropped(r: Row): number {
  if (!r.now || r.now.gone || r.now.price === undefined) return 0;
  return r.price - r.now.price;
}

export default function SavedPage() {
  const [list, setList] = useState<SavedItem[]>([]);
  const [now, setNow] = useState<Record<string, SavedNow>>({});
  const [asked, setAsked] = useState(false);

  const load = useCallback(() => setList(readSaved()), []);

  useEffect(() => {
    load();
    window.addEventListener(SAVED_EVENT, load);
    return () => window.removeEventListener(SAVED_EVENT, load);
  }, [load]);

  // 담은 목록은 브라우저에만 있으므로, 먼저 그 내용으로 그리고 나서 지금 가격을 물어본다
  useEffect(() => {
    if (list.length === 0) {
      setAsked(true);
      return;
    }
    let alive = true;
    fetch('/api/saved', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: list.map((s) => s.id) }),
    })
      .then((r) => r.json() as Promise<{ items: SavedNow[] }>)
      .then((d) => {
        if (!alive) return;
        setNow(Object.fromEntries((d.items ?? []).map((i) => [i.id, i])));
        setAsked(true);
      })
      .catch(() => alive && setAsked(true));
    return () => {
      alive = false;
    };
    // 담은 상품이 바뀔 때만 다시 묻는다
  }, [list.map((s) => s.id).join(',')]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows: Row[] = list.map((s) => ({ ...s, now: now[s.id] }));
  // 값이 내린 것은 맨 위에 따로 모으고, 아래에는 나머지만 둔다 (같은 상품을 두 번 보여 주지 않는다)
  const drops = rows.filter((r) => dropped(r) > 0);
  const rest = rows.filter((r) => dropped(r) <= 0);

  if (list.length === 0) {
    return (
      <div className="saved-page">
        <Link href="/" className="back">
          ← 처음으로
        </Link>
        <h1 className="title">담아둔 상품</h1>
        <div className="saved-empty">
          <p className="lead">마음에 드는 상품의 하트를 눌러 두면, 값이 내릴 때 여기서 알려 드려요.</p>
          <Link href="/ai" className="cta">
            AI 맞춤 추천 받기
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="saved-page">
      <Link href="/" className="back">
        ← 처음으로
      </Link>
      <p className="eyebrow">담아둔 상품</p>
      <h1 className="title">담아둔 상품 {list.length}개</h1>

      {drops.length > 0 && (
        <section className="saved-drop">
          <h2 className="saved-drop-title">값이 내린 {drops.length}개</h2>
          <ul className="saved-list">
            {drops.map((r) => (
              <SavedRow key={r.id} row={r} />
            ))}
          </ul>
        </section>
      )}

      {rest.length > 0 && (
        <section>
          {drops.length > 0 && <h2 className="saved-drop-title">나머지</h2>}
          <ul className="saved-list">
            {rest.map((r) => (
              <SavedRow key={r.id} row={r} />
            ))}
          </ul>
        </section>
      )}

      {!asked && <p className="saved-note">지금 가격을 확인하는 중이에요.</p>}
      <p className="saved-note">담아둔 목록은 이 브라우저에만 저장돼요. 사이트 데이터를 지우면 사라집니다.</p>
    </div>
  );
}

function SavedRow({ row: r }: { row: Row }) {
  const gone = r.now?.gone;
  const drop = dropped(r);
  const up = r.now && !gone && r.now.price !== undefined ? r.now.price - r.price : 0;

  return (
    <li className={`saved-row${gone ? ' saved-gone' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={r.image} alt="" width={88} height={88} loading="lazy" referrerPolicy="no-referrer" />
      <div className="saved-body">
        <p className="saved-name">
          {r.name}
          {r.seen && <span className="saved-seen">확인함</span>}
        </p>

        {gone ? (
          <p className="saved-price">지금은 이 상품을 찾을 수 없어요</p>
        ) : (
          <p className="saved-price">
            <strong>{won(r.now?.price ?? r.price)}</strong>
            {drop > 0 && <span className="saved-down">{won(drop)} 내림</span>}
            {up > 0 && <span className="saved-up">{won(up)} 오름</span>}
          </p>
        )}

        <p className="saved-meta">
          담았을 때 {won(r.price)}
          {r.now?.low !== undefined && r.now.spanLabel && (
            <>
              {' · '}
              {r.now.isLowest ? (
                <strong>기록한 {r.now.spanLabel} 중 최저가예요</strong>
              ) : (
                <>
                  기록한 {r.now.spanLabel} 중 최저 {won(r.now.low)}
                </>
              )}
            </>
          )}
        </p>

        <div className="product-actions">
          {!gone && (
            <a
              href={r.url}
              target="_blank"
              rel="sponsored nofollow noopener"
              className="cta ghost"
              onClick={() => markSeen(r.id)}
            >
              쿠팡에서 보기
            </a>
          )}
          <button type="button" className="saved-remove" onClick={() => removeSaved(r.id)}>
            빼기
          </button>
        </div>
      </div>
    </li>
  );
}
