import { Link } from 'react-router-dom';

import AmenityIcon from '../components/AmenityIcon.jsx';
import { ArrowUpRightIcon, ChatIcon, MapPinIcon, PhoneIcon } from '../components/icons.jsx';
import { useSite } from '../site/site-context.js';
import { usePageMeta } from '../hooks/usePageMeta.js';

const TITLE = 'Giới thiệu quán — Cà phê Nhà Gỗ';
const DESCRIPTION =
  'Câu chuyện, không gian và tiện ích của Cà phê Nhà Gỗ: cà phê rang tại quán, bánh nướng mỗi sáng, wifi và ổ cắm tại bàn.';

function AmenityItem({ icon, label }) {
  return (
    <li className="flex items-center gap-3 rounded-md border border-line bg-surface px-4 py-3">
      <AmenityIcon name={icon} className="h-5 w-5 shrink-0 text-brand-600" />
      <span className="text-sm font-medium">{label}</span>
    </li>
  );
}

export default function AboutPage() {
  usePageMeta({ title: TITLE, description: DESCRIPTION });
  const site = useSite();

  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 lg:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Về quán
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl leading-tight lg:text-5xl">
            Một quán nhỏ, làm chậm và đều.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{site.about.intro}</p>
        </div>
      </header>

      {/* Câu chuyện */}
      <section aria-labelledby="cau-chuyen" className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <img
            src="/images/khong-gian-ban.svg"
            alt="Ảnh minh hoạ khu bàn gỗ, cửa sổ lớn và đèn thả trong quán"
            width="1200"
            height="800"
            className="aspect-[3/2] w-full rounded-lg object-cover"
          />

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
              Câu chuyện
            </p>
            <h2 id="cau-chuyen" className="mt-2 text-3xl">
              Từ một căn nhà cấp bốn cũ
            </h2>
            {site.about.story.map((paragraph) => (
              <p key={paragraph.slice(0, 32)} className="mt-4 leading-relaxed text-muted">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* Ba điều quán giữ */}
      <section aria-labelledby="dieu-quan-giu" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 id="dieu-quan-giu" className="text-3xl">
            Ba điều quán giữ
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {site.about.values.map((value, index) => (
              <article key={value.title} className="rounded-lg border border-line bg-canvas p-6">
                <span className="font-heading text-3xl text-brand-300">{index + 1}</span>
                <h3 className="mt-2 text-xl">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{value.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Không gian */}
      <section aria-labelledby="khong-gian" className="mx-auto max-w-6xl px-4 py-16">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
            Không gian
          </p>
          <h2 id="khong-gian" className="mt-2 text-3xl">
            Hai khu, một nhịp chậm
          </h2>
          <p className="mt-3 leading-relaxed text-muted">{site.about.space}</p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <figure>
            <img
              src="/images/khong-gian-cua-so.svg"
              alt="Ảnh minh hoạ góc cửa sổ có băng ghế, sách và cây xanh"
              width="1000"
              height="1250"
              loading="lazy"
              className="aspect-[4/5] w-full rounded-lg object-cover"
            />
            <figcaption className="mt-2 text-sm text-muted">
              Góc cửa sổ — chỗ ngồi được chọn nhiều nhất vào buổi sáng.
            </figcaption>
          </figure>

          <figure>
            <img
              src="/images/banh-moi.svg"
              alt="Ảnh minh hoạ bánh nướng và tách cà phê trên bàn gỗ"
              width="1200"
              height="800"
              loading="lazy"
              className="aspect-[3/2] w-full rounded-lg object-cover"
            />
            <figcaption className="mt-2 text-sm text-muted">
              Bánh nướng trong ngày, dùng cùng cà phê rang tại quán.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Tiện ích */}
      <section aria-labelledby="tien-ich" className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">
              Tiện ích
            </p>
            <h2 id="tien-ich" className="mt-2 text-3xl">
              Đủ cho một buổi làm việc
            </h2>
            <p className="mt-3 text-sm text-muted">
              Quán giữ chỗ ngồi thoáng và ổ cắm ở mỗi dãy bàn để bạn không phải chuyển chỗ giữa
              chừng.
            </p>
          </div>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {site.amenities.map((amenity) => (
              <AmenityItem key={amenity.label} {...amenity} />
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="rounded-lg bg-brand-700 px-6 py-10 text-white sm:px-10">
          <h2 className="text-2xl text-white">Ghé thử một buổi sáng</h2>
          <p className="mt-2 max-w-xl text-sm text-brand-100">
            Xem menu trước, hoặc gọi để hỏi bàn trống. Quán mở cửa từ 07:00 mỗi ngày.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/menu"
              className="inline-flex min-h-12 items-center gap-1.5 rounded-md bg-white px-5 font-semibold text-brand-800 hover:bg-brand-50"
            >
              Xem menu
              <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
            <a
              href={site.phone.href}
              className="inline-flex min-h-12 items-center gap-2 rounded-md bg-brand-600 px-5 font-semibold text-white hover:bg-brand-800"
            >
              <PhoneIcon className="h-5 w-5" />
              Gọi {site.phone.display}
            </a>
            <a
              href={site.address.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-md border border-white/40 px-5 font-semibold text-white hover:bg-white/10"
            >
              <MapPinIcon className="h-5 w-5" />
              Chỉ đường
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
