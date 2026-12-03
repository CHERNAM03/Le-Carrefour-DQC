import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, STATUS } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ErrorMsg } from '../components.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [mine, setMine] = useState([]);
  const [review, setReview] = useState([]);
  const [error, setError] = useState('');
  const canReview = user.role === 'editor' || user.role === 'admin';

  const load = useCallback(async () => {
    try {
      setMine((await api('/articles/mine')).articles);
      if (canReview) setReview((await api('/articles/review')).articles);
    } catch (e) {
      setError(e.message);
    }
  }, [canReview]);

  useEffect(() => { load(); }, [load]);

  async function act(path, method = 'POST') {
    setError('');
    try { await api(path, { method }); await load(); } catch (e) { setError(e.message); }
  }

  const count = (s) => mine.filter((a) => a.status === s).length;

  return (
    <div className="container section">
      <div className="row between wrap">
        <div>
          <h1>Bonjour {user.name.split(' ')[0]}</h1>
          <p className="muted">Rôle : {user.role === 'admin' ? 'administrateur' : user.role === 'editor' ? 'relecteur' : 'membre'}</p>
        </div>
        <div className="row wrap">
          {user.role === 'admin' && <Link to="/espace/membres" className="btn btn-outline btn-lg">Gérer les membres</Link>}
          <Link to="/espace/article" className="btn btn-primary btn-lg">Nouvel article</Link>
        </div>
      </div>
      <ErrorMsg error={error} />

      <div className="grid stats">
        {['draft', 'review', 'published'].map((s) => (
          <div key={s} className="card"><span className="muted">{STATUS[s]}s</span><span className="stat">{count(s)}</span></div>
        ))}
      </div>

      <h2>Mes articles</h2>
      {mine.length === 0 && <p className="muted">Vous n'avez pas encore écrit d'article.</p>}
      <div className="list">
        {mine.map((a) => (
          <div key={a.id} className="list-row">
            <div className="grow">
              <Link to={`/articles/${a.id}`} className="card-title">{a.title}</Link>
              <span className={`status status-${a.status}`}>{STATUS[a.status]}</span>
            </div>
            <div className="row wrap">
              <Link to={`/espace/article/${a.id}`} className="btn btn-outline btn-sm">Modifier</Link>
              {a.status === 'draft' && <button className="btn btn-primary btn-sm" onClick={() => act(`/articles/${a.id}/submit`)}>Soumettre à la relecture</button>}
              <button className="btn btn-ghost btn-sm" onClick={() => window.confirm('Supprimer cet article ?') && act(`/articles/${a.id}`, 'DELETE')}>Supprimer</button>
            </div>
          </div>
        ))}
      </div>

      {canReview && (
        <>
          <h2>À relire</h2>
          {review.length === 0 && <p className="muted">Aucun article en attente.</p>}
          <div className="list">
            {review.map((a) => (
              <div key={a.id} className="list-row">
                <div className="grow">
                  <Link to={`/articles/${a.id}`} className="card-title">{a.title}</Link>
                  <span className="meta">par {a.author}</span>
                </div>
                <div className="row wrap">
                  <button className="btn btn-primary btn-sm" onClick={() => act(`/articles/${a.id}/publish`)}>Publier</button>
                  <button className="btn btn-outline btn-sm" onClick={() => act(`/articles/${a.id}/reject`)}>Renvoyer en brouillon</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
