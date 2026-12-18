import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

import { NAV_ITEMS } from '../config/navigation.js';
import { useSite } from '../site/site-context.js';
import BrandLogo from './BrandLogo.jsx';
import MobileMenu from './MobileMenu.jsx';
import { ArrowUpRightIcon, MenuIcon, PhoneIcon } from './icons.jsx';

function desktopLinkClass({ isActive }) {
  const base = 'flex min-h-11 items-center rounded-md px-3 text-sm font-medium';
  return isActive
    ? `${base} bg-brand-50 text-brand-700`
    : `${base} text-muted hover:bg-neutral-100 hover:text-ink`;
}

/**
 * Header dùng lại cho mọi trang công khai (WBS 4.2).
 * Mobile (<1024px): logo + nút gọi + nút mở drawer.
 * Desktop (≥1024px): logo + menu ngang + nút "Chỉ đường".
 */
export default function SiteHeader() {
  const site = useSite();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  // Đang mở drawer mà xoay ngang/đổi sang desktop thì đóng lại.
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event) => {
      if (event.matches) setMenuOpen(false);
    };

    desktop.addEventListener('change', handleChange);
    return () => desktop.removeEventListener('change', handleChange);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 lg:h-16">
        <Link
          to="/"
          aria-label={`${site.name} — về trang chủ`}
          className="flex min-h-11 items-center rounded-md"
        >
          <BrandLogo />
        </Link>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={desktopLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:block">
          <a
            href={site.address.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-center gap-1.5 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Chỉ đường
            <ArrowUpRightIcon className="h-4 w-4" />
          </a>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <a
            href={site.phone.href}
            aria-label={`Gọi ${site.phone.display}`}
            className="flex h-11 w-11 items-center justify-center rounded-md text-ink hover:bg-neutral-100"
          >
            <PhoneIcon className="h-5 w-5" />
          </a>
          <button
            type="button"
            aria-label="Mở menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-md text-ink hover:bg-neutral-100"
          >
            <MenuIcon className="h-6 w-6" />
          </button>
        </div>
      </div>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </header>
  );
}
