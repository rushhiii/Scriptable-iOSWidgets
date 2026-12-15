export type DocsAnnouncementConfig = {
  id: string;
  enabled: boolean;
  message: string;
  linkLabel?: string;
  linkHref?: string;
};

export const docsAnnouncement: DocsAnnouncementConfig = {
  id: 'scriptable-1-8-and-redesign-2026-12',
  enabled: true,
  message:
    'Scriptable 1.8 brings buttons and switches to widgets, and every widget here has a new look to match.',
  linkLabel: "See what's new",
  linkHref: '/docs/scriptable-1-8',
};
