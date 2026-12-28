import 'server-only';

/**
 * 화면·API 쪽에서 쓰는 갱신 입구. 알맹이는 refresh-job.ts 에 있다.
 *
 * 알맹이를 따로 둔 까닭은, GitHub Actions 가 평범한 Node 스크립트로 같은 일을 부르기
 * 때문이다. 'server-only' 가 들어 있으면 그쪽에서 들이는 순간 터진다.
 */
export { CALLS_PER_HOUR, CALLS_PER_RUN, runRefresh } from './refresh-job';
