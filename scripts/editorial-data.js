import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const editorialDirectory = new URL('../data/editorial/', import.meta.url);

async function readJson(path) {
  return JSON.parse(await readFile(new URL(path, editorialDirectory), 'utf8'));
}

export async function loadEditorialData() {
  let inputs;
  try {
    inputs = await Promise.all([
      readJson('politicians.json'),
      readJson('reverification/publication.json'),
      import(new URL('politicianEnhancements.js', editorialDirectory).href),
      import(new URL('changeLog.js', editorialDirectory).href),
    ]);
  } catch (error) {
    if (error.code !== 'ENOENT' && error.code !== 'ERR_MODULE_NOT_FOUND') throw error;
    throw new Error(`Lipsesc fișiere editoriale din ${fileURLToPath(editorialDirectory)}. Restaurați copia de lucru privată.`, { cause: error });
  }

  const [rawData, publicationReview, enhancements, { manualChangeEntries }] = inputs;
  const { holds } = publicationReview;
  if (publicationReview.schema_version !== 1 || !holds || typeof holds !== 'object' || Array.isArray(holds)) {
    throw new Error('Registrul editorial al profilurilor în așteptare are un format nevalid.');
  }

  return { rawData, editorial: { ...enhancements, manualChangeEntries, publicationReview }, publicationReview };
}
