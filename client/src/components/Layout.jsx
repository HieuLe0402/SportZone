import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="nav">
        <strong>Base App</strong>
        <nav>
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/items">Items</NavLink>
        </nav>
        <span className="spacer" />
        <span className="muted">{user.name}</span>
        <button onClick={handleLogout}>Đăng xuất</button>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
