import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { SITE_URL } from '../config/env.js';
import { absoluteUrl, normalizePath } from '../config/seo.js';

/**
 * Đặt title, meta description, canonical, Open Graph/Twitter và robots riêng cho
 * từng trang. Khi rời trang, trả lại giá trị trước đó để không rò rỉ giữa các route.
 *
 * `robots` (tuỳ chọn) dùng cho khu quản trị (`noindex, nofollow`) và trang 404
 * (`noindex, follow`). Trang noindex không nhận canonical/og:url.
 *
 * canonical và og:url chỉ được gắn khi `VITE_SITE_URL` hợp lệ — tránh đưa URL
 * localhost hoặc tên miền giả vào bản build production.
 */
export function usePageMeta({ title, description, robots }) {
  const location = useLocation();
  const pathname = normalizePath(location.pathname);
  const isNoIndex = Boolean(robots && /noindex/i.test(robots));
  const canonicalUrl = SITE_URL && !isNoIndex ? absoluteUrl(SITE_URL, pathname) : null;

  useEffect(() => {
    const managed = [
      {
        tag: 'meta',
        keyAttr: 'name',
        keyValue: 'description',
        attr: 'content',
        value: description,
      },
      { tag: 'meta', keyAttr: 'property', keyValue: 'og:title', attr: 'content', value: title },
      {
        tag: 'meta',
        keyAttr: 'property',
        keyValue: 'og:description',
        attr: 'content',
        value: description,
      },
      {
        tag: 'meta',
        keyAttr: 'property',
        keyValue: 'og:url',
        attr: 'content',
        value: canonicalUrl,
      },
      {
        tag: 'meta',
        keyAttr: 'name',
        keyValue: 'twitter:title',
        attr: 'content',
        value: title,
      },
      {
        tag: 'meta',
        keyAttr: 'name',
        keyValue: 'twitter:description',
        attr: 'content',
        value: description,
      },
      { tag: 'meta', keyAttr: 'name', keyValue: 'robots', attr: 'content', value: robots || null },
      { tag: 'link', keyAttr: 'rel', keyValue: 'canonical', attr: 'href', value: canonicalUrl },
    ];

    const previousTitle = document.title;
    const changes = managed.map((item) => {
      const selector = `${item.tag}[${item.keyAttr}="${item.keyValue}"]`;
      const existing = document.head.querySelector(selector);
      const change = {
        ...item,
        element: existing,
        previous: existing?.getAttribute(item.attr) ?? null,
        created: false,
        removed: false,
        changed: false,
      };

      if (item.value === null || item.value === undefined) {
        if (existing) {
          existing.remove();
          change.removed = true;
        }
        return change;
      }

      let element = existing;
      if (!element) {
        element = document.createElement(item.tag);
        element.setAttribute(item.keyAttr, item.keyValue);
        document.head.appendChild(element);
        change.element = element;
        change.created = true;
      }

      if (element.getAttribute(item.attr) !== item.value) {
        element.setAttribute(item.attr, item.value);
        change.changed = true;
      }
      return change;
    });

    if (title) document.title = title;

    return () => {
      document.title = previousTitle;

      for (const change of changes) {
        if (!change.element) continue;

        if (change.created) {
          change.element.remove();
        } else if (change.removed) {
          document.head.appendChild(change.element);
        } else if (change.changed) {
          if (change.previous === null) {
            change.element.removeAttribute(change.attr);
          } else {
            change.element.setAttribute(change.attr, change.previous);
          }
        }
      }
    };
  }, [title, description, robots, canonicalUrl]);
}
