import type { Distributor } from "@/features/distributors/types";

/** One official distributor per velayat (region) of Turkmenistan. */
export const mockDistributors: Distributor[] = [
  {
    id: "dst_ahal",
    name: "Ahal Daýhan Birleşigi",
    region: { ru: "Ахалский велаят", tk: "Ahal welaýaty" },
    city: { ru: "Аннау", tk: "Änew" },
    address: { ru: "г. Аннау, рынок «Теджен», секция 12", tk: "Änew ş., «Tejen» bazary, 12-nji bölüm" },
    phone: "+993 (136) 22-34-56",
  },
  {
    id: "dst_balkan",
    name: "Hazar Önüm",
    region: { ru: "Балканский велаят", tk: "Balkan welaýaty" },
    city: { ru: "Балканабат", tk: "Balkanabat" },
    address: { ru: "г. Балканабат, ул. Туркменбаши, 45", tk: "Balkanabat ş., Türkmenbaşy köçesi, 45" },
    phone: "+993 (222) 18-90-12",
  },
  {
    id: "dst_dashoguz",
    name: "Daşoguz Suw we Tagam",
    region: { ru: "Дашогузский велаят", tk: "Daşoguz welaýaty" },
    city: { ru: "Дашогуз", tk: "Daşoguz" },
    address: { ru: "г. Дашогуз, ул. Гёроглы, 78", tk: "Daşoguz ş., Görogly köçesi, 78" },
    phone: "+993 (322) 41-67-89",
  },
  {
    id: "dst_lebap",
    name: "Amyderýa Hyzmat",
    region: { ru: "Лебапский велаят", tk: "Lebap welaýaty" },
    city: { ru: "Туркменабат", tk: "Türkmenabat" },
    address: { ru: "г. Туркменабат, ул. Атамырата Ниязова, 110", tk: "Türkmenabat ş., Atamyrat Nyýazow köçesi, 110" },
    phone: "+993 (422) 55-23-47",
  },
  {
    id: "dst_mary",
    name: "Marguş Daýhan",
    region: { ru: "Марыйский велаят", tk: "Mary welaýaty" },
    city: { ru: "Мары", tk: "Mary" },
    address: { ru: "г. Мары, ул. Махтумкули, 23", tk: "Mary ş., Magtymguly köçesi, 23" },
    phone: "+993 (522) 09-78-34",
  },
];
