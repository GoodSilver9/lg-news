import type { Company } from "./types";

/** 화면에 적는 이름. 임시로 붙인 이름이라 바꾸려면 여기만 고치면 된다. */
export const PRODUCT_NAME = "소식통";

/**
 * 화면에 나오는 회사 목록. 회사를 더하려면 여기에 한 줄을 넣는다.
 * 그룹 이름("삼성", "SK")만 넣으면 야구단이나 다른 계열사 기사가 섞이므로 회사 이름으로 검색한다.
 */
export const COMPANIES: readonly Company[] = [
  { id: "lg-electronics", name: "LG전자", query: "LG전자", aliases: ["LG전자", "엘지전자"], isMain: true },
  { id: "samsung-electronics", name: "삼성전자", query: "삼성전자", aliases: ["삼성전자"], isMain: false },
  { id: "sk-hynix", name: "SK하이닉스", query: "SK하이닉스", aliases: ["SK하이닉스", "하이닉스"], isMain: false },
  {
    id: "hyundai-motor",
    name: "현대자동차",
    query: "현대자동차 OR 현대차",
    aliases: ["현대자동차", "현대차"],
    isMain: false,
  },
];

export const MAIN_COMPANY: Company = COMPANIES.find((company) => company.isMain) ?? COMPANIES[0];

export function findCompany(id: string): Company | undefined {
  return COMPANIES.find((company) => company.id === id);
}
