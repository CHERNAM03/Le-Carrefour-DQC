import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from './db.js';

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const isProd = process.env.NODE_ENV === 'production';

if (isProd && !process.env.JWT_SECRET) {
  console.error('JWT_SECRET est obligatoire en production.');
  process.exit(1);
}
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const JOBS = ['data', 'test', 'cyber'];
const TECHS = ['react', 'node', 'express'];

const app = express();
app.use(helmet());
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json({ limit: '200kb' }));

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });

// ---------- helpers ----------
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const publicUser = (u) => ({ id: u.id, name: u.name, job: u.job, role: u.role });
const authorName = (id) => db.users.find((u) => u.id === id)?.name || 'Ancien membre';
const sign = (u) => jwt.sign({ sub: u.id }, JWT_SECRET, { expiresIn: '7d' });

function auth(required = true) {
  return (req, res, next) => {
    const h = req.headers.authorization || '';
    const token = h.startsWith('Bearer ') ? h.slice(7) : null;
    if (token) {
      try {
        const { sub } = jwt.verify(token, JWT_SECRET);
        const user = db.users.find((u) => u.id === sub);
        if (user) req.user = user;
      } catch { /* token invalide */ }
    }
    if (required && !req.user) return res.status(401).json({ error: 'Connexion requise.' });
    next();
  };
}
const isEditor = (u) => u && (u.role === 'editor' || u.role === 'admin');
const requireEditor = (req, res, next) =>
  isEditor(req.user) ? next() : res.status(403).json({ error: 'Réservé à la relecture.' });

const articleOut = (a) => ({
  id: a.id, title: a.title, summary: a.summary, body: a.body, job: a.job, tech: a.tech,
  status: a.status, author: authorName(a.authorId), authorId: a.authorId,
  createdAt: a.createdAt, publishedAt: a.publishedAt || null,
  readMinutes: Math.max(1, Math.round(a.body.split(/\s+/).length / 200)),
});

// ---------- auth ----------
app.post('/api/auth/register', authLimiter, (req, res) => {
  const name = str(req.body.name, 80);
  const email = str(req.body.email, 120).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const job = JOBS.includes(req.body.job) ? req.body.job : 'data';
  if (!name) return res.status(400).json({ error: 'Nom requis.' });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return res.status(400).json({ error: 'E-mail invalide.' });
  if (password.length < 10 || password.length > 200)
    return res.status(400).json({ error: 'Mot de passe : 10 caractères minimum.' });
  if (db.users.some((u) => u.email === email)) return res.status(409).json({ error: 'Compte déjà existant.' });

  const user = {
    id: db.id(), name, email, job,
    // le tout premier compte devient administrateur
    role: db.users.length === 0 ? 'admin' : 'member',
    passwordHash: bcrypt.hashSync(password, 12),
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  db.save();
  res.status(201).json({ token: sign(user), user: publicUser(user) });
});

app.post('/api/auth/login', authLimiter, (req, res) => {
  const email = str(req.body.email, 120).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  const user = db.users.find((u) => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.passwordHash))
    return res.status(401).json({ error: 'Identifiants incorrects.' });
  res.json({ token: sign(user), user: publicUser(user) });
});

app.get('/api/me', auth(), (req, res) => res.json({ user: publicUser(req.user) }));

// ---------- articles ----------
function articleInput(body) {
  const title = str(body.title, 160);
  const summary = str(body.summary, 400);
  const text = typeof body.body === 'string' ? body.body.slice(0, 50000) : '';
  const job = JOBS.includes(body.job) ? body.job : null;
  const tech = TECHS.includes(body.tech) ? body.tech : null;
  if (!title || !summary || !text.trim() || !job) return null;
  return { title, summary, body: text, job, tech };
}

app.get('/api/articles', auth(false), (req, res) => {
  const { job, tech } = req.query;
  const list = db.articles
    .filter((a) => a.status === 'published')
    .filter((a) => !job || a.job === job)
    .filter((a) => !tech || a.tech === tech)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .map(articleOut);
  res.json({ articles: list });
});

app.get('/api/articles/mine', auth(), (req, res) => {
  const list = db.articles
    .filter((a) => a.authorId === req.user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(articleOut);
  res.json({ articles: list });
});

app.get('/api/articles/review', auth(), requireEditor, (req, res) => {
  res.json({ articles: db.articles.filter((a) => a.status === 'review').map(articleOut) });
});

app.get('/api/articles/:id', auth(false), (req, res) => {
  const a = db.articles.find((x) => x.id === req.params.id);
  const canSee = a && (a.status === 'published' || (req.user && (a.authorId === req.user.id || isEditor(req.user))));
  if (!canSee) return res.status(404).json({ error: 'Article introuvable.' });
  res.json({ article: articleOut(a) });
});

app.post('/api/articles', auth(), (req, res) => {
  const input = articleInput(req.body);
  if (!input) return res.status(400).json({ error: 'Titre, résumé, texte et métier sont requis.' });
  const a = { id: db.id(), authorId: req.user.id, status: 'draft', createdAt: new Date().toISOString(), ...input };
  db.articles.push(a);
  db.save();
  res.status(201).json({ article: articleOut(a) });
});

app.put('/api/articles/:id', auth(), (req, res) => {
  const a = db.articles.find((x) => x.id === req.params.id);
  if (!a || a.authorId !== req.user.id) return res.status(404).json({ error: 'Article introuvable.' });
  const input = articleInput(req.body);
  if (!input) return res.status(400).json({ error: 'Titre, résumé, texte et métier sont requis.' });
  Object.assign(a, input);
  if (a.status === 'published') { a.status = 'review'; a.publishedAt = null; } // une modification repasse en relecture
  db.save();
  res.json({ article: articleOut(a) });
});

app.post('/api/articles/:id/submit', auth(), (req, res) => {
  const a = db.articles.find((x) => x.id === req.params.id);
  if (!a || a.authorId !== req.user.id) return res.status(404).json({ error: 'Article introuvable.' });
  if (a.status !== 'draft') return res.status(409).json({ error: 'Seul un brouillon peut être soumis.' });
  a.status = 'review';
  db.save();
  res.json({ article: articleOut(a) });
});

app.post('/api/articles/:id/publish', auth(), requireEditor, (req, res) => {
  const a = db.articles.find((x) => x.id === req.params.id);
  if (!a || a.status !== 'review') return res.status(404).json({ error: 'Aucun article en relecture avec cet identifiant.' });
  a.status = 'published';
  a.publishedAt = new Date().toISOString();
  db.save();
  res.json({ article: articleOut(a) });
});

app.post('/api/articles/:id/reject', auth(), requireEditor, (req, res) => {
  const a = db.articles.find((x) => x.id === req.params.id);
  if (!a || a.status !== 'review') return res.status(404).json({ error: 'Aucun article en relecture avec cet identifiant.' });
  a.status = 'draft';
  db.save();
  res.json({ article: articleOut(a) });
});

app.delete('/api/articles/:id', auth(), (req, res) => {
  const i = db.articles.findIndex((x) => x.id === req.params.id);
  const a = db.articles[i];
  if (!a || (a.authorId !== req.user.id && req.user.role !== 'admin'))
    return res.status(404).json({ error: 'Article introuvable.' });
  db.articles.splice(i, 1);
  db.save();
  res.status(204).end();
});

// ---------- veille ----------
const linkOut = (l) => ({
  id: l.id, title: l.title, url: l.url, comment: l.comment, tech: l.tech, job: l.job,
  author: authorName(l.authorId), authorId: l.authorId, createdAt: l.createdAt,
});

app.get('/api/links', (req, res) => {
  const { job, tech } = req.query;
  const list = db.links
    .filter((l) => !job || l.job === job)
    .filter((l) => !tech || l.tech === tech)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(linkOut);
  res.json({ links: list });
});

app.post('/api/links', auth(), (req, res) => {
  const title = str(req.body.title, 160);
  const comment = str(req.body.comment, 400);
  const tech = TECHS.includes(req.body.tech) ? req.body.tech : null;
  const job = JOBS.includes(req.body.job) ? req.body.job : null;
  let url;
  try {
    const u = new URL(str(req.body.url, 500));
    if (!['http:', 'https:'].includes(u.protocol)) throw new Error();
    url = u.toString();
  } catch {
    return res.status(400).json({ error: 'Lien invalide (http ou https).' });
  }
  if (!title || !tech || !job) return res.status(400).json({ error: 'Titre, technologie et métier requis.' });
  const l = { id: db.id(), authorId: req.user.id, title, url, comment, tech, job, createdAt: new Date().toISOString() };
  db.links.push(l);
  db.save();
  res.status(201).json({ link: linkOut(l) });
});

app.delete('/api/links/:id', auth(), (req, res) => {
  const i = db.links.findIndex((x) => x.id === req.params.id);
  const l = db.links[i];
  if (!l || (l.authorId !== req.user.id && req.user.role !== 'admin'))
    return res.status(404).json({ error: 'Lien introuvable.' });
  db.links.splice(i, 1);
  db.save();
  res.status(204).end();
});

// ---------- administration ----------
const requireAdmin = (req, res, next) =>
  req.user.role === 'admin' ? next() : res.status(403).json({ error: 'Réservé aux administrateurs.' });

app.get('/api/admin/users', auth(), requireAdmin, (req, res) => {
  const users = db.users.map((u) => ({
    id: u.id, name: u.name, email: u.email, job: u.job, role: u.role, createdAt: u.createdAt,
  }));
  res.json({ users });
});

app.put('/api/admin/users/:id/role', auth(), requireAdmin, (req, res) => {
  const role = req.body.role;
  if (!['member', 'editor', 'admin'].includes(role)) return res.status(400).json({ error: 'Rôle invalide.' });
  const target = db.users.find((u) => u.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Membre introuvable.' });
  if (target.role === 'admin' && role !== 'admin' && db.users.filter((u) => u.role === 'admin').length === 1)
    return res.status(409).json({ error: 'Il doit rester au moins un administrateur.' });
  target.role = role;
  db.save();
  res.json({ user: { id: target.id, name: target.name, email: target.email, job: target.job, role: target.role } });
});

// ---------- erreurs ----------
app.use('/api', (req, res) => res.status(404).json({ error: 'Route inconnue.' }));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON invalide.' });
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur.' });
});

app.listen(PORT, () => console.log(`API UsineData sur http://localhost:${PORT}`));
