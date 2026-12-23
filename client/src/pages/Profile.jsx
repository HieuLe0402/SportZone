import { useState } from 'react';
import { Save, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { errorMessage } from '../api/http.js';
import { ErrorBanner } from '../components/StatusStates.jsx';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    default_address: user?.default_address || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        default_address: form.default_address.trim() || null,
      });
      toast.success('Đã cập nhật thông tin cá nhân');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Tài khoản cá nhân</h1>
        <p className="text-sm text-slate-500">Lưu sẵn số điện thoại và địa chỉ để đặt hàng nhanh hơn</p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-6 flex items-center gap-3 rounded-xl bg-slate-50 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 text-orange-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold text-slate-900">{user.email}</p>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Vai trò: {user.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <ErrorBanner message={error} />
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Họ và tên *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              maxLength={100}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Số điện thoại</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="0912345678"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-semibold text-slate-700">Địa chỉ giao hàng mặc định</label>
            <input
              value={form.default_address}
              onChange={(e) => setForm({ ...form, default_address: e.target.value })}
              maxLength={255}
              placeholder="Số nhà, đường, quận/huyện, tỉnh/thành"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-orange-500"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-500 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </form>
      </div>
    </div>
  );
}
