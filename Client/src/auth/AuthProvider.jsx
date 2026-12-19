import { useCallback, useEffect, useMemo, useState } from 'react';

import { api } from '../services/api.js';
import { AUTH_UNAUTHORIZED_EVENT, tokenStore } from '../services/http.js';
import { AuthContext } from './auth-context.js';

/**
 * Giữ phiên đăng nhập admin trong toàn ứng dụng:
 * - Khi mở web, có token trong localStorage thì hỏi `GET /api/auth/me` để chắc token còn hiệu lực.
 * - Token hỏng/hết hạn (401) -> xoá token, coi như chưa đăng nhập.
 * - Lỗi mạng -> giữ token, trạng thái `error` để người dùng thử lại (không đá ra ngoài oan).
 */
export function AuthProvider({ children }) {
  const [state, setState] = useState(() =>
    tokenStore.get()
      ? { status: 'checking', user: null, error: null }
      : { status: 'anonymous', user: null, error: null },
  );

  /** Gọi /auth/me một lần, trả kết quả thay vì tự setState (để dùng được trong effect). */
  const resolveSession = useCallback(async () => {
    try {
      return { user: await api.me() };
    } catch (error) {
      return { error };
    }
  }, []);

  const applyFailure = useCallback((error) => {
    if (error.status === 401) {
      tokenStore.clear();
      setState({ status: 'anonymous', user: null, error: null });
      return;
    }

    setState({
      status: 'error',
      user: null,
      error: error.message || 'Không kiểm tra được phiên đăng nhập.',
    });
  }, []);

  // Chỉ gọi /auth/me khi thật sự có token, tránh request 401 thừa ở lần mở đầu.
  useEffect(() => {
    if (!tokenStore.get()) return undefined;

    let cancelled = false;
    resolveSession().then((result) => {
      if (cancelled) return;

      if (result.user) {
        setState({ status: 'authenticated', user: result.user, error: null });
      } else {
        applyFailure(result.error);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [resolveSession, applyFailure]);

  const retry = useCallback(async () => {
    if (!tokenStore.get()) {
      setState({ status: 'anonymous', user: null, error: null });
      return;
    }

    setState((previous) => ({ ...previous, status: 'checking', error: null }));
    const result = await resolveSession();

    if (result.user) {
      setState({ status: 'authenticated', user: result.user, error: null });
    } else {
      applyFailure(result.error);
    }
  }, [resolveSession, applyFailure]);

  // Bất kỳ API nào trả 401 (token hết hạn, bị thu hồi) -> đăng xuất ngay trong tab này.
  useEffect(() => {
    const handleUnauthorized = () => {
      tokenStore.clear();
      setState({ status: 'anonymous', user: null, error: null });
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await api.login(credentials);
    tokenStore.set(data.token);
    setState({ status: 'authenticated', user: data.user, error: null });
    return data.user;
  }, []);

  const logout = useCallback(() => {
    tokenStore.clear();
    setState({ status: 'anonymous', user: null, error: null });
  }, []);

  /**
   * Đổi mật khẩu quản trị (WBS 8.2): server tăng `tokenVersion` nên token cũ hết hiệu lực,
   * đồng thời trả token mới cho phiên hiện tại — phải lưu ngay để không bị đăng xuất.
   */
  const changePassword = useCallback(async (payload) => {
    const data = await api.changePassword(payload);
    tokenStore.set(data.token);
    setState({ status: 'authenticated', user: data.user, error: null });
    return data.user;
  }, []);

  const value = useMemo(
    () => ({ ...state, login, logout, retry, changePassword }),
    [state, login, logout, retry, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
