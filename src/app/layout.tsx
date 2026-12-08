import type { Metadata } from "next";
import "./globals.css";
import { SiteExtras } from "../components/site-extras";

export const metadata: Metadata = {
  title: "BUYORNOT",
  description: "함께 고르는 구매 고민 투표 커뮤니티",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- The App Router root layout loads this stylesheet site-wide. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@100..900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {children}
        <SiteExtras />
      </body>
    </html>
  );
}
