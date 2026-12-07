import { WebsiteSettings } from '../models/WebsiteSettings';

const SINGLETON_KEY = 'ranive_global_settings';

export async function getOrCreateSettings() {
  let settings = await WebsiteSettings.findOne({ singletonKey: SINGLETON_KEY }).lean();
  if (!settings) {
    await WebsiteSettings.create({ singletonKey: SINGLETON_KEY });
    settings = await WebsiteSettings.findOne({ singletonKey: SINGLETON_KEY }).lean();
  }
  return settings!;
}

export async function updateSettings(updates: Record<string, unknown>) {
  await getOrCreateSettings();

  const updated = await WebsiteSettings.findOneAndUpdate(
    { singletonKey: SINGLETON_KEY },
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();

  return updated;
}
