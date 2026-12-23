import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, Boxes, ClipboardList, Tags, Users } from 'lucide-react';

const LINKS = [
  { to: '/admin', label: 'Thống kê', icon: BarChart3, end: true },
  { to: '/admin/products', label: 'Sản phẩm & Kho', icon: Boxes },
  { to: '/admin/catalog', label: 'Danh mục & Hãng', icon: Tags },
  { to: '/admin/orders', label: 'Đơn hàng', icon: ClipboardList },
  { to: '/admin/users', label: 'Người dùng', icon: Users },
];

export default function AdminLayout() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xs">
        <nav className="flex flex-wrap gap-1.5">
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}
