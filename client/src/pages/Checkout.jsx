import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Banknote, CheckCircle2, CreditCard, Lock, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { productsApi } from '../api/products.js';
import { ordersApi } from '../api/orders.js';
import { errorMessage } from '../api/http.js';
import { formatVnd } from '../utils/format.js';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/StatusStates.jsx';

function makeKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refreshCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isBuyNow = searchParams.get('mode') === 'buy_now';
  const buyProductId = Number(searchParams.get('productId'));
  const buyVariantId = Number(searchParams.get('variantId'));
  const buyQty = Math.max(1, Number(searchParams.get('qty')) || 1);

  const [buyNowItem, setBuyNowItem] = useState(null);
  const [loadingBuyNow, setLoadingBuyNow] = useState(isBuyNow);
  const [form, setForm] = useState({
    receiver_name: user?.name || '',
    receiver_phone: user?.phone || '',
    shipping_address: user?.default_address || '',
    payment_method: 'cod',
    note: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const idempotencyKeyRef = useRef(makeKey());

  useEffect(() => {
    if (!isBuyNow || !buyProductId || !buyVariantId) {
      setLoadingBuyNow(false);
      return;
    }
    let cancelled = false;
    setLoadingBuyNow(true);
    productsApi
      .get(buyProductId)
      .then((prod) => {
        if (cancelled) return;
        const variant = (prod.variants || []).find((v) => v.id === buyVariantId);
        if (!variant) {
          setError('Phân loại sản phẩm không tồn tại');
          return;
        }
        setBuyNowItem({
          variant_id: variant.id,
          product_id: prod.id,
          product_name: prod.name,
          thumbnail_url: prod.thumbnail_url,
          size: variant.size,
          color: variant.color,
          sku: variant.sku,
          price: variant.price,
          stock: variant.stock,
          quantity: buyQty,
          line_total: variant.price * buyQty,
        });
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoadingBuyNow(false));

    return () => {
      cancelled = true;
    };
  }, [isBuyNow, buyProductId, buyVariantId, buyQty]);

  const checkoutItems = useMemo(() => (isBuyNow ? (buyNowItem ? [buyNowItem] : []) : cart.items), [isBuyNow, buyNowItem, cart.items]);
  const subtotal = useMemo(() => checkoutItems.reduce((s, it) => s + it.line_total, 0), [checkoutItems]);

  const onChange = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (form.receiver_name.trim().length < 2) {
      return setError('Tên người nhận tối thiểu 2 ký tự');
    }
    if (!/^[0-9+\-\s]{8,20}$/.test(form.receiver_phone.trim())) {
      return setError('Số điện thoại không hợp lệ (8–20 chữ số)');
    }
    if (form.shipping_address.trim().length < 5) {
      return setError('Vui lòng nhập địa chỉ giao hàng đầy đủ');
    }

    setSubmitting(true);
    try {
      const payload = {
        receiver_name: form.receiver_name.trim(),
        receiver_phone: form.receiver_phone.trim(),
        shipping_address: form.shipping_address.trim(),
        note: form.note.trim() || undefined,
        payment_method: form.payment_method,
        mode: isBuyNow ? 'buy_now' : 'cart',
        idempotency_key: idempotencyKeyRef.current,
        ...(isBuyNow ? { items: [{ variant_id: buyNowItem.variant_id, quantity: buyNowItem.quantity }] } : {}),
      };
      const res = await ordersApi.create(payload);
      if (!isBuyNow) await refreshCart().catch(() => {});
      if (form.payment_method === 'bank_transfer') {
        toast.success('Đã tạo đơn hàng! Vui lòng quét mã QR để thanh toán.');
        navigate(`/orders/${res.order.id}/payment`, { replace: true });
      } else {
        toast.success('Đặt hàng thành công!');
        navigate(`/orders/${res.order.id}?placed=1`, { replace: true });
      }
    } catch (err) {
      setError(errorMessage(err));
      idempotencyKeyRef.current = makeKey();
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingBuyNow) return <LoadingSpinner label="Đang chuẩn bị đơn hàng..." />;

  if (checkoutItems.length === 0) {
    return (
      <EmptyState
        title="Không có sản phẩm để thanh toán"
        description={error || 'Giỏ hàng của bạn đang trống. Hãy chọn thêm sản phẩm thể thao trước khi thanh toán.'}
        action={
          <Link to="/" className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600">
            Quay lại cửa hàng
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to={isBuyNow ? `/products/${buyProductId}` : '/cart'}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-orange-600"
          >
            <ArrowLeft className="h-4 w-4" /> {isBuyNow ? 'Quay lại sản phẩm' : 'Quay lại giỏ hàng'}
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900">Thanh toán đơn hàng</h1>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
          <Lock className="h-3.5 w-3.5" /> Đặt hàng an toàn · Trừ kho tức thì
        </span>
      </div>

      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <ErrorBanner message={error} />

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Truck className="h-5 w-5 text-orange-500" />
              Thông tin giao hàng
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Họ tên người nhận *</label>
                <input
                  name="receiver_name"
                  value={form.receiver_name}
                  onChange={onChange}
                  required
                  maxLength={100}
                  placeholder="Nguyễn Văn A"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-slate-700">Số điện thoại *</label>
                <input
                  name="receiver_phone"
                  value={form.receiver_phone}
                  onChange={onChange}
                  required
                  placeholder="0912345678"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-sm font-semibold text-slate-700">Địa chỉ nhận hàng *</label>
              <input
                name="shipping_address"
                value={form.shipping_address}
                onChange={onChange}
                required
                maxLength={255}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-sm font-semibold text-slate-700">Ghi chú giao hàng</label>
              <textarea
                name="note"
                rows={2}
                value={form.note}
                onChange={onChange}
                maxLength={500}
                placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi đến..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Phương thức thanh toán</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  form.payment_method === 'cod'
                    ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/15'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="cod"
                  checked={form.payment_method === 'cod'}
                  onChange={onChange}
                  className="mt-1 accent-orange-500"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-900">
                    <Banknote className="h-4 w-4 text-orange-500" />
                    Tiền mặt (COD)
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">Kiểm tra hàng rồi thanh toán cho shipper.</p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                  form.payment_method === 'bank_transfer'
                    ? 'border-orange-500 bg-orange-50/70 ring-2 ring-orange-500/15'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="bank_transfer"
                  checked={form.payment_method === 'bank_transfer'}
                  onChange={onChange}
                  className="mt-1 accent-orange-500"
                />
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-900">
                    <CreditCard className="h-4 w-4 text-[#a50064]" />
                    Chuyển khoản / Quét mã QR
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">Hiện mã QR (MoMo / Ngân hàng) &amp; số tiền ngay sau khi bấm đặt hàng.</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Đơn hàng của bạn ({checkoutItems.length} dòng)</h2>

            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {checkoutItems.map((it) => (
                <div key={it.variant_id} className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-2.5">
                  <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {it.thumbnail_url && (
                      <img src={it.thumbnail_url} alt={it.product_name} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-slate-900">{it.product_name}</p>
                    <p className="text-xs text-slate-500">
                      {it.size} · {it.color} × <strong>{it.quantity}</strong>
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900">{formatVnd(it.line_total)}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính</span>
                <span className="font-semibold text-slate-900">{formatVnd(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span className="font-semibold text-emerald-600">Miễn phí</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-900">
                <span>Tổng thanh toán</span>
                <span className="text-2xl text-orange-600">{formatVnd(subtotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 className="h-5 w-5" />
              {submitting ? 'Đang xử lý đơn hàng...' : 'Xác nhận đặt hàng'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
