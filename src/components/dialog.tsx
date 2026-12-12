"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Dialog({
  children,
  title,
  onClose,
  className = "",
  dismiss = true,
}: {
  children: ReactNode;
  title: string;
  onClose: () => void;
  className?: string;
  dismiss?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const oldOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`sf-dialog ${className}`}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (dismiss) onClose();
      }}
      onClick={(e) => {
        if (dismiss && e.target === ref.current) onClose();
      }}
    >
      <div className="dialog-body">
        {dismiss && (
          <button type="button" className="icon-button dialog-x" onClick={onClose} aria-label="Закрыть">
            <X size={21} />
          </button>
        )}
        {children}
      </div>
    </dialog>
  );
}
