import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { JOBS } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ErrorMsg } from '../components.jsx';

export default function Join() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('register');
  const [form, setForm] = useState({ name: '', email: '', password: '', job: 'data' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/espace" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'register') await register(form);
      else await login(form.email, form.password);
      navigate('/espace');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const isReg = mode === 'register';

  return (
    <div className="container section join">
      <div>
        <h1>{isReg ? "Rejoindre l'association" : 'Connexion'}</h1>
        <p className="lead">Créez votre compte membre pour publier des articles, proposer des liens de veille et échanger avec les autres métiers.</p>
        <ul className="checks">
          <li>Publier des articles et des retours d'expérience</li>
          <li>Alimenter le fil de veille React, Node.js et Express</li>
          <li>Un profil visible avec votre métier</li>
        </ul>
      </div>
      <form onSubmit={submit} className="panel form">
        <h2>{isReg ? 'Créer mon compte' : 'Me connecter'}</h2>
        {isReg && <label>Nom complet<input required autoComplete="name" maxLength={80} value={form.name} onChange={set('name')} /></label>}
        <label>Adresse e-mail<input required type="email" autoComplete="email" value={form.email} onChange={set('email')} /></label>
        {isReg && (
          <label>Votre métier
            <select value={form.job} onChange={set('job')}>{Object.entries(JOBS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
        )}
        <label>Mot de passe{isReg && ' (10 caractères minimum)'}
          <input required type="password" minLength={isReg ? 10 : undefined} autoComplete={isReg ? 'new-password' : 'current-password'} value={form.password} onChange={set('password')} />
        </label>
        <ErrorMsg error={error} />
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? '…' : isReg ? "Rejoindre l'association" : 'Se connecter'}</button>
        <p className="muted">
          {isReg ? 'Déjà membre ? ' : 'Pas encore de compte ? '}
          <button type="button" className="link-btn" onClick={() => { setMode(isReg ? 'login' : 'register'); setError(''); }}>
            {isReg ? 'Se connecter' : "Rejoindre l'association"}
          </button>
        </p>
      </form>
    </div>
  );
}
