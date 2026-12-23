import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import { ordersApi } from '../api/orders.js';
import { errorMessage } from '../api/http.js';
import { formatDateTime, formatVnd } from '../utils/format.js';
import Pagination from '../components/Pagination.jsx';
import { EmptyState, ErrorBanner, LoadingSpinner, OrderStatusBadge } from '../components/StatusStates.jsx';

const LIMIT = 8;

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = { page, limit: LIMIT, sort };
    if (status) params.status = status;
    if (search) params.search = search;

    ordersApi
      .listMine(params)
      .then((res) => {
        if (cancelled) return;
        setOrders(res.data || []);
        setTotal(res.total || 0);
        setError('');
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [page, status, search, sort, reloadKey]);

  const onSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Đơn hàng của tôi</h1>
        <p className="text-sm text-slate-500">Theo dõi trạng thái xử lý và lịch sử mua hàng của bạn</p>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <form onSubmit={onSearch} className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Tìm theo mã đơn (SP-...) hoặc tên người nhận"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-20 text-sm outline-none focus:border-orange-500 focus:bg-white"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-orange-500"
          >
            Tìm
          </button>
        </form>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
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
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700"
        >
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="total_desc">Giá trị cao nhất</option>
          <option value="total_asc">Giá trị thấp nhất</option>
        </select>
      </div>

      {error && <ErrorBanner message={error} onRetry={() => setReloadKey((k) => k + 1)} />}

      {loading ? (
        <LoadingSpinner label="Đang tải danh sách đơn hàng..." />
      ) : orders.length === 0 ? (
        <EmptyState
          title="Chưa có đơn hàng nào"
          description="Bạn chưa đặt đơn hàng nào hoặc không có đơn khớp với bộ lọc hiện tại."
          action={
            <Link to="/" className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600">
              Mua sắm ngay
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-base font-extrabold text-slate-900">{order.order_code}</span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <p className="text-xs text-slate-500">
                  Ngày đặt: {formatDateTime(order.created_at)} · Giao tới: {order.receiver_name} ({order.receiver_phone})
                </p>
                <p className="text-xs text-slate-500">{order.shipping_address}</p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="text-left sm:text-right">
                  <p className="text-xs text-slate-500">{order.total_quantity} sản phẩm</p>
                  <p className="text-lg font-extrabold text-orange-600">{formatVnd(order.total_amount)}</p>
                </div>
                <Link
                  to={`/orders/${order.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-800 hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600"
                >
                  <Eye className="h-4 w-4" />
                  Chi tiết
                </Link>
              </div>
            </div>
          ))}
          <Pagination page={page} limit={LIMIT} total={total} onPageChange={setPage} unit="đơn hàng" />
        </div>
      )}
    </div>
  );
}
