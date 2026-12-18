import { STATUS_LABELS } from './constants.js';

export function getProfileDescription(politician) {
  const status = STATUS_LABELS[politician.status] || politician.status;
  const context = [politician.position, politician.party].filter(Boolean).join(', ');
  return [`${politician.name} — ${status}.`, context && `${context}.`, politician.crime]
    .filter(Boolean)
    .join(' ');
}
