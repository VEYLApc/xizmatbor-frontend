import { useEffect, useState } from 'react';
import api from '../api';
import { useAuth } from '../AuthContext';

const STATUS = {
  open: 'Ochiq', in_progress: 'Jarayonda', closed: 'Yopilgan',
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

export default function ClientPage() {
  const { user, logout } = useAuth();
  const [categories, setCategories] = useState([]);
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [proposals, setProposals] = useState({});
  const [openId, setOpenId] = useState(null);
  const [form, setForm] = useState({ category: '', title: '', description: '', budget: '' });
  const [msg, setMsg] = useState('');
  const [orderMsg, setOrderMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [returnId, setReturnId] = useState(null); // qaytarilayotgan buyurtma
  const [note, setNote] = useState('');           // qaytarish sababi

  const load = async () => {
    const [c, s, o] = await Promise.all([
      api.get('/categories/'), api.get('/services/'), api.get('/orders/'),
    ]);
    setCategories(c.data.results || c.data);
    setServices(s.data.results || s.data);
    setOrders(o.data.results || o.data);
  };
  useEffect(() => { load().catch(() => setMsg("Ma'lumotni yuklab bo'lmadi")); }, []);

  const create = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/services/', form);
      setForm({ category: '', title: '', description: '', budget: '' });
      await load();
    } catch (err) {
      setMsg(errText(err));
    }
  };

  const toggle = async (id) => {
    if (openId === id) return setOpenId(null);
    try {
      const r = await api.get(`/proposals/?service=${id}`);
      setProposals({ ...proposals, [id]: r.data.results || r.data });
      setOpenId(id);
    } catch (err) {
      setMsg(errText(err));
    }
  };

  const select = async (serviceId, proposalId) => {
    setMsg('');
    setBusy(true);
    try {
      await api.post(`/services/${serviceId}/select-proposal/`, { proposal_id: proposalId });
      setOpenId(null);
      await load();
    } catch (err) {
      setMsg(errText(err));
    } finally {
      setBusy(false);
    }
  };

  const setStatus = async (orderId, status, extra = {}) => {
    setOrderMsg('');
    setBusy(true);
    try {
      await api.patch(`/orders/${orderId}/status/`, { status, ...extra });
      setReturnId(null);
      setNote('');
      await load();
    } catch (err) {
      setOrderMsg(errText(err));
    } finally {
      setBusy(false);
    }
  };

  const cancel = (orderId) => {
    if (window.confirm('Buyurtmani bekor qilmoqchimisiz?')) setStatus(orderId, 'cancelled');
  };

  const sendReturn = (orderId) => {
    if (!note.trim()) return setOrderMsg('Qaytarish sababini yozing.');
    setStatus(orderId, 'in_progress', { note: note.trim() });
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>Buyurtmachi: {user?.username}</h2>
        <button className="btn-light" onClick={logout}>Chiqish</button>
      </div>

      <h3 className="panel-title">Yangi buyurtma</h3>
      <form className="panel-form" onSubmit={create}>
        <select required value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="">Kategoriya tanlang</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input required placeholder="Sarlavha" value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className="full" required placeholder="Tavsif" rows={3} value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input required type="number" min="0" placeholder="Byudjet (so'm)" value={form.budget}
          onChange={(e) => setForm({ ...form, budget: e.target.value })} />
        <button type="submit">Buyurtma berish</button>
        {msg && <p className="panel-error full">{msg}</p>}
      </form>

      <h3 className="panel-title">Mening buyurtmalarim</h3>
      {services.length === 0 && <p className="panel-empty">Hali buyurtma yo'q.</p>}
      <div className="panel-cards">
        {services.map((s) => (
          <div className="panel-card" key={s.id}>
            <span className={`panel-badge ${s.status}`}>{STATUS[s.status] || s.status}</span>
            <h4>{s.title}</h4>
            <span className="panel-meta">{s.category_name}</span>
            <p>{s.description}</p>
            <span className="panel-price">{money(s.budget)} so'm</span>
            {s.status === 'open' && (
              <div className="panel-actions">
                <button className="btn-light" onClick={() => toggle(s.id)}>
                  Takliflar ({s.proposals_count})
                </button>
              </div>
            )}
            {openId === s.id && (
              <div className="panel-sub">
                {(proposals[s.id] || []).length === 0 && <p className="panel-empty">Takliflar yo'q.</p>}
                {(proposals[s.id] || []).map((p) => (
                  <div key={p.id}>
                    <b>{p.freelancer}</b> — <span className="panel-price">{money(p.price)} so'm</span>
                    <p>{p.message}</p>
                    <button disabled={busy} onClick={() => select(s.id, p.id)}>Tanlash</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <h3 className="panel-title">Jarayondagi ishlar</h3>
      {orderMsg && <p className="panel-error">{orderMsg}</p>}
      {orders.length === 0 && <p className="panel-empty">Hali ish yo'q.</p>}
      <div className="panel-cards">
        {orders.map((o) => (
          <div className="panel-card" key={o.id}>
            <span className={`panel-badge ${o.status}`}>{STATUS[o.status] || o.status}</span>
            <h4>{o.service_title}</h4>
            <span className="panel-meta">{o.category_name}</span>
            <span className="panel-meta">Ijrochi: {o.freelancer}</span>
            <span className="panel-price">{money(o.price)} so'm</span>

            {/* Qaytarilgan ish: sabab ko'rinib turadi */}
            {o.status === 'in_progress' && o.revision_note && (
              <p className="panel-note">Qaytarish sababi: {o.revision_note}</p>
            )}

            {/* Ijrochi topshirdi: tasdiqlash yoki qaytarish */}
            {o.status === 'review' && (
              <>
                <p className="panel-note">
                  Ijrochi ishni topshirdi. Tekshirib, tasdiqlang yoki qaytaring.
                </p>
                <div className="panel-actions">
                  <button disabled={busy} onClick={() => setStatus(o.id, 'completed')}>
                    Tasdiqlash
                  </button>
                  <button className="btn-light" disabled={busy}
                    onClick={() => { setReturnId(returnId === o.id ? null : o.id); setNote(''); setOrderMsg(''); }}>
                    Qaytarish
                  </button>
                </div>
                {returnId === o.id && (
                  <div className="panel-sub">
                    <textarea rows={3} placeholder="Nimani tuzatish kerak?" value={note}
                      onChange={(e) => setNote(e.target.value)} />
                    <button disabled={busy} onClick={() => sendReturn(o.id)}>Yuborish</button>
                  </div>
                )}
              </>
            )}

            {/* Ish tugamaguncha bekor qilish mumkin */}
            {['new', 'in_progress'].includes(o.status) && (
              <div className="panel-actions">
                <button className="btn-danger" disabled={busy} onClick={() => cancel(o.id)}>
                  Bekor qilish
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
