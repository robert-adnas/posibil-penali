import { normalizeGeography } from '../src/utils/geography.js';
import { normalizePartyAffiliation } from '../src/utils/parties.js';

import { PROFILE_ALIASES } from '../src/utils/profileAliases.js';

const HOST_LABELS = {
  'agerpres.ro': 'AGERPRES',
  'cdep.ro': 'Camera Deputaților',
  'digi24.ro': 'Digi24',
  'dna.ro': 'DNA',
  'en.wikipedia.org': 'Wikipedia',
  'g4media.ro': 'G4Media',
  'hotnews.ro': 'HotNews',
  'integritate.eu': 'ANI',
  'mediafax.ro': 'Mediafax',
  'mpublic.ro': 'Ministerul Public',
  'old.integritate.eu': 'ANI',
  'portal.just.ro': 'portal.just',
  'politiaromana.ro': 'Poliția Română',
  'ro.wikipedia.org': 'Wikipedia',
  'romanialibera.ro': 'România Liberă',
  'romaniacurata.ro': 'România Curată',
  'senat.ro': 'Senatul României',
  'wikipedia.org': 'Wikipedia',
};

const OFFICIAL_HOSTS = [
  'ani.ro',
  'cdep.ro',
  'dna.ro',
  'gov.ro',
  'integritate.eu',
  'just.ro',
  'mai.gov.ro',
  'mpublic.ro',
  'old.integritate.eu',
  'politiaromana.ro',
  'pna.ro',
  'portal.just.ro',
  'scj.ro',
  'senat.ro',
];

const KIND_PRIORITY = {
  official: 0,
  profile: 1,
  press: 2,
};

function inferSourceKind(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host.endsWith('wikipedia.org')) return 'profile';
    if (OFFICIAL_HOSTS.some((candidate) => host === candidate || host.endsWith(`.${candidate}`))) {
      return 'official';
    }
  } catch {
    return 'press';
  }

  return 'press';
}

function inferSourceLabel(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (HOST_LABELS[host]) return HOST_LABELS[host];
    if (host.endsWith('wikipedia.org')) return 'Wikipedia';
    return host;
  } catch {
    return 'Sursă';
  }
}

function normalizeSource(source) {
  if (!source) return null;

  const raw = typeof source === 'string' ? { url: source } : source;
  if (!raw.url) return null;

  return {
    label: raw.label || inferSourceLabel(raw.url),
    kind: raw.kind || inferSourceKind(raw.url),
    url: raw.url,
    description: raw.description,
    source_type: raw.source_type,
    published_at: raw.published_at,
  };
}

function mergeSources(...sourceCollections) {
  const seen = new Set();
  const merged = [];

  sourceCollections
    .flatMap((collection) => {
      if (!collection) return [];
      return Array.isArray(collection) ? collection : [collection];
    })
    .map(normalizeSource)
    .filter(Boolean)
    .forEach((source) => {
      if (seen.has(source.url)) return;
      seen.add(source.url);
      merged.push(source);
    });

  return merged.sort((a, b) => {
    const kindDelta = (KIND_PRIORITY[a.kind] ?? 99) - (KIND_PRIORITY[b.kind] ?? 99);
    if (kindDelta !== 0) return kindDelta;
    return a.label.localeCompare(b.label, 'ro');
  });
}

function mergePolitician(basePolitician, override = {}) {
  const { replace_sources: replaceSources, ...safeOverride } = override;
  const merged = { ...basePolitician, ...safeOverride };
  if (replaceSources) {
    delete merged.source_url;
    delete merged.sources;
  }
  const sources = replaceSources
    ? mergeSources(safeOverride.source_url, safeOverride.sources)
    : mergeSources(basePolitician?.source_url, basePolitician?.sources, safeOverride.source_url, safeOverride.sources);

  if (sources.length > 0) {
    merged.sources = sources;
    merged.source_url = sources[0].url;
  }

  return merged;
}

function applyGeography(politician, countyOverrides) {
  const geography = normalizeGeography(politician, countyOverrides[politician.name]);
  if (!geography) return politician;

  return {
    ...politician,
    geography,
    // Keep the top-level county for backwards compatibility while the app
    // gradually migrates to politician.geography.county.
    county: geography.county,
  };
}

function buildChangeLog(baseData, politicians, manualChangeEntries) {
  const baseByName = new Map(baseData.politicians.map((politician) => [politician.name, politician]));
  const savedChanges = new Map(manualChangeEntries
    .filter((entry) => entry.replaces_derived)
    .map((entry) => [entry.politician, entry]));

  const derivedEntries = politicians.flatMap((politician) => {
    const savedChange = savedChanges.get(politician.name);
    if (savedChange) return [savedChange];
    if (!politician.verified_at) return [];

    const before = baseByName.get(politician.name);

    if (!before) {
      return [{
        date: politician.verified_at,
        politician: politician.name,
        kind: 'entry_added',
      }];
    }

    if (before.status !== politician.status) {
      return [{
        date: politician.verified_at,
        politician: politician.name,
        kind: 'status_change',
        status_from: before.status,
        status_to: politician.status,
        title: 'Statusul afișat în arhivă a fost actualizat',
      }];
    }

    return [];
  });

  return [...derivedEntries, ...manualChangeEntries.filter((entry) => !entry.replaces_derived)]
    .map((entry, index) => {
      const politician = politicians.find((candidate) => candidate.name === entry.politician);
      if (!politician) return null;

      return {
        id: entry.id || `${entry.date}:${entry.kind}:${politician.name}:${index}`,
        ...entry,
        source_url: entry.source_url || politician?.sources?.[0]?.url || politician?.source_url || null,
        politician,
      };
    })
    .filter(Boolean)
    .sort((left, right) => {
      const dateDelta = new Date(right.date).getTime() - new Date(left.date).getTime();
      if (dateDelta !== 0) return dateDelta;
      return left.politician.name.localeCompare(right.politician.name, 'ro');
    });
}

function getLatestArchiveDate(dates) {
  let latest = '';
  for (const date of dates) {
    if (typeof date !== 'string' || date <= latest || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;

    const parsed = new Date(date);
    if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date) {
      latest = date;
    }
  }
  return latest || undefined;
}

export function buildDataset(baseData, { editorial, includeUnpublished = false }) {
  const {
    excludedPoliticianNames,
    metadataOverrides,
    politicianAdditions,
    politicianOverrides,
    countyOverrides,
    manualChangeEntries,
    publicationReview,
  } = editorial;
  const isOnHold = (name) => Object.hasOwn(publicationReview.holds, name);
  const basePoliticians = baseData.politicians
    .filter((politician) => !excludedPoliticianNames.has(politician.name))
    .map((politician) => mergePolitician(politician, politicianOverrides[politician.name] || {}))
    .map((politician) => applyGeography(politician, countyOverrides))
    .map(normalizePartyAffiliation);

  const existingNames = new Set(basePoliticians.map((politician) => politician.name));
  const additions = politicianAdditions
    .filter(
      (politician) =>
        !existingNames.has(politician.name) && !excludedPoliticianNames.has(politician.name)
    )
    .map((politician) => mergePolitician(politician, politicianOverrides[politician.name] || {}))
    .map((politician) => applyGeography(politician, countyOverrides))
    .map(normalizePartyAffiliation);

  const allPoliticians = [...basePoliticians, ...additions];
  const publicPoliticians = allPoliticians.filter((politician) => !isOnHold(politician.name));
  const records = includeUnpublished ? allPoliticians : publicPoliticians;
  const byName = new Map(records.map(person => [person.name, person]));
  for (const [alias, name] of PROFILE_ALIASES) {
    const duplicate = byName.get(alias);
    const canonical = byName.get(name);
    if (duplicate && canonical) {
      canonical.sources = mergeSources(canonical.sources, duplicate.sources);
    }
  }
  const politicians = records.filter(person => !PROFILE_ALIASES.has(person.name));
  const changeLog = buildChangeLog(baseData, records, manualChangeEntries)
    .map(entry => ({
      ...entry,
      politician: byName.get(PROFILE_ALIASES.get(entry.politician.name)) || entry.politician,
    }))
    .filter(entry => !PROFILE_ALIASES.has(entry.politician.name));
  const lastUpdated = getLatestArchiveDate([
    baseData.metadata?.last_updated,
    metadataOverrides.last_updated,
    ...publicPoliticians.map((politician) => politician.verified_at),
    ...changeLog
      .filter((entry) => !isOnHold(entry.politician.name))
      .map((entry) => entry.date),
  ]);

  return {
    metadata: {
      ...baseData.metadata,
      ...metadataOverrides,
      last_updated: lastUpdated,
    },
    politicians,
    changeLog,
  };
}
