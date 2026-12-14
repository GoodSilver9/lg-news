import type { Metadata, Viewport } from "next";
import { Noto_Sans_KR, Noto_Serif_KR } from "next/font/google";
import { PRODUCT_NAME } from "@/lib/news/companies";
import "./globals.css";

/** 한글 글꼴은 글자 묶음별로 나뉘어 있어 화면에 쓰인 글자만 내려받는다. */
const sans = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
  display: "swap",
  preload: false,
});

const serif = Noto_Serif_KR({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-noto-serif-kr",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: { default: PRODUCT_NAME, template: `%s · ${PRODUCT_NAME}` },
  description: "회사별 최신 기사를 모아 보는 팀 내부용 화면",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#0e3a45",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
