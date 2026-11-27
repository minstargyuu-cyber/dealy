'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { BEAUTY_GROUPS, BEAUTY_PRODUCTS, QUESTIONS } from '@/lib/guess/beauty';
import { ANSWERS, GuessEngine, type AnswerKey, type Step } from '@/lib/guess/engine';
import ShareButtons from './ShareButtons';

type Phase = 'intro' | 'play' | 'won' | 'lost' | 'thanks';

function log(payload: Record<string, unknown>) {
  try {
    navigator.sendBeacon?.('/api/guess-log', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  } catch {
    /* 기록 실패는 무시 */
  }
}

export default function GuessGame() {
  const engine = useMemo(() => new GuessEngine(), []);
  const [phase, setPhase] = useState<Phase>('intro');
  const [steps, setSteps] = useState<Step[]>([]);
  const [rejected, setRejected] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const [showList, setShowList] = useState(false);

  // 같은 상태에서는 같은 질문이 나오도록, 진행 상황으로 난수를 고정한다
  const decision = useMemo(() => {
    let seed = steps.length * 7919 + rejected.length * 104729 + 17;
    for (const s of steps) seed = (seed * 31 + s.tag.length + s.answer.length) >>> 0;
    const rng = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 0x100000000);
    return engine.decide(steps, rejected, rng);
  }, [engine, steps, rejected]);

  function start() {
    setSteps([]);
    setRejected([]);
    setTyped('');
    setPhase('play');
  }

  function answer(key: AnswerKey) {
    if (decision.kind !== 'ask') return;
    setSteps((s) => [...s, { tag: decision.tag, answer: key }]);
  }

  function undo() {
    if (steps.length === 0) setPhase('intro');
    else setSteps((s) => s.slice(0, -1));
  }

  function confirm(correct: boolean) {
    if (decision.kind !== 'guess') return;
    if (correct) {
      log({ outcome: 'won', product: decision.product.id, questions: steps.length, guesses: rejected.length + 1 });
      setPhase('won');
    } else {
      setRejected((r) => [...r, decision.product.id]);
    }
  }

  function submitAnswer(e: React.FormEvent) {
    e.preventDefault();
    const text = typed.trim().slice(0, 30);
    log({ outcome: 'lost', typed: text, questions: steps.length, rejected, steps });
    setTyped(text);
    setPhase('thanks');
  }

  if (phase === 'intro') {
    return (
      <>
        <p className="eyebrow">Mind Reading · Beauty</p>
        <h1 className="display">
          화장품 하나를
          <br />
          마음속으로 떠올려 보세요.
        </h1>
        <p className="lead">
          토너, 립스틱, 샴푸, 고데기… 무엇이든 좋습니다. 몇 가지 질문만으로 무엇을 생각하셨는지 맞혀 볼게요.
        </p>
        <button type="button" className="cta" onClick={start} style={{ width: '100%', border: 0, cursor: 'pointer' }}>
          떠올렸어요, 시작할게요
        </button>
        <button type="button" className="back" style={{ marginTop: 24 }} onClick={() => setShowList((v) => !v)}>
          {showList ? '목록 접기' : `맞힐 수 있는 제품 ${BEAUTY_PRODUCTS.length}가지 보기`}
        </button>
        {showList && (
          <dl className="guess-list">
            {BEAUTY_GROUPS.map((g) => (
              <div key={g}>
                <dt>{g}</dt>
                <dd>
                  {BEAUTY_PRODUCTS.filter((p) => p.group === g)
                    .map((p) => p.name)
                    .join(', ')}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </>
    );
  }

  if (phase === 'won' && decision.kind === 'guess') {
    const product = decision.product;
    return (
      <>
        <p className="eyebrow">맞혔어요</p>
        <h1 className="title">
          질문 {steps.length}개 만에
          <br />
          &lsquo;{product.name}&rsquo;을(를) 맞혔어요.
        </h1>
        <p className="lead">생각하신 김에, 지금 인기 있는 제품도 살펴보세요.</p>
        <Link href={`/shop/${product.id}`} className="cta">
          인기 {product.name} 보러 가기
        </Link>
        {product.quiz && (
          <Link href={`/quiz/${product.quiz}`} className="cta ghost" style={{ marginTop: 12 }}>
            질문에 답하고 나에게 맞는 제품 찾기
          </Link>
        )}
        <div className="actions">
          <ShareButtons title={`질문 ${steps.length}개 만에 내 생각을 맞혔어요`} />
          <button type="button" className="btn" onClick={start}>
            한 번 더 하기
          </button>
        </div>
      </>
    );
  }

  if (phase === 'thanks') {
    return (
      <>
        <p className="eyebrow">알려 주셔서 감사합니다</p>
        <h1 className="title">다음에는 꼭 맞혀 볼게요.</h1>
        <p className="lead">알려 주신 답은 질문을 더 똑똑하게 만드는 데 쓰겠습니다.</p>
        {typed && (
          <Link href={`/shop/search?q=${encodeURIComponent(typed)}`} className="cta">
            &lsquo;{typed}&rsquo; 제품 보러 가기
          </Link>
        )}
        <div className="actions">
          <button type="button" className="btn" onClick={start}>
            한 번 더 하기
          </button>
        </div>
      </>
    );
  }

  if (decision.kind === 'giveup' || phase === 'lost') {
    return (
      <>
        <p className="eyebrow">제가 졌어요</p>
        <h1 className="title">무엇을 생각하셨나요?</h1>
        <p className="lead">알려 주시면 다음에는 맞힐 수 있게 배워 둘게요.</p>
        <form onSubmit={submitAnswer} className="guess-form">
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            maxLength={30}
            placeholder="예: 헤어 롤"
            aria-label="생각하신 제품"
            required
          />
          <button type="submit" className="cta" style={{ border: 0, cursor: 'pointer', marginTop: 12, width: '100%' }}>
            알려 주기
          </button>
        </form>
        <div className="actions">
          <button type="button" className="btn" onClick={start}>
            그냥 다시 하기
          </button>
        </div>
      </>
    );
  }

  if (decision.kind === 'guess') {
    return (
      <>
        <p className="eyebrow">{rejected.length === 0 ? '알 것 같아요' : '그렇다면'}</p>
        <div className="quiz-body" key={decision.product.id}>
          <h1 className="quiz-q">
            혹시…
            <br />
            <strong className="guess-name">{decision.product.name}</strong>
            <br />
            인가요?
          </h1>
          <ul className="options">
            <li>
              <button type="button" className="option" onClick={() => confirm(true)}>
                <span>맞아요</span>
                <span className="mark" aria-hidden />
              </button>
            </li>
            <li>
              <button type="button" className="option" onClick={() => confirm(false)}>
                <span>아니에요</span>
                <span className="mark" aria-hidden />
              </button>
            </li>
          </ul>
        </div>
      </>
    );
  }

  return (
    <>
      <button type="button" className="back" onClick={undo}>
        ← {steps.length === 0 ? '처음으로' : '이전 질문'}
      </button>
      <div className="quiz-progress">
        <span>질문 {steps.length + 1}</span>
        <span className="quiz-bar">
          <i style={{ width: `${Math.min(100, ((steps.length + 1) / 20) * 100)}%` }} />
        </span>
      </div>
      <div className="quiz-body" key={decision.tag}>
        <h1 className="quiz-q">{QUESTIONS[decision.tag]}</h1>
        <ul className="options">
          {ANSWERS.map((a) => (
            <li key={a.key}>
              <button type="button" className="option" onClick={() => answer(a.key)}>
                <span>{a.label}</span>
                <span className="mark" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
