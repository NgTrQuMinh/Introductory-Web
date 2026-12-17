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
import { galleryFormSchema, toGalleryPayload } from '../validation/admin-gallery.js';
import AdminFieldError from './AdminFieldError.jsx';
import Spinner from './Spinner.jsx';

const FIELDS = ['imageUrl', 'caption', 'order'];

/**
 * Form thêm/sửa ảnh thư viện (WBS 5.4).
 * - Chọn tệp → gọi `POST /api/upload` (WBS 5.3) ngay, lấy `/uploads/...` điền vào ô đường dẫn.
 * - Vẫn nhập tay được đường dẫn nội bộ (`/images/...`) hoặc URL http(s).
 */
export default function AdminGalleryForm({ photo, onCancel, onSaved }) {
  const isEdit = Boolean(photo);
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
    resolver: zodResolver(galleryFormSchema),
    mode: 'onTouched',
    defaultValues: {
      imageUrl: photo?.imageUrl ?? '',
      caption: photo?.caption ?? '',
      order: String(photo?.order ?? 0),
      isActive: photo?.isActive ?? true,
    },
  });

  const imageUrl = useWatch({ control, name: 'imageUrl', defaultValue: '' });

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploading(true);
    try {
      const uploaded = await api.uploadImage(file);
      setValue('imageUrl', uploaded.url, { shouldValidate: true, shouldDirty: true });
    } catch (error) {
      setUploadError({ message: error.message, requestId: error.requestId });
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  }

  async function onSubmit(values) {
    setServerError(null);
    const payload = toGalleryPayload(values);

    try {
      const saved = isEdit
        ? await api.updateGallery(photo.id, payload)
        : await api.createGallery(payload);
      onSaved(saved, isEdit);
    } catch (error) {
      if (applyFieldErrors(error, FIELDS, setError)) return;
      setServerError({ message: error.message, requestId: error.requestId });
    }
  }

  const busy = isSubmitting || uploading;

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="gallery-file" className="block text-sm font-semibold">
          Tải ảnh từ máy
        </label>
        <input
          id="gallery-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          aria-describedby="gallery-file-hint"
          className="mt-1.5 block min-h-12 w-full cursor-pointer rounded-sm border border-line bg-surface p-2 text-sm text-ink file:mr-3 file:rounded-sm file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:border-brand-300 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <p id="gallery-file-hint" className="mt-1.5 text-xs text-muted">
          JPG, PNG hoặc WebP, tối đa 2MB. Ảnh được tải lên ngay khi chọn tệp.
        </p>
        {uploading && (
          <p role="status" className="mt-2 inline-flex items-center gap-2 text-sm text-muted">
            <Spinner />
            Đang tải ảnh lên…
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
        <label htmlFor="gallery-imageUrl" className="block text-sm font-semibold">
          Đường dẫn ảnh <span className="text-danger">*</span>
        </label>
        <input
          id="gallery-imageUrl"
          data-autofocus
          placeholder="/uploads/anh-cua-quan.png"
          aria-required="true"
          aria-invalid={errors.imageUrl ? 'true' : 'false'}
          aria-describedby={errors.imageUrl ? 'gallery-imageUrl-error' : 'gallery-imageUrl-hint'}
          className={`mt-1.5 ${controlClass(errors.imageUrl)}`}
          {...register('imageUrl')}
        />
        <p id="gallery-imageUrl-hint" className="mt-1.5 text-xs text-muted">
          Tự điền sau khi tải ảnh lên, hoặc dán đường dẫn có sẵn (bắt đầu bằng <code>/</code> hoặc{' '}
          <code>http(s)://</code>).
        </p>
        <AdminFieldError id="gallery-imageUrl-error" message={errors.imageUrl?.message} />
      </div>

      {imageUrl?.trim() && (
        <div className="overflow-hidden rounded-md border border-line bg-neutral-100">
          <img
            src={imageUrl.trim()}
            alt="Xem trước ảnh"
            className="mx-auto max-h-56 w-auto max-w-full object-contain"
          />
        </div>
      )}

      <div>
        <label htmlFor="gallery-caption" className="block text-sm font-semibold">
          Chú thích
        </label>
        <textarea
          id="gallery-caption"
          rows={2}
          placeholder="Ví dụ: Góc quán buổi sáng"
          aria-invalid={errors.caption ? 'true' : 'false'}
          aria-describedby={errors.caption ? 'gallery-caption-error' : 'gallery-caption-hint'}
          className={`mt-1.5 ${textareaClass(errors.caption)}`}
          {...register('caption')}
        />
        <p id="gallery-caption-hint" className="mt-1.5 text-xs text-muted">
          Tối đa 200 ký tự, hiện dưới ảnh trên trang Thư viện.
        </p>
        <AdminFieldError id="gallery-caption-error" message={errors.caption?.message} />
      </div>

      <div>
        <label htmlFor="gallery-order" className="block text-sm font-semibold">
          Thứ tự
        </label>
        <input
          id="gallery-order"
          type="text"
          inputMode="numeric"
          placeholder="0"
          aria-invalid={errors.order ? 'true' : 'false'}
          aria-describedby={errors.order ? 'gallery-order-error' : 'gallery-order-hint'}
          className={`mt-1.5 ${controlClass(errors.order)}`}
          {...register('order')}
        />
        <p id="gallery-order-hint" className="mt-1.5 text-xs text-muted">
          Số nhỏ hiện trước trong thư viện.
        </p>
        <AdminFieldError id="gallery-order-error" message={errors.order?.message} />
      </div>

      <div className="rounded-md border border-line bg-canvas p-3">
        <label htmlFor="gallery-active" className="flex items-start gap-3 text-sm font-semibold">
          <input
            id="gallery-active"
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600"
            {...register('isActive')}
          />
          <span>
            Đang hiển thị trên website
            <span className="mt-0.5 block text-xs font-normal text-muted">
              Bỏ chọn để ẩn ảnh khỏi trang Thư viện công khai.
            </span>
          </span>
        </label>
      </div>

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
          Huỷ
        </button>
        <button type="submit" disabled={busy} className={primaryButtonClass()}>
          {isSubmitting ? (
            <>
              <Spinner />
              Đang lưu…
            </>
          ) : isEdit ? (
            'Lưu thay đổi'
          ) : (
            'Thêm ảnh'
          )}
        </button>
      </div>
    </form>
  );
}
