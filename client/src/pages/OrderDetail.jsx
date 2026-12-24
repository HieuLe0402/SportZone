import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, MapPin, Phone, QrCode, User, XCircle } from 'lucide-react';
import { ordersApi } from '../api/orders.js';
import { errorMessage } from '../api/http.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatDateTime, formatVnd, ORDER_STATUS_META, PAYMENT_METHOD_LABELS } from '../utils/format.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { ErrorBanner, LoadingSpinner, OrderStatusBadge } from '../components/StatusStates.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const placedSuccess = searchParams.get('placed') === '1';
  const paidPending = searchParams.get('paid_pending') === '1';
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = () => {
    setLoading(true);
    ordersApi
      .get(id)
      .then((data) => {
        setOrder(data);
        setError('');
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const updated = await ordersApi.cancel(id, { note: 'Khách hàng chủ động huỷ đơn' });
      setOrder(updated);
      setCancelOpen(false);
      toast.success('Đã huỷ đơn hàng và hoàn trả tồn kho');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner label="Đang tải chi tiết đơn hàng..." />;
  if (error || !order) {
    return (
      <div className="space-y-4">
        <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Danh sách đơn hàng
        </Link>
        <ErrorBanner message={error || 'Không tìm thấy đơn hàng'} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/orders" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Quay lại đơn hàng của tôi
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {order.payment_method === 'bank_transfer' && order.status === 'pending' && (
            <Link
              to={`/orders/${order.id}/payment`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#a50064] px-4 py-2 text-sm font-bold text-white shadow-xs hover:opacity-90"
            >
              <QrCode className="h-4 w-4" />
              Thanh toán QR ngay
            </Link>
          )}
          {order.status === 'pending' && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100"
            >
              <XCircle className="h-4 w-4" />
              Huỷ đơn hàng
            </button>
          )}
        </div>
      </div>

      {placedSuccess && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-lg font-extrabold">Đặt hàng thành công!</h2>
              <p className="text-sm text-emerald-800">
                Mã đơn hàng <strong className="font-mono">{order.order_code}</strong> đã được ghi nhận và trừ tồn kho.
                {paidPending && ' Cửa hàng đã nhận thông báo chuyển khoản của bạn và sẽ xác nhận sớm nhất.'}
              </p>
            </div>
          </div>
          <Link to="/" className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700">
            Tiếp tục mua sắm
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Mã đơn hàng</p>
                <h1 className="font-mono text-2xl font-extrabold text-slate-900">{order.order_code}</h1>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {order.items.map((it) => (
                <div key={it.id} className="flex items-center gap-4 py-3.5">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    {it.thumbnail_url && (
                      <img src={it.thumbnail_url} alt={it.product_name_snapshot} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link to={`/products/${it.product_id}`} className="font-bold text-slate-900 hover:text-orange-600">
                      {it.product_name_snapshot}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {it.variant_label_snapshot} · SKU: {it.sku}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatVnd(it.unit_price)} × {it.quantity}
                    </p>
                  </div>
                  <span className="font-extrabold text-slate-900">{formatVnd(it.line_total)}</span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-base font-bold text-slate-800">Tổng thanh toán</span>
              <span className="text-2xl font-extrabold text-orange-600">{formatVnd(order.total_amount)}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Clock className="h-4 w-4 text-orange-500" />
              Lịch sử trạng thái đơn hàng
            </h2>
            <div className="mt-4 space-y-3">
              {order.status_logs.map((log) => (
                <div key={log.id} className="flex items-start justify-between gap-4 rounded-xl bg-slate-50 p-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-800">
                      {ORDER_STATUS_META[log.to_status]?.label || log.to_status}
                    </p>
                    {log.note && <p className="text-xs text-slate-500">{log.note}</p>}
                    <p className="mt-0.5 text-[11px] text-slate-400">Thực hiện bởi: {log.changed_by_name}</p>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">{formatDateTime(log.created_at)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-base font-bold text-slate-900">Thông tin nhận hàng</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <p className="flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" />
                <strong className="text-slate-900">{order.receiver_name}</strong>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400" />
                {order.receiver_phone}
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <span>{order.shipping_address}</span>
              </p>
              <div className="border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-400">Thanh toán</p>
                <p className="font-semibold text-slate-800">
                  {PAYMENT_METHOD_LABELS[order.payment_method] || order.payment_method}
                </p>
              </div>
              {order.note && (
                <div className="border-t border-slate-100 pt-3">
                  <p className="text-xs text-slate-400">Ghi chú</p>
                  <p className="text-slate-700">{order.note}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={cancelOpen}
        title="Huỷ đơn hàng?"
        message={`Bạn chắc chắn muốn huỷ đơn hàng ${order.order_code}? Số lượng sản phẩm sẽ được hoàn trả lại kho.`}
        confirmText="Xác nhận huỷ đơn"
        busy={cancelling}
        onCancel={() => setCancelOpen(false)}
        onConfirm={handleCancel}
      />
    </div>
  );
}
