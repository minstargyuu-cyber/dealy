import { siteLd } from '@/lib/schema';

/**
 * 첫 화면에만 넣는 사이트 신원(Organization · WebSite).
 * 무엇을 왜 넣고 뺐는지는 lib/schema.ts 의 머리 주석에 적어 뒀다.
 */
export default function SiteSchema() {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd()) }} />;
}
