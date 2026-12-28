import fs from 'node:fs';
import path from 'node:path';
// 빌드할 때 저장본을 통째로 끌어와 묶는다. 사이트가 도는 곳(Cloudflare Workers)에는
// 파일 시스템이 없어서, 돌면서 파일을 읽을 수 없기 때문이다. 저장본은 git 에 들어 있고
// GitHub Actions 가 한 시간마다 새 값을 커밋하면 그때마다 사이트가 다시 지어진다.
// 아래 fs 는 갱신 작업(Node)과 시험에서만 쓴다 — 그쪽은 파일 경로를 직접 넘긴다.
import bundledSnapshot from '../../data/coupang-snapshot.json';
import type { Product } from '@/lib/recommend/filter';
import { mockSearch } from './mock';
import { bestKey, GOLDBOX_KEY } from './keys';
import { isUsedGeneral } from '@/lib/quiz/condition';

/**
 * 쿠팡 검색 결과 저장본.
 * 쿠팡 검색 API는 시간당 사용 횟수가 정해져 있어, 방문자가 올 때마다 부르지 않고
 * 정해 둔 검색어를 한도 안에서 미리 받아 이 파일에 둔다. 화면은 이 파일만 읽는다.
 */
export type SnapEntry = { at: number; products: Product[]; landingUrl?: string };
export type SnapFile = {
  version: 1;
  /** 쿠팡이 한도 초과를 알려 온 경우, 다시 부를 수 있는 시각 (ms) */
  blockedUntil?: number;
  /** 최근 쿠팡을 부른 시각들 (한 시간 안의 호출 수를 세는 데 쓴다) */
  calls: number[];
  /** 한도 초과로 막힌 뒤 낮춘 한 시간 최대 호출 수 (없으면 설정값) */
  cap?: number;
  /** 두 번째로 막혀서 더는 부르지 않는다 (사람이 확인할 때까지) */
  halted?: boolean;
  /** 막혔던 시각들 */
  blocks?: number[];
  entries: Record<string, SnapEntry>;
};

/** 검색 결과 목록. checkedAt은 쿠팡에서 받아 온 시각 */
export type SnapList = Product[] & { landingUrl?: string; checkedAt?: number };

export const SNAPSHOT_PATH = path.join(process.cwd(), 'data', 'coupang-snapshot.json');

const empty = (): SnapFile => ({ version: 1, calls: [], entries: {} });
export const normKeyword = (k: string) => k.trim().replace(/\s+/g, ' ');

type Memo = { mtime: number; data: SnapFile };
const g = globalThis as Record<string, unknown>;

/**
 * 저장본을 읽는다.
 *
 * 경로를 안 넘기면 빌드할 때 묶어 둔 것을 준다 — 사이트가 도는 곳에는 파일이 없다.
 * 경로를 넘기면 그 파일을 읽는다. 갱신 작업과 시험에서만 그렇게 쓴다.
 */
export function readSnapshot(file?: string): SnapFile {
  if (!file) {
    const data = bundledSnapshot as unknown as SnapFile;
    return data?.entries ? data : empty();
  }
  try {
    const mtime = fs.statSync(file).mtimeMs;
    const memo = g.__snapMemo as Memo | undefined;
    if (memo && memo.mtime === mtime && g.__snapFile === file) return memo.data;
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) as SnapFile;
    if (!data.entries) return empty();
    g.__snapMemo = { mtime, data } satisfies Memo;
    g.__snapFile = file;
    return data;
  } catch {
    return empty();
  }
}

export function writeSnapshot(data: SnapFile, file = SNAPSHOT_PATH): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, file);
  g.__snapMemo = undefined;
}

function toList(entry: SnapEntry | undefined): SnapList {
  const list: SnapList = entry ? [...entry.products] : [];
  if (entry) {
    list.landingUrl = entry.landingUrl;
    list.checkedAt = entry.at;
  }
  return list;
}

/** 저장해 둔 검색 결과. 아직 받지 않은 검색어면 빈 목록 (오류 아님) */
export async function snapshotSearch(keyword: string, file?: string): Promise<SnapList> {
  const entries = readSnapshot(file).entries;
  // 보여 줄 것이 아무것도 없을 때만 화면 확인용 예시 상품을 쓴다.
  //
  // 예전에는 "쿠팡 열쇠가 없으면" 이었는데, 그 조건은 배포한 사이트에서 터졌다.
  // Cloudflare 에는 열쇠를 넣지 않는다 — 넣을 이유가 없다. 저장본이 빌드에 묶여 있고
  // 받아 오는 일은 GitHub Actions 가 하기 때문이다. 그래서 열쇠가 없다는 이유로
  // 진짜 저장본을 두고 가짜 상품을 내놓았고, 그 가짜는 사진도 링크도 없어 전부 걸러져
  // 추천 결과가 빈 화면이 됐다. 2026-12-28 첫 배포에서 발견했다.
  //
  // 지금 조건은 "저장본이 통째로 비었는가" 다. 열쇠를 넣지 않은 내 컴퓨터에서 화면을
  // 보려는 경우만 걸리고, 자료가 있는 곳에서는 절대 걸리지 않는다.
  if (Object.keys(entries).length === 0 && !(process.env.COUPANG_ACCESS_KEY && process.env.COUPANG_SECRET_KEY)) {
    const list: SnapList = await mockSearch(keyword);
    list.checkedAt = Date.now();
    return list;
  }
  const k = normKeyword(keyword);
  // 띄어쓰기만 다른 검색어도 같은 것으로 본다 (갤럭시워치 ↔ 갤럭시 워치)
  const hit = entries[k] ?? entries[Object.keys(entries).find((e) => e.replace(/\s+/g, '') === k.replace(/\s+/g, '')) ?? ''];
  return toList(hit);
}

/** 저장해 둔 결과 전체에서 이름에 모든 단어가 들어간 상품을 찾는다 (직접 검색용) */
export async function searchStored(query: string, file?: string): Promise<SnapList> {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean).map((w) => w.replace(/\s+/g, ''));
  const seen = new Set<string>();
  const out: SnapList = [];
  let oldest: number | undefined;
  for (const entry of Object.values(readSnapshot(file).entries)) {
    for (const p of entry.products) {
      const name = p.name.toLowerCase().replace(/\s+/g, '');
      const key = `${p.id}:${p.price}`;
      if (seen.has(key) || !words.every((w) => name.includes(w))) continue;
      seen.add(key);
      out.push(p);
      oldest = oldest === undefined ? entry.at : Math.min(oldest, entry.at);
    }
  }
  out.checkedAt = oldest;
  return out;
}

/** 여러 카테고리 베스트 목록을 합친 후보. 아직 받지 않았으면 빈 목록 */
export function bestPool(categoryIds: number[], file?: string): SnapList {
  const entries = readSnapshot(file).entries;
  const out: SnapList = [];
  const times: number[] = [];
  for (const id of categoryIds) {
    const e = entries[bestKey(id)];
    if (!e) continue;
    out.push(...e.products);
    times.push(e.at);
  }
  if (times.length) out.checkedAt = Math.min(...times);
  return out;
}

/** 오늘의 초특가 (골드박스). 아직 받지 않았으면 빈 목록 */
export function goldboxList(file?: string): SnapList {
  return toList(readSnapshot(file).entries[GOLDBOX_KEY]);
}

/** 삼성·애플 신제품 이름에 들어가는 말 */
const LAUNCH_BRANDS = /삼성|갤럭시|galaxy|애플|apple|아이폰|iphone|아이패드|ipad|맥북|macbook|애플워치|에어팟/i;
const PREORDER_WORDS = /사전\s?예약|사전\s?구매|사전\s?판매/;
/** 신제품 이름이 들어간 액세서리를 거른다 */
const ACCESSORY_WORDS = /케이스|필름|커버|보호|거치대|충전기|케이블|스트랩|파우치|키링|어댑터/;
export const PREORDER_MIN_PRICE = 200_000;

/** 상품명만 보고 삼성·애플 신제품 사전 예약 상품인지 판단한다 */
export function isLaunchPreorder(p: Pick<Product, 'name' | 'price'>): boolean {
  return (
    PREORDER_WORDS.test(p.name) &&
    LAUNCH_BRANDS.test(p.name) &&
    !ACCESSORY_WORDS.test(p.name) &&
    p.price >= PREORDER_MIN_PRICE
  );
}

/**
 * 신제품 사전 예약 상품. 쿠팡 API에는 사전 예약만 받는 기능이 없어,
 * 이미 받아 둔 목록(특가, 베스트, 검색) 전체에서 찾는다. 출시 기간이 아니면 빈 목록이다.
 */
export function preorderList(file?: string): SnapList {
  const seen = new Set<string>();
  const out: SnapList = [];
  let newest: number | undefined;
  for (const entry of Object.values(readSnapshot(file).entries)) {
    for (const p of entry.products) {
      if (seen.has(p.id) || !isLaunchPreorder(p)) continue;
      seen.add(p.id);
      out.push(p);
      newest = newest === undefined ? entry.at : Math.max(newest, entry.at);
    }
  }
  out.sort((a, b) => b.price - a.price);
  out.checkedAt = newest;
  return out;
}

/** 지금 많이 찾는 상품: 여러 카테고리 베스트의 순위를 번갈아 섞는다 */
export function trendingList(categoryIds: number[], limit = 8, file?: string): SnapList {
  const entries = readSnapshot(file).entries;
  const lists = categoryIds.map((id) => entries[bestKey(id)]).filter((e): e is SnapEntry => Boolean(e));
  const out: SnapList = [];
  const seen = new Set<string>();
  for (let i = 0; out.length < limit && lists.some((e) => i < e.products.length); i++) {
    for (const e of lists) {
      const p = e.products[i];
      if (!p || seen.has(p.id) || !p.url || p.price <= 0 || isUsedGeneral(p.name)) continue;
      seen.add(p.id);
      out.push(p);
      if (out.length >= limit) break;
    }
  }
  if (lists.length) out.checkedAt = Math.min(...lists.map((e) => e.at));
  return out;
}
