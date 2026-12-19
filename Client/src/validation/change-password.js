import { z } from 'zod';

/**
 * Kiểm tra form đổi mật khẩu quản trị ở client (WBS 8.2).
 * Quy tắc bám `Server/src/validation/auth.validation.js`: mật khẩu hiện tại bắt buộc,
 * mật khẩu mới 8–200 ký tự và khác mật khẩu hiện tại; ô nhập lại chỉ dùng ở client.
 * Không trim mật khẩu vì khoảng trắng có thể là ký tự thật.
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập mật khẩu hiện tại.' });
      } else if (value.length > 200) {
        ctx.addIssue({ code: 'custom', message: 'Mật khẩu hiện tại tối đa 200 ký tự.' });
      }
    }),

    newPassword: z.string().superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập mật khẩu mới.' });
      } else if (value.length < 8) {
        ctx.addIssue({ code: 'custom', message: 'Mật khẩu mới cần ít nhất 8 ký tự.' });
      } else if (value.length > 200) {
        ctx.addIssue({ code: 'custom', message: 'Mật khẩu mới tối đa 200 ký tự.' });
      }
    }),

    confirmPassword: z.string().superRefine((value, ctx) => {
      if (!value) {
        ctx.addIssue({ code: 'custom', message: 'Vui lòng nhập lại mật khẩu mới.' });
      } else if (value.length > 200) {
        ctx.addIssue({ code: 'custom', message: 'Mật khẩu xác nhận tối đa 200 ký tự.' });
      }
    }),
  })
  .superRefine((data, ctx) => {
    if (data.currentPassword && data.newPassword === data.currentPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: 'Mật khẩu mới phải khác mật khẩu hiện tại.',
      });
    }

    if (data.newPassword && data.confirmPassword && data.confirmPassword !== data.newPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['confirmPassword'],
        message: 'Mật khẩu xác nhận không khớp.',
      });
    }
  });
