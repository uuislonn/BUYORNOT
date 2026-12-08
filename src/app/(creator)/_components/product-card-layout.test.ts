import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { ProductCardBrand } from "./product-card-brand";
import { ProductCardLayout } from "./product-card-layout";
import styles from "./creator.module.css";

it("카테고리를 중복 없이 첫 해시태그로 표시한다", () => {
  const html = renderToStaticMarkup(
    createElement(ProductCardLayout, {
      author: "서연",
      product: { name: "가디건", url: "https://example.com", price: 90000 },
      image: null,
      actions: "저장 버튼",
      commentAction: "댓글 버튼",
      concern: "데님에 어울릴까요?",
      category: "의류",
      tags: ["데일리", "#의류", "의류", "출근룩"],
      tagDetails: createElement("span", null, "#165cm"),
    }),
  );

  expect(html.match(/#[^<]+/g)).toEqual([
    "#의류",
    "#데일리",
    "#출근룩",
    "#165cm",
  ]);
  const labels = [
    "서연",
    "#의류",
    "#출근룩",
    "#165cm",
    "저장 버튼",
    "가디건",
    "데님에 어울릴까요?",
    "댓글 버튼",
  ];
  expect(labels.map((label) => html.indexOf(label))).toEqual(
    labels.map((label) => html.indexOf(label)).sort((a, b) => a - b),
  );
});

it("브랜드 행을 사진 아래와 본문 위에 표시하고 로고가 없으면 별표를 표시한다", () => {
  const html = renderToStaticMarkup(
    createElement(ProductCardLayout, {
      author: "서연",
      product: {
        name: "가디건",
        brand: "OAFISH",
        url: "https://example.com",
        price: null,
      },
      image: "상품 사진",
      concern: "고민 본문",
      category: "의류",
    }),
  );
  expect(html).toContain("/brand-logos/oafish.png");
  expect(html.indexOf("상품 사진")).toBeLessThan(html.indexOf(">OAFISH<"));
  expect(html.indexOf(">OAFISH<")).toBeLessThan(html.indexOf("고민 본문"));
  const fallback = renderToStaticMarkup(
    createElement(ProductCardBrand, { brand: "다른 브랜드" }),
  );
  expect(fallback).toContain(">*<");
  expect(fallback).toContain("다른 브랜드");
});

it("피드는 브랜드·상품명·가격을 유리 패널 안에 모으고 본문부터 투표 영역을 배치한다", () => {
  const html = renderToStaticMarkup(
    createElement(
      ProductCardLayout,
      {
        feed: true,
        author: "유진",
        product: {
          name: "헤어리 울 블렌드 니트",
          brand: "OURHOPE",
          url: "https://example.com/item",
          price: 60040,
        },
        image: "상품 사진",
        concern: "데님에 어울릴까요?",
        commentAction: "댓글 버튼",
        category: "의류",
      },
      "투표 현황과 버튼",
    ),
  );
  const link = html.match(/<a\b[^>]*>[^]*?<\/a>/)?.[0];
  expect(link).toContain('href="https://example.com/item"');
  expect(link).toContain('target="_blank"');
  expect(link).toContain(styles.feedGlass);
  expect(link).toContain("OURHOPE");
  expect(link).toContain("헤어리 울 블렌드 니트");
  expect(link).toContain("60,040원");
  expect(html).not.toContain(styles.shoppingHover);
  const body = html.slice(html.indexOf(`class="${styles.cardBody}"`));
  expect(body).not.toContain("OURHOPE");
  expect(body.indexOf("데님에 어울릴까요?")).toBeLessThan(
    body.indexOf("댓글 버튼"),
  );
  expect(body.indexOf("댓글 버튼")).toBeLessThan(
    body.indexOf("투표 현황과 버튼"),
  );
});

it.each([
  [{ height_cm: "165", weight_kg: "52" }, ["#165cm", "#52kg"]],
  [{ height_cm: "165" }, ["#165cm"]],
  [{ weight_kg: "52" }, ["#52kg"]],
  [{ height_cm: " ", weight_kg: "" }, []],
])(
  "피드 작성자 옆에는 입력한 키·몸무게만 표시한다: %j",
  (bodyMeasurements, expected) => {
    const html = renderToStaticMarkup(
      createElement(ProductCardLayout, {
        feed: true,
        author: "유진",
        category: "의류",
        tags: ["데일리", "쿨톤"],
        bodyMeasurements,
        product: { name: "니트", url: "https://example.com", price: null },
        image: null,
        concern: "고민",
      }),
    );
    const header = html.slice(0, html.indexOf(`<a `));
    const text = header.replace(/<[^>]*>/g, "");
    expect(text.match(/#[^#유]+/g) ?? []).toEqual(expected);
    expect(text).not.toContain("#의류");
    expect(text).not.toContain("#데일리");
    expect(text).not.toContain("#쿨톤");
    expect(text).not.toContain("undefined");
  },
);
