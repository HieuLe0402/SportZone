import { useEffect, useState } from 'react';
import { AlertTriangle, Boxes, CircleDollarSign, Clock, ShoppingCart, Users } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import { statsApi } from '../../api/admin.js';
import { errorMessage } from '../../api/http.js';
import { formatVnd, ORDER_STATUS_META } from '../../utils/format.js';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StatusStates.jsx';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    statsApi
      .getDashboard()
      .then((res) => {
        if (cancelled) return;
        setData(res);
        setError('');
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (loading) return <LoadingSpinner label="Đang tổng hợp số liệu thống kê..." />;
  if (error || !data) return <ErrorBanner message={error || 'Không tải được thống kê'} onRetry={() => setReloadKey((k) => k + 1)} />;

  const { summary, revenue_by_day, orders_by_status, top_products, low_stock_variants } = data;

  const statusChartData = orders_by_status.map((s) => ({
    name: ORDER_STATUS_META[s.status]?.label || s.status,
    count: s.count,
  }));

  const cards = [
    {
      label: 'Doanh thu (trừ đơn huỷ)',
      value: formatVnd(summary.total_revenue),
      sub: `Đã hoàn thành: ${formatVnd(summary.completed_revenue)}`,
      icon: CircleDollarSign,
      color: 'bg-orange-100 text-orange-600',
    },
    {
      label: 'Tổng đơn hàng',
      value: summary.total_orders,
      sub: `Chờ xác nhận: ${summary.pending_orders} đơn`,
      icon: ShoppingCart,
      color: 'bg-sky-100 text-sky-600',
    },
    {
      label: 'Sản phẩm đang bán',
      value: summary.total_products,
      sub: `Khách hàng: ${summary.total_customers}`,
      icon: Boxes,
      color: 'bg-emerald-100 text-emerald-600',
    },
    {
      label: 'Biến thể sắp hết hàng',
      value: summary.low_stock_count,
      sub: 'Tồn kho ≤ 5 sản phẩm',
      icon: AlertTriangle,
      color: 'bg-amber-100 text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Tổng quan kinh doanh</h1>
        <p className="text-sm text-slate-500">Số liệu tổng hợp trực tiếp từ cơ sở dữ liệu bán hàng</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">{card.label}</span>
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-slate-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">Doanh thu 14 ngày gần đây</h2>
          <div className="mt-4 h-72">
            {revenue_by_day.length === 0 ? (
              <EmptyState title="Chưa có dữ liệu doanh thu" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenue_by_day}>
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f97316" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(val) => formatVnd(val)} />
                  <Area type="monotone" dataKey="revenue" name="Doanh thu" stroke="#f97316" strokeWidth={2.5} fill="url(#revFill)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">Đơn hàng theo trạng thái</h2>
          <div className="mt-4 h-72">
            {statusChartData.length === 0 ? (
              <EmptyState title="Chưa có đơn hàng" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Số đơn" fill="#0f172a" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Top Products & Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Users className="h-4 w-4 text-orange-500" />
            Top sản phẩm bán chạy
          </h2>
          {top_products.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">Chưa có dữ liệu bán hàng.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {top_products.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-14 overflow-hidden rounded-lg bg-slate-900">
                      {p.thumbnail_url && <img src={p.thumbnail_url} alt={p.name} className="h-full w-full object-cover" />}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{p.name}</p>
                      <p className="text-xs text-slate-500">Đã bán: {p.sold_quantity} sản phẩm</p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-orange-600">{formatVnd(p.revenue)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Clock className="h-4 w-4 text-amber-500" />
            Cảnh báo tồn kho thấp (≤ 5)
          </h2>
          {low_stock_variants.length === 0 ? (
            <p className="mt-4 text-sm text-emerald-600">Tất cả biến thể đều còn đủ hàng.</p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {low_stock_variants.map((v) => (
                <div key={v.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <div>
                    <p className="font-bold text-slate-900">{v.product_name}</p>
                    <p className="text-xs text-slate-500">
                      {v.size} · {v.color} · SKU: {v.sku}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      v.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    Còn {v.stock}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
