import { useEffect, useState } from 'react';
import { RotateCcw, Search, ShieldCheck, SlidersHorizontal, Sparkles, Truck, RefreshCw, CreditCard } from 'lucide-react';
import { categoriesApi } from '../api/categories.js';
import { brandsApi } from '../api/brands.js';
import { productsApi } from '../api/products.js';
import { errorMessage } from '../api/http.js';
import ProductCard from '../components/ProductCard.jsx';
import Pagination from '../components/Pagination.jsx';
import { EmptyState, ErrorBanner, ProductGridSkeleton } from '../components/StatusStates.jsx';

const LIMIT = 12;

const INITIAL_FILTERS = {
  search: '',
  category_id: '',
  brand_id: '',
  product_type: '',
  gender: '',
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
    if (filters.gender) params.gender = filters.gender;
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
    <div className="space-y-7">
      {/* Hero Banner theo phong cách siêu thị thể thao */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#111827] via-[#1e293b] to-[#0f172a] px-6 py-10 text-white shadow-lg sm:px-10 sm:py-12">
        <div className="absolute -right-12 -top-12 h-72 w-72 rounded-full bg-amber-400/15 blur-3xl" />
        <div className="absolute -bottom-16 left-1/3 h-64 w-64 rounded-full bg-orange-500/15 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> Siêu thị Thể thao Chính hãng 2026
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Trang thiết bị &amp; Thời trang thể thao <span className="text-amber-400">bứt phá mọi giới hạn</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              Đa dạng dòng sản phẩm Chạy bộ, Gym, Cầu lông, Pickleball, Bóng đá từ Nike, Adidas, Yonex, Lining, Decathlon. Chọn đúng size/màu và đặt hàng ngay chỉ trong 1 phút.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-[420px] lg:grid-cols-2">
            {[
              { label: 'Thời trang', type: 'apparel', desc: 'Áo, quần, hoodie' },
              { label: 'Giày thể thao', type: 'footwear', desc: 'Chạy bộ, sân cỏ, cầu lông' },
              { label: 'Thiết bị Gym', type: 'equipment', desc: 'Tạ, thảm, dây kháng lực' },
              { label: 'Sản phẩm Nam/Nữ', gender: 'women', desc: 'Bộ sưu tập nữ năng động' },
            ].map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => updateFilter(q.type ? { product_type: q.type } : { gender: q.gender })}
                className="rounded-2xl border border-white/15 bg-white/5 p-3 text-left backdrop-blur transition hover:border-amber-400/60 hover:bg-white/10"
              >
                <p className="text-sm font-bold text-amber-300">{q.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-300">{q.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Thanh cam kết dịch vụ */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: ShieldCheck, title: 'Chính hãng 100%', sub: 'Cam kết nguồn gốc rõ ràng' },
          { icon: RefreshCw, title: 'Đổi size 7 ngày', sub: 'Hỗ trợ nhanh khi không vừa' },
          { icon: Truck, title: 'Miễn phí vận chuyển', sub: 'Giao toàn quốc 2–4 ngày' },
          { icon: CreditCard, title: 'Thanh toán linh hoạt', sub: 'COD hoặc chuyển khoản' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-orange-600">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item.sub}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Thương hiệu & Danh mục nhanh */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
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
        </div>

        {brands.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Thương hiệu:</span>
            <button
              type="button"
              onClick={() => updateFilter({ brand_id: '' })}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                filters.brand_id === '' ? 'bg-amber-400 text-slate-900' : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              Tất cả
            </button>
            {brands.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => updateFilter({ brand_id: String(b.id) })}
                className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                  filters.brand_id === String(b.id)
                    ? 'border-slate-900 bg-slate-900 text-amber-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Thanh tìm kiếm & lọc chi tiết */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form onSubmit={onSearchSubmit} className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên sản phẩm, môn thể thao, thương hiệu..."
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
              value={filters.gender}
              onChange={(e) => updateFilter({ gender: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-orange-500"
            >
              <option value="">Mọi đối tượng</option>
              <option value="men">Nam</option>
              <option value="women">Nữ</option>
              <option value="unisex">Unisex</option>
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

            {(filters.search || filters.category_id || filters.brand_id || filters.product_type || filters.gender || filters.in_stock) && (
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

      {/* Danh sách sản phẩm */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-slate-900">
            Sản phẩm nổi bật &amp; mới nhất{' '}
            {total > 0 && <span className="text-sm font-medium text-slate-500">({total} sản phẩm)</span>}
          </h2>
        </div>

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
