import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Check, Dumbbell, Info, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../api/http.js';
import { ErrorBanner } from '../components/StatusStates.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', default_address: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const pw = form.password;
  const hasMinLen = pw.length >= 8 && pw.length <= 72;
  const hasUpper = /[A-Z]/.test(pw);
  const hasSpecial = /[^A-Za-z0-9]/.test(pw);
  const passwordValid = hasMinLen && hasUpper && hasSpecial;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!hasMinLen) {
      return setError('Mật khẩu cần tối thiểu 8 ký tự và tối đa 72 ký tự.');
    }
    if (!hasUpper) {
      return setError('Mật khẩu phải chứa ít nhất 1 chữ cái in hoa (A-Z).');
    }
    if (!hasSpecial) {
      return setError('Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt (ví dụ: @, #, !, $...).');
    }
    setSubmitting(true);
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-orange-400">
            <Dumbbell className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold text-slate-900">
            Sport<span className="text-orange-500">Zone</span>
          </span>
        </Link>

        <h1 className="text-center text-2xl font-bold text-slate-900">Tạo tài khoản</h1>
        <p className="mt-1 text-center text-sm text-slate-500">Đăng ký để thêm giỏ hàng và đặt mua nhanh chóng</p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <ErrorBanner message={error} />
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Họ và tên *</label>
            <input
              name="name"
              value={form.name}
              onChange={onChange}
              required
              maxLength={100}
              autoFocus
              placeholder="Nguyễn Văn A"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Email *</label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={onChange}
              required
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Số điện thoại</label>
            <input
              name="phone"
              value={form.phone}
              onChange={onChange}
              placeholder="0912345678"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Mật khẩu *</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              required
              minLength={8}
              maxLength={72}
              placeholder="Ví dụ: Sport@2026"
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:ring-2 ${
                pw.length > 0 && !passwordValid
                  ? 'border-amber-400 focus:border-amber-500 focus:ring-amber-500/20'
                  : 'border-slate-300 focus:border-orange-500 focus:ring-orange-500/20'
              }`}
            />
            <div className="mt-2 space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <p className="flex items-center gap-1.5 font-semibold text-slate-700">
                <Info className="h-3.5 w-3.5 text-orange-500" />
                Yêu cầu mật khẩu:
              </p>
              <p className={`flex items-center gap-1.5 ${hasMinLen ? 'font-semibold text-emerald-600' : pw ? 'text-rose-600' : 'text-slate-500'}`}>
                <Check className={`h-3.5 w-3.5 ${hasMinLen ? 'opacity-100' : 'opacity-30'}`} />
                Từ 8 đến 72 ký tự
              </p>
              <p className={`flex items-center gap-1.5 ${hasUpper ? 'font-semibold text-emerald-600' : pw ? 'text-rose-600' : 'text-slate-500'}`}>
                <Check className={`h-3.5 w-3.5 ${hasUpper ? 'opacity-100' : 'opacity-30'}`} />
                Có ít nhất 1 chữ cái in hoa (A–Z)
              </p>
              <p className={`flex items-center gap-1.5 ${hasSpecial ? 'font-semibold text-emerald-600' : pw ? 'text-rose-600' : 'text-slate-500'}`}>
                <Check className={`h-3.5 w-3.5 ${hasSpecial ? 'opacity-100' : 'opacity-30'}`} />
                Có ít nhất 1 ký tự đặc biệt (@, #, !, $, %...)
              </p>
              {pw.length > 0 && !passwordValid && (
                <p className="pt-1 font-semibold text-amber-700">
                  Nhắc nhở: Hãy bổ sung {!hasMinLen ? 'đủ 8 ký tự' : !hasUpper ? '1 chữ in hoa' : '1 ký tự đặc biệt'} để tiếp tục đăng ký.
                </p>
              )}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Địa chỉ giao hàng mặc định</label>
            <input
              name="default_address"
              value={form.default_address}
              onChange={onChange}
              maxLength={255}
              placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {submitting ? 'Đang tạo tài khoản...' : 'Đăng ký'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Đã có tài khoản?{' '}
          <Link to="/login" className="font-semibold text-orange-600 hover:underline">
            Đăng nhập
          </Link>
        </p>
      </div>
    </div>
  );
}
