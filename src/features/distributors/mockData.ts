import type { Distributor } from "@/features/distributors/types";

/** One official distributor per velayat (region) of Turkmenistan. */
export const mockDistributors: Distributor[] = [
  {
    id: "dst_ahal",
    name: "Ahal Daýhan Birleşigi",
    region: { ru: "Ахалский велаят", tk: "Ahal welaýaty", en: "Ahal velayat" },
    city: { ru: "Аннау", tk: "Änew", en: "Annau" },
    address: {
      ru: "г. Аннау, рынок «Теджен», секция 12",
      tk: "Änew ş., «Tejen» bazary, 12-nji bölüm",
      en: "Tejen market, section 12, Annau",
    },
    phone: "+993 (136) 22-34-56",
  },
  {
    id: "dst_balkan",
    name: "Hazar Önüm",
    region: { ru: "Балканский велаят", tk: "Balkan welaýaty", en: "Balkan velayat" },
    city: { ru: "Балканабат", tk: "Balkanabat", en: "Balkanabat" },
    address: {
      ru: "г. Балканабат, ул. Туркменбаши, 45",
      tk: "Balkanabat ş., Türkmenbaşy köçesi, 45",
      en: "45 Turkmenbashy street, Balkanabat",
    },
    phone: "+993 (222) 18-90-12",
  },
  {
    id: "dst_dashoguz",
    name: "Daşoguz Suw we Tagam",
    region: { ru: "Дашогузский велаят", tk: "Daşoguz welaýaty", en: "Dashoguz velayat" },
    city: { ru: "Дашогуз", tk: "Daşoguz", en: "Dashoguz" },
    address: { ru: "г. Дашогуз, ул. Гёроглы, 78", tk: "Daşoguz ş., Görogly köçesi, 78", en: "78 Gorogly street, Dashoguz" },
    phone: "+993 (322) 41-67-89",
  },
  {
    id: "dst_lebap",
    name: "Amyderýa Hyzmat",
    region: { ru: "Лебапский велаят", tk: "Lebap welaýaty", en: "Lebap velayat" },
    city: { ru: "Туркменабат", tk: "Türkmenabat", en: "Turkmenabat" },
    address: {
      ru: "г. Туркменабат, ул. Атамырата Ниязова, 110",
      tk: "Türkmenabat ş., Atamyrat Nyýazow köçesi, 110",
      en: "110 Atamyrat Niyazov street, Turkmenabat",
    },
    phone: "+993 (422) 55-23-47",
  },
  {
    id: "dst_mary",
    name: "Marguş Daýhan",
    region: { ru: "Марыйский велаят", tk: "Mary welaýaty", en: "Mary velayat" },
    city: { ru: "Мары", tk: "Mary", en: "Mary" },
    address: { ru: "г. Мары, ул. Махтумкули, 23", tk: "Mary ş., Magtymguly köçesi, 23", en: "23 Magtymguly street, Mary" },
    phone: "+993 (522) 09-78-34",
  },
];
