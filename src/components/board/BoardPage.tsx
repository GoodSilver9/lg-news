import { getBoardData } from "@/lib/news/board-data";
import type { Company } from "@/lib/news/types";
import { NewsBoard } from "./NewsBoard";

interface BoardPageProps {
  readonly company: Company;
}

/** 서버에서 기사 목록을 준비해 화면에 넘긴다. */
export async function BoardPage({ company }: BoardPageProps) {
  const { snapshot, tabs } = await getBoardData(company.id);

  return (
    <NewsBoard
      key={company.id}
      company={{ id: company.id, name: company.name }}
      tabs={tabs}
      initialSnapshot={snapshot}
    />
  );
}
