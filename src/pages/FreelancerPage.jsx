import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

const STATUS = {
  open: 'Ochiq', in_progress: 'Jarayonda', closed: 'Yopilgan',
  pending: 'Kutilmoqda', accepted: 'Qabul qilindi', rejected: 'Rad etildi',
  new: 'Yangi', review: 'Tekshiruvda', completed: 'Bajarildi',
  cancelled: 'Bekor qilindi',
};

const money = (v) => Number(v).toLocaleString('ru-RU');

// Backend xatosini o'qiladigan matnga aylantiradi
const errText = (err) => {
  const d = err.response?.data;
  if (!d) return 'Xatolik yuz berdi';
  if (typeof d === 'string') return d;
  if (d.detail) return d.detail;
  return Object.values(d).flat().join(' ');
};

export default function FreelancerPage() {
  const { user, logout } = useAuth();
  const [services, setServices] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState({ price: '', message: '' });
  const [msg, setMsg] = useState('');
  const [orderMsg, setOrderMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const [s, p, o] = await Promise.all([
      api.get('/services/'), api.get('/proposals/'), api.get('/orders/'),
    ]);
    setServices(s.data.results || s.data);
    setProposals(p.data.results || p.data);
    setOrders(o.data.results || o.data);
  };
  useEffect(() => { load().catch(() => setMsg("Ma'lumotni yuklab bo'lmadi")); }, []);

  // Boshqa buyurtma uchun forma ochilganda eski yozuv qolib ketmasin
  const openForm = (id) => {
    setForm({ price: '', message: '' });
    setMsg('');
    setOpenId(id);
  };

  const send = async (serviceId) => {
    setMsg('');
    setBusy(true);
    try {
      await api.post('/proposals/', { service: serviceId, ...form });
      setForm({ price: '', message: '' });
      setOpenId(null);
      await load();
    } catch (err) {
      setMsg(errText(err));
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (orderId, status) => {
    setOrderMsg('');
    setBusy(true);
    try {
      await api.patch(`/orders/${orderId}/status/`, { status });
      await load();
    } catch (err) {
      setOrderMsg(errText(err));
    } finally {
      setBusy(false);
    }
  };

  const finish = (orderId) => {
    if (window.confirm("Ish tugadimi? Buyurtmachi tekshirishga yuboriladi.")) {
      setStatus(orderId, 'review');
    }
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Ijrochi: {user?.username}</h2>
        <button className="btn-light" onClick={logout}>Chiqish</button>
      </div>
      {msg && <p className="panel-error">{msg}</p>}

      <h3 className="panel-title">Ochiq buyurtmalar</h3>
      {services.length === 0 && <p className="panel-empty">Hozircha ochiq buyurtma yo'q.</p>}
      <div className="panel-cards">
        {services.map((s) => (
          <div className="panel-card" key={s.id}>
            <span className={`panel-badge ${s.status}`}>{STATUS[s.status] || s.status}</span>
            <h4>{s.title}</h4>
            <span className="panel-meta">{s.category_name}</span>
            <p>{s.description}</p>
            <span className="panel-price">Byudjet: {money(s.budget)} so'm</span>
            {s.my_proposal ? (
              <span className={`panel-badge ${s.my_proposal.status}`}>
                Taklif yuborilgan: {money(s.my_proposal.price)} so'm ({STATUS[s.my_proposal.status]})
              </span>
            ) : openId === s.id ? (
              <div className="panel-sub">
                <input type="number" min="0" placeholder="Narx (so'm)" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })} />
                <textarea rows={3} placeholder="Izoh" value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })} />
                <div className="panel-actions">
                  <button disabled={busy || !form.price || !form.message.trim()}
                    onClick={() => send(s.id)}>Yuborish</button>
                  <button className="btn-light" onClick={() => setOpenId(null)}>Bekor</button>
                </div>
              </div>
            ) : (
              <div className="panel-actions">
                <button onClick={() => openForm(s.id)}>Taklif yuborish</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <h3 className="panel-title">Mening takliflarim</h3>
      {proposals.length === 0 && <p className="panel-empty">Hali taklif yo'q.</p>}
      <div className="panel-cards">
        {proposals.map((p) => (
          <div className="panel-card" key={p.id}>
            <span className={`panel-badge ${p.status}`}>{STATUS[p.status] || p.status}</span>
            <h4>{p.service_title}</h4>
            <span className="panel-price">{money(p.price)} so'm</span>
          </div>
        ))}
      </div>

      <h3 className="panel-title">Mening ishlarim</h3>
      {orderMsg && <p className="panel-error">{orderMsg}</p>}
      {orders.length === 0 && <p className="panel-empty">Hali ish yo'q.</p>}
      <div className="panel-cards">
        {orders.map((o) => (
          <div className="panel-card" key={o.id}>
            <span className={`panel-badge ${o.status}`}>{STATUS[o.status] || o.status}</span>
            <h4>{o.service_title}</h4>
            <span className="panel-meta">Buyurtmachi: {o.client}</span>
            <p>{o.service_description}</p>
            <span className="panel-price">{money(o.price)} so'm</span>

            {/* Buyurtmachi ishni qaytargan bo'lsa, sababi ko'rinadi */}
            {o.status === 'in_progress' && o.revision_note && (
              <p className="panel-note">Buyurtmachi qaytardi: {o.revision_note}</p>
            )}

            {o.status === 'new' && (
              <div className="panel-actions">
                <button disabled={busy} onClick={() => setStatus(o.id, 'in_progress')}>
                  Ishni boshlash
                </button>
              </div>
            )}

            {o.status === 'in_progress' && (
              <div className="panel-actions">
                <button disabled={busy} onClick={() => finish(o.id)}>Ishni tugatdim</button>
              </div>
            )}

            {o.status === 'review' && (
              <p className="panel-note">Buyurtmachi ishni tekshirmoqda. Javobini kuting.</p>
            )}
            {o.status === 'completed' && (
              <p className="panel-note">Buyurtmachi ishni tasdiqladi.</p>
            )}
            {o.status === 'cancelled' && (
              <p className="panel-note">Buyurtma bekor qilingan.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
