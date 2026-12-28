import { defineCloudflareConfig } from '@opennextjs/cloudflare';

/**
 * Cloudflare Workers 로 옮기기 위한 설정.
 *
 * 캐시 저장소(R2)도, 큐(Durable Object)도, 태그 캐시(D1)도 두지 않는다.
 * 그것들은 ISR — 시간이 지나면 화면을 다시 굽는 방식 — 때문에 필요한데, 우리는 쓰지 않는다.
 *
 * 우리 자료는 빌드할 때 통째로 묶인다. 값이 바뀌면 GitHub Actions 가 data/ 를 커밋하고,
 * 그 커밋이 사이트를 처음부터 다시 짓는다. 그래서 돌아가는 중에 다시 구울 일이 없다.
 * 설비가 적을수록 고장 날 데가 적고, 무료 범위에서 벗어날 일도 없다.
 */
export default defineCloudflareConfig({});
