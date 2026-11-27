/** 검색창. 자바스크립트 없이도 동작하도록 일반 폼으로 만든다 */
export default function SearchForm({ defaultValue = '' }: { defaultValue?: string }) {
  return (
    <form action="/search" method="get" className="search-form" role="search">
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="찾는 상품을 입력하세요 (예: 전기밥솥, 수분크림)"
        aria-label="상품 검색"
        maxLength={30}
        required
      />
      <button type="submit">검색</button>
    </form>
  );
}
