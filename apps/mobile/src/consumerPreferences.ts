import { guideStore } from '@koma-b2c/domain/renaissance-catalog';
import { renaissanceQA } from './renaissance/gate';
import type { Preferences } from './renaissance/preferences';
import { File, Paths } from 'expo-file-system';
import { getJournalStore, readJournal, type JournalState } from '@koma-b2c/domain/prototype-journal';
import { DELIVERY_CITIES, readHomePersonal, type HomePersonal } from '@koma-b2c/domain/prototype-home-personal';

export const LOCAL_CITIES = [...DELIVERY_CITIES, 'Todas as cidades'] as const;
export type LocalCity = (typeof LOCAL_CITIES)[number];

interface ConsumerPreferences {
  revision: number;
  city: LocalCity;
  savedIds: string[];
  journal: JournalState;
  homePersonal?: HomePersonal;
  preferences?: Preferences;
  history?: unknown;
}

export const VISITOR = 'visitor';

export function profileScope(alias: string) {
  const value = alias.normalize('NFKC').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_-]{2,23}$/.test(value)) return null;
  return 'profile-' + value;
}

function preferenceFile(slot: number, profile: string) {
  if (!/^(visitor|profile-[a-z0-9][a-z0-9_-]{2,23})$/.test(profile)) throw new Error('Invalid QA profile');
  const scope = renaissanceQA ? 'renaissance-qa-v1-' + profile : 'consumer-v1';
  return new File(Paths.document, `komi-${scope}-${slot}.json`);
}

function readSlot(slot: number, profile: string): ConsumerPreferences | null {
  try {
    const file = preferenceFile(slot, profile);
    if (!file.exists) return null;
    const value = JSON.parse(file.textSync());
    if (!value || !Number.isSafeInteger(value.revision) || value.revision < 1 ||
      !LOCAL_CITIES.includes(value.city) || !Array.isArray(value.savedIds) || !value.journal) return null;
    return {
      revision: value.revision,
      ...(renaissanceQA && Array.isArray(value.history) ? { history: value.history } : {}),
      city: value.city,
      savedIds: [...new Set<string>(value.savedIds.filter((id: unknown): id is string =>
        typeof id === 'string' && Boolean(renaissanceQA ? guideStore(id) : getJournalStore(id))))],
      journal: renaissanceQA
        ? (require('@koma-b2c/domain/identity-engine') as typeof import('@koma-b2c/domain/identity-engine')).readIdentity(value.journal)
        : readJournal(value.journal),
      preferences: renaissanceQA
        ? (require('./renaissance/preferences') as typeof import('./renaissance/preferences')).readPreferences(value.preferences)
        : undefined,
      homePersonal: readHomePersonal(value.homePersonal),
    };
  } catch {
    return null;
  }
}

export function restoreConsumerPreferences(profile = VISITOR) {
  const first = readSlot(0, profile);
  const second = readSlot(1, profile);
  return (first?.revision ?? 0) >= (second?.revision ?? 0) ? first : second;
}

export function saveConsumerPreferences(value: ConsumerPreferences, profile = VISITOR) {
  try {
    // Preserve the previous valid snapshot if the current write is interrupted.
    const file = preferenceFile(value.revision % 2, profile);
    const fresh = !file.exists;
    if (fresh) file.create();
    try {
      file.write(JSON.stringify(value));
      return true;
    } catch {
      // Release only an empty slot created by this failed first write. An existing alias is never disposable.
      if (renaissanceQA && fresh && profile !== VISITOR && value.revision === 1 && file.textSync() === '') file.delete();
      return false;
    }
  } catch {
    return false;
  }
}

function campaignRotationFile() {
  return new File(Paths.document, 'komi-campaign-rotation-v1.txt');
}

export function restoreCampaignRotation(): boolean {
  try {
    const file = campaignRotationFile();
    return !file.exists || file.textSync() !== 'off';
  } catch {
    return true;
  }
}

export function saveCampaignRotation(enabled: boolean) {
  try {
    const file = campaignRotationFile();
    if (!file.exists) file.create();
    file.write(enabled ? 'on' : 'off');
  } catch {
    // If storage is unavailable, the preference still applies until restart.
  }
}

// Both rotating snapshots belong to this QA scope only.
export function createRenaissanceProfile(profile: string, journal: JournalState, preferences: Preferences) {
  if (!renaissanceQA || profile === VISITOR) return false;
  try {
    // Never overwrite another profile, including one whose latest snapshot is unreadable.
    if (preferenceFile(0, profile).exists || preferenceFile(1, profile).exists) return false;
    return saveConsumerPreferences({ revision: 1, city: LOCAL_CITIES[0], savedIds: [], journal, preferences }, profile);
  } catch { return false; }
}

export function eraseRenaissancePreferences(profile: string) {
  if (!renaissanceQA) return false;
  try {
    for (const slot of [0, 1]) {
      const file = preferenceFile(slot, profile);
      if (file.exists) file.delete();
    }
    return true;
  } catch { return false; }
}
