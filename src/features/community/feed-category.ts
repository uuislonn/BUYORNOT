import { itemCategory } from "../../app/(creator)/_lib/product-category";
import { categories, type FeedPost } from "./types";

export type FeedCategory = (typeof categories)[number];
type LuxuryCategory = Exclude<FeedCategory, "전체" | "명품">;

const luxuryCategories = ["의류", "뷰티", "신발", "잡화"] as const;
export const luxuryFilterOptions = ["이전", ...luxuryCategories, "명품"];

export function parseFeedCategory(value: string | null): FeedCategory {
  return categories.find((category) => category === value) ?? "전체";
}

export function parseLuxuryCategory(
  value: string | null,
): LuxuryCategory | null {
  return luxuryCategories.find((category) => category === value) ?? null;
}

export function matchesFeedCategory(
  post: {
    category: FeedPost["category"];
    product: Pick<FeedPost["product"], "name">;
  },
  category: FeedCategory,
  luxuryCategory: LuxuryCategory | null,
) {
  if (category === "전체") return true;
  if (post.category !== category) return false;
  if (category !== "명품" || !luxuryCategory) return true;

  const name = post.product.name;
  const productCategory = /점퍼|후드티|스웨터/i.test(name)
    ? "의류"
    : itemCategory(name);
  return productCategory === luxuryCategory;
}
