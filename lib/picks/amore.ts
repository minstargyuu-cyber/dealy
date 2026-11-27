/** 아모레몰 상품 페이지 (상품정보제공 고시에서 전성분·용량·사용법을 확인) */
export const AMORE = (sn: number) => ({
  label: '아모레몰 상품정보 고시',
  url: `https://www.amoremall.com/kr/ko/product/detail?onlineProdSn=${sn}`,
});
