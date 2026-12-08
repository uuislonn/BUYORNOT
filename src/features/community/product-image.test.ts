import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { ProductImage } from "./product-image";
import { seedPosts } from "./seed";
import styles from "./community.module.css";

it("피드 사진의 브랜드 중복 표시를 숨기되 이미지와 상세 화면의 브랜드는 유지한다", () => {
  const post = { ...seedPosts[0], myVote: null };
  const feed = renderToStaticMarkup(
    createElement(ProductImage, { post, eager: true, showBrand: false }),
  );
  const detail = renderToStaticMarkup(
    createElement(ProductImage, { post, eager: true }),
  );
  expect(feed).toContain("<img");
  expect(feed).not.toContain(styles.brandBadge);
  expect(detail).toContain(styles.brandBadge);
});

it("상품 사진이 없어도 피드에 대체 이미지를 표시한다", () => {
  const post = {
    ...seedPosts[0],
    myVote: null,
    product: { ...seedPosts[0].product, image: "" },
  };
  const html = renderToStaticMarkup(
    createElement(ProductImage, { post, eager: false, showBrand: false }),
  );
  expect(html).toContain('role="img"');
  expect(html).toContain("사진을 불러올 수 없어");
  expect(html).not.toContain(styles.brandBadge);
});
