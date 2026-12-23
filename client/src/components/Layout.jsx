import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Dumbbell, ShoppingBag, Package, LayoutDashboard, User, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive ? 'bg-orange-50 text-orange-600' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-slate-900 to-slate-700 text-orange-400 shadow-xs">
              <Dumbbell className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Sport<span className="text-orange-500">Zone</span>
              </span>
              <p className="hidden text-[10px] font-medium uppercase tracking-wider text-slate-400 sm:block">
                Equipment &amp; Sportswear
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/" end className={navClass}>
              Cửa hàng
            </NavLink>
            {user && (
              <>
                <NavLink to="/orders" className={navClass}>
                  <Package className="h-4 w-4" />
                  Đơn hàng của tôi
                </NavLink>
                <NavLink to="/profile" className={navClass}>
                  <User className="h-4 w-4" />
                  Tài khoản
                </NavLink>
              </>
            )}
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-900 hover:text-white'
                  }`
                }
              >
                <LayoutDashboard className="h-4 w-4" />
                Quản trị
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/cart"
              className="relative inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-orange-300 hover:bg-orange-50/50"
            >
              <ShoppingBag className="h-4 w-4 text-orange-500" />
              <span className="hidden sm:inline">Giỏ hàng</span>
              {cart.total_items > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1.5 text-xs font-bold text-white">
                  {cart.total_items}
                </span>
              )}
            </Link>

            {user ? (
              <div className="hidden items-center gap-2 md:flex">
                <span className="max-w-[140px] truncate text-sm font-medium text-slate-600">{user.name}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
                >
                  <LogOut className="h-4 w-4" />
                  Thoát
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  to="/login"
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-orange-500 px-3.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-orange-600"
                >
                  Đăng ký
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden"
              aria-label="Mở menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              <NavLink to="/" end className={navClass} onClick={() => setMobileOpen(false)}>
                Cửa hàng
              </NavLink>
              {user && (
                <>
                  <NavLink to="/orders" className={navClass} onClick={() => setMobileOpen(false)}>
                    <Package className="h-4 w-4" />
                    Đơn hàng của tôi
                  </NavLink>
                  <NavLink to="/profile" className={navClass} onClick={() => setMobileOpen(false)}>
                    <User className="h-4 w-4" />
                    Tài khoản ({user.name})
                  </NavLink>
                </>
              )}
              {isAdmin && (
                <NavLink to="/admin" className={navClass} onClick={() => setMobileOpen(false)}>
                  <LayoutDashboard className="h-4 w-4" />
                  Quản trị hệ thống
                </NavLink>
              )}
              <div className="mt-2 border-t border-slate-100 pt-2">
                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Đăng xuất
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-xl border border-slate-200 py-2 text-center text-sm font-semibold text-slate-700"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 rounded-xl bg-orange-500 py-2 text-center text-sm font-semibold text-white"
                    >
                      Đăng ký
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-7xl px-4">
          <strong className="text-slate-700">SportZone</strong> — Website quản lý &amp; bán trang thiết bị, thời trang thể thao
        </div>
      </footer>
    </div>
  );
}
