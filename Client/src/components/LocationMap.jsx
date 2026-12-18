import { useSite } from '../site/site-context.js';
import { ArrowUpRightIcon, MapPinIcon, PhoneIcon } from './icons.jsx';

/**
 * Khối địa chỉ + bản đồ Google Maps nhúng lazy (0.2 F04).
 * Không chặn tải trang: iframe chỉ tải khi người xem cuộn tới.
 */
export default function LocationMap() {
  const site = useSite();

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <iframe
        title={`Bản đồ đường tới ${site.name}`}
        src={site.address.mapEmbedUrl}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="h-64 w-full border-0 sm:h-80"
      />

      <div className="space-y-3 p-5">
        <p className="flex gap-2.5 text-sm">
          <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          <span>{site.address.text}</span>
        </p>
        <p className="flex items-center gap-2.5 text-sm">
          <PhoneIcon className="h-4 w-4 shrink-0 text-brand-600" />
          <a
            href={site.phone.href}
            className="inline-flex min-h-11 items-center hover:text-brand-700"
          >
            {site.phone.display}
          </a>
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <a
            href={site.address.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Mở Google Maps
            <ArrowUpRightIcon className="h-4 w-4" />
          </a>
          <a
            href={site.phone.href}
            className="inline-flex min-h-11 items-center rounded-md border border-line px-4 text-sm font-semibold text-ink hover:border-brand-300 hover:text-brand-700"
          >
            Gọi quán
          </a>
        </div>
      </div>
    </div>
  );
}
