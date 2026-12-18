/**
 * Đổi ngày giao dịch của ParaBank (milliseconds, 00:00 UTC) sang MM-DD-YYYY,
 * đúng định dạng ô tìm kiếm ngày. Dùng giờ UTC để không lệch ngày theo múi giờ máy chạy test.
 */
export function toParabankDate(milliseconds: number): string {
  const date = new Date(milliseconds);
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${month}-${day}-${date.getUTCFullYear()}`;
}
