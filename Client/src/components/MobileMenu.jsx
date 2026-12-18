import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';

import { NAV_ITEMS } from '../config/navigation.js';
import { useSite } from '../site/site-context.js';
import { getTodayHours } from '../utils/openingHours.js';
import BrandLogo from './BrandLogo.jsx';
import {
  ArrowUpRightIcon,
  ChatIcon,
  ChevronRightIcon,
  CloseIcon,
  MapPinIcon,
  PhoneIcon,
} from './icons.jsx';

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Drawer menu từ phải (80% rộng) theo wireframe 1.2 mục 1.
 * - Portal ra document.body để `backdrop-blur` của header không giữ fixed con bên trong.
 * - Khoá cuộn nền, đưa focus vào nút đóng, Tab quay vòng, Escape/backdrop/nav đều đóng.
 */
export default function MobileMenu({ open, onClose }) {
  const site = useSite();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const today = getTodayHours(site.openingHours);

  useEffect(() => {
    if (!open) return undefined;

    const previouslyFocused = document.activeElement;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    closeRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const items = panelRef.current?.querySelectorAll(FOCUSABLE);
      if (!items || items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const linkClass = ({ isActive }) =>
    [
      'flex min-h-12 items-center justify-between rounded-md px-3 text-base font-medium',
      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink hover:bg-neutral-100',
    ].join(' ');

  return createPortal(
    <div className="fixed inset-0 z-[60] lg:hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-ink/50 motion-safe:animate-[menu-backdrop-in_150ms_ease-out]"
        onClick={onClose}
      />
      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-menu-title"
        className="absolute inset-y-0 right-0 flex w-4/5 max-w-xs flex-col overflow-y-auto bg-surface shadow-lg motion-safe:animate-[menu-panel-in_180ms_ease-out]"
      >
        <div className="sticky top-0 z-10 flex h-14 shrink-0 items-center justify-between border-b border-line bg-surface px-4">
          <h2 id="mobile-menu-title" className="sr-only">
            Menu chính
          </h2>
          <BrandLogo />
          <button
            ref={closeRef}
            type="button"
            aria-label="Đóng menu"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-md text-ink hover:bg-neutral-100"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Điều hướng di động" className="flex flex-col gap-1 p-4">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={linkClass}
            >
              {item.label}
              <ChevronRightIcon className="h-4 w-4 text-neutral-400" />
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-2 border-t border-line p-4">
          <a
            href={site.phone.href}
            className="flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <PhoneIcon className="h-5 w-5" />
            Gọi {site.phone.display}
          </a>
          <a
            href={site.zalo}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            <ChatIcon className="h-5 w-5" />
            Nhắn Zalo
          </a>
          <a
            href={site.address.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-12 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            <MapPinIcon className="h-5 w-5" />
            Chỉ đường
            <ArrowUpRightIcon className="h-4 w-4" />
          </a>

          <p className="pt-2 text-xs leading-relaxed text-muted">
            Hôm nay: {today.text}
            <br />
            {site.address.text}
          </p>
        </div>
      </div>
    </div>,
    document.body,
  );
}
