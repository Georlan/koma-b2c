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
}

function preferenceFile(slot: number) {
  return new File(Paths.document, `komi-consumer-v1-${slot}.json`);
}

function readSlot(slot: number): ConsumerPreferences | null {
  try {
    const file = preferenceFile(slot);
    if (!file.exists) return null;
    const value = JSON.parse(file.textSync());
    if (!value || !Number.isSafeInteger(value.revision) || value.revision < 1 ||
      !LOCAL_CITIES.includes(value.city) || !Array.isArray(value.savedIds) || !value.journal) return null;
    return {
      revision: value.revision,
      city: value.city,
      savedIds: [...new Set<string>(value.savedIds.filter((id: unknown): id is string =>
        typeof id === 'string' && Boolean(getJournalStore(id))))],
      journal: readJournal(value.journal),
      homePersonal: readHomePersonal(value.homePersonal),
    };
  } catch {
    return null;
  }
}

export function restoreConsumerPreferences() {
  const first = readSlot(0);
  const second = readSlot(1);
  return (first?.revision ?? 0) >= (second?.revision ?? 0) ? first : second;
}

export function saveConsumerPreferences(value: ConsumerPreferences) {
  try {
    // Preserve the previous valid snapshot if the current write is interrupted.
    const file = preferenceFile(value.revision % 2);
    if (!file.exists) file.create();
    file.write(JSON.stringify(value));
    return true;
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
