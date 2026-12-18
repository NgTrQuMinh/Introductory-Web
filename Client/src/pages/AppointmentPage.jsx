import { lazy, Suspense } from 'react';

import OpeningHoursTable from '../components/OpeningHoursTable.jsx';
import OpeningStatus from '../components/OpeningStatus.jsx';
import { ChatIcon, PhoneIcon } from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSite } from '../site/site-context.js';

// Tách biểu mẫu (react-hook-form + zod) khỏi gói chính để tiêu đề trang hiện ngay.
const AppointmentForm = lazy(() => import('../components/AppointmentForm.jsx'));

const TITLE = 'Đặt lịch hẹn — Cà phê Nhà Gỗ';
const DESCRIPTION =
  'Đặt bàn nhóm, đặt bánh hoặc hẹn nhóm làm việc tại Cà phê Nhà Gỗ. Gửi yêu cầu đặt lịch, quán gọi xác nhận; mỗi khung giờ chỉ nhận một lịch.';

const STEPS = [
  {
    title: 'Gửi yêu cầu',
    text: 'Chọn dịch vụ, ngày và giờ bạn muốn tới. Khung giờ đã có lịch sẽ báo ngay để bạn chọn giờ khác.',
  },
  {
    title: 'Quán gọi xác nhận',
    text: 'Trong giờ mở cửa, quán gọi số bạn để lại để xác nhận lịch và hỏi thêm nếu cần.',
  },
  {
    title: 'Tới đúng hẹn',
    text: 'Bạn đến đúng ngày giờ đã hẹn; bàn hoặc bánh đã được chuẩn bị sẵn.',
  },
];

/**
 * Trang Đặt lịch hẹn công khai (WBS 5.5).
 * Form dùng react-hook-form + zod, gửi `POST /api/appointments`.
 */
export default function AppointmentPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION });
  const site = useSite();

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-10 lg:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Đặt lịch hẹn
          </p>
          <h1 className="mt-2 text-4xl leading-tight sm:text-5xl">Hẹn trước, tới là có chỗ</h1>
          <p className="mt-4 max-w-2xl text-muted">
            Đặt bàn nhóm, đặt bánh hay hẹn nhóm làm việc — gửi yêu cầu trước, quán gọi xác nhận. Mỗi
            khung giờ chỉ nhận một lịch đang chờ hoặc đã xác nhận.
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
          </div>
        </div>
      </section>

      <section
        aria-label="Form đặt lịch và thông tin quán"
        className="mx-auto max-w-6xl px-4 py-10 lg:py-14"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <Suspense
              fallback={
                <div
                  role="status"
                  aria-live="polite"
                  className="min-h-[36rem] rounded-lg border border-line bg-surface p-5"
                >
                  <span className="sr-only">Đang tải biểu mẫu đặt lịch…</span>
                </div>
              }
            >
              <AppointmentForm />
            </Suspense>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-lg border border-line bg-surface p-5">
              <h2 className="text-lg">Cách đặt lịch</h2>
              <ol className="mt-4 space-y-4">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                      {index + 1}
                    </span>
                    <div>
                      <p className="font-semibold text-ink">{step.title}</p>
                      <p className="mt-0.5 text-sm text-muted">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-lg border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg">Giờ mở cửa</h2>
                <OpeningStatus />
              </div>
              <div className="mt-3">
                <OpeningHoursTable />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Quán gọi xác nhận trong giờ mở cửa. Nếu cần gấp, bạn gọi trực tiếp số phía trên.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
