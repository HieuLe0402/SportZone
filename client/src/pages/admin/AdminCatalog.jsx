import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Check, X } from 'lucide-react';
import { categoriesApi } from '../../api/categories.js';
import { brandsApi } from '../../api/brands.js';
import { errorMessage } from '../../api/http.js';
import { useToast } from '../../context/ToastContext.jsx';
import ConfirmModal from '../../components/ConfirmModal.jsx';
import { ErrorBanner, LoadingSpinner } from '../../components/StatusStates.jsx';

function ResourcePanel({ title, api, extraField }) {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', extra: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({ name: '', extra: '', is_active: true });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    api
      .list({ limit: 50, include_inactive: 'true', ...(search ? { search } : {}) })
      .then((res) => {
        setRows(res.data || []);
        setError('');
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search]);

  const onCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.create({
        name: form.name.trim(),
        ...(extraField ? { [extraField.key]: form.extra.trim() || null } : {}),
        description: form.description.trim() || null,
      });
      setForm({ name: '', extra: '', description: '' });
      toast.success(`Đã thêm ${title.toLowerCase()}`);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const onSaveEdit = async (id) => {
    try {
      await api.update(id, {
        name: draft.name.trim(),
        ...(extraField ? { [extraField.key]: draft.extra.trim() || null } : {}),
        is_active: draft.is_active,
      });
      setEditingId(null);
      toast.success('Đã cập nhật');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const onDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.remove(deleteTarget.id);
      setDeleteTarget(null);
      toast.success('Đã xoá');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Lọc nhanh..."
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-orange-500"
        />
      </div>

      {error && <div className="mt-3"><ErrorBanner message={error} /></div>}

      <form onSubmit={onCreate} className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-12">
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
          placeholder={`Tên ${title.toLowerCase()} *`}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-5"
        />
        {extraField && (
          <input
            value={form.extra}
            onChange={(e) => setForm({ ...form, extra: e.target.value })}
            placeholder={extraField.placeholder}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm sm:col-span-3"
          />
        )}
        <input
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Mô tả ngắn"
          className={`rounded-xl border border-slate-300 px-3 py-2 text-sm ${extraField ? 'sm:col-span-2' : 'sm:col-span-5'}`}
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1 rounded-xl bg-orange-500 px-3 py-2 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50 sm:col-span-2"
        >
          <Plus className="h-4 w-4" /> Thêm
        </button>
      </form>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-2.5">Tên</th>
                {extraField && <th className="py-2.5">{extraField.label}</th>}
                <th className="py-2.5">SP</th>
                <th className="py-2.5">Trạng thái</th>
                <th className="py-2.5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) =>
                editingId === r.id ? (
                  <tr key={r.id}>
                    <td className="py-2 pr-2">
                      <input
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 px-2 py-1 text-sm"
                      />
                    </td>
                    {extraField && (
                      <td className="py-2 pr-2">
                        <input
                          value={draft.extra}
                          onChange={(e) => setDraft({ ...draft, extra: e.target.value })}
                          className="w-full rounded-lg border border-slate-300 px-2 py-1 text-sm"
                        />
                      </td>
                    )}
                    <td className="py-2">{r.product_count ?? 0}</td>
                    <td className="py-2">
                      <input
                        type="checkbox"
                        checked={draft.is_active}
                        onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })}
                      />
                    </td>
                    <td className="py-2 text-right">
                      <div className="inline-flex gap-1">
                        <button onClick={() => onSaveEdit(r.id)} className="rounded-lg bg-emerald-600 p-1.5 text-white">
                          <Check className="h-4 w-4" />
                        </button>
                        <button onClick={() => setEditingId(null)} className="rounded-lg bg-slate-200 p-1.5 text-slate-700">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={r.id}>
                    <td className="py-2.5 font-semibold text-slate-900">{r.name}</td>
                    {extraField && <td className="py-2.5 text-slate-600">{r[extraField.key] || '—'}</td>}
                    <td className="py-2.5 text-slate-600">{r.product_count ?? 0}</td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                          r.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {r.is_active ? 'Hiển thị' : 'Ẩn'}
                      </span>
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex gap-1">
                        <button
                          onClick={() => {
                            setEditingId(r.id);
                            setDraft({ name: r.name, extra: extraField ? r[extraField.key] || '' : '', is_active: r.is_active });
                          }}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                          title="Sửa"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget(r)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                          title="Xoá"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Xoá ${title.toLowerCase()}?`}
        message={`Bạn có chắc muốn xoá "${deleteTarget?.name}"? Nếu đang có sản phẩm thuộc mục này, hệ thống sẽ từ chối xoá để bảo toàn dữ liệu.`}
        confirmText="Xoá"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={onDelete}
      />
    </div>
  );
}

export default function AdminCatalog() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Danh mục &amp; Thương hiệu</h1>
        <p className="text-sm text-slate-500">Quản lý phân nhóm trang phục, giày dép, dụng cụ và hãng sản xuất</p>
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ResourcePanel title="Danh mục" api={categoriesApi} />
        <ResourcePanel title="Thương hiệu" api={brandsApi} extraField={{ key: 'country', label: 'Quốc gia', placeholder: 'Quốc gia' }} />
      </div>
    </div>
  );
}
