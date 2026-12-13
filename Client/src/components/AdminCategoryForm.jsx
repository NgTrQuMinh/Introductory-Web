import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { api } from '../services/api.js';
import { applyFieldErrors } from '../utils/formErrors.js';
import { controlClass, primaryButtonClass, secondaryButtonClass } from '../utils/ui.js';
import { categoryFormSchema, toCategoryPayload } from '../validation/admin-menu.js';
import AdminFieldError from './AdminFieldError.jsx';
import Spinner from './Spinner.jsx';

const FIELDS = ['name', 'order'];

/**
 * Form thêm/sửa nhóm món (WBS 4.7). Slug do server sinh từ tên khi tạo và
 * **giữ nguyên** khi đổi tên để không phá link đã chia sẻ (3.3 mục 5).
 */
export default function AdminCategoryForm({ category, onCancel, onSaved }) {
  const isEdit = Boolean(category);
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(categoryFormSchema),
    mode: 'onTouched',
    defaultValues: {
      name: category?.name ?? '',
      order: category ? String(category.order ?? 0) : '0',
      isActive: category?.isActive ?? true,
    },
  });

  async function onSubmit(values) {
    setServerError(null);
    const payload = toCategoryPayload(values);

    try {
      const saved = isEdit
        ? await api.updateCategory(category.id, payload)
        : await api.createCategory(payload);
      onSaved(saved, isEdit);
    } catch (error) {
      if (applyFieldErrors(error, FIELDS, setError)) return;
      setServerError({ message: error.message, requestId: error.requestId });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="category-name" className="block text-sm font-semibold">
          Tên nhóm <span className="text-danger">*</span>
        </label>
        <input
          id="category-name"
          data-autofocus
          placeholder="Ví dụ: Cà phê"
          aria-required="true"
          aria-invalid={errors.name ? 'true' : 'false'}
          aria-describedby={errors.name ? 'category-name-error' : 'category-name-hint'}
          className={`mt-1.5 ${controlClass(errors.name)}`}
          {...register('name')}
        />
        <p id="category-name-hint" className="mt-1.5 text-xs text-muted">
          {isEdit && category?.slug ? (
            <>
              Slug giữ nguyên:{' '}
              <code className="rounded-sm bg-neutral-100 px-1">{category.slug}</code>
            </>
          ) : (
            'Slug (đường dẫn lọc) được tạo tự động từ tên nhóm.'
          )}
        </p>
        <AdminFieldError id="category-name-error" message={errors.name?.message} />
      </div>

      <div>
        <label htmlFor="category-order" className="block text-sm font-semibold">
          Thứ tự
        </label>
        <input
          id="category-order"
          type="text"
          inputMode="numeric"
          placeholder="0"
          aria-invalid={errors.order ? 'true' : 'false'}
          aria-describedby={errors.order ? 'category-order-error' : 'category-order-hint'}
          className={`mt-1.5 ${controlClass(errors.order)}`}
          {...register('order')}
        />
        <p id="category-order-hint" className="mt-1.5 text-xs text-muted">
          Số nhỏ hiện trước trong menu.
        </p>
        <AdminFieldError id="category-order-error" message={errors.order?.message} />
      </div>

      <div className="rounded-md border border-line bg-canvas p-3">
        <label htmlFor="category-active" className="flex items-start gap-3 text-sm font-semibold">
          <input
            id="category-active"
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600"
            {...register('isActive')}
          />
          <span>
            Đang hiển thị trên website
            <span className="mt-0.5 block text-xs font-normal text-muted">
              Bỏ chọn để ẩn cả nhóm khỏi menu công khai.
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
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className={secondaryButtonClass()}
        >
          Huỷ
        </button>
        <button type="submit" disabled={isSubmitting} className={primaryButtonClass()}>
          {isSubmitting ? (
            <>
              <Spinner />
              Đang lưu…
            </>
          ) : isEdit ? (
            'Lưu thay đổi'
          ) : (
            'Thêm nhóm'
          )}
        </button>
      </div>
    </form>
  );
}
