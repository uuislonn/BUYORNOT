import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import curationStyles from "../../app/(creator)/_components/creator.module.css";
import { PostDetail } from "./post-detail";
import layout from "./post-detail.module.css";
import { seedPosts } from "./seed";

vi.mock("./actions", () => ({}));

it("shows a wide dialog with a linked photo and voting beside the comments", () => {
  const post = { ...seedPosts[0], visibility: "PUBLIC" as const, myVote: null };
  const html = renderToStaticMarkup(
    createElement(PostDetail, {
      post,
      viewer: { id: post.authorId, nickname: post.nickname },
      onClose: vi.fn(),
      onEdit: vi.fn(),
      onRemove: vi.fn(),
      onLogin: vi.fn(),
      onUpdate: vi.fn(),
    }),
  );

  expect(html).toContain(`class="${curationStyles.dialog} `);
  expect(html).toContain(layout.detailDialog);
  expect(html).toContain(layout.columns);
  expect(html).toContain("살말 고민 자세히 보기");
  expect(html).toContain(post.product.name);
  expect(html).toContain('aria-label="닫기"');
  expect(html).toContain('aria-label="게시글 공유하기"');
  expect(html).toContain('aria-label="게시글 관리"');
  const photoLink = html.match(/<a\b[^>]*>[^]*?<\/a>/)?.[0];
  expect(photoLink).toContain(`href="${post.product.url}"`);
  expect(photoLink).toContain('target="_blank"');
  expect(photoLink).toContain("<img");
  expect(photoLink).toContain(curationStyles.shoppingHover);
  expect(html).toMatch(
    /쇼핑몰에서 보기[\s\S]*aria-label="BUY 투표 비율"[\s\S]*댓글을 불러오는 중/,
  );
});

it("상세 화면에서 카테고리와 작성 태그, 키·퍼스널컬러를 함께 표시한다", () => {
  const post = {
    ...seedPosts[0],
    tags: ["데일리", "출근룩"],
    bodyProfile: { height_cm: "165", personal_color: "여름 쿨톤" },
    myVote: null,
  };
  const html = renderToStaticMarkup(
    createElement(PostDetail, {
      post,
      viewer: null,
      onClose: vi.fn(),
      onEdit: vi.fn(),
      onRemove: vi.fn(),
      onLogin: vi.fn(),
      onUpdate: vi.fn(),
    }),
  );
  const text = html.replace(/<[^>]*>/g, "");
  for (const tag of [
    `#${post.category}`,
    "#데일리",
    "#출근룩",
    "#165cm",
    "#여름 쿨톤",
  ]) {
    expect(text).toContain(tag);
    expect(text.indexOf(tag)).toBeGreaterThan(text.indexOf(post.nickname));
    expect(text.indexOf(tag)).toBeLessThan(text.lastIndexOf(post.product.name));
  }
});
