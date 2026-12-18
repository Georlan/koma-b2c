import { localDisplayName } from '@koma-b2c/domain/consumer-profile';
import { readDiscovery, type Discovery } from '@koma-b2c/domain/discovery-state';

export type Preferences = {
  name: string;
  onboarded: boolean;
  dataSaver: boolean;
  staticBanners: boolean;
  clubCueOpened?: true;
  sound: boolean;
  followingOnly: boolean;
  preview: boolean;
  discovery: Discovery;
};

export function readPreferences(value: unknown): Preferences {
  const prefs: Partial<Preferences> = value && typeof value === 'object' ? value : {};
  return {
    name: localDisplayName(prefs.name),
    onboarded: prefs.onboarded === true,
    dataSaver: prefs.dataSaver === true,
    staticBanners: prefs.staticBanners === true,
    ...(prefs.clubCueOpened === true ? { clubCueOpened:true as const } : {}),
    sound: prefs.sound === true,
    followingOnly: prefs.followingOnly === true,
    preview: prefs.preview === true,
    discovery: readDiscovery(prefs.discovery),
  };
}
