import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { ArticleCard, JobTag, TechTag } from '../components.jsx';

const PILLARS = [
  { job: 'data', title: 'Data analysts', text: "Méthodes d'analyse, visualisation, qualité des données et retours sur les outils du quotidien." },
  { job: 'test', title: 'Testeurs logiciels', text: 'Stratégies de test, automatisation, bugs mémorables et bonnes pratiques de recette.' },
  { job: 'cyber', title: 'Ingénieurs cybersécurité', text: "Sécurité des applications web, durcissement d'API, gestion des vulnérabilités." },
];

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [links, setLinks] = useState([]);

  useEffect(() => {
    api('/articles').then((d) => setArticles(d.articles.slice(0, 3))).catch(() => {});
    api('/links').then((d) => setLinks(d.links.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <>
      <section className="container hero">
        <div className="hero-text">
          <span className="badge">Association de professionnels du numérique</span>
          <h1>Analyser, tester, sécuriser : on apprend mieux ensemble.</h1>
          <p className="lead">
            Un espace où data analysts, testeurs logiciels et ingénieurs cybersécurité partagent leurs retours
            d'expérience, publient des articles et suivent l'actualité de React, Node.js et Express.
          </p>
          <div className="row">
            <Link to="/rejoindre" className="btn btn-primary btn-lg">Rejoindre l'association</Link>
            <Link to="/articles" className="btn btn-outline btn-lg">Lire les articles</Link>
          </div>
        </div>
        <div className="hero-panel">
          <div className="row between"><strong>Veille de la semaine</strong></div>
          {links.length === 0 && <p className="panel-muted">Les liens partagés par les membres apparaîtront ici.</p>}
          {links.map((l) => (
            <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className="panel-item">
              <TechTag tech={l.tech} />
              <span>{l.title}</span>
              <span className="panel-muted">Partagé par {l.author}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="container section">
        <h2>Trois métiers, une communauté</h2>
        <p className="lead narrow">Chaque métier a son regard sur la qualité et la fiabilité d'une application. Ici, on croise les points de vue.</p>
        <div className="grid">
          {PILLARS.map((p) => (
            <div key={p.job} className="card">
              <JobTag job={p.job} />
              <h3>{p.title}</h3>
              <p className="muted">{p.text}</p>
              <Link to={`/articles?job=${p.job}`} className="link">Voir les articles →</Link>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="row between wrap">
          <h2>Dernières publications</h2>
          <Link to="/articles" className="link">Tous les articles →</Link>
        </div>
        {articles.length === 0 ? (
          <p className="muted">Aucun article publié pour le moment.</p>
        ) : (
          <div className="grid">{articles.map((a) => <ArticleCard key={a.id} a={a} />)}</div>
        )}
      </section>

      <section className="container section">
        <div className="cta">
          <div>
            <h2>Prêt à partager ce que vous savez ?</h2>
            <p>L'adhésion donne accès à l'espace membres, à la publication d'articles et au fil de veille.</p>
          </div>
          <Link to="/rejoindre" className="btn btn-light btn-lg">Rejoindre l'association</Link>
        </div>
      </section>
    </>
  );
}
