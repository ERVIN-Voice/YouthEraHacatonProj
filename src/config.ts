/**
 * Public, manually verified project settings. No API keys or private credentials
 * are used by this static application.
 *
 * The organisation is a public information source/contact, NOT a confirmed
 * project partner. Re-check its details before each public demo.
 */
export const APP_CONFIG = {
  productName: 'QADAM',
  city: { ru: 'Караганда', kk: 'Қарағанды' },
  targetSegment: { ru: 'школьники 7–11 классов', kk: '7–11 сынып оқушылары' },
  sourceCheckedOn: '2026-12-11',
  institution: {
    name: {
      ru: 'Дворец школьников №2 города Караганды',
      kk: 'Қарағанды қаласының №2 Оқушылар сарайы',
    },
    publicPhone: '+77212604479',
    publicPhoneLabel: '+7 (7212) 60-44-79',
    publicEmail: 'ddu_new@kargoo.kz',
    publicAddress: '141-й учётный квартал, строение 690',
    publicMapUrl: 'https://go.2gis.com/hnoom',
    publicWebsite: 'https://sp2karaganda.cms.kdt.kz/',
    eDarynUrl: 'https://e-daryn.kz/main/sections',
  },
  proficenterSource: 'https://kvptk.edu.kz/en/post/uchastie-kolledzha-v-proforientacionnom-meropriyatii-proficentr',
} as const;
