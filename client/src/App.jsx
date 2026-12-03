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
  useEffect(() => window.scrollTo(0, 0), [pathname]);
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
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></svg>
            </span>
            UsineData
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
          <span>© {new Date().getFullYear()} UsineData</span>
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
