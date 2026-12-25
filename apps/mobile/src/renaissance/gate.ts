// A link, query string, saved preference or account cannot enable the lab.
export const renaissanceQA = process.env.EXPO_PUBLIC_KOMI_RENAISSANCE_QA === '1'
  && (__DEV__ || process.env.EXPO_PUBLIC_KOMI_QA_BUILD === '1');

// The retired Guide is a separate, explicit QA build option, never default.
export const renaissanceGuideStudy = renaissanceQA && process.env.EXPO_PUBLIC_KOMI_RENAISSANCE_GUIDE_STUDY === '1';

export const qaApi = 'http://127.0.0.1:8000';
