import { useEffect, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { ordersApi } from '../../api/orders.js';
import { errorMessage } from '../../api/http.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDateTime, formatVnd, ORDER_STATUS_META, PAYMENT_METHOD_LABELS } from '../../utils/format.js';
import Pagination from '../../components/Pagination.jsx';
import { EmptyState, ErrorBanner, LoadingSpinner, OrderStatusBadge } from '../../components/StatusStates.jsx';

const LIMIT = 10;

const NEXT_STATUS_OPTIONS = {
  pending: [
    { value: 'confirmed', label: 'Xác nhận đơn' },
    { value: 'cancelled', label: 'Huỷ đơn (hoàn kho)' },
  ],
  confirmed: [
    { value: 'shipping', label: 'Chuyển giao hàng' },
    { value: 'cancelled', label: 'Huỷ đơn (hoàn kho)' },
  ],
  shipping: [
    { value: 'completed', label: 'Đánh dấu hoàn thành' },
    { value: 'cancelled', label: 'Huỷ đơn (hoàn kho)' },
  ],
  completed: [],
  cancelled: [],
};

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  const loadOrders = () => {
    setLoading(true);
    const params = { page, limit: LIMIT, sort };
    if (search) params.search = search;
    if (status) params.status = status;
    ordersApi
      .listAll(params)
      .then((res) => {
        setOrders(res.data || []);
        setTotal(res.total || 0);
        setError('');
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, [page, search, status, sort]);

  const openDetail = async (id) => {
    try {
      const detail = await ordersApi.get(id);
      setSelectedOrder(detail);
      const opts = NEXT_STATUS_OPTIONS[detail.status] || [];
      setNextStatus(opts[0]?.value || '');
      setNote('');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedOrder || !nextStatus) return;
    setUpdating(true);
    try {
      const updated = await ordersApi.updateStatus(selectedOrder.id, {
        status: nextStatus,
        note: note.trim() || undefined,
      });
      setSelectedOrder(updated);
      const opts = NEXT_STATUS_OPTIONS[updated.status] || [];
      setNextStatus(opts[0]?.value || '');
      setNote('');
      toast.success('Đã cập nhật trạng thái đơn hàng');
      loadOrders();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Quản lý đơn hàng</h1>
        <p className="text-sm text-slate-500">Xác nhận đơn, theo dõi vận chuyển và xử lý huỷ đơn hoàn kho</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearch(searchInput.trim());
            setPage(1);
          }}
          className="relative flex-1"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm mã đơn, tên khách, SĐT, email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-20 text-sm outline-none focus:border-orange-500 focus:bg-white"
          />
          <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
            Tìm
          </button>
        </form>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="shipping">Đang giao hàng</option>
          <option value="completed">Hoàn thành</option>
          <option value="cancelled">Đã huỷ</option>
        </select>

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="total_desc">Giá trị cao nhất</option>
          <option value="total_asc">Giá trị thấp nhất</option>
        </select>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadOrders} />}

      {loading ? (
        <LoadingSpinner />
      ) : orders.length === 0 ? (
        <EmptyState title="Không có đơn hàng nào" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Mã đơn</th>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Tổng tiền</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Ngày đặt</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{o.order_code}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{o.receiver_name}</p>
                      <p className="text-xs text-slate-500">
                        {o.receiver_phone} · {o.customer_email}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-bold text-orange-600">{formatVnd(o.total_amount)}</td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={o.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDateTime(o.created_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(o.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" /> Xử lý
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination page={page} limit={LIMIT} total={total} onPageChange={setPage} unit="đơn hàng" />
          </div>
        </div>
      )}

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-3">
                <h2 className="font-mono text-lg font-extrabold text-slate-900">{selectedOrder.order_code}</h2>
                <OrderStatusBadge status={selectedOrder.status} />
              </div>
              <button onClick={() => setSelectedOrder(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-600 sm:grid-cols-2">
              <div>
                <p><strong>Người nhận:</strong> {selectedOrder.receiver_name}</p>
                <p><strong>SĐT:</strong> {selectedOrder.receiver_phone}</p>
                <p><strong>Địa chỉ:</strong> {selectedOrder.shipping_address}</p>
              </div>
              <div>
                <p><strong>Tài khoản:</strong> {selectedOrder.customer_email}</p>
                <p><strong>Thanh toán:</strong> {PAYMENT_METHOD_LABELS[selectedOrder.payment_method]}</p>
                {selectedOrder.note && <p><strong>Ghi chú:</strong> {selectedOrder.note}</p>}
              </div>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {selectedOrder.items.map((it) => (
                <div key={it.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div>
                    <p className="font-bold text-slate-900">{it.product_name_snapshot}</p>
                    <p className="text-xs text-slate-500">
                      {it.variant_label_snapshot} · {formatVnd(it.unit_price)} × {it.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-slate-900">{formatVnd(it.line_total)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-3 text-base font-extrabold">
                <span>Tổng cộng</span>
                <span className="text-orange-600">{formatVnd(selectedOrder.total_amount)}</span>
              </div>
            </div>

            {(NEXT_STATUS_OPTIONS[selectedOrder.status] || []).length > 0 && (
              <form onSubmit={handleUpdateStatus} className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-bold uppercase text-slate-500">Cập nhật trạng thái</p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                  >
                    {NEXT_STATUS_OPTIONS[selectedOrder.status].map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ghi chú xử lý (tuỳ chọn)"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={updating}
                    className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-orange-500 disabled:opacity-50"
                  >
                    {updating ? 'Đang lưu...' : 'Cập nhật'}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-5">
              <p className="text-xs font-bold uppercase text-slate-500">Lịch sử thay đổi</p>
              <div className="mt-2 space-y-2">
                {selectedOrder.status_logs.map((l) => (
                  <div key={l.id} className="flex items-center justify-between text-xs text-slate-600">
                    <span>
                      <strong>{ORDER_STATUS_META[l.to_status]?.label || l.to_status}</strong>
                      {l.note ? ` — ${l.note}` : ''} ({l.changed_by_name})
                    </span>
                    <span className="text-slate-400">{formatDateTime(l.created_at)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
