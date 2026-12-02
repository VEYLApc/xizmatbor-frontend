import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        <span className="logo-dot">X</span> XizmatBor
      </Link>
      <div className="nav-actions">
        <Link to="/login" className="btn btn-soft">Kirish</Link>
        <Link to="/register" className="btn">Ro'yxatdan o'tish</Link>
      </div>
    </nav>
  );
}