import { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { productsApi } from '../../api/products.js';
import { errorMessage } from '../../api/http.js';
import { useToast } from '../../context/ToastContext.jsx';
import { formatVnd } from '../../utils/format.js';

export default function ProductVariantsModal({ product, onClose, onChanged }) {
  const toast = useToast();
  const [form, setForm] = useState({ sku: '', size: '', color: '', price: '', stock: '10' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!product) return;
    setForm({ sku: '', size: '', color: '', price: String(product.base_price), stock: '10' });
  }, [product?.id]);

  if (!product) return null;

  const reloadDetail = async () => {
    const detail = await productsApi.get(product.id);
    onChanged(detail);
  };

  const handleAddVariant = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await productsApi.createVariant(product.id, {
        sku: form.sku.trim(),
        size: form.size.trim(),
        color: form.color.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        is_active: true,
      });
      toast.success('Đã thêm biến thể');
      await reloadDetail();
      setForm({ sku: '', size: '', color: '', price: String(product.base_price), stock: '10' });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStock = async (v, nextStock) => {
    if (nextStock < 0) return;
    try {
      await productsApi.updateVariant(product.id, v.id, { stock: nextStock });
      await reloadDetail();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleDeleteVariant = async (v) => {
    try {
      await productsApi.removeVariant(product.id, v.id);
      toast.success('Đã xoá biến thể');
      await reloadDetail();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Biến thể: {product.name}</h2>
            <p className="text-xs text-slate-500">Quản lý SKU, size, màu sắc, giá và tồn kho</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleAddVariant} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-6">
          <input
            value={form.sku}
            onChange={(e) => setForm({ ...form, sku: e.target.value })}
            placeholder="SKU *"
            required
            className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs sm:col-span-2"
          />
          <input
            value={form.size}
            onChange={(e) => setForm({ ...form, size: e.target.value })}
            placeholder="Size *"
            required
            className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
          />
          <input
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            placeholder="Màu *"
            required
            className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
          />
          <input
            type="number"
            min={1000}
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="Giá *"
            required
            className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
          />
          <div className="flex gap-1">
            <input
              type="number"
              min={0}
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              placeholder="Kho *"
              required
              className="w-16 rounded-xl border border-slate-300 px-2 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-xl bg-orange-500 px-2.5 py-2 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              Thêm
            </button>
          </div>
        </form>

        <div className="mt-4 divide-y divide-slate-100">
          {(product.variants || []).map((v) => (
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
  );
}
