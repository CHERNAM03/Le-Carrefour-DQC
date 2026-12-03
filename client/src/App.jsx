import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from './auth.jsx';
import Home from './pages/Home.jsx';
import Articles from './pages/Articles.jsx';
import ArticleView from './pages/ArticleView.jsx';
import Veille from './pages/Veille.jsx';
import Join from './pages/Join.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Editor from './pages/Editor.jsx';
import Admin from './pages/Admin.jsx';

function Private({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="container muted">Chargement…</p>;
  return user ? children : <Navigate to="/rejoindre" replace />;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <ScrollTop />
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <span className="logo" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 5l7 7-7 7M19 5l-7 7 7 7M5 12h14" />
                <circle cx="12" cy="12" r="2.2" fill="#6ff3e1" stroke="#6ff3e1" />
                <circle cx="5" cy="5" r="1.2" fill="#fff" />
                <circle cx="19" cy="5" r="1.2" fill="#fff" />
                <circle cx="5" cy="19" r="1.2" fill="#fff" />
                <circle cx="19" cy="19" r="1.2" fill="#fff" />
              </svg>
            </span>
            Le Carrefour DQC
          </Link>
          <nav aria-label="Navigation principale" className="nav">
            <NavLink to="/articles">Articles</NavLink>
            <NavLink to="/veille">Veille techno</NavLink>
            {user ? (
              <>
                <NavLink to="/espace">Espace membres</NavLink>
                <button className="btn btn-ghost" onClick={logout}>Déconnexion</button>
              </>
            ) : (
              <Link to="/rejoindre" className="btn btn-primary">Rejoindre</Link>
            )}
          </nav>
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:id" element={<ArticleView />} />
          <Route path="/veille" element={<Veille />} />
          <Route path="/rejoindre" element={<Join />} />
          <Route path="/espace" element={<Private><Dashboard /></Private>} />
          <Route path="/espace/membres" element={<Private><Admin /></Private>} />
          <Route path="/espace/article" element={<Private><Editor /></Private>} />
          <Route path="/espace/article/:id" element={<Private><Editor /></Private>} />
          <Route path="*" element={<div className="container section"><h1>Page introuvable</h1><Link to="/">Retour à l'accueil</Link></div>} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>© {new Date().getFullYear()} Le Carrefour DQC</span>
          <nav aria-label="Pied de page" className="nav">
            <Link to="/articles">Articles</Link>
            <Link to="/veille">Veille techno</Link>
            <Link to="/rejoindre">Rejoindre</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
