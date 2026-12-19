"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Native modal dialog: focus trap, Esc to close, backdrop click to close. */
export default function Modal({ onClose, label, children }: { onClose: () => void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-card bg-transparent p-0 shadow-overlay backdrop:bg-ink/50 backdrop:backdrop-blur-[2px]"
    >
      {children}
    </dialog>
  );
}
