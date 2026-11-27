import { createHmac } from 'node:crypto';

const pad = (n: number) => String(n).padStart(2, '0');

/** 쿠팡이 요구하는 시각 형식 yyMMddTHHmmssZ (GMT) */
export function signedDate(now: Date): string {
  return (
    String(now.getUTCFullYear()).slice(2) +
    pad(now.getUTCMonth() + 1) +
    pad(now.getUTCDate()) +
    'T' +
    pad(now.getUTCHours()) +
    pad(now.getUTCMinutes()) +
    pad(now.getUTCSeconds()) +
    'Z'
  );
}

/** 쿠팡 파트너스 Open API 인증 헤더 값을 만든다 */
export function signRequest(
  method: string,
  pathWithQuery: string,
  accessKey: string,
  secretKey: string,
  now: Date = new Date(),
): string {
  const [path, query = ''] = pathWithQuery.split('?');
  const datetime = signedDate(now);
  const message = datetime + method.toUpperCase() + path + query;
  const signature = createHmac('sha256', secretKey).update(message).digest('hex');
  return `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${datetime}, signature=${signature}`;
}
