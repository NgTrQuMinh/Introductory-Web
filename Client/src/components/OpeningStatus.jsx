import { useEffect, useState } from 'react';

import { useSite } from '../site/site-context.js';
import { getOpeningState } from '../utils/openingHours.js';

/**
 * Nhãn "Đang mở / Đã đóng" theo giờ máy người xem (0.2 F01).
 * Tự cập nhật mỗi phút để không phải tải lại trang.
 */
export default function OpeningStatus({ tone = 'default', className = '' }) {
  const site = useSite();
  const { openingHours } = site;
  const [state, setState] = useState(() => getOpeningState(openingHours));

  useEffect(() => {
    const update = () => setState(getOpeningState(openingHours));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, [openingHours]);

  const light = tone === 'light';
  const color = state.isOpen
    ? light
      ? 'bg-white/15 text-white ring-white/25'
      : 'bg-success-bg text-success ring-success/20'
    : light
      ? 'bg-black/25 text-white ring-white/20'
      : 'bg-warning-bg text-warning ring-warning/25';

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-pill px-3 py-1 text-xs font-semibold ring-1 ${color} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 rounded-full ${state.isOpen ? 'bg-success' : 'bg-warning'} ${
          light ? 'ring-2 ring-white/30' : ''
        }`}
      />
      {state.label}
      <span className={`font-normal ${light ? 'text-white/85' : 'text-muted'}`}>
        {state.detail}
      </span>
    </span>
  );
}
