import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  // 집 폴더(C:\Users\...)에 남아 있는 package-lock.json 때문에 Next 가 프로젝트 바깥을
  // 작업 폴더로 짐작한다. 그러면 배포할 때 필요한 파일이 빠질 수 있으므로 이 폴더로 못 박는다
  outputFileTracingRoot: path.join(__dirname),
  // 개발 서버가 쓰는 .next 를 건드리지 않고 따로 빌드해 볼 수 있게 한다.
  // 예: DIST_DIR=.next-build npm run build  (배포 때는 비워 두면 평소대로 .next 를 쓴다)
  ...(process.env.DIST_DIR ? { distDir: process.env.DIST_DIR } : {}),
};

export default nextConfig;

// 개발 서버(next dev)에서도 Cloudflare 쪽 설정이 보이게 한다. 어댑터 문서가 시키는 대로
// export 뒤에 둔다.
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
initOpenNextCloudflareForDev();
