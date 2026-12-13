/** Vòng xoay chờ trong nút; kích thước mặc định 16px, màu theo `currentColor` viền trắng. */
export default function Spinner({ className = 'h-4 w-4' }) {
  return (
    <span
      aria-hidden="true"
      className={`${className} animate-spin rounded-full border-2 border-current/30 border-t-current`}
    />
  );
}
