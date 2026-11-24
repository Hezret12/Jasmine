import { defineMessages } from "@/i18n/admin/core";

export const dashboardMessages = defineMessages(
  {
    title: "Dashboard",
    description: "What needs your attention on the JASMÍN website.",
    loadError: "We couldn't load the dashboard.",
    stats: { newApplications: "New applications", drafts: "Drafts", certificates: "Certificates to renew" },
    applications: {
      title: "New applications",
      text: "Candidates waiting for a first look",
      empty: "No new applications.",
      general: "General application",
    },
    certificates: {
      title: "Certificates to renew",
      text: "Published certificates that have expired or expire soon",
      empty: "Every published certificate is valid.",
    },
    drafts: {
      title: "Drafts",
      text: "Not visible on the site until published",
      empty: "No drafts.",
      sections: { product: "Product", news: "News", vacancy: "Vacancy", certificate: "Certificate" },
    },
  },
  {
    ru: {
      title: "Обзор",
      description: "Что требует внимания на сайте JASMÍN.",
      loadError: "Не удалось загрузить обзор.",
      stats: { newApplications: "Новые отклики", drafts: "Черновики", certificates: "Сертификаты к продлению" },
      applications: {
        title: "Новые отклики",
        text: "Кандидаты, которых ещё не рассмотрели",
        empty: "Новых откликов нет.",
        general: "Общий отклик",
      },
      certificates: {
        title: "Сертификаты к продлению",
        text: "Опубликованные сертификаты, срок которых истёк или скоро истекает",
        empty: "Все опубликованные сертификаты действительны.",
      },
      drafts: {
        title: "Черновики",
        text: "Не видны на сайте, пока не опубликованы",
        empty: "Черновиков нет.",
        sections: { product: "Продукт", news: "Новость", vacancy: "Вакансия", certificate: "Сертификат" },
      },
    },
    tk: {
      title: "Syn",
      description: "JASMÍN saýtynda üns berilmeli zatlar.",
      loadError: "Syny ýükläp bolmady.",
      stats: { newApplications: "Täze ýüz tutmalar", drafts: "Garalamalar", certificates: "Täzelenmeli şahadatnamalar" },
      applications: {
        title: "Täze ýüz tutmalar",
        text: "Entek seredilmedik dalaşgärler",
        empty: "Täze ýüz tutma ýok.",
        general: "Umumy ýüz tutma",
      },
      certificates: {
        title: "Täzelenmeli şahadatnamalar",
        text: "Möhleti geçen ýa-da ýakynda gutarýan çap edilen şahadatnamalar",
        empty: "Çap edilen ähli şahadatnamalar hereketde.",
      },
      drafts: {
        title: "Garalamalar",
        text: "Çap edilýänçä saýtda görünmeýär",
        empty: "Garalama ýok.",
        sections: { product: "Önüm", news: "Habar", vacancy: "Boş iş orny", certificate: "Şahadatnama" },
      },
    },
  },
);
