import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

const STATUSES = ['new', 'in_progress', 'completed', 'cancelled'];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('client');
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);

  const loadStats = () => api.get('/admin/stats/').then((r) => setStats(r.data));
  const loadUsers = () => api.get(`/admin/users/?role=${tab}`).then((r) => setUsers(r.data));
  const loadOrders = () => api.get('/orders/').then((r) => setOrders(r.data));

  useEffect(() => {
    loadStats();
  }, []);

  useEffect(() => {
    if (tab === 'orders') loadOrders();
    else loadUsers();
  }, [tab]);

  const toggle = async (id) => {
    await api.post(`/admin/users/${id}/toggle-active/`);
    loadUsers();
  };

  const remove = async (id) => {
    if (!confirm("Foydalanuvchi o'chirilsinmi?")) return;
    await api.delete(`/admin/users/${id}/`);
    loadUsers();
    loadStats();
  };

  const changeStatus = async (id, status) => {
    await api.patch(`/orders/${id}/status/`, { status });
    loadOrders();
    loadStats();
  };

  return (
    <div className="page">
      <header>
        <h2>Admin panel</h2>
        <span>{user.username} <button onClick={logout}>Chiqish</button></span>
      </header>

      {stats && (
        <div className="stats">
          <div className="stat"><b>{stats.clients}</b>Buyurtmachilar</div>
          <div className="stat"><b>{stats.freelancers}</b>Ijrochilar</div>
          <div className="stat"><b>{stats.services}</b>E'lonlar</div>
          <div className="stat"><b>{stats.proposals}</b>Takliflar</div>
          <div className="stat"><b>{stats.orders}</b>Buyurtmalar</div>
        </div>
      )}

      <div className="tabs">
        <button className={tab === 'client' ? 'active' : ''} onClick={() => setTab('client')}>Buyurtmachilar</button>
        <button className={tab === 'freelancer' ? 'active' : ''} onClick={() => setTab('freelancer')}>Ijrochilar</button>
        <button className={tab === 'orders' ? 'active' : ''} onClick={() => setTab('orders')}>Buyurtmalar</button>
      </div>

      {tab !== 'orders' ? (
        <table>
          <thead>
            <tr><th>Login</th><th>Email</th><th>E'lonlar</th><th>Takliflar</th><th>Buyurtmalar</th><th>Holat</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>{u.services_count}</td>
                <td>{u.proposals_count}</td>
                <td>{u.orders_count}</td>
                <td>{u.is_active ? 'Faol' : 'Bloklangan'}</td>
                <td>
                  <button onClick={() => toggle(u.id)}>{u.is_active ? 'Bloklash' : 'Ochish'}</button>
                  <button className="danger" onClick={() => remove(u.id)}>O'chirish</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <table>
          <thead>
            <tr><th>#</th><th>E'lon</th><th>Buyurtmachi</th><th>Ijrochi</th><th>Holat</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>{o.service_title}</td>
                <td>{o.client}</td>
                <td>{o.freelancer}</td>
                <td>
                  <select value={o.status} onChange={(e) => changeStatus(o.id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}