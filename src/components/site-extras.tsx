"use client";

import { usePathname } from "next/navigation";
import { BackToTop } from "./back-to-top";
import { SiteFooter } from "./site-footer";

export function SiteExtras() {
  if (usePathname() === "/") return null;

  return (
    <>
      <SiteFooter />
      <BackToTop />
    </>
  );
}
