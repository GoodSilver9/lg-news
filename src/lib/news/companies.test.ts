import { describe, expect, test } from "vitest";
import { COMPANIES, MAIN_COMPANY, findCompany } from "./companies";

describe("회사 목록", () => {
  test("메인 회사는 LG전자 하나다", () => {
    expect(COMPANIES.filter((company) => company.isMain).map((company) => company.name)).toEqual([
      "LG전자",
    ]);
    expect(MAIN_COMPANY.id).toBe("lg-electronics");
  });

  test("id는 겹치지 않고 주소에 쓸 수 있는 글자만 쓴다", () => {
    const ids = COMPANIES.map((company) => company.id);

    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  test("회사마다 검색어와 제목에서 뺄 표기가 있다", () => {
    for (const company of COMPANIES) {
      expect(company.query).not.toBe("");
      expect(company.aliases.length).toBeGreaterThan(0);
    }
  });

  test("id로 회사를 찾는다", () => {
    expect(findCompany("sk-hynix")?.name).toBe("SK하이닉스");
  });

  test("없는 id는 undefined를 돌려준다", () => {
    expect(findCompany("lg-twins")).toBeUndefined();
    expect(findCompany("")).toBeUndefined();
  });
});
