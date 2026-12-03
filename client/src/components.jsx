import { Link } from 'react-router-dom';
import { JOBS, TECHS, fmtDate } from './api.js';

export const JobTag = ({ job }) => <span className={`tag tag-${job}`}>{JOBS[job]}</span>;
export const TechTag = ({ tech }) => (tech ? <span className="tag tag-tech">{TECHS[tech]}</span> : null);

export function ArticleCard({ a }) {
  return (
    <Link to={`/articles/${a.id}`} className="card card-link">
      <div className="tags"><JobTag job={a.job} /><TechTag tech={a.tech} /></div>
      <h3>{a.title}</h3>
      <p className="muted">{a.summary}</p>
      <span className="meta">{a.author} · {fmtDate(a.publishedAt || a.createdAt)} · {a.readMinutes} min</span>
    </Link>
  );
}

export function Filters({ job, tech, onJob, onTech }) {
  return (
    <div className="filters">
      <div className="chips" role="group" aria-label="Filtrer par métier">
        <button className={`chip ${!job ? 'on' : ''}`} onClick={() => onJob('')} aria-pressed={!job}>Tous</button>
        {Object.entries(JOBS).map(([k, v]) => (
          <button key={k} className={`chip ${job === k ? 'on' : ''}`} onClick={() => onJob(k)} aria-pressed={job === k}>{v}</button>
        ))}
      </div>
      <div className="chips" role="group" aria-label="Filtrer par technologie">
        {Object.entries(TECHS).map(([k, v]) => (
          <button key={k} className={`chip chip-sm ${tech === k ? 'on' : ''}`} onClick={() => onTech(tech === k ? '' : k)} aria-pressed={tech === k}>{v}</button>
        ))}
      </div>
    </div>
  );
}

export function ErrorMsg({ error }) {
  return error ? <p role="alert" className="error">{error}</p> : null;
}
