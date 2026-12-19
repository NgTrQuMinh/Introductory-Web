import { SITE as FALLBACK_SITE } from '../config/site.js';

/**
 * Chuyển dữ liệu `GET /api/settings` (F06.5) thành cấu trúc `SITE` mà các
 * component công khai đang dùng. Trường trống hoặc API lỗi đều rơi về
 * `config/site.js` để website không bị trắng/trống thông tin.
 */

const SERVER_TO_CLIENT_DAY = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 0 };
const DAY_LABELS = {
  0: 'Chủ nhật',
  1: 'Thứ 2',
  2: 'Thứ 3',
  3: 'Thứ 4',
  4: 'Thứ 5',
  5: 'Thứ 6',
  6: 'Thứ 7',
};
const DEFAULT_MODEL_BUSINESS_NAME = 'Cơ sở kinh doanh';

function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isHttpUrl(value) {
  return /^https?:\/\/[^\s]+$/i.test(value);
}

function toTelHref(display) {
  const digits = String(display ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `tel:+84${digits.slice(1)}`;
  if (digits.startsWith('84')) return `tel:+${digits}`;
  return `tel:${digits}`;
}

/** Server: day 1 = Thứ 2 … 7 = Chủ nhật; client: Date.getDay() 0 = Chủ nhật … 6 = Thứ 7. */
function mapOpeningHours(hours) {
  if (!Array.isArray(hours) || hours.length !== 7) return FALLBACK_SITE.openingHours;

  const mapped = [];
  for (const entry of hours) {
    const day = SERVER_TO_CLIENT_DAY[entry?.day];
    const open = clean(entry?.open);
    const close = clean(entry?.close);
    if (day === undefined || !/^\d{2}:\d{2}$/.test(open) || !/^\d{2}:\d{2}$/.test(close)) {
      return FALLBACK_SITE.openingHours;
    }
    mapped.push({
      day,
      label: DAY_LABELS[day],
      open,
      close,
      closed: Boolean(entry.closed),
    });
  }

  // Sắp Thứ 2 → Chủ nhật cho ổn định; utils vẫn tra theo `day`.
  return [1, 2, 3, 4, 5, 6, 0]
    .map((day) => mapped.find((entry) => entry.day === day))
    .filter(Boolean);
}

export function buildSite(settings) {
  if (!settings || typeof settings !== 'object') return { ...FALLBACK_SITE, hasZalo: false };

  const configuredName = clean(settings.businessName);
  const name =
    configuredName && configuredName !== DEFAULT_MODEL_BUSINESS_NAME
      ? configuredName
      : FALLBACK_SITE.name;

  const addressText = clean(settings.address) || FALLBACK_SITE.address.text;
  const phoneDisplay = clean(settings.phone) || FALLBACK_SITE.phone.display;
  const mapUrlValue = clean(settings.mapUrl);
  const mapUrl = isHttpUrl(mapUrlValue)
    ? mapUrlValue
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressText)}`;
  const mapEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(addressText)}&output=embed`;

  const zaloValue = clean(settings.zalo);
  const zalo = isHttpUrl(zaloValue) ? zaloValue : FALLBACK_SITE.zalo;

  const logoValue = clean(settings.logo);
  const logo =
    logoValue &&
    ((logoValue.startsWith('/') && !logoValue.startsWith('//')) || isHttpUrl(logoValue))
      ? logoValue
      : '';

  const facebookValue = clean(settings.socialLinks?.facebook);
  const instagramValue = clean(settings.socialLinks?.instagram);
  const aboutText = clean(settings.about);

  return {
    ...FALLBACK_SITE,
    name,
    tagline: clean(settings.tagline) || FALLBACK_SITE.tagline,
    address: { text: addressText, mapUrl, mapEmbedUrl },
    phone: { display: phoneDisplay, href: toTelHref(phoneDisplay) },
    zalo,
    hasZalo: isHttpUrl(zaloValue),
    email: clean(settings.email) || FALLBACK_SITE.email,
    openingHours: mapOpeningHours(settings.openingHours),
    social: {
      facebook: isHttpUrl(facebookValue) ? facebookValue : '',
      instagram: isHttpUrl(instagramValue) ? instagramValue : '',
    },
    logo,
    about: {
      ...FALLBACK_SITE.about,
      intro: aboutText || FALLBACK_SITE.about.intro,
    },
  };
}
