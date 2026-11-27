/** 생각 맞히기 게임 결과 기록. 못 맞힌 제품을 모아 정답표를 보강하는 데 쓴다 */
export async function POST(request: Request) {
  try {
    const text = (await request.text()).slice(0, 4000);
    const body = JSON.parse(text) as Record<string, unknown>;
    if (body.outcome === 'won' || body.outcome === 'lost') {
      console.log(JSON.stringify({ type: 'guess', at: new Date().toISOString(), ...body }));
    }
  } catch {
    /* 잘못된 요청은 조용히 무시 */
  }
  return new Response(null, { status: 204 });
}
