import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { productsApi } from '../../api/products.js';
import { uploadsApi } from '../../api/admin.js';
import { errorMessage } from '../../api/http.js';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorBanner } from '../../components/StatusStates.jsx';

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

export default function ProductFormModal({ open, product, categories, brands, onClose, onSaved }) {
  const toast = useToast();
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFormError('');
    if (product) {
      setForm({
        ...EMPTY_PRODUCT,
        category_id: String(product.category_id),
        brand_id: String(product.brand_id),
        name: product.name,
        product_type: product.product_type,
        gender: product.gender,
        short_description: product.short_description || '',
        description: product.description || '',
        thumbnail_url: product.thumbnail_url || '',
        base_price: String(product.base_price),
        is_featured: product.is_featured,
        is_active: product.is_active,
      });
    } else {
      setForm({
        ...EMPTY_PRODUCT,
        category_id: categories[0]?.id ? String(categories[0].id) : '',
        brand_id: brands[0]?.id ? String(brands[0].id) : '',
      });
    }
  }, [open, product, categories, brands]);

  if (!open) return null;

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

  const handleSubmit = async (e) => {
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
      if (product) {
        await productsApi.update(product.id, payload);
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
      onSaved();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-lg font-extrabold text-slate-900">
            {product ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
          </h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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

          {!product && (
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
              onClick={onClose}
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
  );
}
