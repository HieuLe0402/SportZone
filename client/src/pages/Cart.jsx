import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/http.js';
import { formatVnd } from '../utils/format.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import { EmptyState, LoadingSpinner } from '../components/StatusStates.jsx';

export default function Cart() {
  const navigate = useNavigate();
  const { cart, loading, updateQuantity, removeItem, clearCart } = useCart();
  const toast = useToast();
  const [busyId, setBusyId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null); // { type: 'one' | 'all', item? }
  const [confirmBusy, setConfirmBusy] = useState(false);

  const handleQty = async (item, nextQty) => {
    if (nextQty < 1 || nextQty > item.stock) return;
    setBusyId(item.variant_id);
    try {
      await updateQuantity(item.variant_id, nextQty);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setConfirmBusy(true);
    try {
      if (confirmTarget.type === 'all') {
        await clearCart();
        toast.success('Đã làm trống giỏ hàng');
      } else {
        await removeItem(confirmTarget.item.variant_id);
        toast.success('Đã xoá sản phẩm khỏi giỏ hàng');
      }
      setConfirmTarget(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setConfirmBusy(false);
    }
  };

  if (loading && cart.items.length === 0) {
    return <LoadingSpinner label="Đang tải giỏ hàng..." />;
  }

  if (cart.items.length === 0) {
    return (
      <EmptyState
        title="Giỏ hàng của bạn đang trống"
        description="Khám phá các mẫu giày, trang phục và dụng cụ thể thao mới nhất để bắt đầu mua sắm."
        action={
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
          >
            <ShoppingBag className="h-4 w-4" />
            Tiếp tục mua sắm
          </Link>
        }
      />
    );
  }

  const hasInvalidItem = cart.items.some((it) => !it.available || it.exceeds_stock);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Giỏ hàng ({cart.total_items} sản phẩm)</h1>
          <p className="text-sm text-slate-500">Kiểm tra lại số lượng trước khi chuyển sang bước thanh toán</p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmTarget({ type: 'all' })}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
        >
          <Trash2 className="h-4 w-4" />
          Xoá toàn bộ giỏ
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          {cart.items.map((item) => (
            <div
              key={item.variant_id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
            >
              <Link to={`/products/${item.product_id}`} className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-900">
                {item.thumbnail_url && (
                  <img src={item.thumbnail_url} alt={item.product_name} className="h-full w-full object-cover" />
                )}
              </Link>

              <div className="flex-1">
                <p className="text-xs font-semibold uppercase text-orange-600">{item.brand_name}</p>
                <Link to={`/products/${item.product_id}`} className="font-bold text-slate-900 hover:text-orange-600">
                  {item.product_name}
                </Link>
                <p className="mt-0.5 text-xs text-slate-500">
                  Phân loại: {item.size} · {item.color} · SKU: {item.sku}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-900">{formatVnd(item.price)}</p>
                {(!item.available || item.exceeds_stock) && (
                  <p className="mt-1 text-xs font-semibold text-rose-600">
                    {!item.available ? 'Sản phẩm tạm ngừng bán hoặc hết hàng' : `Kho chỉ còn ${item.stock} sản phẩm`}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    disabled={busyId === item.variant_id || item.quantity <= 1}
                    onClick={() => handleQty(item, item.quantity - 1)}
                    className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    aria-label="Giảm"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    disabled={busyId === item.variant_id || item.quantity >= item.stock}
                    onClick={() => handleQty(item, item.quantity + 1)}
                    className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                    aria-label="Tăng"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="min-w-[100px] text-right">
                  <p className="font-extrabold text-slate-900">{formatVnd(item.line_total)}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmTarget({ type: 'one', item })}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  aria-label="Xoá sản phẩm"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-900">Tóm tắt đơn hàng</h2>
            <div className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính ({cart.total_items} sản phẩm)</span>
                <span className="font-semibold text-slate-900">{formatVnd(cart.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phí giao hàng</span>
                <span className="font-semibold text-emerald-600">Miễn phí</span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">Tổng thanh toán</span>
              <span className="text-2xl font-extrabold text-orange-600">{formatVnd(cart.subtotal)}</span>
            </div>

            {hasInvalidItem && (
              <p className="mt-3 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
                Vui lòng điều chỉnh số lượng hoặc xoá sản phẩm hết hàng trước khi đặt hàng.
              </p>
            )}

            <button
              type="button"
              disabled={hasInvalidItem}
              onClick={() => navigate('/checkout')}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Tiến hành đặt hàng
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(confirmTarget)}
        title={confirmTarget?.type === 'all' ? 'Xoá toàn bộ giỏ hàng?' : 'Xoá sản phẩm khỏi giỏ?'}
        message={
          confirmTarget?.type === 'all'
            ? 'Tất cả sản phẩm hiện có trong giỏ hàng của bạn sẽ bị xoá.'
            : `Bạn có chắc muốn bỏ "${confirmTarget?.item?.product_name}" khỏi giỏ hàng?`
        }
        confirmText="Xoá"
        busy={confirmBusy}
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
