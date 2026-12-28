/**
 * 쿠팡 저장본을 한 번 갱신한다.
 *
 * GitHub Actions 가 한 시간마다 부른다 (.github/workflows/refresh.yml).
 * 받은 값은 data/coupang-snapshot.json 과 data/price-history.json 에 쓰이고,
 * 바뀐 것이 있으면 워크플로가 저장소에 커밋한다. 그 커밋이 사이트를 다시 짓는다.
 *
 * 내 컴퓨터에서 직접 받아 보려면:  npx tsx scripts/refresh.ts
 * (.env.local 의 COUPANG_ACCESS_KEY / COUPANG_SECRET_KEY 를 읽는다)
 */
import fs from 'node:fs';
import path from 'node:path';
import { runRefresh } from '../lib/coupang/refresh-job';

/** .env.local 을 읽어 환경 변수에 넣는다 (Actions 에서는 이미 들어 있어 건너뛴다) */
function loadEnvLocal(): void {
  const file = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line);
    if (!m) continue;
    const [, key, raw] = m;
    if (process.env[key] !== undefined) continue;
    process.env[key] = raw.trim().replace(/^["']|["']$/g, '');
  }
}

async function main() {
  loadEnvLocal();

  if (!(process.env.COUPANG_ACCESS_KEY && process.env.COUPANG_SECRET_KEY)) {
    console.error('쿠팡 열쇠가 없습니다. COUPANG_ACCESS_KEY 와 COUPANG_SECRET_KEY 를 넣어 주세요.');
    process.exit(1);
  }

  const result = await runRefresh();
  console.log(JSON.stringify(result, null, 2));

  // 막혔거나 멈춘 상태면 알아차릴 수 있게 알린다. 다만 워크플로를 실패로 만들지는 않는다 —
  // 한도는 원래 자주 차는 것이고, 실패로 뜨면 진짜 고장과 구분이 안 된다.
  if ('stopped' in result) console.warn('갱신하지 않음:', result.stopped);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
