import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ArticleCard, ErrorMsg, Filters } from '../components.jsx';

export default function Articles() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const job = params.get('job') || '';
  const tech = params.get('tech') || '';
  const [articles, setArticles] = useState(null);
  const [error, setError] = useState('');

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next);
  };

  useEffect(() => {
    const q = new URLSearchParams();
    if (job) q.set('job', job);
    if (tech) q.set('tech', tech);
    setArticles(null);
    api(`/articles?${q}`).then((d) => setArticles(d.articles)).catch((e) => setError(e.message));
  }, [job, tech]);

  return (
    <div className="container section">
      <div className="row between wrap">
        <div>
          <h1>Articles et retours d'expérience</h1>
          <p className="lead narrow">Ce que les membres ont appris sur le terrain, écrit par des praticiens pour des praticiens.</p>
        </div>
        <Link to={user ? '/espace/article' : '/rejoindre'} className="btn btn-primary btn-lg">Écrire un article</Link>
      </div>
      <Filters job={job} tech={tech} onJob={(v) => setFilter('job', v)} onTech={(v) => setFilter('tech', v)} />
      <ErrorMsg error={error} />
      {articles === null && !error && <p className="muted">Chargement…</p>}
      {articles?.length === 0 && <p className="muted">Aucun article pour ces filtres.</p>}
      <div className="grid">{articles?.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
    </div>
  );
}
