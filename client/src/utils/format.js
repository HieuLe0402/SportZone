export function formatVnd(amount) {
  return `${new Intl.NumberFormat('vi-VN').format(Number(amount || 0))} ₫`;
}

export function formatDateTime(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value));
}

export const PRODUCT_TYPE_LABELS = {
  apparel: 'Thời trang',
  footwear: 'Giày thể thao',
  equipment: 'Trang thiết bị',
};

export const GENDER_LABELS = {
  unisex: 'Unisex',
  men: 'Nam',
  women: 'Nữ',
};

export const ORDER_STATUS_META = {
  pending: { label: 'Chờ xác nhận', bg: 'bg-amber-100 text-amber-800 border-amber-200' },
  confirmed: { label: 'Đã xác nhận', bg: 'bg-sky-100 text-sky-800 border-sky-200' },
  shipping: { label: 'Đang giao hàng', bg: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  completed: { label: 'Hoàn thành', bg: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Đã huỷ', bg: 'bg-rose-100 text-rose-800 border-rose-200' },
};

export const PAYMENT_METHOD_LABELS = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  bank_transfer: 'Chuyển khoản / Quét mã QR (MoMo / Ngân hàng)',
};
