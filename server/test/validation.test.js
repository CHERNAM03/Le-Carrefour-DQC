import assert from 'node:assert/strict';
import test from 'node:test';
import { articleInput, linkInput } from '../src/validation.js';

test('articleInput normalizes valid article fields', () => {
  assert.deepEqual(articleInput({
    title: '  Mon article  ',
    summary: '  Un résumé  ',
    body: '  Texte de l’article  ',
    job: 'data',
    tech: 'react',
  }), {
    title: 'Mon article',
    summary: 'Un résumé',
    body: '  Texte de l’article  ',
    job: 'data',
    tech: 'react',
  });
});

test('articleInput rejects missing required fields and unknown jobs', () => {
  assert.equal(articleInput({ title: 'Titre', summary: 'Résumé', body: 'Texte' }), null);
  assert.equal(articleInput({ title: 'Titre', summary: 'Résumé', body: 'Texte', job: 'unknown' }), null);
});

test('linkInput accepts HTTP(S) links and normalizes their URL', () => {
  assert.deepEqual(linkInput({
    title: '  Ressource  ',
    url: 'https://example.com/guide',
    comment: '  À lire  ',
    tech: 'node',
    job: 'test',
  }), {
    input: {
      title: 'Ressource',
      url: 'https://example.com/guide',
      comment: 'À lire',
      tech: 'node',
      job: 'test',
    },
  });
});

test('linkInput rejects unsafe protocols and incomplete metadata', () => {
  assert.deepEqual(linkInput({
    title: 'Lien',
    url: 'javascript:alert(1)',
    tech: 'node',
    job: 'data',
  }), { error: 'Lien invalide (http ou https).' });
  assert.deepEqual(linkInput({
    title: 'Lien',
    url: 'https://example.com',
    tech: 'unknown',
    job: 'data',
  }), { error: 'Titre, technologie et métier requis.' });
});
