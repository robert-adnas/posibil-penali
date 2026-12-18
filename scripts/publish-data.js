import { randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import process from 'node:process';
import { buildDataset } from '../data/buildDataset.js';
import { nameToSlug } from '../src/utils/slug.js';
import { editorialDirectory, loadEditorialData } from './editorial-data.js';

const checkIfEditorial = process.argv.includes('--check-if-editorial');
if (checkIfEditorial && !existsSync(editorialDirectory)) process.exit(0);

const publicFile = new URL('../data/public-dataset.json', import.meta.url);
const profileFields = [
  'name', 'party', 'party_label', 'party_context', 'position', 'position_type', 'crime',
  'sentence', 'sentence_years', 'conviction_year', 'status', 'verified_at', 'county',
  'execution_type', 'prejudiciu_eur', 'prejudiciu_text', 'role_at_time', 'disqualifications',
  'case_name',
];
const sourceFields = ['label', 'kind', 'url', 'source_type', 'published_at'];
const evidenceIndexFields = [
  'verifiedAt', 'reviewedAt', 'status', 'decisionNumber', 'date', 'sourceUrl', 'referralDate',
  'confirmsStatus',
];

function selectFields(record, fields) {
  return Object.fromEntries(fields.filter(key => Object.hasOwn(record, key)).map(key => [key, record[key]]));
}

function createNonPublicRefCheck(names) {
  const slugs = [...new Set(names.map(nameToSlug).filter(Boolean))];
  if (!slugs.length) return () => false;
  const matcher = new RegExp(`(?:^|-)(?:${slugs.join('|')})(?=-|$)`);
  return (value) => {
    if (typeof value !== 'string') return false;
    let text = value;
    try {
      text = decodeURIComponent(value);
    } catch {
      // Check the original text if it contains a literal percent sign.
    }
    return matcher.test(nameToSlug(text));
  };
}

function publishProfile(person, referencesNonPublicName) {
  const profile = selectFields(person, profileFields);
  const sources = person.sources
    ?.filter(source => !referencesNonPublicName(source.url))
    .map(source => ({
      ...selectFields(source, sourceFields),
      description: referencesNonPublicName(source.description) ? undefined : source.description,
    }));

  if (person.sources?.some(source => source.kind === 'official') && !sources.some(source => source.kind === 'official')) {
    throw new Error('Publicarea ar lăsa un profil fără sursă oficială. Verificați sursele în copia editorială.');
  }
  if (sources) {
    profile.sources = sources;
    profile.source_url = sources[0]?.url;
  }
  if (!referencesNonPublicName(person.details)) profile.details = person.details;
  if (!referencesNonPublicName(person.note)) profile.note = person.note;
  if (person.geography) {
    profile.geography = selectFields(person.geography, ['county', 'basis', 'locality']);
    if (!referencesNonPublicName(person.geography.note)) profile.geography.note = person.geography.note;
  }
  if (person.institutions) {
    profile.institutions = person.institutions.map(item => selectFields(item, ['name', 'role']));
  }
  if (person.timeline) {
    profile.timeline = person.timeline.map(item => selectFields(item, ['date', 'label', 'note', 'event']));
  }
  return profile;
}

function publishCuratedEvidence(record) {
  return {
    ...selectFields(record, ['status', 'verifiedAt', 'reviewedAt']),
    statusSource: record.statusSource ? selectFields(record.statusSource, ['url', 'label']) : record.statusSource,
    chronologies: record.chronologies.map(chronology => ({
      title: chronology.title,
      events: chronology.events.map(event => ({
        ...selectFields(event, ['date', 'label', 'note']),
        source: event.source ? selectFields(event.source, ['url', 'label']) : event.source,
      })),
    })),
  };
}

function checkPublicReferences(value, referencesNonPublicName) {
  if (typeof value === 'string') return !referencesNonPublicName(value);
  if (Array.isArray(value)) return value.every(item => checkPublicReferences(item, referencesNonPublicName));
  if (!value || typeof value !== 'object') return true;
  return Object.entries(value).every(([key, item]) =>
    !referencesNonPublicName(key) && checkPublicReferences(item, referencesNonPublicName)
  );
}

const [
  { rawData, editorial, publicationReview },
  { evidenceReviewDate, profileEvidence },
  { additionalProfileEvidence },
  { multipleProfileEvidence },
  index,
] = await Promise.all([
  loadEditorialData(),
  import(new URL('profileEvidence.js', editorialDirectory).href),
  import(new URL('profileEvidenceManual.js', editorialDirectory).href),
  import(new URL('profileEvidenceMultiple.js', editorialDirectory).href),
  readFile(new URL('profileEvidenceIndex.json', editorialDirectory), 'utf8').then(JSON.parse),
]);

const referencesNonPublicName = createNonPublicRefCheck([
  ...Object.keys(publicationReview.holds),
  ...editorial.excludedPoliticianNames,
]);
const { metadata, politicians, changeLog } = buildDataset(rawData, { editorial });
const publicProfiles = politicians.map(person => publishProfile(person, referencesNonPublicName));
const publicProfilesByName = new Map(publicProfiles.map(person => [person.name, person]));
const curated = { ...profileEvidence, ...additionalProfileEvidence, ...multipleProfileEvidence };
const published = {
  metadata: selectFields(metadata, ['description', 'sources', 'last_updated', 'notes']),
  politicians: publicProfiles,
  changeLog: changeLog.map(({ politician, source_url: source, ...entry }) => ({
    ...selectFields(entry, ['id', 'date', 'kind', 'title', 'summary', 'status_from', 'status_to']),
    politician: politician.name,
    source_url: referencesNonPublicName(source) ? publicProfilesByName.get(politician.name).source_url : source,
  })),
  profileEvidence: {
    evidenceReviewDate,
    curatedEvidence: Object.fromEntries(Object.entries(curated)
      .filter(([name]) => publicProfilesByName.has(name))
      .map(([name, record]) => [name, publishCuratedEvidence(record)])),
    evidenceIndex: Object.fromEntries(Object.entries(index)
      .filter(([name]) => publicProfilesByName.has(name))
      .map(([name, record]) => [name, selectFields(record, evidenceIndexFields)])),
  },
};

for (const [section, contents] of Object.entries(published)) {
  if (!checkPublicReferences(contents, referencesNonPublicName)) {
    throw new Error(`Secțiunea ${section} conține o referință nepublicabilă. Revizuiți copia editorială înainte de publicare.`);
  }
}

const serialized = `${JSON.stringify(published, null, 2)}\n`;
if (checkIfEditorial || process.argv.includes('--check')) {
  const existing = await readFile(publicFile, 'utf8');
  if (existing.replace(/\r\n/g, '\n') !== serialized) {
    throw new Error('Datele publice sunt neactualizate. Regenerați-le cu npm run publish-data.');
  }
} else {
  const temporary = new URL(`./.publish-data-${randomUUID()}.tmp`, publicFile);
  try {
    await writeFile(temporary, serialized, { flag: 'wx' });
    await rename(temporary, publicFile);
  } finally {
    await rm(temporary, { force: true });
  }
}
console.log(`${publicProfiles.length} profiluri publicabile verificate.`);
