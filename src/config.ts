/**
 * Demo settings. This app is intentionally self-contained: no API keys or
 * third-party services are needed to run it.
 *
 * TODO BEFORE ANY PUBLIC PILOT: add a partner only after a real person/organisation
 * has confirmed the contact channel and permission to be listed. Never add a
 * minor's phone number, private email, or school roster here.
 */
export const APP_CONFIG = {
  productName: 'QADAM',
  city: {
    ru: 'Шахтинск',
    kk: 'Шахтинск',
  },
  targetSegment: {
    ru: 'школьники 7–11 классов',
    kk: '7–11 сынып оқушылары',
  },
  ageBand: '14–17',
  demoMode: true,
  // Keep null until a local organisation explicitly agrees to be shown.
  verifiedPartner: null as null | { name: string; publicContactUrl: string; checkedOn: string },
} as const;
