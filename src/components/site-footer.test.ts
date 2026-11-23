import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import RootLayout from "../app/layout";

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname }));
beforeEach(() => usePathname.mockReturnValue("/community"));

it("keeps the shared footer and back-to-top control off the home page", () => {
  usePathname.mockReturnValue("/");
  const html = renderToStaticMarkup(
    RootLayout({ children: createElement("footer", null, "기존 홈 푸터") }),
  );
  expect(html.match(/<footer\b/g)).toHaveLength(1);
  expect(html).toContain("기존 홈 푸터");
  expect(html).not.toContain('aria-label="사이트 하단 정보"');
});

it("shares a single footer with working destinations and accessible guide controls", () => {
  const html = renderToStaticMarkup(
    RootLayout({ children: createElement("main", null, "페이지 내용") }),
  );
  expect(html.match(/<footer\b/g)).toHaveLength(1);
  expect(html.indexOf("<footer")).toBeGreaterThan(html.indexOf("</main>"));
  for (const path of ["/", "/community", "/creators", "/account"])
    expect(html).toContain(`href="${path}"`);
  expect(html).toContain('aria-label="사이트 하단 정보"');
  expect(html).toContain('aria-labelledby="footer-guide-title"');
  expect(html).toContain('aria-label="안내 닫기"');
  expect(html).toContain("개인정보 안내");
  expect(html).not.toContain('href="#"');
  expect(html).not.toContain("mailto:");
});
