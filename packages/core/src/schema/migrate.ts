import { DOCUMENT_VERSION } from './document';

type Json = Record<string, unknown>;

/** Each entry turns a document of that version into the next one. */
const STEPS: Record<number, (document: Json) => Json> = {
  // Version 2 only added optional settings.
  1: (document) => ({ ...document, schemaVersion: 2 }),
};

/** Brings a saved or shared document up to date. Anything it does not recognize is returned as is. */
export function migrateDocument(data: unknown): unknown {
  let document = data;
  while (isJson(document) && typeof document.schemaVersion === 'number') {
    const step = STEPS[document.schemaVersion];
    if (document.schemaVersion >= DOCUMENT_VERSION || !step) break;
    document = step(document);
  }
  return document;
}

function isJson(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
