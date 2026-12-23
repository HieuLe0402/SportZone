import { AlertTriangle, Loader2, PackageOpen } from 'lucide-react';
import { ORDER_STATUS_META } from '../utils/format.js';

export function LoadingSpinner({ label = 'Đang tải dữ liệu...' }) {
  return (
    <div className="flex min-h-[240px] flex-col items-center justify-center gap-3 text-slate-500">
      <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-slate-200" />
          <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-5 w-4/5 animate-pulse rounded bg-slate-200" />
          <div className="mt-4 h-6 w-1/2 animate-pulse rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
        >
          Thử lại
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <PackageOpen className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function OrderStatusBadge({ status }) {
  const meta = ORDER_STATUS_META[status] || { label: status, bg: 'bg-slate-100 text-slate-700 border-slate-200' };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.bg}`}>
      {meta.label}
    </span>
  );
}
