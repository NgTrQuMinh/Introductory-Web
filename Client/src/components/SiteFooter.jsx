import { Link } from 'react-router-dom';

import { NAV_ITEMS } from '../config/navigation.js';
import { useSite } from '../site/site-context.js';
import { getTodayHours } from '../utils/openingHours.js';
import BrandLogo from './BrandLogo.jsx';
import {
  ArrowUpIcon,
  ArrowUpRightIcon,
  ChatIcon,
  ClockIcon,
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
} from './icons.jsx';

const YEAR = new Date().getFullYear();

function scrollToTop() {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: reduceMotion ? 'auto' : 'smooth',
  });
}

/**
 * Footer 4 tầng theo WBS 1.1 mục 1.3: logo + giới thiệu, liên hệ,
 * link nhanh + kênh chat, dòng bản quyền.
 */
export default function SiteFooter() {
  const site = useSite();
  const todayHours = getTodayHours(site.openingHours).text;
  const hasSocial = Boolean(site.social.facebook || site.social.instagram);

  return (
    <footer className="bg-brand-800 text-brand-100">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BrandLogo tone="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-brand-100/80">
              {site.tagline}
            </p>
            {site.hasZalo && (
              <a
                href={site.zalo}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md border border-brand-700 px-4 text-sm font-semibold text-brand-100 hover:border-brand-300 hover:text-white"
              >
                <ChatIcon className="h-4 w-4" />
                Nhắn Zalo
              </a>
            )}
          </div>

          <div className="lg:col-span-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-200">
              Liên hệ
            </h2>
            <address className="mt-4 space-y-1 text-sm not-italic leading-relaxed">
              <a
                href={site.address.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-11 items-center gap-2.5 text-brand-100 hover:text-white"
              >
                <MapPinIcon className="h-4 w-4 shrink-0 text-brand-300" />
                <span>{site.address.text}</span>
              </a>
              <a
                href={site.phone.href}
                className="flex min-h-11 items-center gap-2.5 text-brand-100 hover:text-white"
              >
                <PhoneIcon className="h-4 w-4 shrink-0 text-brand-300" />
                <span>{site.phone.display}</span>
              </a>
              <span className="flex items-center gap-2.5 text-brand-100/85">
                <ClockIcon className="h-4 w-4 shrink-0 text-brand-300" />
                <span>Hôm nay: {todayHours}</span>
              </span>
              <a
                href={`mailto:${site.email}`}
                className="flex min-h-11 items-center gap-2.5 text-brand-100 hover:text-white"
              >
                <MailIcon className="h-4 w-4 shrink-0 text-brand-300" />
                <span>{site.email}</span>
              </a>
            </address>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-200">
              Khám phá
            </h2>
            <ul className="mt-4 space-y-1 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="flex min-h-11 items-center justify-between gap-2 rounded-md text-brand-100 hover:text-white"
                  >
                    {item.label}
                    <ArrowUpRightIcon className="h-3.5 w-3.5 text-brand-300" />
                  </Link>
                </li>
              ))}
            </ul>

            {hasSocial && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-200">
                  Theo dõi quán
                </p>
                <div className="mt-2 flex items-center gap-2">
                  {site.social.facebook && (
                    <a
                      href={site.social.facebook}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Facebook ${site.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-md border border-brand-700 text-brand-100 hover:border-brand-300 hover:text-white"
                    >
                      <FacebookIcon className="h-4 w-4" />
                    </a>
                  )}
                  {site.social.instagram && (
                    <a
                      href={site.social.instagram}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Instagram ${site.name}`}
                      className="flex h-11 w-11 items-center justify-center rounded-md border border-brand-700 text-brand-100 hover:border-brand-300 hover:text-white"
                    >
                      <InstagramIcon className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-brand-700 pt-6 text-xs text-brand-100/80 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {YEAR} {site.name}. Giữ mọi quyền.
          </p>
          <p>Cà phê rang tại quán · Bánh nướng mỗi sáng</p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 self-start rounded-md border border-brand-700 px-3.5 text-xs font-semibold text-brand-100 hover:border-brand-300 hover:text-white sm:self-auto"
          >
            <ArrowUpIcon className="h-4 w-4" />
            Lên đầu trang
          </button>
        </div>
      </div>
    </footer>
  );
}
