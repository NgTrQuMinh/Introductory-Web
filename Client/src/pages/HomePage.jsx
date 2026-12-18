import { Link } from 'react-router-dom';

import AmenityIcon from '../components/AmenityIcon.jsx';
import FeaturedItems from '../components/FeaturedItems.jsx';
import LocationMap from '../components/LocationMap.jsx';
import OpeningHoursTable from '../components/OpeningHoursTable.jsx';
import OpeningStatus from '../components/OpeningStatus.jsx';
import {
  ArrowUpRightIcon,
  ChatIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
} from '../components/icons.jsx';
import { usePageMeta } from '../hooks/usePageMeta.js';
import { useSite } from '../site/site-context.js';
import { getTodayHours } from '../utils/openingHours.js';

const TITLE = 'Cà phê Nhà Gỗ — Cà phê rang tại quán, bánh mỗi sáng';
const DESCRIPTION =
  'Cà phê rang tại quán, bánh nướng mỗi sáng và chỗ ngồi yên tĩnh ở Hà Nội. Xem giờ mở cửa, địa chỉ, menu và chỉ đường tới Nhà Gỗ.';

function AmenityItem({ icon, label }) {
  return (
    <li className="flex items-center gap-2.5 text-sm">
      <AmenityIcon name={icon} className="h-5 w-5 shrink-0 text-brand-600" />
      <span>{label}</span>
    </li>
  );
}

export default function HomePage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION });

  const site = useSite();
  const today = getTodayHours(site.openingHours);

  return (
    <>
      {/* Hero: ảnh nền + tiêu đề + 3 nút hành động (0.2 F01) */}
      <section className="relative isolate overflow-hidden bg-brand-900">
        <img
          src="/images/hero-quay-pha-che.svg"
          alt="Ảnh minh hoạ quầy pha chế gỗ, cửa sổ lớn và tách cà phê"
          width="1200"
          height="1500"
          fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/70 via-ink/40 to-ink/80 lg:bg-gradient-to-r lg:from-ink/85 lg:via-ink/45 lg:to-ink/15"
        />

        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20 lg:py-28">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-200">
              Cà phê rang tại quán · Hà Nội
            </p>
            <h1 className="mt-3 text-4xl leading-tight text-white sm:text-5xl">
              Chậm một chút,
              <br />ở đây.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-white/85">
              {site.shortIntro} Ghé quán cho một buổi sáng không vội, hoặc xem menu trước khi tới.
            </p>

            <OpeningStatus tone="light" className="mt-5" />

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={site.phone.href}
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-white px-5 font-semibold text-brand-800 transition-colors hover:bg-brand-50"
              >
                <PhoneIcon className="h-5 w-5" />
                Gọi {site.phone.display}
              </a>
              <a
                href={site.zalo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-md bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700"
              >
                <ChatIcon className="h-5 w-5" />
                Nhắn Zalo
              </a>
              <a
                href={site.address.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/40 px-5 font-semibold text-white transition-colors hover:bg-white/10"
              >
                <MapPinIcon className="h-5 w-5" />
                Chỉ đường
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Thông tin nhanh: giờ hôm nay, địa chỉ, 3 tiện ích */}
      <section aria-label="Thông tin nhanh" className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-5 px-4 py-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-3">
            <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                Hôm nay
              </p>
              <p className="mt-0.5 text-sm font-semibold tabular-nums">{today.text}</p>
            </div>
          </div>

          <a
            href={site.address.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-11 items-start gap-3 text-sm hover:text-brand-700"
          >
            <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                Địa chỉ
              </span>
              <span className="mt-0.5 block font-medium">{site.address.text}</span>
            </span>
          </a>

          <ul className="grid gap-2 sm:col-span-2 sm:grid-cols-3 lg:col-span-2">
            {site.amenities.slice(0, 3).map((amenity) => (
              <AmenityItem key={amenity.label} {...amenity} />
            ))}
          </ul>
        </div>
      </section>

      <FeaturedItems />

      {/* Giới thiệu ngắn + tiện ích */}
      <section aria-labelledby="ve-nha-go" className="border-y border-line bg-surface">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 lg:grid-cols-2 lg:gap-14">
          <div className="order-2 lg:order-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
              Về Nhà Gỗ
            </p>
            <h2 id="ve-nha-go" className="mt-2 text-3xl">
              Một chỗ ngồi yên giữa phố
            </h2>
            <p className="mt-4 text-muted">{site.about.story[0] || site.about.intro}</p>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {site.amenities.slice(0, 6).map((amenity) => (
                <AmenityItem key={amenity.label} {...amenity} />
              ))}
            </ul>

            <Link
              to="/gioi-thieu"
              className="mt-8 inline-flex min-h-12 items-center gap-1.5 rounded-md bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700"
            >
              Câu chuyện của quán
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="order-1 lg:order-2">
            <img
              src="/images/khong-gian-cua-so.svg"
              alt="Ảnh minh hoạ góc cửa sổ, băng ghế và bàn đọc sách trong quán"
              width="1000"
              height="1250"
              loading="lazy"
              className="aspect-[4/5] w-full rounded-lg object-cover"
            />
          </div>
        </div>
      </section>

      {/* Giờ mở cửa 7 ngày + bản đồ (0.2 F04) */}
      <section aria-labelledby="ghe-quan" className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Ghé quán
          </p>
          <h2 id="ghe-quan" className="mt-2 text-3xl">
            Giờ mở cửa &amp; đường đi
          </h2>
          <p className="mt-2 text-sm text-muted">
            Quán mở cả tuần, không nghỉ trưa. Bấm “Mở Google Maps” để xem đường đi từ vị trí của
            bạn.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface p-5">
            <h3 className="text-lg">Giờ mở cửa</h3>
            <div className="mt-3">
              <OpeningHoursTable />
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Giờ mở cửa hiển thị theo giờ máy của bạn. Ngày lễ có thể thay đổi, quán sẽ cập nhật
              trên trang này.
            </p>
          </div>

          <LocationMap />
        </div>
      </section>

      {/* CTA cuối trang */}
      <section className="bg-brand-700 text-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-12 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl text-white">Hẹn gặp bạn ở Nhà Gỗ</h2>
            <p className="mt-1.5 text-sm text-brand-100">
              {site.address.text} · {site.shortIntro}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={site.phone.href}
              className="inline-flex min-h-12 items-center gap-2 rounded-md bg-white px-5 font-semibold text-brand-800 hover:bg-brand-50"
            >
              <PhoneIcon className="h-5 w-5" />
              Gọi quán
            </a>
            <a
              href={site.zalo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/40 px-5 font-semibold text-white hover:bg-white/10"
            >
              <ChatIcon className="h-5 w-5" />
              Nhắn Zalo
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
