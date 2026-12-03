export const JOBS = ['data', 'test', 'cyber'];
const TECHS = ['react', 'node', 'express'];
const str = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export function articleInput(body = {}) {
  const title = str(body.title, 160);
  const summary = str(body.summary, 400);
  const text = typeof body.body === 'string' ? body.body.slice(0, 50000) : '';
  const job = JOBS.includes(body.job) ? body.job : null;
  const tech = TECHS.includes(body.tech) ? body.tech : null;
  if (!title || !summary || !text.trim() || !job) return null;
  return { title, summary, body: text, job, tech };
}

export function linkInput(body = {}) {
  const title = str(body.title, 160);
  const comment = str(body.comment, 400);
  const tech = TECHS.includes(body.tech) ? body.tech : null;
  const job = JOBS.includes(body.job) ? body.job : null;
  let url;
  try {
    const parsedUrl = new URL(str(body.url, 500));
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) throw new Error();
    url = parsedUrl.toString();
  } catch {
    return { error: 'Lien invalide (http ou https).' };
  }
  if (!title || !tech || !job) return { error: 'Titre, technologie et métier requis.' };
  return { input: { title, url, comment, tech, job } };
}
