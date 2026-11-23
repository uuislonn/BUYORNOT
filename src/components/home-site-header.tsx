"use client";

import Link from "next/link";
import styles from "./home-site-header.module.css";

interface SiteHeaderProps {
  currentPage: "home" | "community" | "curation";
  onAccount: () => void;
  loggedIn?: boolean;
  busy?: boolean;
  accountLabel?: string;
}

export function HomeSiteHeader({
  currentPage,
  onAccount,
  loggedIn = false,
  busy = false,
  accountLabel,
}: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link
          href="/"
          className={styles.logo}
          aria-label="Buy or Not 홈"
          aria-current={currentPage === "home" ? "page" : undefined}
        >
          <span>Buy or Not</span>
        </Link>
        <nav className={styles.nav} aria-label="주 메뉴">
          <Link
            href="/creators/seoa"
            aria-current={currentPage === "curation" ? "page" : undefined}
          >
            Curation Room
          </Link>
          <Link
            href="/community"
            aria-current={currentPage === "community" ? "page" : undefined}
          >
            Community
          </Link>
        </nav>
        <button className={styles.account} disabled={busy} onClick={onAccount}>
          {accountLabel ?? (loggedIn ? "Logout" : "Login")}
        </button>
      </div>
    </header>
  );
}
