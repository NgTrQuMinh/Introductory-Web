import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../services/api.js';
import { formatPrice } from '../utils/format.js';
import { ChevronRightIcon, CoffeeBeanIcon } from './icons.jsx';

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="aspect-[4/3] animate-pulse bg-brand-50" />
      <div className="space-y-2 p-4">
        <div className="h-3 w-20 animate-pulse rounded bg-neutral-200" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-neutral-200" />
      </div>
    </div>
  );
}

function ItemCard({ item }) {
  const [imageFailed, setImageFailed] = useState(false);
  const category = item.category?.name;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-surface transition-shadow hover:shadow-md">
      {item.image && !imageFailed ? (
        <img
          src={item.image}
          alt={item.name}
          width="480"
          height="360"
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="aspect-[4/3] w-full object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-gradient-to-br from-brand-100 via-brand-50 to-brand-200"
        >
          <div className="absolute -left-8 -top-10 h-32 w-32 rounded-full bg-white/40" />
          <div className="absolute -bottom-12 -right-6 h-36 w-36 rounded-full bg-brand-200/50" />
          <CoffeeBeanIcon className="relative h-12 w-12 text-brand-400/80" />
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        {category && (
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-brand-600">
            {category}
          </p>
        )}
        <h3 className="mt-1 font-heading text-lg leading-snug">{item.name}</h3>
        {item.description && (
          <p className="mt-1.5 line-clamp-2 text-sm text-muted">{item.description}</p>
        )}
        <p className="mt-auto pt-3 font-semibold tabular-nums text-brand-700">
          {formatPrice(item.price)}
          {item.unit && <span className="text-xs font-normal text-muted">&nbsp;· {item.unit}</span>}
        </p>
      </div>
    </article>
  );
}

/**
 * 6 món nổi bật lấy từ `GET /api/items?limit=6` (0.2 F01).
 * Có ba trạng thái thật: đang tải, lỗi (kèm thử lại), danh sách trống.
 */
export default function FeaturedItems() {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ status: 'loading', items: [] });

  useEffect(() => {
    let cancelled = false;

    api
      .listItems({ limit: 6 })
      .then((data) => {
        if (cancelled) return;
        const items = Array.isArray(data?.items) ? data.items : [];
        setState({ status: items.length > 0 ? 'ready' : 'empty', items });
      })
      .catch((error) => {
        if (cancelled) return;
        setState({
          status: 'error',
          items: [],
          message: error.message,
          requestId: error.requestId,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading', items: [] });
    setAttempt((value) => value + 1);
  }, []);

  return (
    <section aria-labelledby="mon-noi-bat" className="mx-auto max-w-6xl px-4 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Thực đơn hôm nay
          </p>
          <h2 id="mon-noi-bat" className="mt-2 text-3xl">
            Món đang được gọi nhiều
          </h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Sáu món đầu tiên trong thực đơn, giá cập nhật từ trang quản trị.
          </p>
        </div>

        <Link
          to="/menu"
          className="inline-flex min-h-11 items-center gap-1 rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
        >
          Xem toàn bộ menu
          <ChevronRightIcon className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8" aria-live="polite">
        {state.status === 'loading' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => (
              <SkeletonCard key={index} />
            ))}
          </div>
        )}

        {state.status === 'error' && (
          <div className="rounded-lg border border-line bg-danger-bg p-5 text-sm text-danger">
            <p className="font-semibold">Chưa tải được thực đơn.</p>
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
        )}

        {state.status === 'empty' && (
          <div className="rounded-lg border border-dashed border-line bg-surface p-6 text-sm text-muted">
            <p>Quán đang cập nhật thực đơn. Bạn có thể xem lại sau ít phút.</p>
            <Link
              to="/menu"
              className="mt-3 inline-flex min-h-11 items-center font-semibold text-brand-700 hover:text-brand-600"
            >
              Mở trang menu
            </Link>
          </div>
        )}

        {state.status === 'ready' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {state.items.map((item) => (
              <ItemCard key={item.id || item._id || item.slug} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
