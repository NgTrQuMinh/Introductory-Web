import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { api } from '../services/api.js';
import { CloseIcon } from './icons.jsx';

function SkeletonTile() {
  return (
    <li className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="aspect-[4/3] w-full animate-pulse bg-neutral-200" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200" />
        <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-200" />
      </div>
    </li>
  );
}

/**
 * Lưới thư viện ảnh công khai (WBS 5.4 — 0.2 F09).
 * Ảnh lấy từ `GET /api/gallery` (chỉ ảnh đang hiện, sắp theo thứ tự).
 * Bấm vào ảnh để xem lớn trong `<dialog>`; Escape hoặc bấm nền để đóng.
 */
export default function GalleryGrid() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'loading', photos: [] });
  const [broken, setBroken] = useState({});
  const [selected, setSelected] = useState(null);
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    let cancelled = false;

    api
      .listGallery()
      .then((data) => {
        if (cancelled) return;
        const photos = Array.isArray(data) ? data : [];
        setState({ status: photos.length > 0 ? 'ready' : 'empty', photos });
      })
      .catch((error) => {
        if (cancelled) return;
        setState({
          status: 'error',
          photos: [],
          message: error.message,
          requestId: error.requestId,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selected && !dialog.open) dialog.showModal();
    else if (!selected && dialog.open) dialog.close();
  }, [selected]);

  const retry = useCallback(() => {
    setState({ status: 'loading', photos: [] });
    setBroken({});
    setAttempt((value) => value + 1);
  }, []);

  if (state.status === 'loading') {
    return (
      <section
        aria-label="Thư viện ảnh"
        aria-busy="true"
        className="mx-auto max-w-6xl px-4 py-10 lg:py-14"
      >
        <p role="status" className="sr-only">
          Đang tải thư viện ảnh…
        </p>
        <ul aria-hidden="true" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <SkeletonTile key={index} />
          ))}
        </ul>
      </section>
    );
  }

  if (state.status === 'error') {
    return (
      <section aria-label="Thư viện ảnh" className="mx-auto max-w-6xl px-4 py-10 lg:py-14">
        <div
          role="alert"
          className="max-w-2xl rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger"
        >
          <p className="font-semibold">Chưa tải được thư viện ảnh.</p>
          <p className="mt-1">{state.message}</p>
          {state.requestId && <p className="mt-1 text-xs">Mã yêu cầu: {state.requestId}</p>}
          <button
            type="button"
            onClick={retry}
            className="mt-4 inline-flex min-h-11 items-center rounded-md border border-danger/30 bg-surface px-4 font-semibold text-danger"
          >
            Thử lại
          </button>
        </div>
      </section>
    );
  }

  if (state.status === 'empty') {
    return (
      <section aria-label="Thư viện ảnh" className="mx-auto max-w-6xl px-4 py-10 lg:py-14">
        <div className="max-w-2xl rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
          <p className="font-semibold text-ink">Thư viện ảnh đang được cập nhật.</p>
          <p className="mt-1">
            Quán sẽ sớm đăng thêm ảnh không gian và món. Bạn quay lại xem sau nhé.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Thư viện ảnh" className="mx-auto max-w-6xl px-4 py-10 lg:py-14">
      <p aria-live="polite" className="text-sm text-muted">
        {state.photos.length} ảnh
      </p>

      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.photos.map((photo) => {
          const id = photo.id || photo._id;
          const isBroken = Boolean(broken[id]);
          const caption = photo.caption || '';

          return (
            <li key={id}>
              <figure className="overflow-hidden rounded-lg border border-line bg-surface shadow-sm">
                {isBroken ? (
                  <div className="flex aspect-[4/3] w-full items-center justify-center bg-neutral-100 p-4 text-center text-sm text-muted">
                    Ảnh chưa tải được
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelected(photo)}
                    aria-label={caption ? `Xem lớn: ${caption}` : 'Xem ảnh lớn'}
                    className="block aspect-[4/3] w-full overflow-hidden bg-neutral-100"
                  >
                    <img
                      src={photo.imageUrl}
                      alt={caption || 'Ảnh thư viện Cà phê Nhà Gỗ'}
                      loading="lazy"
                      onError={() => setBroken((previous) => ({ ...previous, [id]: true }))}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </button>
                )}
                <figcaption className="px-3 py-2.5 text-sm">
                  {caption ? (
                    <span className="text-ink">{caption}</span>
                  ) : (
                    <span className="text-muted">Ảnh Cà phê Nhà Gỗ</span>
                  )}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault();
          setSelected(null);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) setSelected(null);
        }}
        className="m-auto max-h-[92vh] w-[min(100%-1.5rem,56rem)] rounded-lg border border-line bg-surface p-0 text-ink shadow-lg backdrop:bg-brand-900/70 backdrop:backdrop-blur-[2px]"
      >
        {selected && (
          <div className="flex max-h-[92vh] flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
              <h2 id={titleId} className="text-base font-semibold leading-snug">
                {selected.caption || 'Ảnh Cà phê Nhà Gỗ'}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Đóng ảnh"
                className="-mr-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-muted hover:bg-neutral-100 hover:text-ink"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-auto bg-brand-900/95 p-3">
              <img
                src={selected.imageUrl}
                alt={selected.caption || 'Ảnh thư viện Cà phê Nhà Gỗ'}
                className="mx-auto max-h-[76vh] w-auto max-w-full object-contain"
              />
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
