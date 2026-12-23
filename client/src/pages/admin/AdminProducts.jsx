import { useEffect, useState } from 'react';
import { Layers, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { categoriesApi } from '../../api/categories.js';
import { brandsApi } from '../../api/brands.js';
import { productsApi } from '../../api/products.js';
import { uploadsApi } from '../../api/admin.js';
import { errorMessage } from '../../api/http.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatVnd, PRODUCT_TYPE_LABELS } from '../../utils/format.js';
import Pagination from '../../components/Pagination.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../../components/StatusStates.jsx';

const LIMIT = 10;

const EMPTY_PRODUCT = {
  category_id: '',
  brand_id: '',
  name: '',
  product_type: 'apparel',
  gender: 'unisex',
  short_description: '',
  description: '',
  thumbnail_url: '',
  base_price: '',
  is_featured: false,
  is_active: true,
  initial_sku: '',
  initial_size: 'M',
  initial_color: 'Đen',
  initial_stock: '10',
};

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

  // Product modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Variants modal
  const [variantProduct, setVariantProduct] = useState(null);
  const [variantForm, setVariantForm] = useState({ sku: '', size: '', color: '', price: '', stock: '' });
  const [variantSaving, setVariantSaving] = useState(false);

  // Delete confirm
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
    setForm({
      ...EMPTY_PRODUCT,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
      brand_id: brands[0]?.id ? String(brands[0].id) : '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = async (p) => {
    try {
      const detail = await productsApi.get(p.id);
      setEditingProduct(detail);
      setForm({
        ...EMPTY_PRODUCT,
        category_id: String(detail.category_id),
        brand_id: String(detail.brand_id),
        name: detail.name,
        product_type: detail.product_type,
        gender: detail.gender,
        short_description: detail.short_description || '',
        description: detail.description || '',
        thumbnail_url: detail.thumbnail_url || '',
        base_price: String(detail.base_price),
        is_featured: detail.is_featured,
        is_active: detail.is_active,
      });
      setFormError('');
      setModalOpen(true);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleUploadImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadsApi.uploadImage(file);
      setForm((prev) => ({ ...prev, thumbnail_url: res.url }));
      toast.success('Đã tải ảnh lên máy chủ');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        category_id: Number(form.category_id),
        brand_id: Number(form.brand_id),
        name: form.name.trim(),
        product_type: form.product_type,
        gender: form.gender,
        short_description: form.short_description.trim() || null,
        description: form.description.trim() || null,
        thumbnail_url: form.thumbnail_url.trim() || null,
        base_price: Number(form.base_price),
        is_featured: form.is_featured,
        is_active: form.is_active,
      };
      if (editingProduct) {
        await productsApi.update(editingProduct.id, payload);
        toast.success('Đã cập nhật sản phẩm');
      } else {
        payload.variants = [
          {
            sku: form.initial_sku.trim() || `SP-${Date.now().toString(36).toUpperCase()}`,
            size: form.initial_size.trim() || 'Tiêu chuẩn',
            color: form.initial_color.trim() || 'Mặc định',
            price: Number(form.base_price),
            stock: Number(form.initial_stock || 0),
            is_active: true,
          },
        ];
        await productsApi.create(payload);
        toast.success('Đã tạo sản phẩm mới');
      }
      setModalOpen(false);
      loadProducts();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openVariants = async (p) => {
    try {
      const detail = await productsApi.get(p.id);
      setVariantProduct(detail);
      setVariantForm({
        sku: '',
        size: '',
        color: '',
        price: String(detail.base_price),
        stock: '10',
      });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleAddVariant = async (e) => {
    e.preventDefault();
    if (!variantProduct) return;
    setVariantSaving(true);
    try {
      await productsApi.createVariant(variantProduct.id, {
        sku: variantForm.sku.trim(),
        size: variantForm.size.trim(),
        color: variantForm.color.trim(),
        price: Number(variantForm.price),
        stock: Number(variantForm.stock),
        is_active: true,
      });
      toast.success('Đã thêm biến thể');
      const detail = await productsApi.get(variantProduct.id);
      setVariantProduct(detail);
      setVariantForm({ sku: '', size: '', color: '', price: String(detail.base_price), stock: '10' });
      loadProducts();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setVariantSaving(false);
    }
  };

  const handleQuickStock = async (v, nextStock) => {
    if (nextStock < 0) return;
    try {
      await productsApi.updateVariant(variantProduct.id, v.id, { stock: nextStock });
      const detail = await productsApi.get(variantProduct.id);
      setVariantProduct(detail);
      loadProducts();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleDeleteVariant = async (v) => {
    try {
      await productsApi.removeVariant(variantProduct.id, v.id);
      toast.success('Đã xoá biến thể');
      const detail = await productsApi.get(variantProduct.id);
      setVariantProduct(detail);
      loadProducts();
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
                        <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-900">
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

      {/* Modal Thêm / Sửa sản phẩm */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingProduct ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitProduct} className="mt-4 space-y-4">
              <ErrorBanner message={formError} />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Tên sản phẩm *</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Giá gốc (VND) *</label>
                  <input
                    type="number"
                    min={1000}
                    value={form.base_price}
                    onChange={(e) => setForm({ ...form, base_price: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Danh mục *</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Thương hiệu *</label>
                  <select
                    value={form.brand_id}
                    onChange={(e) => setForm({ ...form, brand_id: e.target.value })}
                    required
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Loại sản phẩm</label>
                  <select
                    value={form.product_type}
                    onChange={(e) => setForm({ ...form, product_type: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="apparel">Thời trang</option>
                    <option value="footwear">Giày thể thao</option>
                    <option value="equipment">Trang thiết bị</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Giới tính</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="unisex">Unisex</option>
                    <option value="men">Nam</option>
                    <option value="women">Nữ</option>
                  </select>
                </div>
              </div>

              {/* Upload ảnh sản phẩm */}
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Ảnh sản phẩm (Upload hoặc dán URL)</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    value={form.thumbnail_url}
                    onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                    placeholder="/uploads/products/..."
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100">
                    <Upload className="h-4 w-4" />
                    {uploading ? 'Đang tải...' : 'Tải ảnh'}
                    <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" disabled={uploading} />
                  </label>
                </div>
                {form.thumbnail_url && (
                  <img src={form.thumbnail_url} alt="Preview" className="mt-2 h-24 w-32 rounded-xl border border-slate-200 object-cover" />
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Mô tả ngắn</label>
                <input
                  value={form.short_description}
                  onChange={(e) => setForm({ ...form, short_description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Mô tả chi tiết</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              {!editingProduct && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="mb-2 text-xs font-bold uppercase text-slate-500">Biến thể đầu tiên</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <input
                      value={form.initial_sku}
                      onChange={(e) => setForm({ ...form, initial_sku: e.target.value })}
                      placeholder="SKU (tự sinh nếu trống)"
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                    <input
                      value={form.initial_size}
                      onChange={(e) => setForm({ ...form, initial_size: e.target.value })}
                      placeholder="Size (M, 41...)"
                      required
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                    <input
                      value={form.initial_color}
                      onChange={(e) => setForm({ ...form, initial_color: e.target.value })}
                      placeholder="Màu sắc"
                      required
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                    <input
                      type="number"
                      min={0}
                      value={form.initial_stock}
                      onChange={(e) => setForm({ ...form, initial_stock: e.target.value })}
                      placeholder="Tồn kho"
                      required
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-4 text-sm">
                <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="accent-orange-500"
                  />
                  Sản phẩm nổi bật
                </label>
                <label className="inline-flex items-center gap-2 font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="accent-orange-500"
                  />
                  Đang mở bán
                </label>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                  {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Biến thể */}
      {variantProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Biến thể: {variantProduct.name}</h2>
                <p className="text-xs text-slate-500">Quản lý SKU, size, màu sắc, giá và tồn kho</p>
              </div>
              <button onClick={() => setVariantProduct(null)} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddVariant} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-6">
              <input
                value={variantForm.sku}
                onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })}
                placeholder="SKU *"
                required
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs sm:col-span-2"
              />
              <input
                value={variantForm.size}
                onChange={(e) => setVariantForm({ ...variantForm, size: e.target.value })}
                placeholder="Size *"
                required
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
              />
              <input
                value={variantForm.color}
                onChange={(e) => setVariantForm({ ...variantForm, color: e.target.value })}
                placeholder="Màu *"
                required
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
              />
              <input
                type="number"
                min={1000}
                value={variantForm.price}
                onChange={(e) => setVariantForm({ ...variantForm, price: e.target.value })}
                placeholder="Giá *"
                required
                className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
              />
              <div className="flex gap-1">
                <input
                  type="number"
                  min={0}
                  value={variantForm.stock}
                  onChange={(e) => setVariantForm({ ...variantForm, stock: e.target.value })}
                  placeholder="Kho *"
                  required
                  className="w-16 rounded-xl border border-slate-300 px-2 py-2 text-xs"
                />
                <button
                  type="submit"
                  disabled={variantSaving}
                  className="flex-1 rounded-xl bg-orange-500 px-2.5 py-2 text-xs font-bold text-white hover:bg-orange-600"
                >
                  Thêm
                </button>
              </div>
            </form>

            <div className="mt-4 divide-y divide-slate-100">
              {(variantProduct.variants || []).map((v) => (
                <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-bold text-slate-900">
                      {v.size} · {v.color}
                    </p>
                    <p className="text-xs text-slate-500">
                      SKU: {v.sku} · Giá: {formatVnd(v.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Kho:</span>
                    <button
                      type="button"
                      onClick={() => handleQuickStock(v, v.stock - 1)}
                      className="rounded-lg border border-slate-200 px-2 py-0.5 text-xs font-bold"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-bold">{v.stock}</span>
                    <button
                      type="button"
                      onClick={() => handleQuickStock(v, v.stock + 1)}
                      className="rounded-lg border border-slate-200 px-2 py-0.5 text-xs font-bold"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteVariant(v)}
                      className="ml-2 rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                      title="Xoá biến thể"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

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
