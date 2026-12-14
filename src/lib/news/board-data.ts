import { getNews } from "./cache";
import { COMPANIES } from "./companies";
import type { NewsSnapshot } from "./types";

export interface CompanyTab {
  readonly id: string;
  readonly name: string;
  readonly href: string;
}

export interface BoardData {
  readonly snapshot: NewsSnapshot;
  readonly tabs: readonly CompanyTab[];
}

/** 메인 회사는 "/" 에서, 나머지는 "/회사-id" 에서 보여 준다. */
export const COMPANY_TABS: readonly CompanyTab[] = COMPANIES.map((company) => ({
  id: company.id,
  name: company.name,
  href: company.isMain ? "/" : `/${company.id}`,
}));

/**
 * 한 회사의 화면에 필요한 것.
 * 보고 있는 회사의 기사만 받는다. 탭마다 소식 수를 적으려면 회사 수만큼 구글 뉴스에 더 요청해야 해서 뺐다.
 */
export async function getBoardData(companyId: string): Promise<BoardData> {
  return { snapshot: await getNews(companyId), tabs: COMPANY_TABS };
}
