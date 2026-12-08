"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Icon } from "./icons";
import s from "./creator.module.css";
// TODO: replace with UI component — the shared design system has no dialog yet.
export function Modal({
  title,
  children,
  actions,
  className,
  onClose,
  wide = false,
  busy = false,
}: {
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
  onClose: () => void;
  wide?: boolean;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  useEffect(() => {
    const before =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const dialog = ref.current;
    dialog?.showModal();
    titleRef.current?.focus({ preventScroll: true });
    return () => {
      dialog?.close();
      before?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`${s.dialog} ${wide ? s.wideDialog : ""} ${className ?? ""}`}
      aria-labelledby={titleId}
      aria-busy={busy}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <header className={s.dialogHeading}>
        <h2
          id={titleId}
          ref={actions ? titleRef : undefined}
          tabIndex={actions ? -1 : undefined}
        >
          {title}
        </h2>
        <div className={s.dialogActions}>
          {actions}
          <button
            type="button"
            className={s.iconButton}
            aria-label="닫기"
            disabled={busy}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        </div>
      </header>
      {children}
    </dialog>
  );
}
