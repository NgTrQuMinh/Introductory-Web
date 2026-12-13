import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { api } from '../services/api.js';
import { formatPrice } from '../utils/format.js';
import { applyFieldErrors } from '../utils/formErrors.js';
import {
  controlClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from '../utils/ui.js';
import { itemFormSchema, toItemPayload } from '../validation/admin-menu.js';
import AdminFieldError from './AdminFieldError.jsx';
import Spinner from './Spinner.jsx';

const FIELDS = ['name', 'category', 'price', 'unit', 'description', 'image', 'order'];

function defaultValues(item) {
  return {
    name: item?.name ?? '',
    category: item?.category?.id ?? (typeof item?.category === 'string' ? item.category : ''),
    price: item ? String(item.price ?? '') : '',
    unit: item?.unit ?? 'phần',
    description: item?.description ?? '',
    image: item?.image ?? '',
    order: item ? String(item.order ?? 0) : '0',
    isActive: item?.isActive ?? true,
  };
}

/**
 * Form thêm/sửa món (WBS 4.7). Một form dùng cho cả hai chế độ:
 * có `item` là sửa (`PUT /items/:id`), không có là thêm (`POST /items`).
 */
export default function AdminItemForm({ item, categories, onCancel, onSaved }) {
  const isEdit = Boolean(item);
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(itemFormSchema),
    mode: 'onTouched',
    defaultValues: defaultValues(item),
  });

  const hasCategories = categories.length > 0;

  async function onSubmit(values) {
    setServerError(null);
    const payload = toItemPayload(values);

    try {
      const saved = isEdit ? await api.updateItem(item.id, payload) : await api.createItem(payload);
      onSaved(saved, isEdit);
    } catch (error) {
      if (applyFieldErrors(error, FIELDS, setError)) return;
      setServerError({ message: error.message, requestId: error.requestId });
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor="item-name" className="block text-sm font-semibold">
          Tên món <span className="text-danger">*</span>
        </label>
        <input
          id="item-name"
          data-autofocus
          placeholder="Ví dụ: Cà phê sữa đá"
          aria-required="true"
          aria-invalid={errors.name ? 'true' : 'false'}
          aria-describedby={errors.name ? 'item-name-error' : undefined}
          className={`mt-1.5 ${controlClass(errors.name)}`}
          {...register('name')}
        />
        <AdminFieldError id="item-name-error" message={errors.name?.message} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="item-category" className="block text-sm font-semibold">
            Nhóm món <span className="text-danger">*</span>
          </label>
          <select
            id="item-category"
            aria-required="true"
            aria-invalid={errors.category ? 'true' : 'false'}
            aria-describedby={errors.category ? 'item-category-error' : undefined}
            className={`mt-1.5 ${controlClass(errors.category)}`}
            {...register('category')}
          >
            <option value="">— Chọn nhóm —</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
                {category.isActive === false ? ' (đang ẩn)' : ''}
              </option>
            ))}
          </select>
          <AdminFieldError id="item-category-error" message={errors.category?.message} />
        </div>

        <div>
          <label htmlFor="item-price" className="block text-sm font-semibold">
            Giá (đồng) <span className="text-danger">*</span>
          </label>
          <input
            id="item-price"
            type="text"
            inputMode="numeric"
            placeholder="25000"
            aria-required="true"
            aria-invalid={errors.price ? 'true' : 'false'}
            aria-describedby={errors.price ? 'item-price-error' : 'item-price-hint'}
            className={`mt-1.5 ${controlClass(errors.price)}`}
            {...register('price')}
          />
          <p id="item-price-hint" className="mt-1.5 text-xs text-muted">
            Chỉ nhập số, không cần dấu chấm. Ví dụ 25000 hiển thị là {formatPrice(25000)}.
          </p>
          <AdminFieldError id="item-price-error" message={errors.price?.message} />
        </div>

        <div>
          <label htmlFor="item-unit" className="block text-sm font-semibold">
            Đơn vị
          </label>
          <input
            id="item-unit"
            placeholder="ly, phần, cái…"
            aria-invalid={errors.unit ? 'true' : 'false'}
            aria-describedby={errors.unit ? 'item-unit-error' : undefined}
            className={`mt-1.5 ${controlClass(errors.unit)}`}
            {...register('unit')}
          />
          <AdminFieldError id="item-unit-error" message={errors.unit?.message} />
        </div>

        <div>
          <label htmlFor="item-order" className="block text-sm font-semibold">
            Thứ tự
          </label>
          <input
            id="item-order"
            type="text"
            inputMode="numeric"
            placeholder="0"
            aria-invalid={errors.order ? 'true' : 'false'}
            aria-describedby={errors.order ? 'item-order-error' : 'item-order-hint'}
            className={`mt-1.5 ${controlClass(errors.order)}`}
            {...register('order')}
          />
          <p id="item-order-hint" className="mt-1.5 text-xs text-muted">
            Số nhỏ hiện trước trong nhóm.
          </p>
          <AdminFieldError id="item-order-error" message={errors.order?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="item-description" className="block text-sm font-semibold">
          Mô tả
        </label>
        <textarea
          id="item-description"
          rows={3}
          placeholder="Nguyên liệu, hương vị… (không bắt buộc)"
          aria-invalid={errors.description ? 'true' : 'false'}
          aria-describedby={errors.description ? 'item-description-error' : undefined}
          className={`mt-1.5 ${textareaClass(errors.description)}`}
          {...register('description')}
        />
        <AdminFieldError id="item-description-error" message={errors.description?.message} />
      </div>

      <div>
        <label htmlFor="item-image" className="block text-sm font-semibold">
          Đường dẫn ảnh
        </label>
        <input
          id="item-image"
          placeholder="/images/mon/ca-phe-sua-da.svg"
          spellCheck={false}
          aria-invalid={errors.image ? 'true' : 'false'}
          aria-describedby={errors.image ? 'item-image-error' : 'item-image-hint'}
          className={`mt-1.5 ${controlClass(errors.image)}`}
          {...register('image')}
        />
        <p id="item-image-hint" className="mt-1.5 text-xs text-muted">
          Để trống dùng ô placeholder có icon ly. Ảnh mặc định nằm trong{' '}
          <code className="rounded-sm bg-neutral-100 px-1">Client/public/images/</code>.
        </p>
        <AdminFieldError id="item-image-error" message={errors.image?.message} />
      </div>

      <div className="rounded-md border border-line bg-canvas p-3">
        <label htmlFor="item-active" className="flex items-start gap-3 text-sm font-semibold">
          <input
            id="item-active"
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-brand-600"
            {...register('isActive')}
          />
          <span>
            Đang hiển thị trên website
            <span className="mt-0.5 block text-xs font-normal text-muted">
              Bỏ chọn để tạm ẩn món khỏi menu công khai.
            </span>
          </span>
        </label>
      </div>

      {!hasCategories && (
        <p
          role="alert"
          className="rounded-md border border-warning/30 bg-warning-bg p-3 text-sm text-warning"
        >
          Chưa có nhóm món. Hãy tạo nhóm món trước khi thêm món.
        </p>
      )}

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
        <button
          type="submit"
          disabled={isSubmitting || !hasCategories}
          className={primaryButtonClass()}
        >
          {isSubmitting ? (
            <>
              <Spinner />
              Đang lưu…
            </>
          ) : isEdit ? (
            'Lưu thay đổi'
          ) : (
            'Thêm món'
          )}
        </button>
      </div>
    </form>
  );
}
