import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, Sparkles, RotateCcw } from 'lucide-react';
import { categoriesApi } from '../api/categories.js';
import { brandsApi } from '../api/brands.js';
import { productsApi } from '../api/products.js';
import { errorMessage } from '../api/http.js';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';
import { EmptyState, ErrorBanner, ProductGridSkeleton } from '../components/StatusStates.jsx';

const LIMIT = 8;

const INITIAL_FILTERS = {
  search: '',
  category_id: '',
  brand_id: '',
  product_type: '',
  in_stock: false,
  sort: 'newest',
};

export default function Home() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    Promise.all([categoriesApi.list({ limit: 50 }), brandsApi.list({ limit: 50 })])
      .then(([catRes, brandRes]) => {
        setCategories(catRes.data || []);
        setBrands(brandRes.data || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = { page, limit: LIMIT, sort: filters.sort };
    if (filters.search) params.search = filters.search;
    if (filters.category_id) params.category_id = filters.category_id;
    if (filters.brand_id) params.brand_id = filters.brand_id;
    if (filters.product_type) params.product_type = filters.product_type;
    if (filters.in_stock) params.in_stock = 'true';

    productsApi
      .list(params)
      .then((res) => {
        if (cancelled) return;
        setError('');
        setProducts(res.data || []);
        setTotal(res.total || 0);
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [filters, page, reloadKey]);

  const updateFilter = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const onSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter({ search: searchInput.trim() });
  };

  const resetAll = () => {
    setSearchInput('');
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
        <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-orange-500/20 blur-3xl" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-300">
            <Sparkles className="h-3.5 w-3.5" /> Bộ sưu tập Thể thao 2026
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Trang thiết bị &amp; Thời trang thể thao chuẩn hiệu năng
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Chọn nhanh size, màu sắc, kiểm tra tồn kho trực tiếp và đặt hàng chỉ trong vài giây. Giao tận nơi toàn quốc.
          </p>
        </div>
      </section>

      {/* Category Quick Pills */}
      <section className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => updateFilter({ category_id: '' })}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            filters.category_id === ''
              ? 'bg-slate-900 text-white shadow-xs'
              : 'border border-slate-200 bg-white text-slate-700 hover:border-orange-300'
          }`}
        >
          Tất cả danh mục
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => updateFilter({ category_id: String(cat.id) })}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              filters.category_id === String(cat.id)
                ? 'bg-orange-500 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-orange-300'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </section>

      {/* Search & Filter Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form onSubmit={onSearchSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên sản phẩm, thương hiệu (Nike, Yonex, tạ tay...)"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-24 text-sm outline-none transition focus:border-orange-500 focus:bg-white"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-orange-500"
            >
              Tìm kiếm
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <SlidersHorizontal className="h-4 w-4" />
              Lọc:
            </div>
            <select
              value={filters.product_type}
              onChange={(e) => updateFilter({ product_type: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="">Tất cả loại</option>
              <option value="apparel">Thời trang</option>
              <option value="footwear">Giày thể thao</option>
              <option value="equipment">Trang thiết bị</option>
            </select>

            <select
              value={filters.brand_id}
              onChange={(e) => updateFilter({ brand_id: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="">Tất cả thương hiệu</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>

            <select
              value={filters.sort}
              onChange={(e) => updateFilter({ sort: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="newest">Mới nhất</option>
              <option value="price_asc">Giá: Thấp đến Cao</option>
              <option value="price_desc">Giá: Cao đến Thấp</option>
              <option value="name_asc">Tên: A → Z</option>
            </select>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={filters.in_stock}
                onChange={(e) => updateFilter({ in_stock: e.target.checked })}
                className="h-4 w-4 accent-orange-500"
              />
              Còn hàng
            </label>

            {(filters.search || filters.category_id || filters.brand_id || filters.product_type || filters.in_stock) && (
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Xoá lọc
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section>
        {error && <ErrorBanner message={error} onRetry={() => setReloadKey((k) => k + 1)} />}

        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : products.length === 0 ? (
          <EmptyState
            title="Không tìm thấy sản phẩm phù hợp"
            description="Hãy thử đổi từ khoá tìm kiếm hoặc xoá bớt bộ lọc hiện tại."
            action={
              <button
                type="button"
                onClick={resetAll}
                className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600"
              >
                Xem tất cả sản phẩm
              </button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <Pagination page={page} limit={LIMIT} total={total} onPageChange={setPage} unit="sản phẩm" />
          </>
        )}
      </section>
    </div>
  );
}
