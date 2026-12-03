import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const file = process.env.DB_FILE || path.join(dir, 'db.json');

const empty = { users: [], articles: [], links: [] };

function load() {
  try {
    return { ...empty, ...JSON.parse(fs.readFileSync(file, 'utf8')) };
  } catch {
    return structuredClone(empty);
  }
}

let data = load();

function save() {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, file);
}

export const db = {
  get users() { return data.users; },
  get articles() { return data.articles; },
  get links() { return data.links; },
  save,
  id: () => crypto.randomUUID(),
};
