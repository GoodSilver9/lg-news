---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/[company]/page.tsx","src/components/board/NewsBoard.tsx","src/app/login/page.tsx"]
---

# Surface brief: company news board

## Scope and mode

The board at `/` (LG전자) and `/[company]`, plus the lock screen at `/login`. Operate mode: a team scans, opens and copies.

## Audience, job, constraints

- A Korean marketing team on office PCs and phones, several visits a day.
- Job: see what was newly posted about LG전자 (then 삼성전자, SK하이닉스, 현대자동차), open the original, copy title and link.
- Constraints: title, outlet, time and link only. Google News RSS caps at about 100 items per query. No database. Must not look like an official LG page.

## Chosen direction

조간 스크랩 철 (morning press-clipping file). The user chose it on 2026-12-14 from five sketches. The approved sketch is `.impeccable/mocks/decision/model-pick.html` and the build matches its composition.

Memorable moment: a highlighter stroke lands on the title of each story that arrived since the last visit.

## Unresolved

- "소식통" is a working product name the user has not confirmed.
- Whether Google News RSS answers from Vercel is untested until the first deploy.
- Copied links are Google News redirect URLs, which are long.

## Direction contract

THESIS: A PR team's morning clipping file as a working tool: stories bundled across outlets, new ones marked by a highlighter. It refuses the thumbnail card grid and the newspaper front page.

OWN-WORLD: Binder teal-navy shell (#0E3A45) over cool copy-paper white (#F6F8F7), ink #191C20. One fluorescent yellow (#F4FF3D) appears only behind new titles. Stamp blue (#2443C9) carries date stamps, counts, links and focus. Serif headlines (Noto Serif KR), gothic captions and controls (Noto Sans KR), tabular times. Hairline rules, no cards.

STORY: The visitor sees at once which stories are new and how many outlets carried each, opens the original or copies title and link, and can tell new from past.

FIRST VIEWPORT: Binder header 52px with the brand left, last-refreshed time and the 갱신 button right. Company tabs below as index tabs, the selected tab in paper white. Left, the larger column: "새로 올라온 기사 · 최근 24시간" with a time column, serif title, outlet plus an "외 N곳" fold, and a 복사 button; one bundle opens inline. Right, a desk-tinted column up to 520px: "지난 기사 · 최근 7일" grouped under blue date stamps. The primary action 갱신 sits top right.

FORM: Press-clipping file, candidate 1 of 7 on the grounded list; the user picked it over the assigned candidate 7. Signature move: the highlighter stroke, drawn once when a story newly arrives. seed:6627fa41bdfebfb6

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
