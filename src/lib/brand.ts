export const APP_NAME = '¡Hola, Fernanda!';
export const DEFAULT_LEARNER_NAME = 'Fernanda';
// Storage identifiers are contracts with existing browsers and backups.
export const LEGACY_DATABASE_NAME = 'hola-diego';
export function learnerName(name?: string) {
  return !name || name === 'Diego' ? DEFAULT_LEARNER_NAME : name;
}
