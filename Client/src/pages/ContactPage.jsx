import { lazy, Suspense } from 'react';

import LocationMap from '../components/LocationMap.jsx';
import OpeningHoursTable from '../components/OpeningHoursTable.jsx';
import OpeningStatus from '../components/OpeningStatus.jsx';
import { ChatIcon, MailIcon, PhoneIcon } from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSite } from '../site/site-context.js';

// Tách biểu mẫu (react-hook-form + zod) khỏi gói chính để tiêu đề trang hiện ngay.
const ContactForm = lazy(() => import('../components/ContactForm.jsx'));

const TITLE = 'Liên hệ — Cà phê Nhà Gỗ';
const DESCRIPTION =
  'Địa chỉ, giờ mở cửa, số điện thoại và form gửi tin nhắn tới Cà phê Nhà Gỗ. Nhắn trước để đặt bánh hoặc hỏi đường tới quán.';

/**
 * Trang Liên hệ (0.2 F04 + F05, wireframe 1.2 mục 3).
 * Thông tin quán dùng lại 4.3; form dùng react-hook-form + zod.
 */
export default function ContactPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION });
  const site = useSite();

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-10 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Liên hệ
          </p>
          <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Ghé quán, hoặc nhắn trước</h1>
          <p className="mt-4 max-w-2xl text-muted">
            Đặt bánh, hỏi đường hay chỉ để lại lời nhắn — quán đọc hết và phản hồi trong 24 giờ.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={site.phone.href}
              className="inline-flex min-h-12 items-center gap-2 rounded-md bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700"
            >
              <PhoneIcon className="h-5 w-5" />
              Gọi {site.phone.display}
            </a>
            <a
              href={site.zalo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-md border border-line px-5 font-semibold text-ink transition-colors hover:border-brand-300 hover:text-brand-700"
            >
              <ChatIcon className="h-5 w-5" />
              Nhắn Zalo
            </a>
            <a
              href={`mailto:${site.email}`}
              className="inline-flex min-h-12 items-center gap-2 rounded-md border border-line px-5 font-semibold text-ink transition-colors hover:border-brand-300 hover:text-brand-700"
            >
              <MailIcon className="h-5 w-5" />
              Gửi email
            </a>
          </div>
        </div>
      </section>

      <section
        aria-label="Thông tin quán và form liên hệ"
        className="mx-auto max-w-6xl px-4 py-10 lg:py-14"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="space-y-6 lg:col-span-5">
            <LocationMap />

            <div className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg">Giờ mở cửa</h2>
                <OpeningStatus />
              </div>
              <div className="mt-3">
                <OpeningHoursTable />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Giờ hiển thị theo máy của bạn. Ngày lễ quán có thể đổi giờ — gọi trước nếu bạn đi
                xa.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div
                  role="status"
                  aria-live="polite"
                  className="min-h-[36rem] rounded-lg border border-line bg-surface p-5"
                >
                  <span className="sr-only">Đang tải biểu mẫu liên hệ…</span>
                </div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  );
}
