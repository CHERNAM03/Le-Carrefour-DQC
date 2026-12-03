import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, JOBS, TECHS } from '../api.js';
import { ErrorMsg } from '../components.jsx';

const empty = { title: '', summary: '', body: '', job: 'data', tech: '' };

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/articles/${id}`)
      .then(({ article: a }) => setForm({ title: a.title, summary: a.summary, body: a.body, job: a.job, tech: a.tech || '' }))
      .catch((e) => setError(e.message));
  }, [id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (id) await api(`/articles/${id}`, { method: 'PUT', body: form });
      else await api('/articles', { method: 'POST', body: form });
      navigate('/espace');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container section narrow-page">
      <h1>{id ? "Modifier l'article" : 'Nouvel article'}</h1>
      <p className="muted">L'article est enregistré en brouillon. Vous le soumettez ensuite à la relecture depuis votre espace.</p>
      <form onSubmit={save} className="form">
        <label>Titre<input required maxLength={160} value={form.title} onChange={set('title')} /></label>
        <label>Résumé (2 à 3 lignes)<textarea required rows={3} maxLength={400} value={form.summary} onChange={set('summary')} /></label>
        <div className="row wrap">
          <label className="grow">Métier
            <select value={form.job} onChange={set('job')}>{Object.entries(JOBS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          </label>
          <label className="grow">Technologie (facultatif)
            <select value={form.tech} onChange={set('tech')}>
              <option value="">Aucune</option>
              {Object.entries(TECHS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </label>
        </div>
        <label>Texte de l'article<textarea required rows={16} maxLength={50000} value={form.body} onChange={set('body')} /></label>
        <ErrorMsg error={error} />
        <div className="row">
          <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer le brouillon'}</button>
          <button type="button" className="btn btn-outline btn-lg" onClick={() => navigate('/espace')}>Annuler</button>
        </div>
      </form>
    </div>
  );
}
