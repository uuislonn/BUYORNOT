"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteHeader } from "../../components/site-header";
import {
  deletePost,
  getPost,
  loadCommunity,
  setCommunityProductSaved,
} from "./actions";
import { categories, type FeedPost, type Viewer } from "./types";
import { ProductCardLayout } from "../../app/(creator)/_components/product-card-layout";
import { CommentButton } from "../../app/(creator)/_components/comment-button";
import { SaveHeart } from "../../app/(creator)/_components/save-heart";
import { PostDetail } from "./post-detail";
import { ProductImage } from "./product-image";
import { VoteButtons } from "./vote-buttons";
import { PostForm } from "./post-form";
import { Modal } from "./modal";
import styles from "./community.module.css";
import { CategoryFilter } from "./category-filter";
import { SortMenu } from "./sort-menu";
import { compareFeedPosts, parseFeedSort, type FeedSort } from "./feed-sort";
import {
  luxuryFilterOptions,
  matchesFeedCategory,
  parseFeedCategory,
  parseLuxuryCategory,
  type FeedCategory,
} from "./feed-category";
export default function Community() {
  const router = useRouter();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savingIds, setSavingIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState<FeedCategory>("전체");
  const [luxuryCategory, setLuxuryCategory] = useState(
    parseLuxuryCategory(null),
  );
  const [sort, setSort] = useState<FeedSort>("latest");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<{ url: string; post?: FeedPost } | null>(
    null,
  );
  const [detail, setDetail] = useState<FeedPost | null>(null);
  const [remove, setRemove] = useState<FeedPost | null>(null);
  const [openingPost, setOpeningPost] = useState(false);
  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const r = await loadCommunity();
      if (r.ok) {
        setPosts(r.data.posts);
        setViewer(r.data.viewer);
        setSavedIds(r.data.savedIds);
      } else setError(r.error);
    } catch {
      setError("피드를 불러오지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    let detailRequest = 0;
    loadCommunity()
      .then((r) => {
        if (!active) return;
        if (r.ok) {
          setPosts(r.data.posts);
          setViewer(r.data.viewer);
          setSavedIds(r.data.savedIds);
        } else setError(r.error);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError("피드를 불러오지 못했습니다. 다시 시도해 주세요.");
          setLoading(false);
        }
      });
    function sync() {
      const q = new URLSearchParams(location.search);
      const selected = parseFeedCategory(q.get("category"));
      setCategory(selected);
      setLuxuryCategory(
        selected === "명품"
          ? parseLuxuryCategory(q.get("luxuryCategory"))
          : null,
      );
      setSort(parseFeedSort(q.get("sort")));
      const request = ++detailRequest;
      const id = q.get("post");
      if (!id) {
        setDetail(null);
        setOpeningPost(false);
        return;
      }
      setOpeningPost(true);
      getPost(id)
        .then((result) => {
          if (!active || request !== detailRequest) return;
          if (result.ok) {
            setDetail(result.data);
            setPosts((previous) =>
              previous.map((post) =>
                post.id === result.data.id ? result.data : post,
              ),
            );
          } else {
            setDetail(null);
            setError(result.error);
          }
        })
        .catch(() => {
          if (active && request === detailRequest)
            setError(
              "공유된 게시글을 불러오지 못했습니다. 다시 시도해 주세요.",
            );
        })
        .finally(() => {
          if (active && request === detailRequest) setOpeningPost(false);
        });
    }
    queueMicrotask(() => {
      if (active) sync();
    });
    window.addEventListener("popstate", sync);
    return () => {
      active = false;
      window.removeEventListener("popstate", sync);
    };
  }, []);
  function closeDetail() {
    setDetail(null);
    const url = new URL(location.href);
    if (url.searchParams.has("post")) {
      url.searchParams.delete("post");
      history.replaceState(null, "", url);
    }
  }
  function filter(
    c: FeedCategory,
    s: FeedSort,
    item: typeof luxuryCategory = null,
  ) {
    setCategory(c);
    setLuxuryCategory(item);
    setSort(s);
    const url = new URL(location.href);
    if (c === "전체") url.searchParams.delete("category");
    else url.searchParams.set("category", c);
    if (item) url.searchParams.set("luxuryCategory", item);
    else url.searchParams.delete("luxuryCategory");
    if (s === "latest") url.searchParams.delete("sort");
    else url.searchParams.set("sort", s);
    history.pushState(null, "", url);
  }
  function write() {
    if (!viewer) {
      router.push("/login");
      return;
    }
    setForm({ url: "" });
  }
  function update(p: FeedPost) {
    setPosts((prev) => prev.map((x) => (x.id === p.id ? p : x)));
    setDetail((prev) => (prev?.id === p.id ? p : prev));
  }
  async function toggleSaved(id: string) {
    if (!viewer) return router.push("/login");
    if (savingIds.includes(id)) return;
    const wasSaved = savedIds.includes(id);
    function showSaved(saved: boolean) {
      setSavedIds((previous) =>
        saved
          ? [...new Set([...previous, id])]
          : previous.filter((item) => item !== id),
      );
    }
    setSavingIds((previous) => [...previous, id]);
    setError("");
    showSaved(!wasSaved);
    try {
      const result = await setCommunityProductSaved(id, !wasSaved);
      if (!result.ok) throw new Error(result.error);
      showSaved(result.data);
    } catch (error) {
      showSaved(wasSaved);
      setError(
        error instanceof Error
          ? error.message
          : "저장하지 못했어요. 다시 시도해 주세요.",
      );
    } finally {
      setSavingIds((previous) => previous.filter((item) => item !== id));
    }
  }
  async function destroy() {
    if (!remove) return;
    setBusy(true);
    try {
      const r = await deletePost(remove.id);
      if (r.ok) {
        setPosts((p) => p.filter((x) => x.id !== remove.id));
        setRemove(null);
        setDetail(null);
      } else setError(r.error);
    } catch {
      setError("삭제하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }
  const visible = posts
    .filter((p) => matchesFeedCategory(p, category, luxuryCategory))
    .sort((a, b) => compareFeedPosts(a, b, sort));
  async function openDetail(id: string) {
    if (openingPost) return;
    setOpeningPost(true);
    try {
      const result = await getPost(id);
      if (result.ok) {
        update(result.data);
        setDetail(result.data);
      } else setError(result.error);
    } catch {
      setError("게시글을 불러오지 못했습니다. 다시 시도해 주세요.");
    } finally {
      setOpeningPost(false);
    }
  }
  return (
    <>
      <div className={styles.app}>
        <SiteHeader
          currentPage="community"
          loggedIn={!!viewer}
          busy={busy}
          onAccount={() => router.push(viewer ? "/account" : "/login")}
        />
        <main className={styles.main}>
          <h1 className={styles.pageTitle}>살까 말까, 함께 골라요</h1>
          <p className={styles.pageDescription}>
            고민 중인 상품을 올리고, 다른 사람들의 의견을 들어보세요.
          </p>
          <div className={styles.toolbar}>
            <CategoryFilter
              categories={
                category === "명품" ? luxuryFilterOptions : categories
              }
              value={luxuryCategory ?? category}
              onChange={(c) => {
                if (c === "이전") filter("전체", sort);
                else if (category === "명품")
                  filter("명품", sort, parseLuxuryCategory(c));
                else filter(parseFeedCategory(c), sort);
              }}
            />
            <div className={styles.sort}>
              <SortMenu
                value={sort}
                onChange={(value) =>
                  filter(category, parseFeedSort(value), luxuryCategory)
                }
              />
            </div>
            <button
              className={`${styles.primary} ${styles.writeButton}`}
              onClick={write}
            >
              살말 고민 올리기
            </button>
          </div>
          {!loading && !error && (
            <p className={styles.feedStatus} role="status">
              {luxuryCategory ? `${category} ${luxuryCategory}` : category} 고민{" "}
              {visible.length}개
            </p>
          )}

          {error && (
            <div role="alert" className={styles.error}>
              {error} <button onClick={refresh}>다시 불러오기</button>
            </div>
          )}
          {openingPost && <p role="status">공유된 게시글을 불러오는 중…</p>}
          {loading ? (
            <div role="status" className={styles.empty}>
              모두의 고민을 불러오는 중…
            </div>
          ) : visible.length === 0 ? (
            <div className={styles.empty}>
              <h2>아직 올라온 고민이 없어요.</h2>
              <p>첫 번째 살말 고민을 남겨보세요.</p>
              <button onClick={write}>고민 작성하기</button>
            </div>
          ) : (
            <div className={styles.grid}>
              {visible.map((p, i) => (
                <ProductCardLayout
                  feed
                  bodyMeasurements={p.bodyProfile}
                  key={p.id}
                  author={p.nickname}
                  product={{ ...p.product, price: p.product.price || null }}
                  image={
                    <ProductImage post={p} eager={i < 4} showBrand={false} />
                  }
                  actions={
                    <SaveHeart
                      name={p.product.name}
                      liked={savedIds.includes(p.id)}
                      pending={savingIds.includes(p.id)}
                      onClick={() => toggleSaved(p.id)}
                    />
                  }
                  commentAction={
                    <CommentButton
                      disabled={openingPost}
                      onClick={() => openDetail(p.id)}
                    />
                  }
                  concern={
                    <button
                      className={styles.cardConcern}
                      disabled={openingPost}
                      onClick={() => openDetail(p.id)}
                    >
                      {p.concern}
                    </button>
                  }
                  category={p.category}
                  tagDetails={
                    p.visibility !== "PUBLIC" ? <span>나만 보기</span> : null
                  }
                >
                  <VoteButtons
                    post={p}
                    loggedIn={!!viewer}
                    login={() => router.push("/login")}
                    update={update}
                  />
                </ProductCardLayout>
              ))}
            </div>
          )}
        </main>
        {remove && (
          <Modal title="고민을 삭제할까요?" close={() => setRemove(null)}>
            <p>삭제한 게시글은 피드에서 사라집니다.</p>
            <button
              className={styles.primary}
              disabled={busy}
              onClick={destroy}
            >
              삭제하기
            </button>
          </Modal>
        )}
      </div>
      {detail && (
        <PostDetail
          key={detail.id}
          post={detail}
          viewer={viewer}
          onClose={closeDetail}
          onEdit={() => {
            setForm({ url: detail.product.url, post: detail });
            setDetail(null);
          }}
          onRemove={() => {
            setRemove(detail);
            setDetail(null);
          }}
          onLogin={() => {
            setDetail(null);
            router.push("/login");
          }}
          onUpdate={update}
        />
      )}
      {form && (
        <PostForm
          post={form.post}
          initialUrl={form.url}
          close={() => setForm(null)}
          saved={(p) => {
            setPosts((prev) => [p, ...prev.filter((x) => x.id !== p.id)]);
            setForm(null);
            setDetail(null);
          }}
        />
      )}
    </>
  );
}
