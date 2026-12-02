import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import Navbar from '../components/Navbar';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Allaqachon kirgan bo'lsa, bosh sahifa o'z paneliga yuboradi
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Loginni kiriting.');
      return;
    }
    if (!password) {
      setError('Parolni kiriting.');
      return;
    }

    setLoading(true);
    try {
      const loggedUser = await login(username.trim(), password);
      navigate(`/${loggedUser.role}`, { replace: true });
    } catch (err) {
      if (!err.response) {
        setError("Serverga ulanib bo'lmadi. Backend ishlab turganini tekshiring.");
      } else if (err.response.status === 401) {
        setError("Login yoki parol noto'g'ri, yoki akkaunt bloklangan.");
      } else {
        setError('Xatolik yuz berdi. Keyinroq qayta urinib ko\'ring.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="card auth">
        <h2>Kirish</h2>
        <p className="auth-sub">Hisobingizga kirish uchun login va parolni kiriting.</p>

        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="username">Login</label>
            <input
              id="username"
              placeholder="Loginingiz"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
            />
          </div>

          <div className="field">
            <label htmlFor="password">Parol</label>
            <input
              id="password"
              type={showPass ? 'text' : 'password'}
              placeholder="Parolingiz"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>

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
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </button>
        </form>

        <p>Akkaunt yo'qmi? <Link to="/register">Ro'yxatdan o'tish</Link></p>
        <p><Link to="/">← Bosh sahifaga qaytish</Link></p>
      </div>
    </>
  );
}