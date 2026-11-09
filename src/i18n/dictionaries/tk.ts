import type { Dictionary } from "@/i18n/dictionaries/ru";

/** Turkmen copy. Must mirror the keys of the Russian source dictionary. */
const tk: Dictionary = {
  meta: {
    tagline: "Sowuk çaýyň janly tagamy",
    description:
      "Mizemez Lezzet — Türkmenistanda JASMÍN tebigy sowuk çaýyny öndüriji. Saýlama çaý ýapraklaryndan we bişen miwelerden taýýarlanan ýedi tagam — emeli reňkleýjisiz we ys berijisiz.",
    keywords: ["sowuk çaý", "JASMÍN", "Mizemez Lezzet", "tebigy içgiler", "Türkmenistan çaý", "serginlediji içgiler"],
    pages: {
      home: {
        title: "JASMÍN tebigy sowuk çaýy",
        description:
          "Mizemez Lezzet-iň JASMÍN sowuk çaýy: saýlama çaý ýapraklaryndan we bişen miwelerden ýedi tebigy tagam. Katalog, täzelikler we distribýutorlaryň salgylary.",
      },
      catalog: {
        title: "JASMÍN tagamlarynyň katalogy",
        description:
          "JASMÍN sowuk çaýynyň ähli tagamlary: limonly gara çaý, tokaý miweleri, gök çaý, nar, narpyz we şetdaly. Her içginiň düzümi, göwrümi we beýany.",
      },
      aboutUs: {
        title: "Biz barada: JASMÍN sowuk çaýynyň öndürijisi",
        description:
          "Mizemez Lezzet kompaniýasy barada: wezipämiz, Aşgabatdaky doly aýlawly JASMÍN önümçiligi, içginiň döredilişiniň tapgyrlary we gymmatlyklarymyz.",
      },
      news: {
        title: "JASMÍN täzelikleri",
        description: "JASMÍN markasynyň täzelikleri we wakalary: täze tagamlar, önümçilik we sowuk çaýy hödürlemek boýunça maslahatlar.",
      },
      contacts: {
        title: "Habarlaşmak we distribýutorlar",
        description:
          "Mizemez Lezzet bilen habarlaşyň: Aşgabatdaky önümçiligiň salgysy, telefon, elektron poçta we Türkmenistanyň ähli welaýatlaryndaky resmi JASMÍN distribýutorlary.",
      },
    },
  },

  nav: {
    home: "Baş sahypa",
    catalog: "Katalog",
    aboutUs: "Biz barada",
    news: "Täzelikler",
    contacts: "Habarlaşmak",
    login: "Giriş",
    main: "Esasy nawigasiýa",
    openMenu: "Menýuny açmak",
    closeMenu: "Menýuny ýapmak",
    skipToContent: "Esasy mazmuna geçmek",
  },

  controls: {
    switchLanguage: "Dili üýtgetmek",
    toggleTheme: "Görnüşi üýtgetmek",
    themeLight: "Sergin",
    themeDark: "Demlenen",
  },

  hero: {
    eyebrow: "Türkmenistanda içgi öndüriji",
    titleLead: "Mizemez Lezzet —",
    titleAccent: "häzirki zaman içgi önümçiligi",
    subtitle:
      "JASMÍN tebigy sowuk çaýyny doly aýlawly öz zawodymyzda öndürýäris — çig maly saýlamakdan başlap, guýmaga we her tapgyryň hil gözegçiligine çenli.",
    ctaAbout: "Öndüriji barada",
    ctaCatalog: "Önümleriň katalogy",
    imageAlt: "Aşgabatdaky Mizemez Lezzet önümçilik toplumy",
    stats: [
      { value: "2018", label: "esaslandyrylan ýyly" },
      { value: "50K+", label: "aýda çüýşe" },
      { value: "100%", label: "hil gözegçiligi" },
    ],
  },

  producer: {
    eyebrow: "Öndüriji",
    title: "Her çüýşede däp",
    lead: "Mizemez Lezzet — tebigy serginlediji içgileri öndüriji. Biz JASMÍN sowuk çaýyny hile we tagama alada edip taýýarlaýarys.",
    imageAlt: "JASMÍN sowuk çaýynyň guýujy liniýasy",
    more: "Biz barada giňişleýin",
    badgeLabel: "Lebap, Türkmenabat",
    badgeTitle: "Doly aýlawly zawod",
  },

  offer: {
    eyebrow: "Teklip",
    title: "Biz näme hödürleýäris",
    subtitle: "Iş üçin ygtybarly hyzmatdaş: durnukly üpjünçilik, amatly şertler we müşderileriň halaýan önümleri.",
    items: [
      { title: "Lomaý üpjünçilik", description: "Islendik göwrümdäki tapgyrlar zawoddan gönüden-göni, amatly bahadan." },
      { title: "Ýurt boýunça distribýusiýa", description: "Türkmenistanyň her welaýatynda resmi distribýutorlar." },
      { title: "Bölek satuw we HoReCa", description: "Dükanlar, kafeler, restoranlar we myhmanhanalar bilen hyzmatdaşlyk." },
      { title: "Korporatiw sargytlar", description: "Çäreler üçin içgiler we brendli sowgat toplumlary." },
    ],
    partnerTitle: "Mizemez Lezzet-iň hyzmatdaşy boluň",
    partnerText: "Arza galdyryň — işiňiz üçin aýratyn teklip taýýarlarys.",
    partnerCta: "Arza galdyrmak",
  },

  newsletter: {
    title: "Täzeliklerden habarly boluň",
    text: "JASMÍN-iň täze tagamlary we wakalary barada ilkinji bolup bilmek üçin ýazylyň.",
    label: "Habarnama üçin elektron poçta",
    placeholder: "Elektron poçtaňyz",
    submit: "Ýazylmak",
    sending: "Ýazylýar…",
    success: "Taýýar! JASMÍN täzeliklerine ýazyldyňyz.",
    invalid: "Dogry elektron poçta salgysyny giriziň",
    error: "Ýazylmak başartmady. Täzeden synanyşyň.",
  },

  news: {
    eyebrow: "Žurnal",
    title: "JASMÍN täzelikleri",
    subtitle: "JASMÍN dünýäsinden täzelikler, wakalar we gyzykly maglumatlar.",
    all: "Ähli täzelikler",
    readMore: "Dowamyny okaň",
    back: "Täzeliklere dolanmak",
    published: "Çap edilen senesi",
    latest: "Soňky makalalar",
    featured: "Esasy",
    more: "Beýleki täzelikler",
    moreTitle: "Şeýle hem okaň",
    readingTime: "min okamak",
  },

  catalog: {
    eyebrow: "Önümleriň katalogy",
    title: "JASMÍN tagamlary",
    subtitle: "Her içgi — tebigy önümlerden döredilen özboluşly tagam.",
    ingredients: "Düzümi",
    volume: "Göwrümi",
    volumeValue: "500 ml",
    filterLabel: "Tagam kategoriýalary",
    all: "Ählisi",
    empty: "Bu kategoriýada entek tagam ýok.",
  },

  about: {
    title: "Her çüýşede däp",
    paragraphs: [
      "Önümçiligimiz sowuk ekstraksiýa we gaplama üçin häzirki zaman enjamlary bilen üpjün edilen. Çaý ýapragynyň satyn alnyşyndan taýýar önümiň gaplanyşyna çenli her tapgyra gözegçilik edýäris.",
      "JASMÍN-iň her owurdy hakyky lezzet bagyşlar ýaly, saýlama çig mal, synagdan geçen reseptler we berk hil ölçegleri bilen işleýäris.",
      "JASMÍN toplumy — tebigatdan ylham alan ýedi tagam: limonly gara çaý, tokaý miweleri, gök çaý, nar, narpyz we şetdaly. Tebigy düzüm we aýawly tehnologiýa ysy hem-de peýdany saklaýar.",
    ],
    imageAlt: "Mizemez Lezzet önümçiligindäki guýujy liniýa",
    stats: [
      { value: "5", label: "distribýusiýa welaýaty" },
      { value: "500 ml", label: "çüýşäniň göwrümi" },
      { value: "24/7", label: "önümçilige gözegçilik" },
      { value: "7", label: "toplumdaky tagam" },
    ],
    processEyebrow: "Öndüriji",
    processTitle: "JASMÍN nähili döredilýär",
    process: [
      { title: "Çig malyň saýlanylyşy", description: "Iň gowy çaý ýapraklaryny we bişen miweleri ynamdar üpjün edijilerden satyn alýarys." },
      { title: "Sowuk ekstraksiýa", description: "Tagamy we ysy ýokary temperaturanyň täsiri bolmazdan, aýawly alýarys." },
      { title: "Guýmak we gaplamak", description: "Awtomatlaşdyrylan liniýa içgini 500 ml göwrümli çüýşelere guýýar." },
      { title: "Hil gözegçiligi", description: "Her tapgyry dükanlara ugratmazdan öň barlaýarys." },
      { title: "Distribýusiýa", description: "Taýýar önümi ýurduň ähli welaýatlaryndaky distribýutorlara ugradýarys." },
    ],
  },

  gallery: {
    eyebrow: "Biziň zawodymyz",
    title: "Önümçilik meýdançasy",
    subtitle: "Doly aýlawly häzirki zaman senagat toplumy — çig maly taýýarlamakdan taýýar önümi ugratmaga çenli.",
    captions: ["Senagat toplumy", "Guýujy liniýa", "Ammar we logistika", "Hil gözegçiligi barlaghanasy"],
  },

  aboutUs: {
    eyebrow: "Biz barada",
    title: "Wezipämiz — serginlik paýlamak",
    lead: "Biz gowy içginiň dogruçyl bolmalydygyna ynanýarys: tebigy, täze we hakykatdan-da tagamly.",
    cta: "Önümleriň katalogy",
    imageAlt: "JASMÍN sowuk çaýynyň guýujy sehi",
    valuesTitle: "Gymmatlyklarymyz",
    values: [
      { title: "Dogruçyllyk", description: "Her etiketkada aç-açan düzüm we düşnükli maglumat." },
      { title: "Hil", description: "Tagam we täzelik babatda hiç hili eglişige ýol bermeýäris." },
      { title: "Alada", description: "Müşderiler, işgärler we daşky gurşaw barada." },
    ],
  },

  contacts: {
    eyebrow: "Habarlaşmak",
    title: "Biziň bilen habarlaşyň",
    subtitle: "JASMÍN önümleri, hyzmatdaşlyk we distribýusiýa baradaky soraglaryňyza höwes bilen jogap bereris.",
    addressLabel: "Salgy",
    address: "Türkmenistan, Aşgabat şäheri, senagat zolagy",
    phoneLabel: "Telefon",
    emailLabel: "Elektron poçta",
    hoursLabel: "Iş wagty",
    hours: "Duşenbe–Anna: 9:00–18:00",
    form: {
      title: "Bize ýazyň",
      name: "Adyňyz",
      email: "Elektron poçta",
      phone: "Telefon",
      message: "Hatyňyz",
      optional: "hökmany däl",
      send: "Ugratmak",
      sending: "Ugradylýar…",
      success: "Sag boluň! Hatyňyz ugradyldy. Ýakyn wagtda siziň bilen habarlaşarys.",
      error: "Haty ugratmak başartmady. Täzeden synanyşmagyňyzy haýyş edýäris.",
      errors: {
        name: "Adyňyzy ýazyň",
        email: "Dogry elektron poçta salgysyny giriziň",
        message: "Hatyňyzy ýazyň (azyndan 10 nyşan)",
      },
    },
  },

  factory: {
    eyebrow: "Önümçilik",
    title: "Biz nirede ýerleşýäris",
    subtitle: "Esasy önümçilik toplumymyz Aşgabat şäherinde ýerleşýär.",
    addressLabel: "Zawodyň salgysy",
    city: "Aşgabat",
    address: "Senagat zolagy, Änew köçesi, 1",
  },

  distributors: {
    eyebrow: "Distribýutorlar",
    title: "Türkmenistan boýunça satuw nokatlary",
    subtitle: "Bäş sany resmi distribýutor — ýurduň her welaýatynda biri.",
  },

  footer: {
    tagline: "JASMÍN tebigy sowuk çaýy — her çüýşede serginlediji tagam.",
    products: "Önümler",
    company: "Kompaniýa",
    contacts: "Habarlaşmak",
    rights: "Ähli hukuklar goralandyr.",
  },

  auth: {
    badge: "Admin paneli",
    headlineLead: "JASMÍN saýty barada hemme zat —",
    headlineAccent: "bir amatly iş meýdançasynda.",
    highlights: [
      "Saýtdaky JASMÍN katalogyny dolandyryň",
      "Täzelikleri rus, türkmen we iňlis dillerinde çap ediň",
      "Saýtyň islendik tekstini programmistsiz üýtgediň",
    ],
    backToSite: "Saýta dolanmak",
    backToSiteShort: "Saýt",
    eyebrow: "Admin paneli",
    email: "Elektron poçta",
    emailPlaceholder: "you@company.com",
    errors: {
      emailRequired: "Elektron poçtaňyzy giriziň",
      emailInvalid: "Dogry elektron poçta salgysyny giriziň",
      passwordRequired: "Açar sözüňizi giriziň",
    },
    login: {
      metaTitle: "Giriş",
      title: "Giriş",
      subtitle: "Hoş geldiňiz! JASMÍN saýtyny dolandyrmak üçin maglumatlaryňyzy giriziň.",
      password: "Açar sözi",
      forgot: "Açar sözüni unutdyňyzmy?",
      remember: "30 günläp meni ýatda sakla",
      submit: "Girmek",
      submitting: "Girilýär…",
      errorTitle: "Girip bolmady",
      errorInvalid: "Elektron poçta ýa-da açar sözi nädogry.",
      errorGeneric: "Näsazlyk ýüze çykdy. Täzeden synanyşyň.",
      welcome: "Hoş geldiňiz!",
      redirecting: "Dolandyryş paneline geçilýär…",
      demoTitle: "Demo tertibi",
      demoUse: "Şulary ulanyň:",
      demoOther: "Başga islendik utgaşma ýalňyşlygy görkezer.",
      demoFill: "Demo maglumatlaryny doldurmak",
      needAccess: "Giriş gerekmi?",
      contact: "Biziň bilen habarlaşyň",
    },
    reset: {
      metaTitle: "Açar sözüni dikeltmek",
      title: "Açar sözüni unutdyňyzmy?",
      subtitle: "Elektron poçtaňyzy giriziň, açar sözüni täzelemek üçin salgy ibereris.",
      submit: "Salgyny ibermek",
      back: "Girişe dolanmak",
      sentTitle: "Poçtaňyzy barlaň",
      sentLead: "Eger",
      sentTail: "üçin hasap bar bolsa, birnäçe minudyň dowamynda açar sözüni täzelemek üçin salgy alarsyňyz.",
      tryAgain: "Hat gelmedimi? Başga salgy bilen synanyşyň",
    },
  },

  notFound: {
    title: "Sahypa tapylmady",
    description: "Ol başga ýere geçirilen ýa-da indi ýok bolmagy mümkin.",
    back: "Baş sahypa",
  },
};

export default tk;
