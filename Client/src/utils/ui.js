/**
 * Lớp dùng chung cho ô nhập trong khu quản trị (WBS 4.7).
 * Cao tối thiểu 48px và chữ 16px để chạm/đọc thoải mái trên điện thoại (0.2 F07).
 */
export function controlClass(invalid) {
  return [
    'block min-h-12 w-full rounded-sm border bg-surface px-3 text-base text-ink transition-colors',
    'placeholder:text-muted/60',
    invalid ? 'border-danger' : 'border-line hover:border-brand-300',
  ].join(' ');
}

export function textareaClass(invalid) {
  return [controlClass(invalid), 'py-2.5 leading-relaxed'].join(' ');
}

/** Nút hành động chính trong form/hộp thoại. */
export function primaryButtonClass(extra = '') {
  return [
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-600 px-5',
    'font-semibold text-white transition-colors hover:bg-brand-700',
    'disabled:cursor-not-allowed disabled:opacity-70',
    extra,
  ]
    .join(' ')
    .trim();
}

export function secondaryButtonClass(extra = '') {
  return [
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-line bg-surface px-4',
    'text-sm font-semibold text-ink transition-colors hover:border-brand-300 hover:text-brand-700',
    extra,
  ]
    .join(' ')
    .trim();
}
