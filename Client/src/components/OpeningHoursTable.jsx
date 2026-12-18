import { useSite } from '../site/site-context.js';
import { formatDayHours, getWeekHours } from '../utils/openingHours.js';

/**
 * Bảng giờ mở cửa 7 ngày, đánh dấu hôm nay (0.2 F04).
 * Thứ tự Thứ 2 → Chủ nhật; ngày nghỉ hiện "Nghỉ".
 */
export default function OpeningHoursTable() {
  const site = useSite();
  const today = new Date().getDay();
  const week = getWeekHours(site.openingHours);

  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">Giờ mở cửa hằng tuần</caption>
      <thead>
        <tr className="border-b border-line text-left text-xs uppercase tracking-[0.12em] text-muted">
          <th scope="col" className="py-2 font-semibold">
            Ngày
          </th>
          <th scope="col" className="py-2 text-right font-semibold">
            Giờ mở cửa
          </th>
        </tr>
      </thead>
      <tbody>
        {week.map((entry) => {
          const isToday = entry.day === today;
          return (
            <tr
              key={entry.day}
              className={`border-b border-line last:border-b-0 ${isToday ? 'bg-brand-50' : ''}`}
            >
              <th
                scope="row"
                className={`py-2.5 text-left font-medium ${isToday ? 'text-brand-700' : 'text-ink'}`}
              >
                <span className="flex items-center gap-2">
                  {entry.label}
                  {isToday && (
                    <span className="rounded-pill bg-brand-600 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-white">
                      Hôm nay
                    </span>
                  )}
                </span>
              </th>
              <td
                className={`py-2.5 text-right tabular-nums ${
                  isToday ? 'font-semibold text-brand-700' : 'text-muted'
                }`}
              >
                {formatDayHours(entry)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
