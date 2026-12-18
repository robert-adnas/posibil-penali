import published from './public-dataset.json' with { type: 'json' };

export const { metadata, politicians, profileEvidence } = published;
const politiciansByName = new Map(politicians.map(person => [person.name, person]));

export const changeLog = published.changeLog.map(({ politician, ...entry }) => ({
  ...entry,
  politician: politiciansByName.get(politician),
}));
