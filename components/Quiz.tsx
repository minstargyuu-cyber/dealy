'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { tipFor } from '@/lib/quiz/tips';
import { visibleOptions } from '@/lib/quiz';
import type { Question } from '@/lib/quiz/types';

export type QuizRoute = { slug: string; itemName: string; questions: Question[] };

type Props = {
  slug: string;
  category: string;
  itemName: string;
  questions: Question[];
  /** 받는 분 성별을 짐작한 품목이면 반대쪽으로 바꾸는 안내 */
  alt?: { slug: string; ask: string; label: string };
  /** 맨 앞에서 받는 분을 고르면, 고른 품목의 질문이 이어진다 */
  choose?: { text: string; hint?: string; options: { label: string; route: QuizRoute }[] };
};

/** 받는 분 고르기 칸의 질문 id (주소에는 넣지 않는다) */
const TO = '__to';

export default function Quiz({ slug: baseSlug, category, itemName: baseName, questions: baseQuestions, alt, choose }: Props) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [leaving, setLeaving] = useState(false);

  // 받는 분을 골랐으면 그 품목의 질문을, 아직이면 처음 품목의 질문을 이어 붙인다
  const route = choose?.options.find((o) => o.route.slug === answers[TO])?.route;
  const slug = route?.slug ?? baseSlug;
  const itemName = route?.itemName ?? baseName;
  const chooseQ: Question | null = choose
    ? { id: TO, text: choose.text, hint: choose.hint, priority: 0, options: choose.options.map((o) => ({ value: o.route.slug, label: o.label })) }
    : null;
  const questions = chooseQ ? [chooseQ, ...(route?.questions ?? baseQuestions)] : baseQuestions;

  const q = questions[index];
  const total = questions.length;

  // 바로 앞 질문에서 고른 답에 대한 한 줄 설명
  const prev = index > 0 ? questions[index - 1] : undefined;
  const prevOption = prev?.options.find((o) => o.value === answers[prev.id]);
  const echo = tipFor(prevOption?.reason);

  function pick(value: string) {
    if (leaving) return;
    // 받는 분을 바꾸면 질문이 달라지므로 그 뒤 답은 지운다
    const next = q.id === TO ? (answers[TO] === value ? answers : { [TO]: value }) : { ...answers, [q.id]: value };
    setAnswers(next);
    // 앞 질문으로 돌아가 답만 바꿨다면, 아직 답하지 않은 첫 질문으로 바로 넘어간다
    const nextIndex = questions.findIndex((question, i) => i > index && !next[question.id]);
    if (nextIndex !== -1) {
      window.setTimeout(() => setIndex(nextIndex), 180);
      return;
    }
    if (questions.some((question) => !next[question.id])) {
      window.setTimeout(() => setIndex(questions.findIndex((question) => !next[question.id])), 180);
      return;
    }
    setLeaving(true);
    const sp = new URLSearchParams();
    for (const question of questions) if (question.id !== TO) sp.set(question.id, next[question.id]);
    router.push(`/result/${slug}?${sp.toString()}`);
  }

  function back() {
    if (index === 0) router.push(`/${category}`);
    else setIndex((i) => i - 1);
  }

  if (leaving) {
    return (
      <div className="loading" role="status">
        <p className="eyebrow">{itemName}</p>
        <p className="title" style={{ marginTop: 14 }}>
          조건에 맞는 상품을 찾고 있어요
        </p>
        <p className="lead">지금 판매 중인 상품을 확인하는 중입니다.</p>
      </div>
    );
  }

  return (
    <>
      <button type="button" className="back back-strong" onClick={back}>
        ← {index === 0 ? '품목 다시 고르기' : '이전 질문으로'}
      </button>

      {alt && !choose && index === 0 && (
        <p className="alt-switch">
          {alt.ask} <Link href={`/quiz/${alt.slug}`}>{alt.label} →</Link>
        </p>
      )}

      <div className="quiz-progress" aria-label={`${total}개 중 ${index + 1}번째 질문`}>
        <span>{itemName}</span>
        <span className="quiz-bar">
          <i style={{ width: `${((index + 1) / total) * 100}%` }} />
        </span>
        <span>
          {index + 1} / {total}
        </span>
      </div>

      {index > 0 && (
        <ol className="answer-trail" aria-label="지금까지 고른 답 (누르면 다시 고를 수 있어요)">
          {questions.slice(0, index).map((question, i) => {
            const picked = question.options.find((o) => o.value === answers[question.id]);
            return (
              <li key={question.id}>
                <button type="button" onClick={() => setIndex(i)} title={`${question.text} 다시 고르기`}>
                  <span className="n">{i + 1}</span>
                  {picked?.label ?? '다시 고르기'}
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <div className="quiz-body" key={q.id}>
        {echo && (
          <p className="quiz-echo">
            <span>{prevOption?.label}</span>
            {echo}
          </p>
        )}
        <h1 className="quiz-q">{q.text}</h1>
        {q.hint && <p className="quiz-hint">{q.hint}</p>}
        <ul className="options">
          {visibleOptions(q, answers).map((o) => (
            <li key={o.value}>
              <button
                type="button"
                className="option"
                aria-pressed={answers[q.id] === o.value}
                onClick={() => pick(o.value)}
              >
                <span>{o.label}</span>
                <span className="mark" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
