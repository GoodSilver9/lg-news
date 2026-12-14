import type { Metadata } from "next";
import { Suspense } from "react";
import { BoardPage } from "@/components/board/BoardPage";
import { BoardSkeleton } from "@/components/board/BoardSkeleton";
import { MAIN_COMPANY } from "@/lib/news/companies";

export const metadata: Metadata = { title: MAIN_COMPANY.name };

/** 첫 화면은 메인 회사(LG전자)다. */
export default function HomePage() {
  return (
    <Suspense fallback={<BoardSkeleton />}>
      <BoardPage company={MAIN_COMPANY} />
    </Suspense>
  );
}
