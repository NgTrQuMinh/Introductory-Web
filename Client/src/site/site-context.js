import { createContext, useContext } from 'react';

/**
 * Ngữ cảnh thông tin cơ sở (F06.5, WBS 4.8).
 * Tách khỏi component để hook không bị cảnh báo react-refresh như auth-context.
 */
export const SiteContext = createContext(null);

export function useSite() {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error('useSite phải được dùng bên trong <SiteProvider>.');
  }
  return context;
}
