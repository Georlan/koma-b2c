import { readDemoPaymentCards, type DemoPaymentCardId } from '@koma-b2c/domain/prototype-payment-methods';
import { localDisplayName } from '@koma-b2c/domain/consumer-profile';
import { readDiscovery, type Discovery } from '@koma-b2c/domain/discovery-state';

export type Preferences = {
  name: string;
  demoPaymentCards: DemoPaymentCardId[];
  onboarded: boolean;
  dataSaver: boolean;
  staticBanners: boolean;
  clubCueRevision?: number;
  sound: boolean;
  followingOnly: boolean;
  preview: boolean;
  discovery: Discovery;
};

export function readPreferences(value: unknown): Preferences {
  const prefs: Partial<Preferences> = value && typeof value === 'object' ? value : {};
  return {
    name: localDisplayName(prefs.name),
    demoPaymentCards: readDemoPaymentCards(prefs.demoPaymentCards),
    onboarded: prefs.onboarded === true,
    dataSaver: prefs.dataSaver === true,
    staticBanners: prefs.staticBanners === true,
    ...(typeof prefs.clubCueRevision === 'number' && Number.isSafeInteger(prefs.clubCueRevision) && prefs.clubCueRevision > 0 ? {clubCueRevision:prefs.clubCueRevision}:{}),
    sound: prefs.sound === true,
    followingOnly: prefs.followingOnly === true,
    preview: prefs.preview === true,
    discovery: readDiscovery(prefs.discovery),
  };
}
