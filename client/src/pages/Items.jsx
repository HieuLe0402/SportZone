import { useEffect, useState } from 'react';
import { itemsApi } from '../api/items.js';
import { errorMessage } from '../api/http.js';

const LIMIT = 10;
const EMPTY = { title: '', description: '' };

export default function Items() {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(EMPTY);

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    itemsApi
      .list({ page, limit: LIMIT })
      .then((res) => {
        if (cancelled) return;
        setError('');
        // trang hiện tại vượt quá tổng số trang (vd: vừa xoá hết) thì lùi lại
        const pages = Math.max(1, Math.ceil(res.total / LIMIT));
        if (page > pages) return setPage(pages);
        setItems(res.data);
        setTotal(res.total);
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [page, reloadKey]);

  const run = async (action) => {
    setError('');
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const onCreate = (e) => {
    e.preventDefault();
    run(async () => {
      await itemsApi.create({ title: form.title, description: form.description || null });
      setForm(EMPTY);
      if (page === 1) reload();
      else setPage(1);
    });
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setDraft({ title: item.title, description: item.description ?? '' });
  };

  const onSave = (id) =>
    run(async () => {
      await itemsApi.update(id, { title: draft.title, description: draft.description || null });
      setEditingId(null);
      reload();
    });

  const onDelete = (item) => {
    if (!window.confirm(`Xoá "${item.title}"?`)) return;
    run(async () => {
      await itemsApi.remove(item.id);
      reload();
    });
  };

  return (
    <div className="card">
      <h1>Items</h1>
      {error && <p className="error">{error}</p>}

      <form className="row" onSubmit={onCreate}>
        <input placeholder="Tiêu đề" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required maxLength={200} />
        <input placeholder="Mô tả" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button type="submit">Thêm</button>
      </form>

      {loading && <p className="muted">Đang tải...</p>}
      {!loading && items.length === 0 && !error && <p className="muted">Chưa có item nào.</p>}

      {items.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Tiêu đề</th>
              <th>Mô tả</th>
              <th style={{ width: 160 }} />
            </tr>
          </thead>
          <tbody>
            {items.map((item) =>
              editingId === item.id ? (
                <tr key={item.id}>
                  <td>
                    <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} maxLength={200} />
                  </td>
                  <td>
                    <input value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
                  </td>
                  <td className="actions">
                    <button onClick={() => onSave(item.id)}>Lưu</button>
                    <button className="ghost" onClick={() => setEditingId(null)}>
                      Huỷ
                    </button>
                  </td>
                </tr>
              ) : (
                <tr key={item.id}>
                  <td>{item.title}</td>
                  <td>{item.description}</td>
                  <td className="actions">
                    <button className="ghost" onClick={() => startEdit(item)}>
                      Sửa
                    </button>
                    <button className="danger" onClick={() => onDelete(item)}>
                      Xoá
                    </button>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      )}

      <div className="pager">
        <button className="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Trước
        </button>
        <span>
          Trang {page}/{totalPages} · {total} item
        </span>
        <button className="ghost" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          Sau
        </button>
      </div>
    </div>
  );
}
