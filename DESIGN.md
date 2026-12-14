---
name: "소식통"
description: "A team's morning press-clipping file. Company news is bundled across outlets, and a highlighter marks what is new."
colors:
  binder: "#0e3a45"
  binder-tint: "#a9c4c7"
  binder-soft: "#c5d8da"
  paper: "#f6f8f7"
  paper-raised: "#ffffff"
  desk: "#e7edec"
  fold: "#eaefee"
  ink: "#191c20"
  ink-soft: "#2c363b"
  muted: "#536168"
  rule: "#d8dfde"
  rule-strong: "#bfcac9"
  highlight: "#f4ff3d"
  stamp: "#2443c9"
  stamp-soft: "#e1e7fa"
  stamp-rule: "#b9c4ec"
  danger: "#a8271f"
  danger-soft: "#fbeceb"
typography:
  display:
    fontFamily: "Noto Serif KR, AppleMyungjo, Nanum Myeongjo, serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  wordmark:
    fontFamily: "Noto Serif KR, AppleMyungjo, Nanum Myeongjo, serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: "30px"
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Noto Serif KR, AppleMyungjo, Nanum Myeongjo, serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.52
    letterSpacing: "-0.012em"
  title-past:
    fontFamily: "Noto Serif KR, AppleMyungjo, Nanum Myeongjo, serif"
    fontSize: "0.96875rem"
    fontWeight: 600
    lineHeight: 1.5
  title-bundle:
    fontFamily: "Noto Serif KR, AppleMyungjo, Nanum Myeongjo, serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    lineHeight: 1.45
  body:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  tab:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
  time:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    fontFeature: "tnum"
  meta:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.84375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
  label-sm:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.84375rem"
    fontWeight: 600
  label-xs:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 600
  stamp:
    fontFamily: "Noto Sans KR, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    letterSpacing: "0.04em"
rounded:
  control: "7px"
  panel: "10px"
spacing:
  gutter: "48px"
  gutter-narrow: "16px"
components:
  masthead:
    backgroundColor: "{colors.binder}"
    textColor: "{colors.paper}"
    typography: "{typography.wordmark}"
    height: "52px"
    padding: "0 40px 0 48px"
  tab:
    textColor: "{colors.binder-soft}"
    typography: "{typography.tab}"
    rounded: "9px"
    height: "40px"
    padding: "0 20px"
  tab-hover:
    backgroundColor: "rgb(246 248 247 / 0.1)"
    textColor: "{colors.paper}"
  tab-active:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
  button-refresh:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "8px"
    height: "34px"
    padding: "0 14px 0 11px"
  button-refresh-hover:
    backgroundColor: "{colors.paper-raised}"
  button-refresh-busy:
    backgroundColor: "{colors.binder-soft}"
  button-copy:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.control}"
    height: "32px"
    padding: "0 12px 0 10px"
  button-copy-hover:
    textColor: "{colors.stamp}"
  button-copy-failed:
    textColor: "{colors.danger}"
  button-ghost:
    textColor: "{colors.muted}"
    rounded: "6px"
    height: "28px"
    padding: "0 9px"
  button-ghost-hover:
    backgroundColor: "{colors.rule}"
    textColor: "{colors.ink}"
  button-ghost-copied:
    textColor: "{colors.stamp}"
  button-notice-action:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.control}"
    height: "34px"
    padding: "0 14px"
  button-submit:
    backgroundColor: "{colors.binder}"
    textColor: "{colors.paper}"
    rounded: "8px"
    height: "46px"
  button-submit-hover:
    backgroundColor: "#165466"
  button-submit-busy:
    backgroundColor: "{colors.muted}"
  chip-fold:
    textColor: "{colors.stamp}"
    typography: "{typography.label-xs}"
    rounded: "12px"
    height: "24px"
    padding: "0 5px 0 9px"
  chip-fold-open:
    backgroundColor: "{colors.stamp-soft}"
  badge-new:
    textColor: "{colors.stamp}"
    rounded: "4px"
    padding: "0 6px"
  date-stamp:
    textColor: "{colors.stamp}"
    typography: "{typography.stamp}"
    rounded: "3px"
    padding: "5px 8px"
  highlight:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    padding: "0 0.36em"
  bundle-panel:
    backgroundColor: "{colors.fold}"
    rounded: "{rounded.panel}"
    padding: "4px 6px 2px 16px"
  notice-failure:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "18px 20px"
  toast:
    backgroundColor: "{colors.binder}"
    textColor: "{colors.paper}"
    rounded: "{rounded.panel}"
    padding: "11px 16px"
  toast-alert:
    backgroundColor: "{colors.danger}"
    textColor: "#fff"
  lock-sheet:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "12px"
    padding: "36px 36px 32px"
    width: "400px"
  input-password:
    backgroundColor: "{colors.paper-raised}"
    textColor: "{colors.ink}"
    rounded: "8px"
    height: "46px"
    padding: "0 14px"
---

# Design System: 소식통

## Overview

**Creative North Star: "조간 스크랩 철 (The Morning Clipping File)"**

A PR team keeps a clipping file each morning, and this product is that file as a working tool. A binder-coloured frame holds one sheet of cool copy paper. Stories run down the sheet as ruled lines, one line per story, with every outlet that carried the story folded under it. A fluorescent highlighter marks the titles that were not there on the last visit. Older stories lie on the desk beside the sheet, grouped under blue date stamps.

The surface is built for operating. A marketing team opens it several times a day on office PCs and phones to scan what is new, open the original and copy a title with its link. The interface is dense and quiet, with 14px interface text, 19px serif headlines, hairline rules between rows and controls that stay flat. Each article shows a title, an outlet, a time and a link. The screen carries no thumbnails and no article text. The build is light only (`color-scheme: light`) and has no dark theme.

The product must not read as an official LG page, and it carries no LG logo. The wordmark is the product name set in serif. It comes from `PRODUCT_NAME`, currently "소식통", which is a working name.

**Key Characteristics:**
- A binder shell over a paper sheet, with a desk-tinted second column.
- Serif for press headlines and the wordmark, gothic for the product's own words.
- Ruled story rows, with no card around a story.
- One fluorescent yellow with one job.
- Stamp blue for dates, counts, folds and focus.
- One authored motion, the highlighter stroke.
- Light theme only.

## Colors

A cool, low-chroma office palette with two saturated colours that each hold a fixed job. Every key in the frontmatter is the custom property `--color-<key>` in `src/app/globals.css`.

### Primary
- **Binder Teal-Navy** (#0e3a45): The frame around the work. It fills the sticky header and the company tabs, the ground of the lock screen and the not-found screen, the 열기 button on the lock sheet and the refresh toast. It is also the browser theme colour and the favicon ground. The two board shadows are tinted with it.
- **Binder Tint** (#a9c4c7): Secondary text on the binder. It sets the "마지막 갱신" label and today's date, at 6.67:1 against the binder.
- **Binder Soft** (#c5d8da): Labels of the unselected company tabs, at 8.31:1 against the binder. It also fills the 갱신 button while a refresh is in flight.

### Secondary
- **Stamp Blue** (#2443c9): The colour of the date stamp. It draws the date stamps and the "팀 전용" stamp, the numbers in the summary line, the "새 소식" badge, the fold chip ("외 77곳") and the "더 보기" buttons. When a title is hovered the underline turns stamp blue and the title text stays ink. The 복사 button turns stamp blue on hover and after a successful copy. Text selection, the text caret and the focus outline on paper use it. It measures 7.24:1 on paper and 6.51:1 on the desk.
- **Stamp Wash** (#e1e7fa): The fill of a fold chip while its bundle is open.
- **Stamp Rule** (#b9c4ec): The border of a fold chip at rest.

### Tertiary
- **Highlighter Yellow** (#f4ff3d): The band behind the title of a story that was not there on the last visit. The favicon draws the same band on a small sheet. It has no other use.

### Neutral
- **Copy-Paper White** (#f6f8f7): The page ground and the column of new stories. On the binder it becomes the text colour, the selected tab and the 갱신 button. It is the lock sheet. It also backs an opened bundle in the desk column.
- **Raised Paper** (#ffffff): Controls that sit on paper, which are the 복사 button, the 다시 받아오기 button and the password field. The 갱신 button moves to it on hover.
- **Desk Tint** (#e7edec): The column of past stories and the footer.
- **Fold Grey** (#eaefee): The panel of an opened bundle in the paper column.
- **Ink** (#191c20): Titles, body text and the selected tab label. It measures 16.03:1 on paper and 15.65:1 on the highlighter band.
- **Soft Ink** (#2c363b): Outlet names and the body line of the failure notice.
- **Muted Slate** (#536168): Captions, scope labels, bundle times, the footer and ghost buttons at rest. A title the browser has already visited drops to it. It measures 6.01:1 on paper and 5.41:1 on the desk.
- **Hairline Rule** (#d8dfde): The 1px rules between rows, the skeleton bars and the hover fill of a ghost button.
- **Strong Rule** (#bfcac9): Control borders, the rules of the desk column and the footer, and the scrollbar thumb.

### Error
- **Danger Red** (#a8271f): The failure icon, the login error line, the invalid field border, the "복사 안 됨" label and its button border, and the ground of an alert toast. It measures 6.62:1 on paper.
- **Danger Wash** (#fbeceb): The ground of the failure notice.

### Named Rules
**The One Highlighter Rule.** Highlighter yellow has one job, the band behind the title of a story that was not there on the last visit. The favicon depicts that band. No button, badge, background, hover state or status may use it.

**The Stamp Blue Rule.** Stamp blue carries date stamps, counts, the "새 소식" badge, fold chips, "더 보기" buttons, hover underlines, selection, the caret and focus on paper. In the build it appears as text, as 1px and 1.5px borders, as the focus outline and as the selection colour. An open fold chip is filled with stamp wash.

**The Binder Frame Rule.** Binder is the colour of the frame, meaning the header, the tabs and the ground behind the lock sheet. On paper it appears in two places, the 열기 button and the toast. Focus outlines inside the header switch to paper white so they stay visible, and the selected tab keeps a stamp-blue outline.

Some colours are written as literals and have no custom property. The painted ones are `#165466` for the hover of 열기, `#fff` for text on a selection and on the alert toast, and `rgb(246 248 247 / 0.1)` for the hover of an unselected tab. The lock-sheet shadow is tinted with `rgb(3 20 25 / 0.7)`. The fade mask at the end of the tab bar uses `#000`.

## Typography

**Display Font:** Noto Serif KR (with AppleMyungjo, Nanum Myeongjo, serif)
**Body Font:** Noto Sans KR (with Apple SD Gothic Neo, Malgun Gothic, sans-serif)

Both families load through `next/font/google` with `display: swap` and `preload: false`. The serif ships weights 500, 600 and 700. The sans ships 400, 500, 600 and 700.

**Character:** A newspaper headline face carries what the press wrote. A plain gothic carries what the tool says. A reader can tell at a glance which words are quoted from an outlet.

### Hierarchy
- **Display** (serif 700, 1.75rem, 1.2, -0.01em): The wordmark on the lock sheet and the not-found sheet.
- **Wordmark** (serif 700, 1.375rem, 1, -0.01em): The wordmark in the masthead.
- **Headline** (sans 700, 1.375rem, 30px line, -0.02em): The "새로 올라온 기사" heading. It drops to 1.25rem under 640px. The "지난 기사" heading uses the same style at 1.125rem.
- **Title** (serif 600, 1.1875rem, 1.52, -0.012em): Story titles in the paper column, with `text-wrap: pretty`. Under 640px the size is 1.0625rem at 1.5.
- **Title, past** (serif 600, 0.96875rem, 1.5): Story titles in the desk column.
- **Title, bundle** (serif 500, 0.9375rem, 1.45): Titles inside an opened bundle.
- **Body** (sans 400, 0.875rem, 1.5): The base for all interface text. Korean wraps with `word-break: keep-all` and `overflow-wrap: anywhere`.
- **Tab** (sans 500, 0.9375rem): Company tab labels. The selected tab is 700.
- **Time** (sans 500, 0.9375rem, tabular numerals): The time column of a story row. A prefix such as "어제" is 0.8125rem at 400 in muted slate.
- **Meta** (sans 400, 0.84375rem, 1.5): The outlet line, bundle rows, past-item meta and the weekday beside a date stamp. Outlet names inside it are 600 in soft ink.
- **Label** (sans 600, 0.875rem): 갱신, 다시 받아오기 and the "비밀번호" field label. The 열기 button is 1rem at 700.
- **Label, small** (sans 600, 0.84375rem): The 복사 button and the "더 보기" buttons.
- **Label, extra small** (sans 600, 0.8125rem): The fold chip. The ghost copy button uses this size at 500 and the "새 소식" badge uses it at 700.
- **Stamp** (sans 700, 0.8125rem, 0.04em): Date stamps and the "팀 전용" stamp.

The ramp has no fixed ratio. Interface text sits between 13px and 16px, and hierarchy comes from family and weight. The size tokens in code are `--text-xs`, `--text-sm`, `--text-base`, `--text-item`, `--text-title` and `--text-heading`. The 0.84375rem meta size is written as a literal six times and has no custom property.

### Named Rules
**The Press Voice Rule.** Serif is for article titles and the wordmark. Section headings, captions, counts and controls are sans, including "새로 올라온 기사" and "지난 기사".

**The Tabular Time Rule.** Every `time` element and the summary line use tabular numerals (`font-variant-numeric: tabular-nums`), so the time column lines up.

## Layout

The page is one column with three parts, which are a sticky binder header, a two-column work area and a footer. The header is a 52px masthead over a 40px tab bar. The masthead is 48px under 640px.

The work area is a grid of `minmax(0, 1fr) clamp(380px, 36vw, 520px)`. The wide left column is the paper sheet and holds "새로 올라온 기사" for the last 24 hours. The right column is the desk and holds "지난 기사" for the last 7 days. The paper column has 24px above, 56px below, 48px on the left and 44px on the right. The desk column has 24px above, 56px below, 36px on the left and 40px on the right. Side paddings derive from `--gutter` (48px, or 16px under 640px) with small offsets such as `calc(var(--gutter) - 8px)`.

A section head sets the heading and its scope label ("최근 24시간") on one baseline with a 12px gap. The summary line ("새 소식 6건 · 소식 14건 · 기사 119건") is pushed to the right. A 1px rule sits 13px below.

A story row is a three-column grid. The first column is a 78px time column aligned right. The second is the title with the outlet line under it. The third is the 복사 button. The column gap is 20px. A row has 14px above and 12px below, and a 1px rule under every row except the last. An opened bundle spans the title and button columns, 10px under the outlet line.

In the desk column a day group starts 22px below the previous one and opens with a date stamp. Items have 8px above and 7px below, with no rules between them. A day shows five stories first, and the rest wait behind "이날 소식 6건 더 보기". An opened bundle shows four rows first, and the rest wait behind "그 밖 73곳 더 보기".

The footer closes the page on the desk tint with a 1px strong rule above it. It is 13px muted text that names the source: "기사 출처는 구글 뉴스입니다. 제목을 누르면 언론사 원문이 새 창으로 열립니다."

Responsive behaviour as built:
- **1099px and below:** The work area becomes one column and the desk column moves under the paper. The paper's shadow falls downward. Today's date leaves the tab bar.
- **639px and below:** The gutter is 16px. The "마지막 갱신" label is hidden visually and its time stays. Tabs tighten to 13px side padding. A story row restacks so that the time sits on its own line above the title in 13px muted text, and the outlet line shares the last line with the 복사 button. Bundle rows restack to outlet, time and copy over the title. Columns have 18px above and 36px below.
- **479px and below:** The lock sheet padding is 28px 22px 24px.
- **Tab overflow:** Company tabs scroll sideways with the scrollbar hidden. The last 24px fades out through a mask, and the selected tab is scrolled into view.
- **Coarse pointers:** Controls grow slightly, to 38px for 갱신, 36px for 복사, 34px for ghost copy and 30px for the fold chip. An invisible `::after` extends each hit area to 44px. The "더 보기" buttons are 44px tall.

## Elevation & Depth

Depth comes first from tonal layers, in the order binder, paper, desk, with fold grey for an opened bundle. Three shadows exist, and each one marks a sheet lying on another surface. Every shadow has an offset, a blur and a negative spread. No element pairs a shadow with a border. The header stacks at `z-index: 20` and the toast at 30.

### Shadow Vocabulary
- **Paper edge** (`box-shadow: 14px 0 30px -14px rgb(14 58 69 / 0.3)`): The paper column lying over the desk column. At 1099px and below it turns to `0 14px 30px -14px rgb(14 58 69 / 0.3)` and falls onto the desk column underneath.
- **Toast** (`box-shadow: 0 10px 24px -8px rgb(14 58 69 / 0.45)`): The refresh toast floating over the page.
- **Lock sheet** (`box-shadow: 0 28px 48px -22px rgb(3 20 25 / 0.7)`): The paper sheet on the binder ground of the lock screen and the not-found screen.

### Named Rules
**The Sheet-on-a-Surface Rule.** A shadow means a sheet is lying on something, which is the paper column on the desk, the lock sheet on the binder or the toast over the page. Rows and controls are flat in every state. Hover and press add no shadow.

## Shapes

Story rows are square and ruled. Radius grows with the size of the object. A stamp has softly squared corners (3px). The "새 소식" badge has 4px and the ghost button 6px. The 복사 and 다시 받아오기 buttons use the control radius (7px, `--radius-control`). The 갱신 button, the password field and the 열기 button use 8px. The bundle panel, the failure notice and the toast use the panel radius (10px, `--radius-panel`). The lock sheet uses 12px. Only the control and panel radii are tokens, and the others are literals in the stylesheets.

The fold chip is a full pill (12px on a 24px height). A company tab rounds only its top corners (9px) so it reads as an index tab joined to the sheet below. Stamps have a 1.5px border and sit slightly tilted. All other borders are 1px.

The highlighter band has uneven elliptical corners (`0.9em 0.3em 0.7em 0.4em / 0.6em 0.9em 0.5em 0.8em`). It covers 76% of the line height and sits low in the line at 66%. Its trailing edge feathers out over the last 11px. Each wrapped line gets its own band through `box-decoration-break: clone`. The band overhangs the text by 0.36em on both sides.

Icons are Lucide outline icons from `lucide-react` with the default 2-unit stroke on a 24-unit grid. They are 15px in controls, 16px in the toast and 20px in the failure notice.

## Components

Controls are flat, compact and labelled with a Korean verb or noun. Every transition on a control runs for 150ms with `ease-out`. Five buttons move down by 1px while pressed, which are 갱신, 복사, ghost copy, 다시 받아오기 and 열기. The fold chip, the "더 보기" buttons and the tabs have no pressed state.

### Buttons
- **Shape:** Gently rounded rectangles (6px to 8px by size), with no shadow in any state.
- **Refresh (갱신):** The primary action of the board, at the right end of the masthead. Paper fill, ink label at 600, 34px tall, 8px radius, padding `0 14px 0 11px`, with a 15px refresh icon. Hover moves the fill to raised paper. While a refresh runs the button has `aria-busy="true"`, the fill is binder soft and the icon spins at 0.9s per turn.
- **Copy (복사):** One per story row in the paper column. Raised paper fill, 1px strong-rule border, 32px tall, control radius (7px), padding `0 12px 0 10px`, with a 15px copy icon. On hover the border and label turn stamp blue. After a click the label reads "복사함" with a check icon in stamp blue, or "복사 안 됨" with the copy icon. A failed copy turns the border and the label danger red, hovered or not. The label returns after 2.4 seconds.
- **Ghost copy:** The same action in past items and bundle rows. No fill and no border, muted label at 500, 28px tall, 6px radius, padding `0 9px`. Hover fills with the hairline-rule colour and the label turns ink. A successful copy turns the label stamp blue. A failed copy turns the label danger red, hovered or not.
- **Retry (다시 받아오기):** Inside the failure notice. Raised paper fill, 1px strong-rule border, 34px tall, control radius (7px), padding `0 14px`. On hover the border turns ink. The label reads "받아오는 중" while loading.
- **Open (열기):** On the lock sheet. Binder fill, paper label at 1rem and 700, 46px tall, 8px radius, as wide as the sheet. Hover is `#165466`. While pending the fill is muted slate and the label reads "확인하는 중". The "LG전자 기사로 가기" link on the not-found sheet uses the same style.
- **More ("그 밖 73곳 더 보기", "이날 소식 6건 더 보기"):** A text button in stamp blue at 600 with a chevron, 36px tall, underlined on hover. It disappears once pressed, and focus moves to the first newly revealed title.
- **Focus:** A 2px stamp-blue outline with a 2px offset, set once for every focusable element. Inside the header the outline is paper white.

### Chips
- **Fold chip ("외 77곳"):** Opens the other articles about the same story. Stamp-blue label at 600 with a chevron, 1px stamp-rule border, no fill, 24px tall, pill radius (12px), padding `0 5px 0 9px`. Hover darkens the border to stamp blue. When open (`aria-expanded="true"`) the fill is stamp wash and the chevron turns 180 degrees. The number equals the rows the chip reveals. The unit is "곳" for other outlets and "건" for more articles from the same outlet.
- **New badge ("새 소식"):** A small stamp-blue outline label at 700 with a 1px border, 4px radius and padding `0 6px`. It leads the outlet line of a new story, so the new state is also written in words.

### Cards / Containers
A story is never placed in a card. Four containers exist in the build.
- **Bundle panel:** The other articles about a story, opened inline under its row. Fold grey on the paper column and paper white on the desk column, panel radius (10px), padding `4px 6px 2px 16px`, no border and no shadow. Rows are divided by hairlines. In the paper column at 640px and wider a row has a 172px source column for the outlet and time, then a serif title, then a ghost copy button. In the desk column and on phones the title moves under the source line. The panel enters over 220ms from 4px above with a fade.
- **Failure notice:** Takes the place of the list when no stories could be fetched. Danger wash ground, panel radius (10px), padding `18px 20px`. It holds a 20px danger-red warning icon, a 1rem bold title, a body line in soft ink and the retry button. The titles are "구글 뉴스가 요청을 막았습니다", "구글 뉴스에 연결하지 못했습니다", "받아온 기사가 없습니다" and "인터넷에 연결되어 있지 않습니다".
- **Toast:** Reports the result of a refresh without moving the list. Binder fill, paper label at 500, panel radius (10px), padding `11px 16px`, a 16px icon and the toast shadow. It is centred 24px above the bottom edge, or 16px under 640px, and is at most 560px wide. It rises 8px with a fade over 220ms. A failed refresh uses danger red with white text. It leaves after 5 seconds for a result, 6 for a cooldown and 8 for an error.
- **Lock sheet:** One paper sheet centred on the binder ground. 12px radius, at most 400px wide, padding `36px 36px 32px`, with the lock-sheet shadow. It holds the wordmark with the "팀 전용" stamp opposite, a muted lead line, the password field and 열기. The not-found screen reuses the sheet with "없는 주소입니다." and one link.

### Inputs / Fields
- **Style:** The build has one field, the team password. Raised paper fill, 1px muted-slate border, 8px radius, 46px tall, padding `0 14px`, 1rem text. Its label "비밀번호" sits above at 600.
- **Hover / Focus:** Hover turns the border ink. Focus adds the global 2px stamp-blue outline at a 2px offset, and the caret is stamp blue.
- **Error:** `aria-invalid="true"` turns the border danger red. The message appears under the field in danger red, in a line that keeps 21px reserved so the sheet does not jump.
- **Contrast:** The resting border is muted slate (#536168), about 5.9:1 against the sheet, so the field boundary clears the 3:1 floor for controls.

### Navigation
- **Masthead:** The wordmark sits on the left and links to the main company. On the right are "마지막 갱신" with its time and the 갱신 button. Today's date ("2026년 12월 14일 월요일") closes the tab bar at 1100px and wider.
- **Company tabs:** Index tabs along the bottom edge of the binder. Each is 40px tall with padding `0 20px` and a 2px gap. An unselected tab has a binder-soft label and no fill. Hover adds paper at 10% and turns the label paper white. The selected tab (`aria-current="page"`) is paper white with an ink label at 700, so it joins the sheet below. Tab focus outlines are inset by 3px.
- **No counts on tabs:** Tabs carry no count chips. A count per company would need a Google News request for every company on each view. For the same reason the tab links are not prefetched.

### Story Row and Highlighter
The signature of the system. A row holds the time, a serif title that opens the original in a new tab, the outlet line and the 복사 button.
- **New story:** The title is wrapped in the highlighter band and the outlet line starts with the "새 소식" badge. A story is new when this browser did not see it on the last visit. A first visit marks nothing. The mark stays for the whole visit, and stories that arrive through 갱신 are marked as well.
- **Draw motion:** The band draws from left to right once. Its `background-size` grows from 0% to 100% over 520ms with `cubic-bezier(0.16, 1, 0.3, 1)`. Rows start 70ms apart, up to eight steps. When the stroke finishes the draw class is removed, so a reordered list does not draw again. Under `prefers-reduced-motion: reduce` the band appears complete with no animation.
- **Hover / Visited:** Hover adds a 1px underline in stamp blue, 0.24em below the text. A visited title turns muted slate.
- **Time:** Today's stories show "11:58". Yesterday's show "어제 17:54" with the prefix smaller and muted.
- **Past item:** The desk column uses a lighter form with no time column. A smaller serif title sits over one meta line with the outlet, the time, a fold chip and a ghost copy button at the right edge. The desk column never shows the highlighter.

### Date Stamp
A rubber date stamp opens each day group in the desk column. It reads "2026.12.13 日", the date with dots and the weekday in Hanja, in stamp blue at 700 with 0.04em tracking. It has a 1.5px stamp-blue border, 3px radius and padding `5px 8px`. Stamps tilt by -1.4 degrees or 1 degree on alternating days. The weekday in Korean ("일요일") follows in muted meta text. The lock sheet carries one stamp, "팀 전용", tilted by 2 degrees.

### Loading and Empty States
- **Skeleton:** The real frame with six placeholder rows in the paper column. Each row has an 18px bar at 72% width and a 14px bar at 24% width, in the hairline-rule colour with a 4px radius. The bars pulse between 50% and full opacity every 1.2 seconds.
- **Empty:** A muted sentence in place of the list, such as "최근 24시간 동안 올라온 기사가 없습니다." or "24시간보다 앞선 기사가 아직 없습니다."

## Do's and Don'ts

### Do:
- **Do** keep highlighter yellow (#f4ff3d) for the band behind a new story's title, and pair it with the "새 소식" badge.
- **Do** set article titles and the wordmark in Noto Serif KR, and set everything the product itself says in Noto Sans KR.
- **Do** give each story one row and separate rows with 1px hairline rules (#d8dfde).
- **Do** use tabular numerals for every time and count.
- **Do** keep binder (#0e3a45) on the frame, which is the header, the tabs and the lock-screen ground.
- **Do** show the result of an action in the control that took it, as 복사 does with "복사함" and "복사 안 됨".
- **Do** put the failure notice in place of the list when stories could not be fetched.
- **Do** extend hit areas to 44px on coarse pointers with an invisible `::after`.
- **Do** switch off the highlighter draw and the bundle unfold under `prefers-reduced-motion: reduce`.

### Don't:
- **Don't** use highlighter yellow for buttons, badges, backgrounds, hover states or status.
- **Don't** add count chips to the company tabs, and don't prefetch the tab links.
- **Don't** wrap a story in a card or give it a thumbnail.
- **Don't** replay the highlighter stroke on a story that has already been drawn.
- **Don't** add a shadow to a row or a control, on hover or at rest.
- **Don't** set the product's own headings, captions or controls in serif.
- **Don't** use the LG logo or make the product read as an official LG page.
