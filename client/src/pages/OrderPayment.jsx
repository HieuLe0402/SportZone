import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  CheckCircle2,
  Copy,
  Dumbbell,
  HelpCircle,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ordersApi } from '../api/orders.js';
import { errorMessage } from '../api/http.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatVnd } from '../utils/format.js';
import { ErrorBanner, LoadingSpinner } from '../components/StatusStates.jsx';

const EXPIRE_MINUTES = 10;

function formatPlainAmount(amount) {
  return `${new Intl.NumberFormat('vi-VN').format(Number(amount || 0))}đ`;
}

export default function OrderPayment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(EXPIRE_MINUTES * 60);
  const [guideOpen, setGuideOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    ordersApi
      .get(id)
      .then((data) => {
        if (cancelled) return;
        setOrder(data);
        setError('');
        const createdMs = new Date(data.created_at).getTime();
        const deadlineMs = createdMs + EXPIRE_MINUTES * 60 * 1000;
        const remaining = Math.floor((deadlineMs - Date.now()) / 1000);
        // Nếu đơn vừa tạo chưa quá hạn thì đếm ngược theo deadline; nếu mở lại đơn cũ vẫn hiển thị 00:00 hoặc 10p?
        setSecondsLeft(Math.max(0, remaining));
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!order || order.status !== 'pending' || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [order, secondsLeft]);

  const qrValue = useMemo(() => {
    if (!order) return '';
    return [
      'SportZone Viet Nam - Thanh toan don hang',
      `Ma don hang: ${order.order_code}`,
      `So tien: ${Number(order.total_amount)} VND`,
      `Noi dung CK: ${order.order_code}`,
      'Ngan hang / Vi: MoMo - 1900633083',
    ].join('\n');
  }, [order]);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const isExpired = order?.status === 'pending' && secondsLeft === 0;

  const copyText = async (text, key, label) => {
    try {
      await navigator.clipboard.writeText(String(text));
      setCopiedKey(key);
      toast.success(`Đã sao chép ${label}`);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      toast.error('Trình duyệt không cho phép sao chép tự động');
    }
  };

  const handleConfirmTransferred = () => {
    toast.success('Đã ghi nhận thông báo chuyển khoản! Shop sẽ xác nhận đơn sớm nhất.');
    navigate(`/orders/${order.id}?placed=1&paid_pending=1`, { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <LoadingSpinner label="Đang khởi tạo cổng thanh toán QR..." />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 space-y-4">
        <ErrorBanner message={error || 'Không tìm thấy thông tin đơn hàng'} />
        <Link
          to="/orders"
          className="inline-block rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500"
        >
          Về danh sách đơn hàng
        </Link>
      </div>
    );
  }

  const canPay = order.payment_method === 'bank_transfer' && order.status === 'pending';

  return (
    <div className="min-h-screen bg-[#fafafa] text-slate-900">
      {/* Header cổng thanh toán */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 flex-col items-center justify-center rounded-xl bg-[#a50064] text-[10px] font-black leading-[1.05] text-white shadow-xs">
              <span>SP</span>
              <span>QR</span>
            </div>
            <span className="text-base font-semibold text-slate-800 sm:text-lg">
              Cổng thanh toán Chuyển khoản QR
            </span>
          </div>
          <Link to="/" className="hidden items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-[#a50064] sm:inline-flex">
            <Dumbbell className="h-4 w-4 text-orange-500" />
            Sport<span className="text-orange-500">Zone</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
        {!canPay && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>
              {order.payment_method !== 'bank_transfer'
                ? 'Đơn hàng này sử dụng phương thức thanh toán khi nhận hàng (COD).'
                : `Đơn hàng hiện đang ở trạng thái "${order.status}", không cần thanh toán thêm.`}
            </span>
            <Link
              to={`/orders/${order.id}`}
              className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
            >
              Xem chi tiết đơn
            </Link>
          </div>
        )}

        <div className="mx-auto grid max-w-4xl grid-cols-1 items-start gap-7 md:grid-cols-12">
          {/* Cột trái: Thông tin đơn hàng & đếm ngược */}
          <div className="space-y-4 md:col-span-4">
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h1 className="text-lg font-extrabold text-slate-900">Thông tin đơn hàng</h1>

              <div className="mt-5 space-y-4 text-sm">
                <div className="border-b border-slate-100 pb-4">
                  <p className="text-xs font-medium text-slate-400">Nhà cung cấp</p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-orange-500">
                      <Dumbbell className="h-5 w-5" />
                    </div>
                    <p className="font-bold leading-snug text-slate-900">
                      SportZone Việt Nam
                    </p>
                  </div>
                </div>

                <div className="border-b border-slate-100 pb-4">
                  <p className="text-xs font-medium text-slate-400">Mã đơn hàng</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="truncate font-mono text-sm font-bold text-slate-900">{order.order_code}</p>
                    <button
                      type="button"
                      onClick={() => copyText(order.order_code, 'code', 'mã đơn hàng')}
                      className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-[#a50064]"
                      title="Sao chép mã đơn"
                    >
                      {copiedKey === 'code' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="border-b border-slate-100 pb-4">
                  <p className="text-xs font-medium text-slate-400">Mô tả</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    Thanh toan don hang {order.order_code}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">Số tiền</p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="text-3xl font-extrabold tracking-tight text-slate-900">
                      {formatPlainAmount(order.total_amount)}
                    </p>
                    <button
                      type="button"
                      onClick={() => copyText(Number(order.total_amount), 'amount', 'số tiền')}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#a50064]"
                      title="Sao chép số tiền"
                    >
                      {copiedKey === 'amount' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Khung đếm ngược hết hạn */}
            <div className="rounded-2xl bg-[#fdebf4] px-4 py-5 text-center">
              <p className="text-xs font-semibold text-[#a50064]">
                {isExpired ? 'Đã quá thời gian giữ mã QR ưu tiên' : 'Đơn hàng sẽ hết hạn sau:'}
              </p>
              <div className="mt-3 flex items-center justify-center gap-3">
                <div className="min-w-[60px] rounded-xl bg-[#f9d3e6] px-3 py-2">
                  <p className="font-mono text-xl font-extrabold text-[#a50064]">{minutes}</p>
                  <p className="text-[11px] font-medium text-[#a50064]">Phút</p>
                </div>
                <div className="min-w-[60px] rounded-xl bg-[#f9d3e6] px-3 py-2">
                  <p className="font-mono text-xl font-extrabold text-[#a50064]">{seconds}</p>
                  <p className="text-[11px] font-medium text-[#a50064]">Giây</p>
                </div>
              </div>
            </div>

            <div className="text-center">
              <Link
                to={`/orders/${order.id}`}
                className="inline-block text-sm font-bold text-[#a50064] transition hover:underline"
              >
                Quay về
              </Link>
            </div>
          </div>

          {/* Cột phải: Card hồng MoMo-style chứa mã QR */}
          <div className="md:col-span-8">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#d81b80] via-[#b80c6b] to-[#9b005e] px-6 py-8 text-center text-white shadow-xl sm:px-10 sm:py-10">
              {/* Họa tiết trang trí nền */}
              <div className="pointer-events-none absolute -left-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-12 -right-12 h-52 w-52 rounded-full bg-pink-300/20 blur-2xl" />
              <div className="pointer-events-none absolute left-10 top-1/3 h-24 w-24 rotate-45 rounded-2xl border border-white/15 bg-white/5" />

              {/* Thanh banner đầu card */}
              <div className="relative mx-auto flex max-w-sm flex-col items-center">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-4 py-1.5 text-xs font-bold backdrop-blur">
                  <ShieldCheck className="h-4 w-4 text-amber-300" />
                  <span>Thanh toán nhanh · An toàn tuyệt đối</span>
                </div>
                <div className="mt-2.5 flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-[#a50064] shadow-sm">
                  <QrCode className="h-4 w-4" />
                  <span>MoMo / VietQR</span>
                  <span className="rounded bg-[#a50064] px-2 py-0.5 text-[10px] text-white">
                    {formatVnd(order.total_amount)}
                  </span>
                </div>
              </div>

              {/* Khung trắng chứa mã QR với 4 góc định vị */}
              <div className="relative mx-auto mt-6 inline-flex items-center justify-center rounded-3xl bg-white p-6 shadow-2xl">
                {/* 4 góc khung quét */}
                <span className="pointer-events-none absolute left-3 top-3 h-6 w-6 rounded-tl-md border-l-4 border-t-4 border-[#a50064]" />
                <span className="pointer-events-none absolute right-3 top-3 h-6 w-6 rounded-tr-md border-r-4 border-t-4 border-[#a50064]" />
                <span className="pointer-events-none absolute bottom-3 left-3 h-6 w-6 rounded-bl-md border-b-4 border-l-4 border-[#a50064]" />
                <span className="pointer-events-none absolute bottom-3 right-3 h-6 w-6 rounded-br-md border-b-4 border-r-4 border-[#a50064]" />

                <div className="relative">
                  <QRCodeSVG
                    value={qrValue}
                    size={220}
                    level="H"
                    includeMargin={false}
                    bgColor="#FFFFFF"
                    fgColor="#111827"
                  />
                  {/* Badge nhỏ chính giữa QR (vẫn quét tốt nhờ mức sửa lỗi H 30%) */}
                  <div className="pointer-events-none absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-xl border-2 border-white bg-[#a50064] text-[9px] font-black leading-none text-white shadow-md">
                    <span>SP</span>
                    <span>QR</span>
                  </div>
                </div>
              </div>

              <div className="relative mx-auto mt-6 max-w-md space-y-2">
                <p className="flex items-center justify-center gap-2 text-sm font-medium text-white/95">
                  <QrCode className="h-4 w-4 shrink-0" />
                  <span>
                    Sử dụng <strong>App MoMo / Ngân hàng</strong> hoặc ứng dụng camera hỗ trợ QR code để quét mã
                  </span>
                </p>
                <p className="text-xs text-white/90">
                  Gặp khó khăn khi thanh toán?{' '}
                  <button
                    type="button"
                    onClick={() => setGuideOpen(true)}
                    className="inline-flex items-center gap-1 font-bold text-amber-300 underline hover:text-amber-200"
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                    Xem Hướng dẫn
                  </button>
                </p>
              </div>

              {canPay && (
                <div className="relative mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleConfirmTransferred}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-extrabold text-[#a50064] shadow-md transition hover:bg-amber-300 hover:text-slate-900"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Tôi đã chuyển khoản — Xem đơn hàng
                  </button>
                </div>
              )}
            </div>

            <p className="mt-3 text-center text-xs text-slate-400">
              * Đây là mã QR thanh toán mô phỏng cho dự án học tập SportZone — khi quét bằng camera sẽ hiển thị đầy đủ mã đơn, số tiền và nội dung chuyển khoản.
            </p>
          </div>
        </div>
      </main>

      {/* Modal hướng dẫn chuyển khoản thủ công */}
      {guideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold">Hướng dẫn thanh toán QR</h3>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <ol className="list-decimal space-y-1.5 pl-5">
                <li>Mở ứng dụng <strong>MoMo</strong>, <strong>Mobile Banking</strong> hoặc camera điện thoại.</li>
                <li>Quét mã QR hiển thị trên màn hình để xem thông tin đơn hàng.</li>
                <li>Kiểm tra đúng số tiền và nội dung chuyển khoản bên dưới:</li>
              </ol>
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Đơn vị nhận:</span>
                  <strong className="text-slate-900">SportZone Việt Nam</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Hotline / MoMo:</span>
                  <strong className="font-mono text-slate-900">1900 633 083</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Số tiền:</span>
                  <strong className="text-[#a50064]">{formatVnd(order.total_amount)}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Nội dung CK:</span>
                  <strong className="font-mono text-slate-900">{order.order_code}</strong>
                </div>
              </div>
              <p className="text-xs text-slate-500">
                Sau khi chuyển khoản, bấm <strong>&ldquo;Tôi đã chuyển khoản — Xem đơn hàng&rdquo;</strong> để theo dõi trạng thái xác nhận từ cửa hàng.
              </p>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => copyText(order.order_code, 'modal-code', 'nội dung chuyển khoản')}
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Sao chép nội dung CK
              </button>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="rounded-xl bg-[#a50064] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
