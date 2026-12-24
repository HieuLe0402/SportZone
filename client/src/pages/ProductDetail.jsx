import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Minus, Plus, ShieldCheck, ShoppingBag, Truck, Zap } from 'lucide-react';
import { productsApi } from '../api/products.js';
import { errorMessage } from '../api/http.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { ErrorBanner, LoadingSpinner } from '../components/StatusStates.jsx';
import { formatVnd, GENDER_LABELS, PRODUCT_TYPE_LABELS } from '../utils/format.js';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [selectedVariantId, setSelectedVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    productsApi
      .get(id)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setError('');
        const firstAvailable = (data.variants || []).find((v) => v.stock > 0) || data.variants?.[0];
        setSelectedVariantId(firstAvailable?.id ?? null);
        setQuantity(1);
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const selectedVariant = useMemo(
    () => product?.variants?.find((v) => v.id === selectedVariantId) ?? null,
    [product, selectedVariantId],
  );

  const handleSelectVariant = (v) => {
    setSelectedVariantId(v.id);
    setQuantity((q) => (v.stock > 0 ? Math.min(q, v.stock) : 1));
  };

  const ensureLoggedIn = () => {
    if (user) return true;
    toast.error('Vui lòng đăng nhập để thêm giỏ hàng hoặc mua sản phẩm');
    navigate('/login', { state: { from: `/products/${id}` } });
    return false;
  };

  const handleAddToCart = async () => {
    if (!ensureLoggedIn() || !selectedVariant) return;
    setSubmitting(true);
    try {
      await addItem(selectedVariant.id, quantity);
      toast.success(`Đã thêm ${quantity} × ${product.name} (${selectedVariant.size}) vào giỏ hàng`);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleBuyNow = () => {
    if (!ensureLoggedIn() || !selectedVariant) return;
    navigate(`/checkout?mode=buy_now&productId=${product.id}&variantId=${selectedVariant.id}&qty=${quantity}`);
  };

  if (loading) return <LoadingSpinner label="Đang tải thông tin sản phẩm..." />;
  if (error || !product) {
    return (
      <div className="space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Quay lại cửa hàng
        </Link>
        <ErrorBanner message={error || 'Không tìm thấy sản phẩm'} />
      </div>
    );
  }

  const outOfStock = !selectedVariant || selectedVariant.stock <= 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <Link to="/" className="inline-flex items-center gap-1 font-medium hover:text-orange-600">
          <ArrowLeft className="h-4 w-4" /> Cửa hàng
        </Link>
        <span>/</span>
        <span>{product.category_name}</span>
        <span>/</span>
        <span className="truncate font-semibold text-slate-800">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 gap-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-12 lg:p-8">
        <div className="lg:col-span-5">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {product.thumbnail_url ? (
              <img src={product.thumbnail_url} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">Chưa có hình ảnh</div>
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-600">
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3">
              <Truck className="h-4 w-4 text-orange-500" />
              <span>Giao hàng toàn quốc 2–4 ngày</span>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Đổi size miễn phí trong 7 ngày</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-700">{product.brand_name}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              {PRODUCT_TYPE_LABELS[product.product_type]}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              {GENDER_LABELS[product.gender]}
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">{product.name}</h1>
          {product.short_description && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{product.short_description}</p>
          )}

          <div className="mt-5 flex items-baseline gap-3 rounded-2xl bg-slate-50 px-4 py-3.5">
            <span className="text-3xl font-extrabold text-orange-600">
              {formatVnd(selectedVariant?.price ?? product.base_price)}
            </span>
            {selectedVariant && (
              <span className="text-xs font-medium text-slate-500">SKU: {selectedVariant.sku}</span>
            )}
          </div>

          {/* Chọn biến thể Size / Màu */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-slate-800">Chọn phân loại (Size / Màu sắc)</span>
              {selectedVariant && (
                <span
                  className={`font-semibold ${
                    selectedVariant.stock <= 0
                      ? 'text-rose-600'
                      : selectedVariant.stock <= 5
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                  }`}
                >
                  {selectedVariant.stock <= 0 ? 'Đã hết hàng' : `Còn ${selectedVariant.stock} sản phẩm`}
                </span>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {(product.variants || []).map((v) => {
                const active = v.id === selectedVariantId;
                const soldOut = v.stock <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleSelectVariant(v)}
                    className={`relative inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
                      active
                        ? 'border-orange-500 bg-orange-50 text-orange-700 ring-2 ring-orange-500/20'
                        : soldOut
                          ? 'border-slate-200 bg-slate-100 text-slate-400'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {active && <Check className="h-4 w-4 text-orange-500" />}
                    <span>
                      {v.size} · {v.color}
                    </span>
                    {soldOut && <span className="text-[11px] font-normal">(Hết)</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Số lượng & CTA Mua hàng */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
              <button
                type="button"
                disabled={outOfStock || quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Giảm số lượng"
              >
                <Minus className="h-4 w-4" />
              </button>
              <input
                type="number"
                min={1}
                max={selectedVariant?.stock || 1}
                value={quantity}
                disabled={outOfStock}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  setQuantity(selectedVariant ? Math.min(val, Math.max(1, selectedVariant.stock)) : 1);
                }}
                className="w-14 border-x border-slate-200 py-2 text-center text-sm font-bold outline-none"
              />
              <button
                type="button"
                disabled={outOfStock || quantity >= (selectedVariant?.stock || 1)}
                onClick={() => setQuantity((q) => Math.min(selectedVariant?.stock || 1, q + 1))}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Tăng số lượng"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock || submitting}
              onClick={handleAddToCart}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShoppingBag className="h-4 w-4" />
              {submitting ? 'Đang thêm...' : 'Thêm vào giỏ'}
            </button>

            <button
              type="button"
              disabled={outOfStock || submitting}
              onClick={handleBuyNow}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Zap className="h-4 w-4" />
              Mua ngay
            </button>
          </div>

          {product.description && (
            <div className="mt-8 border-t border-slate-200 pt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">Mô tả chi tiết</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{product.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
