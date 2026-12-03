import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, fmtDate, STATUS } from '../api.js';
import { ErrorMsg, JobTag, TechTag } from '../components.jsx';

export default function ArticleView() {
  const { id } = useParams();
  const [a, setA] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/articles/${id}`).then((d) => setA(d.article)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="container section"><ErrorMsg error={error} /><Link to="/articles">← Retour aux articles</Link></div>;
  if (!a) return <p className="container section muted">Chargement…</p>;

  return (
    <article className="container section article">
      <Link to="/articles" className="link">← Tous les articles</Link>
      <div className="tags"><JobTag job={a.job} /><TechTag tech={a.tech} />{a.status !== 'published' && <span className="tag">{STATUS[a.status]}</span>}</div>
      <h1>{a.title}</h1>
      <p className="meta">{a.author} · {fmtDate(a.publishedAt || a.createdAt)} · {a.readMinutes} min de lecture</p>
      <p className="lead">{a.summary}</p>
      <div className="article-body">{a.body}</div>
    </article>
  );
}
