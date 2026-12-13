import { useEffect, useId, useRef } from 'react';

import { CloseIcon } from './icons.jsx';

/**
 * Hộp thoại dùng chung cho khu quản trị (WBS 4.7).
 * Dùng `<dialog>` gốc của trình duyệt để có sẵn: chặn nền, đóng bằng Escape,
 * giữ focus trong hộp thoại và trả focus về nút đã mở khi đóng.
 */
export default function AdminDialog({ open, title, description, onClose, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      // Đưa focus vào ô đầu tiên để bàn phím dùng được ngay.
      const first =
        dialog.querySelector('[data-autofocus]') || dialog.querySelector('input, select, textarea');
      first?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[min(100%-1.5rem,36rem)] rounded-lg border border-line bg-surface p-0 text-ink shadow-lg backdrop:bg-brand-900/60 backdrop:backdrop-blur-[2px]"
    >
      {open && (
        <div className="flex max-h-[min(90vh,46rem)] flex-col">
          <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 id={titleId} className="text-xl">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1 text-sm text-muted">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại"
              className="-mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-muted hover:bg-neutral-100 hover:text-ink"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>

          <div className="overflow-y-auto px-5 py-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
