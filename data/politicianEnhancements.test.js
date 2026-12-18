import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDataset } from './buildDataset.js';
import publicData from './public-dataset.json' with { type: 'json' };

const emptyEditorial = {
  excludedPoliticianNames: new Set(),
  metadataOverrides: {},
  politicianAdditions: [],
  politicianOverrides: {},
  countyOverrides: {},
  manualChangeEntries: [],
  publicationReview: { holds: {} },
};

test('does not link the Parava candidate Ichim Ion to DNA record 4487 by name alone', () => {
  const disputedMatches = publicData.politicians.filter((politician) => (
    politician.name === 'Ichim Ion'
    && politician.position?.includes('Parava')
    && politician.sources?.some((source) => source.url.includes('id=4487'))
  ));

  assert.deepEqual(disputedMatches, []);
});

test('archive date advances after a public verification and preserves a newer publication date', () => {
  const politicians = [
    { name: 'Public verification fixture', verified_at: '2090-02-01' },
    { name: 'Invalid verification fixture', verified_at: '2091-02-29' },
  ];

  assert.equal(buildDataset({
    metadata: { last_updated: '2090-01-01' },
    politicians,
  }, { editorial: emptyEditorial }).metadata.last_updated, '2090-02-01');

  assert.equal(buildDataset({
    metadata: { last_updated: '2090-03-01' },
    politicians,
  }, { editorial: emptyEditorial }).metadata.last_updated, '2090-03-01');
});

test('a hold excludes the profile and its changes from publication', () => {
  const rawData = { politicians: [{ name: 'Public fixture' }, { name: 'Held fixture' }] };
  const editorial = {
    ...emptyEditorial,
    manualChangeEntries: [{ politician: 'Held fixture', date: '2090-01-02', kind: 'entry_added' }],
    publicationReview: { holds: { 'Held fixture': {} } },
  };
  const publicDataset = buildDataset(rawData, { editorial });
  const editorialDataset = buildDataset(rawData, { editorial, includeUnpublished: true });

  assert.deepEqual(publicDataset.politicians.map(person => person.name), ['Public fixture']);
  assert.deepEqual(publicDataset.changeLog, []);
  assert.equal(editorialDataset.politicians.length, 2);
  assert.equal(editorialDataset.changeLog[0].politician.name, 'Held fixture');
});
