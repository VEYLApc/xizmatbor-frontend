import { useState } from 'react';
import { useNavigate, Link, useSearchParams, Navigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext';
import Navbar from '../components/Navbar';

export default function Register() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const startRole = params.get('role') === 'freelancer' ? 'freelancer' : 'client';

  const [form, setForm] = useState({ username: '', email: '', password: '', role: startRole });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.username.trim() || !form.password) {
      setError('Login va parolni kiriting.');
      return;
    }
    if (form.password.length < 6) {
      setError("Parol kamida 6 belgidan iborat bo'lishi kerak.");
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/register/', { ...form, username: form.username.trim() });
      navigate('/login');
    } catch (err) {
      if (!err.response) {
        setError("Serverga ulanib bo'lmadi. Backend ishlab turganini tekshiring.");
      } else {
        const data = err.response.data;
        setError(
          typeof data === 'object'
            ? Object.values(data).flat().join(' ')
            : 'Xatolik yuz berdi'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="card auth">
        <h2>Ro'yxatdan o'tish</h2>
        <form onSubmit={submit}>
          <div className="role-pick">
            <button
              type="button"
              className={form.role === 'client' ? 'role active' : 'role'}
              onClick={() => setForm({ ...form, role: 'client' })}
            >
              <b>Buyurtmachi</b>
              <small>Xizmat e'lon qilaman</small>
            </button>
            <button
              type="button"
              className={form.role === 'freelancer' ? 'role active' : 'role'}
              onClick={() => setForm({ ...form, role: 'freelancer' })}
            >
              <b>Ijrochi</b>
              <small>Xizmat ko'rsataman</small>
            </button>
          </div>

          <input
            name="username"
            placeholder="Login"
            value={form.username}
            onChange={change}
            autoComplete="username"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={change}
            autoComplete="email"
          />
          <input
            name="password"
            type={showPass ? 'text' : 'password'}
            placeholder="Parol (kamida 6 belgi)"
            value={form.password}
            onChange={change}
            autoComplete="new-password"
          />
          <label className="show-pass">
            <input
              type="checkbox"
              checked={showPass}
              onChange={(e) => setShowPass(e.target.checked)}
            />
            Parolni ko'rsatish
          </label>

          {error && <p className="error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Yuborilmoqda..." : "Ro'yxatdan o'tish"}
          </button>
        </form>
        <p>Akkaunt bormi? <Link to="/login">Kirish</Link></p>
      </div>
    </>
  );
}