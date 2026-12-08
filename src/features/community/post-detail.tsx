"use client";

import { Modal } from "../../app/(creator)/_components/modal";
import { ProductCardTags } from "../../app/(creator)/_components/product-card-layout";
import styles from "../../app/(creator)/_components/creator.module.css";
import { Discussion } from "./discussion";
import { PostOwnerMenu } from "./post-owner-menu";
import { ProductImage } from "./product-image";
import layout from "./post-detail.module.css";
import { ShareButton } from "./share-button";
import type { FeedPost, Viewer } from "./types";
import { VoteButtons } from "./vote-buttons";

export function PostDetail({
  post,
  viewer,
  onClose,
  onEdit,
  onRemove,
  onLogin,
  onUpdate,
}: {
  post: FeedPost;
  viewer: Viewer | null;
  onClose: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onLogin: () => void;
  onUpdate: (post: FeedPost) => void;
}) {
  return (
    <div className={`${styles.shell} ${styles.dialogHost}`}>
      <Modal
        title="살말 고민 자세히 보기"
        onClose={onClose}
        className={layout.detailDialog}
        actions={
          <>
            <ShareButton post={post} />
            <PostOwnerMenu
              isOwner={post.authorId === viewer?.id}
              edit={onEdit}
              remove={onRemove}
            />
          </>
        }
      >
        <div className={layout.columns}>
          <div className={layout.product}>
            <a
              className={styles.productVisual}
              href={post.product.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${post.product.name} 쇼핑몰에서 보기`}
            >
              <ProductImage post={post} eager />
              <span className={styles.shoppingHover} aria-hidden="true">
                쇼핑몰에서 보기
              </span>
            </a>
            <div className={layout.productInfo}>
              <div className={styles.cardIdentity}>
                <span className={styles.miniLabel}>{post.nickname}</span>
                <ProductCardTags category={post.category} tags={post.tags}>
                  {Object.entries(post.bodyProfile).map(([key, value]) => (
                    <span key={key}>
                      #{value}
                      {key === "height_cm"
                        ? "cm"
                        : key === "weight_kg"
                          ? "kg"
                          : key === "age"
                            ? "세"
                            : ""}
                    </span>
                  ))}
                </ProductCardTags>
              </div>
              <h3>{post.product.name}</h3>
              <p className={styles.modalIntro}>{post.concern}</p>
              <div className={layout.voting}>
                <VoteButtons
                  post={post}
                  loggedIn={!!viewer}
                  login={onLogin}
                  update={onUpdate}
                />
              </div>
            </div>
          </div>
          <div className={layout.comments}>
            <Discussion target={{ kind: "community", postId: post.id }} />
          </div>
        </div>
      </Modal>
    </div>
  );
}
