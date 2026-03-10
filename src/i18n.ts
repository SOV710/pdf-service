export const i18n = {
  en: { videoLabel: "Video", scanToWatch: "Scan to watch" },
  zh: { videoLabel: "视频", scanToWatch: "扫码观看" },
} as const;

export type Locale = keyof typeof i18n;
