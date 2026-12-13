/** Lỗi dưới một ô nhập của form quản trị; `aria-describedby` do ô tự trỏ tới id này. */
export default function AdminFieldError({ id, message }) {
  if (!message) return null;

  return (
    <p id={id} role="alert" className="mt-1.5 text-sm text-danger">
      {message}
    </p>
  );
}
