/** 저장본에서 검색어가 아닌 목록을 구분하는 키 */
export const BEST_PREFIX = 'best:';
export const GOLDBOX_KEY = 'goldbox';
export const bestKey = (categoryId: number) => `${BEST_PREFIX}${categoryId}`;
