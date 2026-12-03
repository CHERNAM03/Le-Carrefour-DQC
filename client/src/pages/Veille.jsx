import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtDate, JOBS, TECHS } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ErrorMsg, JobTag } from '../components.jsx';

const empty = { title: '', url: '', tech: 'react', job: 'data', comment: '' };

export default function Veille() {
  const { user } = useAuth();
  const [links, setLinks] = useState(null);
  const [job, setJob] = useState('');
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api('/links').then((d) => setLinks(d.links)).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api('/links', { method: 'POST', body: form });
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    try { await api(`/links/${id}`, { method: 'DELETE' }); await load(); } catch (err) { setError(err.message); }
  }

  const shown = (links || []).filter((l) => !job || l.job === job);

  return (
    <div className="container section">
      <h1>Veille technologique</h1>
      <p className="lead narrow">Les liens, versions et bonnes pratiques à suivre sur React, Node.js et Express, sélectionnés par les membres.</p>

      <div className="chips" role="group" aria-label="Filtrer par métier">
        <button className={`chip ${!job ? 'on' : ''}`} onClick={() => setJob('')} aria-pressed={!job}>Tous les métiers</button>
        {Object.entries(JOBS).map(([k, v]) => (
          <button key={k} className={`chip ${job === k ? 'on' : ''}`} onClick={() => setJob(k)} aria-pressed={job === k}>{v}</button>
        ))}
      </div>

      <ErrorMsg error={error} />
      {links === null && !error && <p className="muted">Chargement…</p>}

      <div className="columns">
        {Object.entries(TECHS).map(([tk, tv]) => {
          const items = shown.filter((l) => l.tech === tk);
          return (
            <section key={tk} className={`column column-${tk}`}>
              <h2>{tv}</h2>
              {links && items.length === 0 && <p className="muted">Aucun lien pour l'instant.</p>}
              {items.map((l) => (
                <div key={l.id} className="card">
                  <JobTag job={l.job} />
                  <a href={l.url} target="_blank" rel="noopener noreferrer" className="card-title">{l.title}</a>
                  {l.comment && <p className="muted">{l.comment}</p>}
                  <span className="meta">{l.author} · {fmtDate(l.createdAt)}</span>
                  {user && (user.id === l.authorId || user.role === 'admin') && (
                    <button className="btn btn-ghost btn-sm" onClick={() => remove(l.id)}>Supprimer</button>
                  )}
                </div>
              ))}
            </section>
          );
        })}
      </div>

      <section className="panel" id="proposer">
        <div>
          <h2>Proposer un lien de veille</h2>
          <p className="muted">Réservé aux membres connectés.</p>
        </div>
        {user ? (
          <form onSubmit={submit} className="form">
            <label>Titre<input required maxLength={160} value={form.title} onChange={set('title')} /></label>
            <label>Lien<input required type="url" placeholder="https://" value={form.url} onChange={set('url')} /></label>
            <div className="row wrap">
              <label className="grow">Technologie
                <select value={form.tech} onChange={set('tech')}>{Object.entries(TECHS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              </label>
              <label className="grow">Métier concerné
                <select value={form.job} onChange={set('job')}>{Object.entries(JOBS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
              </label>
            </div>
            <label>Pourquoi c'est utile<textarea rows={3} maxLength={400} value={form.comment} onChange={set('comment')} /></label>
            <button className="btn btn-primary" disabled={busy}>{busy ? 'Publication…' : 'Publier dans la veille'}</button>
          </form>
        ) : (
          <Link to="/rejoindre" className="btn btn-primary">Se connecter ou rejoindre</Link>
        )}
      </section>
    </div>
  );
}
