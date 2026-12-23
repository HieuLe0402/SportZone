import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  return (
    <div className="card">
      <h1>Xin chào, {user.name}</h1>
      <p className="muted">{user.email}</p>
      <p>
        Đây là bộ khung React + Express + MySQL. Xem mẫu CRUD tại <Link to="/items">Items</Link>.
      </p>
    </div>
  );
}
