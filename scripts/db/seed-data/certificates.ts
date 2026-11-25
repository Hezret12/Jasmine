import type { Certificate } from "@/features/certificates/types";

/**
 * Sample certificates covering the cases editors meet in practice. The files in
 * `public/certificates` are placeholders marked "ÜLGI · SAMPLE" — replace them
 * with the real scans from the admin once uploads are stored.
 *
 *  - ISO 22000 — published, image scan
 *  - TDS black tea — published, PDF with a preview image
 *  - TDS green tea — published, PDF, expires within 60 days (flagged in the admin)
 *  - TDS black tea, previous period — published but expired (hidden from the site automatically)
 *  - TDS Şetdaly — draft, new flavour waiting to be published
 */
export const mockCertificates: Certificate[] = [
  {
    id: "crt-iso-22000",
    status: "published",
    code: "ISO 22000:2018",
    number: "FSMS-0000-SAMPLE",
    issuer: "Accredited certification body (sample)",
    issuedAt: "2025-03-15",
    expiresAt: "2028-03-14",
    name: {
      ru: "Система менеджмента безопасности пищевой продукции",
      tk: "Azyk önümleriniň howpsuzlygyny dolandyryş ulgamy",
      en: "Food safety management system",
    },
    description: {
      ru: "Международный стандарт: контроль безопасности на каждом этапе — от сырья до готовой бутылки.",
      tk: "Halkara standarty: çig maldan taýýar çüýşä çenli her tapgyrda howpsuzlyga gözegçilik.",
      en: "International standard: safety controlled at every stage — from raw materials to the finished bottle.",
    },
    file: { url: "/certificates/iso-22000.jpg", name: "ISO-22000-2018.jpg", kind: "image", size: 196_104 },
  },
  {
    id: "crt-tds-black-tea",
    status: "published",
    code: "TDS",
    number: "TM-TDS-0001-SAMPLE",
    issuer: "Türkmenstandartlary (sample)",
    issuedAt: "2025-02-10",
    expiresAt: "2028-02-09",
    name: {
      ru: "Сертификат соответствия: напитки на чёрном чае",
      tk: "Laýyklyk sertifikaty: gara çaý esasly içgiler",
      en: "Certificate of conformity: black tea drinks",
    },
    description: {
      ru: "Sowuk Gara Çaý, Gara Çaý Mýata и Tokaý Miweleri соответствуют государственным стандартам Туркменистана.",
      tk: "Sowuk Gara Çaý, Gara Çaý Mýata we Tokaý Miweleri Türkmenistanyň döwlet standartlaryna laýyk gelýär.",
      en: "Sowuk Gara Çaý, Gara Çaý Mýata and Tokaý Miweleri meet the state standards of Turkmenistan.",
    },
    file: {
      url: "/certificates/tds-black-tea.pdf",
      name: "TDS-gara-cay.pdf",
      kind: "pdf",
      size: 194_407,
      previewUrl: "/certificates/tds-black-tea-preview.jpg",
    },
  },
  {
    id: "crt-tds-green-tea",
    status: "published",
    code: "TDS",
    number: "TM-TDS-0002-SAMPLE",
    issuer: "Türkmenstandartlary (sample)",
    issuedAt: "2024-01-05",
    expiresAt: "2027-01-04",
    name: {
      ru: "Сертификат соответствия: напитки на зелёном чае",
      tk: "Laýyklyk sertifikaty: gök çaý esasly içgiler",
      en: "Certificate of conformity: green tea drinks",
    },
    description: {
      ru: "Sowuk Gök Çaý, Gök Çaý Limon и Pomegranate Nar соответствуют государственным стандартам Туркменистана.",
      tk: "Sowuk Gök Çaý, Gök Çaý Limon we Pomegranate Nar Türkmenistanyň döwlet standartlaryna laýyk gelýär.",
      en: "Sowuk Gök Çaý, Gök Çaý Limon and Pomegranate Nar meet the state standards of Turkmenistan.",
    },
    file: {
      url: "/certificates/tds-green-tea.pdf",
      name: "TDS-gok-cay.pdf",
      kind: "pdf",
      size: 194_363,
      previewUrl: "/certificates/tds-green-tea-preview.jpg",
    },
  },
  {
    id: "crt-tds-black-tea-2022",
    status: "published",
    code: "TDS",
    number: "TM-TDS-0000-SAMPLE",
    issuer: "Türkmenstandartlary (sample)",
    issuedAt: "2022-03-01",
    expiresAt: "2025-02-28",
    name: {
      ru: "Сертификат соответствия: напитки на чёрном чае (2022–2025)",
      tk: "Laýyklyk sertifikaty: gara çaý esasly içgiler (2022–2025)",
      en: "Certificate of conformity: black tea drinks (2022–2025)",
    },
    description: {
      ru: "Предыдущий срок действия. Заменён новым сертификатом.",
      tk: "Öňki möhleti. Täze sertifikat bilen çalşyryldy.",
      en: "Previous validity period. Replaced by the renewed certificate.",
    },
    file: { url: "/certificates/tds-black-tea-2022.jpg", name: "TDS-gara-cay-2022.jpg", kind: "image", size: 171_929 },
  },
  {
    id: "crt-tds-setdaly",
    status: "draft",
    code: "TDS",
    number: "TM-TDS-0003-SAMPLE",
    issuer: "Türkmenstandartlary (sample)",
    issuedAt: "2026-10-20",
    expiresAt: "2029-10-19",
    name: {
      ru: "Сертификат соответствия: Şetdaly",
      tk: "Laýyklyk sertifikaty: Şetdaly",
      en: "Certificate of conformity: Şetdaly",
    },
    description: {
      ru: "Холодный чай со вкусом персика соответствует государственным стандартам Туркменистана.",
      tk: "Şetdaly tagamly sowuk çaý Türkmenistanyň döwlet standartlaryna laýyk gelýär.",
      en: "Peach iced tea meets the state standards of Turkmenistan.",
    },
    file: { url: "/certificates/tds-setdaly.jpg", name: "TDS-setdaly.jpg", kind: "image", size: 179_447 },
  },
];
