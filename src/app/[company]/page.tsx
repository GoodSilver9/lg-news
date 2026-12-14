import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { BoardPage } from "@/components/board/BoardPage";
import { BoardSkeleton } from "@/components/board/BoardSkeleton";
import { COMPANIES, findCompany } from "@/lib/news/companies";

/** 메인 회사는 "/" 에서 보여 주므로 나머지 회사만 미리 만들어 둔다. */
export function generateStaticParams(): { company: string }[] {
  return COMPANIES.filter((company) => !company.isMain).map((company) => ({ company: company.id }));
}

export async function generateMetadata({ params }: PageProps<"/[company]">): Promise<Metadata> {
  const { company } = await params;
  return { title: findCompany(company)?.name ?? "없는 주소" };
}

async function CompanyBoard({ params }: Pick<PageProps<"/[company]">, "params">) {
  const { company: companyId } = await params;
  const company = findCompany(companyId);
  if (!company) notFound();
  if (company.isMain) redirect("/");

  return <BoardPage company={company} />;
}

export default function CompanyPage({ params }: PageProps<"/[company]">) {
  return (
    <Suspense fallback={<BoardSkeleton />}>
      <CompanyBoard params={params} />
    </Suspense>
  );
}
