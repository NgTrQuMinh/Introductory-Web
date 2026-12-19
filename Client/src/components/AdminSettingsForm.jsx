import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { api } from '../services/api.js';
import { applyFieldErrors } from '../utils/formErrors.js';
import {
  controlClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from '../utils/ui.js';
import {
  DAY_LABELS,
  settingsFormSchema,
  toSettingsPayload,
  toSettingsFormValues,
} from '../validation/admin-settings.js';
import AdminFieldError from './AdminFieldError.jsx';
import { CheckIcon } from './icons.jsx';
import Spinner from './Spinner.jsx';

const FIELDS = [
  'businessName',
  'tagline',
  'about',
  'address',
  'phone',
  'email',
  'zalo',
  'mapUrl',
  'logo',
  'socialLinks',
  'openingHours',
];

const DAYS = [1, 2, 3, 4, 5, 6, 7];

/**
 * Form cài đặt thông tin cơ sở (F06.5, WBS 4.8).
 * - Validate phía client bằng zod (`validation/admin-settings.js`).
 * - Logo nhập URL/đường dẫn hoặc tải tệp lên qua `POST /api/upload`.
 * - Lỗi 400 từ server gắn về đúng ô (kể cả từng dòng giờ mở cửa).
 */
export default function AdminSettingsForm({ settings, onSaved, onCancel }) {
  const [serverError, setServerError] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(settingsFormSchema),
    mode: 'onTouched',
    defaultValues: toSettingsFormValues(settings),
  });

  const logoValue = useWatch({ control, name: 'logo', defaultValue: '' });
  const openingHours = useWatch({ control, name: 'openingHours', defaultValue: [] });

  async function handleLogoFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploading(true);
    try {
      const uploaded = await api.uploadImage(file);
      setValue('logo', uploaded.url, { shouldValidate: true, shouldDirty: true });
    } catch (error) {
      setUploadError({ message: error.message, requestId: error.requestId });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function onSubmit(values) {
    setServerError(null);
    const payload = toSettingsPayload(values);

    try {
      const saved = await api.updateSettings(payload);
      onSaved(saved);
    } catch (error) {
      if (applyFieldErrors(error, FIELDS, setError)) return;
      setServerError({ message: error.message, requestId: error.requestId });
    }
  }

  const busy = isSubmitting || uploading;
  const logoSrc = logoValue?.trim() ?? '';
  const hoursError = errors.openingHours?.message;
  const rootHoursError = errors.openingHours?.root?.message;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <fieldset className="space-y-4">
        <legend className="font-heading text-lg font-semibold text-ink">Thông tin quán</legend>

        <div>
          <label htmlFor="settings-businessName" className="block text-sm font-semibold">
            Tên quán <span className="text-danger">*</span>
          </label>
          <input
            id="settings-businessName"
            data-autofocus
            aria-required="true"
            aria-invalid={errors.businessName ? 'true' : 'false'}
            aria-describedby={
              errors.businessName ? 'settings-businessName-error' : 'settings-businessName-hint'
            }
            className={`mt-1.5 ${controlClass(errors.businessName)}`}
            {...register('businessName')}
          />
          <p id="settings-businessName-hint" className="mt-1.5 text-xs text-muted">
            Hiện ở đầu trang, chân trang và tiêu đề trình duyệt. Tối đa 120 ký tự.
          </p>
          <AdminFieldError
            id="settings-businessName-error"
            message={errors.businessName?.message}
          />
        </div>

        <div>
          <label htmlFor="settings-tagline" className="block text-sm font-semibold">
            Khẩu hiệu
          </label>
          <input
            id="settings-tagline"
            aria-invalid={errors.tagline ? 'true' : 'false'}
            aria-describedby={errors.tagline ? 'settings-tagline-error' : 'settings-tagline-hint'}
            className={`mt-1.5 ${controlClass(errors.tagline)}`}
            {...register('tagline')}
          />
          <p id="settings-tagline-hint" className="mt-1.5 text-xs text-muted">
            Một câu ngắn giới thiệu quán, tối đa 160 ký tự.
          </p>
          <AdminFieldError id="settings-tagline-error" message={errors.tagline?.message} />
        </div>

        <div>
          <label htmlFor="settings-about" className="block text-sm font-semibold">
            Giới thiệu
          </label>
          <textarea
            id="settings-about"
            rows={4}
            aria-invalid={errors.about ? 'true' : 'false'}
            aria-describedby={errors.about ? 'settings-about-error' : 'settings-about-hint'}
            className={`mt-1.5 ${textareaClass(errors.about)}`}
            {...register('about')}
          />
          <p id="settings-about-hint" className="mt-1.5 text-xs text-muted">
            Đoạn giới thiệu hiển thị ở trang chủ và trang Giới thiệu. Tối đa 5000 ký tự.
          </p>
          <AdminFieldError id="settings-about-error" message={errors.about?.message} />
        </div>

        <div>
          <label htmlFor="settings-address" className="block text-sm font-semibold">
            Địa chỉ
          </label>
          <input
            id="settings-address"
            aria-invalid={errors.address ? 'true' : 'false'}
            aria-describedby={errors.address ? 'settings-address-error' : undefined}
            className={`mt-1.5 ${controlClass(errors.address)}`}
            {...register('address')}
          />
          <AdminFieldError id="settings-address-error" message={errors.address?.message} />
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-5">
        <legend className="font-heading text-lg font-semibold text-ink">Liên hệ</legend>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-phone" className="block text-sm font-semibold">
              Số điện thoại
            </label>
            <input
              id="settings-phone"
              type="tel"
              aria-invalid={errors.phone ? 'true' : 'false'}
              aria-describedby={errors.phone ? 'settings-phone-error' : 'settings-phone-hint'}
              className={`mt-1.5 ${controlClass(errors.phone)}`}
              {...register('phone')}
            />
            <p id="settings-phone-hint" className="mt-1.5 text-xs text-muted">
              8–12 chữ số, dùng cho nút gọi trên web.
            </p>
            <AdminFieldError id="settings-phone-error" message={errors.phone?.message} />
          </div>

          <div>
            <label htmlFor="settings-email" className="block text-sm font-semibold">
              Email
            </label>
            <input
              id="settings-email"
              type="email"
              aria-invalid={errors.email ? 'true' : 'false'}
              aria-describedby={errors.email ? 'settings-email-error' : undefined}
              className={`mt-1.5 ${controlClass(errors.email)}`}
              {...register('email')}
            />
            <AdminFieldError id="settings-email-error" message={errors.email?.message} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-zalo" className="block text-sm font-semibold">
              Link Zalo
            </label>
            <input
              id="settings-zalo"
              type="url"
              placeholder="https://zalo.me/..."
              aria-invalid={errors.zalo ? 'true' : 'false'}
              aria-describedby={errors.zalo ? 'settings-zalo-error' : 'settings-zalo-hint'}
              className={`mt-1.5 ${controlClass(errors.zalo)}`}
              {...register('zalo')}
            />
            <p id="settings-zalo-hint" className="mt-1.5 text-xs text-muted">
              URL bắt đầu bằng http:// hoặc https://.
            </p>
            <AdminFieldError id="settings-zalo-error" message={errors.zalo?.message} />
          </div>

          <div>
            <label htmlFor="settings-mapUrl" className="block text-sm font-semibold">
              Link bản đồ
            </label>
            <input
              id="settings-mapUrl"
              type="url"
              placeholder="https://maps.google.com/?q=..."
              aria-invalid={errors.mapUrl ? 'true' : 'false'}
              aria-describedby={errors.mapUrl ? 'settings-mapUrl-error' : 'settings-mapUrl-hint'}
              className={`mt-1.5 ${controlClass(errors.mapUrl)}`}
              {...register('mapUrl')}
            />
            <p id="settings-mapUrl-hint" className="mt-1.5 text-xs text-muted">
              Nút “Mở Google Maps” trỏ tới đường dẫn này.
            </p>
            <AdminFieldError id="settings-mapUrl-error" message={errors.mapUrl?.message} />
          </div>
        </div>
      </fieldset>

      <fieldset className="space-y-4 border-t border-line pt-5">
        <legend className="font-heading text-lg font-semibold text-ink">Mạng xã hội và logo</legend>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-facebook" className="block text-sm font-semibold">
              Link Facebook
            </label>
            <input
              id="settings-facebook"
              type="url"
              placeholder="https://facebook.com/..."
              aria-invalid={errors.socialLinks?.facebook ? 'true' : 'false'}
              aria-describedby={
                errors.socialLinks?.facebook ? 'settings-facebook-error' : 'settings-facebook-hint'
              }
              className={`mt-1.5 ${controlClass(errors.socialLinks?.facebook)}`}
              {...register('socialLinks.facebook')}
            />
            <p id="settings-facebook-hint" className="mt-1.5 text-xs text-muted">
              Để trống nếu chưa có trang Facebook.
            </p>
            <AdminFieldError
              id="settings-facebook-error"
              message={errors.socialLinks?.facebook?.message}
            />
          </div>

          <div>
            <label htmlFor="settings-instagram" className="block text-sm font-semibold">
              Link Instagram
            </label>
            <input
              id="settings-instagram"
              type="url"
              placeholder="https://instagram.com/..."
              aria-invalid={errors.socialLinks?.instagram ? 'true' : 'false'}
              aria-describedby={
                errors.socialLinks?.instagram
                  ? 'settings-instagram-error'
                  : 'settings-instagram-hint'
              }
              className={`mt-1.5 ${controlClass(errors.socialLinks?.instagram)}`}
              {...register('socialLinks.instagram')}
            />
            <p id="settings-instagram-hint" className="mt-1.5 text-xs text-muted">
              Để trống nếu chưa có trang Instagram.
            </p>
            <AdminFieldError
              id="settings-instagram-error"
              message={errors.socialLinks?.instagram?.message}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="settings-logo-file" className="block text-sm font-semibold">
              Tải logo từ máy
            </label>
            <input
              id="settings-logo-file"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleLogoFile}
              disabled={uploading}
              aria-describedby="settings-logo-file-hint"
              className="mt-1.5 block min-h-12 w-full cursor-pointer rounded-sm border border-line bg-surface p-2 text-base text-ink file:mr-3 file:rounded-sm file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:border-brand-300 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <p id="settings-logo-file-hint" className="mt-1.5 text-xs text-muted">
              JPG, PNG hoặc WebP, tối đa 2MB. Ảnh được tải lên ngay khi chọn tệp.
            </p>
            {uploading && (
              <p role="status" className="mt-2 inline-flex items-center gap-2 text-sm text-muted">
                <Spinner />
                Đang tải logo lên…
              </p>
            )}
            {uploadError && (
              <div
                role="alert"
                className="mt-2 rounded-md border border-danger/30 bg-danger-bg p-3 text-sm text-danger"
              >
                <p className="font-semibold">{uploadError.message}</p>
                {uploadError.requestId && (
                  <p className="mt-1 text-xs">Mã yêu cầu: {uploadError.requestId}</p>
                )}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="settings-logo" className="block text-sm font-semibold">
              Đường dẫn logo
            </label>
            <input
              id="settings-logo"
              placeholder="/uploads/logo.png"
              aria-invalid={errors.logo ? 'true' : 'false'}
              aria-describedby={errors.logo ? 'settings-logo-error' : 'settings-logo-hint'}
              className={`mt-1.5 ${controlClass(errors.logo)}`}
              {...register('logo')}
            />
            <p id="settings-logo-hint" className="mt-1.5 text-xs text-muted">
              Tự điền sau khi tải lên, hoặc dán đường dẫn bắt đầu bằng <code>/uploads/</code> (không
              chứa <code>..</code>) hay <code>http(s)://</code>. Để trống để dùng logo chữ Nhà Gỗ.
            </p>
            <AdminFieldError id="settings-logo-error" message={errors.logo?.message} />
          </div>
        </div>

        {logoSrc && (
          <div className="overflow-hidden rounded-md border border-line bg-neutral-100 p-4">
            <img
              src={logoSrc}
              alt="Xem trước logo"
              className="mx-auto max-h-20 w-auto max-w-full object-contain"
            />
          </div>
        )}
      </fieldset>

      <fieldset className="min-w-0 border-t border-line pt-5">
        <legend className="font-heading text-lg font-semibold text-ink">Giờ mở cửa</legend>
        <p className="mt-1 text-sm text-muted">
          Mỗi ngày một dòng; giờ theo định dạng 24 giờ HH:mm. Bỏ chọn “Mở cửa” nếu quán nghỉ ngày
          đó.
        </p>

        {(hoursError || rootHoursError) && (
          <p role="alert" className="mt-2 text-sm text-danger">
            {rootHoursError || hoursError}
          </p>
        )}

        <div className="mt-3 overflow-hidden rounded-md border border-line bg-surface">
          <table className="block w-full border-collapse text-sm sm:table">
            <caption className="sr-only">Giờ mở cửa 7 ngày trong tuần</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-line text-left text-xs uppercase tracking-[0.12em] text-muted">
                <th scope="col" className="px-3 py-2 font-semibold">
                  Ngày
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Giờ mở
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Giờ đóng
                </th>
                <th scope="col" className="px-3 py-2 font-semibold">
                  Mở cửa
                </th>
              </tr>
            </thead>
            <tbody className="block sm:table-row-group">
              {DAYS.map((day, index) => {
                const row = openingHours?.[index] ?? { day, closed: false };
                const rowErrors = errors.openingHours?.[index];
                const closed = Boolean(row.closed);

                return (
                  <tr
                    key={day}
                    className="grid grid-cols-2 gap-x-3 gap-y-2 border-b border-line p-3 last:border-b-0 sm:table-row sm:border-b sm:p-0"
                  >
                    <th
                      scope="row"
                      className="col-span-2 text-left font-medium text-ink sm:table-cell sm:px-3 sm:py-2.5"
                    >
                      {DAY_LABELS[day]}
                    </th>
                    <td className="block min-w-0 sm:table-cell sm:px-3 sm:py-2">
                      <label className="mb-1 block text-xs font-semibold text-muted sm:hidden">
                        Giờ mở
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="07:00"
                        aria-label={`Giờ mở ${DAY_LABELS[day]}`}
                        aria-invalid={rowErrors?.open ? 'true' : 'false'}
                        aria-describedby={
                          rowErrors?.open ? `settings-hours-${day}-open-error` : undefined
                        }
                        className={`${controlClass(rowErrors?.open)} min-h-11 w-full sm:max-w-[8rem] ${
                          closed ? 'bg-neutral-100 text-muted' : ''
                        }`}
                        {...register(`openingHours.${index}.open`)}
                      />
                      <AdminFieldError
                        id={`settings-hours-${day}-open-error`}
                        message={rowErrors?.open?.message}
                      />
                    </td>
                    <td className="block min-w-0 sm:table-cell sm:px-3 sm:py-2">
                      <label className="mb-1 block text-xs font-semibold text-muted sm:hidden">
                        Giờ đóng
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="22:00"
                        aria-label={`Giờ đóng ${DAY_LABELS[day]}`}
                        aria-invalid={rowErrors?.close ? 'true' : 'false'}
                        aria-describedby={
                          rowErrors?.close ? `settings-hours-${day}-close-error` : undefined
                        }
                        className={`${controlClass(rowErrors?.close)} min-h-11 w-full sm:max-w-[8rem] ${
                          closed ? 'bg-neutral-100 text-muted' : ''
                        }`}
                        {...register(`openingHours.${index}.close`)}
                      />
                      <AdminFieldError
                        id={`settings-hours-${day}-close-error`}
                        message={rowErrors?.close?.message}
                      />
                    </td>
                    <td className="col-span-2 block sm:table-cell sm:px-3 sm:py-2">
                      <label
                        htmlFor={`settings-hours-${day}-closed`}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm"
                      >
                        <input
                          id={`settings-hours-${day}-closed`}
                          type="checkbox"
                          className="peer sr-only"
                          {...register(`openingHours.${index}.closed`)}
                        />
                        <span
                          aria-hidden="true"
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-line bg-surface text-transparent peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand-600 peer-focus-visible:ring-offset-2"
                        >
                          <CheckIcon className="h-3.5 w-3.5" />
                        </span>
                        <span>{closed ? 'Nghỉ' : 'Mở cửa'}</span>
                      </label>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </fieldset>

      {serverError && (
        <div
          role="alert"
          className="rounded-md border border-danger/30 bg-danger-bg p-3 text-sm text-danger"
        >
          <p className="font-semibold">{serverError.message}</p>
          {serverError.requestId && (
            <p className="mt-1 text-xs">Mã yêu cầu: {serverError.requestId}</p>
          )}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
        <button type="button" onClick={onCancel} disabled={busy} className={secondaryButtonClass()}>
          Làm mới từ máy chủ
        </button>
        <button type="submit" disabled={busy} className={primaryButtonClass()}>
          {isSubmitting ? (
            <>
              <Spinner />
              Đang lưu…
            </>
          ) : (
            'Lưu cài đặt'
          )}
        </button>
      </div>
    </form>
  );
}
