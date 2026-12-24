import { useEffect, useState } from 'react';
import { Layers, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { categoriesApi } from '../../api/categories.js';
import { brandsApi } from '../../api/brands.js';
import { productsApi } from '../../api/products.js';
import { errorMessage } from '../../api/http.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatVnd, PRODUCT_TYPE_LABELS } from '../../utils/format.js';
import Pagination from '../../components/Pagination.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StatusStates.jsx';
import ProductFormModal from './ProductFormModal.jsx';
import ProductVariantsModal from './ProductVariantsModal.jsx';

const LIMIT = 10;

export default function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [variantProduct, setVariantProduct] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      categoriesApi.list({ limit: 100, include_inactive: 'true' }),
      brandsApi.list({ limit: 100, include_inactive: 'true' }),
    ])
      .then(([cRes, bRes]) => {
        setCategories(cRes.data || []);
        setBrands(bRes.data || []);
      })
      .catch(() => {});
  }, []);

  const loadProducts = () => {
    setLoading(true);
    const params = { page, limit: LIMIT, include_inactive: 'true', sort };
    if (search) params.search = search;
    if (categoryFilter) params.category_id = categoryFilter;
    productsApi
      .list(params)
      .then((res) => {
        setProducts(res.data || []);
        setTotal(res.total || 0);
        setError('');
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProducts();
  }, [page, search, categoryFilter, sort]);

  const openCreate = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const openEdit = async (p) => {
    try {
      setEditingProduct(await productsApi.get(p.id));
      setModalOpen(true);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const openVariants = async (p) => {
    try {
      setVariantProduct(await productsApi.get(p.id));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const confirmDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await productsApi.remove(deleteTarget.id);
      toast.success('Đã xoá sản phẩm');
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      toast.error(errorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Quản lý sản phẩm &amp; Tồn kho</h1>
          <p className="text-sm text-slate-500">Thêm mới, tải ảnh sản phẩm và quản lý biến thể Size/Màu</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-orange-600"
        >
          <Plus className="h-4 w-4" />
          Thêm sản phẩm
        </button>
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
            placeholder="Tìm sản phẩm hoặc thương hiệu..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-20 text-sm outline-none focus:border-orange-500 focus:bg-white"
          />
          <button type="submit" className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
            Tìm
          </button>
        </form>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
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
          <option value="price_asc">Giá tăng dần</option>
          <option value="price_desc">Giá giảm dần</option>
          <option value="name_asc">Tên A → Z</option>
        </select>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadProducts} />}

      {loading ? (
        <LoadingSpinner />
      ) : products.length === 0 ? (
        <EmptyState title="Chưa có sản phẩm nào" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3">Loại / Hãng</th>
                  <th className="px-4 py-3">Giá từ</th>
                  <th className="px-4 py-3">Tồn kho</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          {p.thumbnail_url && <img src={p.thumbnail_url} alt={p.name} className="h-full w-full object-cover" />}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.category_name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">{p.brand_name}</p>
                      <p>{PRODUCT_TYPE_LABELS[p.product_type]}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{formatVnd(p.effective_price)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.total_stock <= 5 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-50 text-emerald-700'}`}>
                        {p.total_stock} ({p.variant_count} biến thể)
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                        {p.is_active ? 'Đang bán' : 'Ngừng bán'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openVariants(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Layers className="h-3.5 w-3.5" /> Biến thể
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                          title="Sửa"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                          title="Xoá"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination page={page} limit={LIMIT} total={total} onPageChange={setPage} unit="sản phẩm" />
          </div>
        </div>
      )}

      <ProductFormModal
        open={modalOpen}
        product={editingProduct}
        categories={categories}
        brands={brands}
        onClose={() => setModalOpen(false)}
        onSaved={() => {
          setModalOpen(false);
          loadProducts();
        }}
      />

      <ProductVariantsModal
        product={variantProduct}
        onClose={() => setVariantProduct(null)}
        onChanged={(detail) => {
          setVariantProduct(detail);
          loadProducts();
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá sản phẩm?"
        message={`Bạn chắc chắn muốn xoá "${deleteTarget?.name}"? Nếu sản phẩm đã phát sinh đơn hàng, hãy chọn Sửa → bỏ tick "Đang mở bán".`}
        confirmText="Xoá"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteProduct}
      />
    </div>
  );
}
