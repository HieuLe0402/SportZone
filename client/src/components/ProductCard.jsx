import { Link } from 'react-router-dom';
import { formatVnd, PRODUCT_TYPE_LABELS } from '../utils/format.js';

export default function ProductCard({ product }) {
  const outOfStock = product.total_stock <= 0;

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {product.thumbnail_url ? (
          <img
            src={product.thumbnail_url}
            alt={product.name}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">Chưa có ảnh</div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-slate-950/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
            {PRODUCT_TYPE_LABELS[product.product_type] || product.product_type}
          </span>
          {product.is_featured && (
            <span className="rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              Nổi bật
            </span>
          )}
        </div>
        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 backdrop-blur-[1px]">
            <span className="rounded-full bg-rose-600 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
              Hết hàng
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-semibold uppercase tracking-wide text-orange-600">{product.brand_name}</span>
          <span>{product.category_name}</span>
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-base font-bold text-slate-900 group-hover:text-orange-600">
          {product.name}
        </h3>
        {product.short_description && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{product.short_description}</p>
        )}

        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <p className="text-lg font-extrabold text-slate-900">{formatVnd(product.effective_price)}</p>
            {product.max_price > product.effective_price && (
              <p className="text-[11px] text-slate-400">Đến {formatVnd(product.max_price)}</p>
            )}
          </div>
          <span
            className={`rounded-lg px-2 py-1 text-xs font-semibold ${
              outOfStock
                ? 'bg-rose-50 text-rose-600'
                : product.total_stock <= 5
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {outOfStock ? 'Hết hàng' : `Còn ${product.total_stock}`}
          </span>
        </div>
      </div>
    </Link>
  );
}
