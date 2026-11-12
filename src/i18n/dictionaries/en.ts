import type { Dictionary } from "@/i18n/dictionaries/ru";

/** English copy. Must mirror the keys of the Russian source dictionary. */
const en: Dictionary = {
  meta: {
    tagline: "The living taste of iced tea",
    description:
      "Mizemez Lezzet produces JASMÍN natural iced tea in Turkmenistan. Seven flavours made from select tea leaves and ripe fruit, with no artificial colours or flavourings.",
    keywords: ["iced tea", "JASMÍN", "Mizemez Lezzet", "natural drinks", "Turkmenistan tea", "soft drinks manufacturer"],
    pages: {
      home: {
        title: "JASMÍN natural iced tea",
        description:
          "JASMÍN iced tea by Mizemez Lezzet: seven natural flavours made from select tea leaves and ripe fruit. Product catalog, brand news and distributor contacts.",
      },
      catalog: {
        title: "JASMÍN flavour catalog",
        description:
          "Every JASMÍN iced tea flavour: black tea with lemon, forest berries, green tea, pomegranate, mint and peach. Ingredients, volume and tasting notes for each.",
      },
      aboutUs: {
        title: "About us: the makers of JASMÍN iced tea",
        description:
          "About Mizemez Lezzet: our mission, full-cycle JASMÍN iced tea production in Ashgabat, how the drink is made and the values we stand for.",
      },
      news: {
        title: "JASMÍN news",
        description: "News, events and stories from the JASMÍN brand: new flavours, production updates and iced tea serving tips.",
      },
      contacts: {
        title: "Contacts and distributors",
        description:
          "Contact Mizemez Lezzet: factory address in Ashgabat, phone, email and the official JASMÍN distributors in every velayat of Turkmenistan.",
      },
      careers: {
        title: "Careers at Mizemez Lezzet",
        description: "Work at Mizemez Lezzet, the maker of JASMÍN iced tea in Ashgabat: open positions in production, the laboratory and sales. Apply online.",
      },
    },
  },

  nav: {
    home: "Home",
    catalog: "Catalog",
    aboutUs: "About us",
    news: "News",
    contacts: "Contacts",
    careers: "Careers",
    login: "Sign in",
    main: "Main navigation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    skipToContent: "Skip to content",
  },

  controls: {
    switchLanguage: "Change language",
    toggleTheme: "Switch theme",
    themeLight: "Light",
    themeDark: "Dark",
  },

  hero: {
    titleLead: "Mizemez Lezzet —",
    titleAccent: "modern beverage production",
    subtitle:
      "We produce JASMÍN natural iced tea at our own full-cycle plant — from selecting raw materials to bottling and quality control of every batch.",
    ctaAbout: "About the producer",
    ctaCatalog: "Product catalog",
    imageAlt: "The Mizemez Lezzet production complex in Ashgabat",
    stats: [
      { value: "2018", label: "founded" },
      { value: "50K+", label: "bottles a month" },
      { value: "100%", label: "quality control" },
    ],
  },

  producer: {
    eyebrow: "Producer",
    title: "Tradition in every bottle",
    lead: "Mizemez Lezzet is a producer of natural soft drinks, crafting JASMÍN iced tea with care for quality and taste.",
    imageAlt: "JASMÍN iced tea bottling line",
    more: "More about us",
    badgeLabel: "Lebap, Turkmenabat",
    badgeTitle: "Full-cycle plant",
  },

  offer: {
    eyebrow: "What we offer",
    title: "Our offer for business",
    subtitle: "A reliable partner for your business: steady supply, flexible terms and products customers love.",
    items: [
      { title: "Wholesale supply", description: "Direct deliveries from the plant in batches of any size at competitive prices." },
      { title: "Nationwide distribution", description: "Official distributors in every velayat of Turkmenistan." },
      { title: "Retail and HoReCa", description: "Partnerships with shops, cafés, restaurants and hotels." },
      { title: "Corporate orders", description: "Drinks for events and branded gift sets." },
    ],
    partnerTitle: "Become a Mizemez Lezzet partner",
    partnerText: "Send us a request — we will prepare a tailored offer for your business.",
    partnerCta: "Send a request",
  },


  news: {
    eyebrow: "Journal",
    title: "JASMÍN news",
    subtitle: "New releases, events and stories from the world of JASMÍN.",
    all: "All news",
    readMore: "Read more",
    back: "Back to news",
    published: "Published",
    latest: "Latest stories",
    featured: "Featured",
    more: "More news",
    moreTitle: "Read also",
    readingTime: "min read",
    // Article page
    breadcrumb: "Breadcrumb",
    readingTimeLabel: "Reading time",
    share: "Share",
    copyLink: "Copy link",
    copied: "Link copied",
  },

  catalog: {
    eyebrow: "Product catalog",
    title: "JASMÍN flavours",
    subtitle: "Every drink is its own story of taste, made from natural ingredients.",
    volume: "Volume",
    volumeValue: "500 ml",
    filterLabel: "Flavour categories",
    all: "All",
    empty: "There are no flavours in this category yet.",
    // Product details modal
    details: "Details",
    ingredients: "Ingredients",
    category: "Category",
    whereToBuy: "Where to buy",
    previous: "Previous flavour",
    next: "Next flavour",
    close: "Close",
    position: "{current} of {total}",
    nutrition: {
      title: "Nutrition",
      energy: "kcal / 100 ml",
      carbs: "carbs / 100 ml",
      caffeine: "caffeine",
      caffeineFree: "caffeine-free",
      g: "g",
      mgL: "mg/L",
    },
    logistics: {
      title: "Export information",
      wholesale: "For wholesale buyers",
      caption: "Packaging (pcs / pack · packs / pallet)",
      selectedSize: "{volume} bottle",
      pack: "1 pack",
      pallet: "1 pallet",
      unitsPerPack: "Bottles per pack",
      packsPerPallet: "Packs per pallet",
      bottlesPerPallet: "Bottles per pallet",
      size: "Size",
      weight: "Weight",
      pcs: "pcs",
      mm: "mm",
      kg: "kg",
      note: "Dimensions: length × width × height. Weights are gross.",
    },
  },

  about: {
    title: "Tradition in every bottle",
    paragraphs: [
      "Our plant is equipped with modern machinery for cold extraction and bottling. We control every stage — from buying the tea leaves to packing the finished product.",
      "We work with select raw materials, proven recipes and strict quality standards so that every sip of JASMÍN is a genuine pleasure.",
      "The JASMÍN line-up is seven flavours inspired by nature: black tea with lemon, forest berries, green tea, pomegranate, mint and peach. Natural ingredients and gentle technology preserve aroma and goodness.",
    ],
    imageAlt: "Bottling line at the Mizemez Lezzet plant",
    stats: [
      { value: "5", label: "distribution velayats" },
      { value: "500 ml", label: "bottle size" },
      { value: "24/7", label: "production monitoring" },
      { value: "7", label: "flavours in the line-up" },
    ],
    processEyebrow: "Producer",
    processTitle: "How we make JASMÍN",
    process: [
      { title: "Selecting raw materials", description: "We buy the best tea leaves and ripe fruit from trusted suppliers." },
      { title: "Cold extraction", description: "We gently draw out taste and aroma without high temperatures." },
      { title: "Bottling and packing", description: "An automated line fills the drink into 500 ml bottles." },
      { title: "Quality control", description: "We check every batch before it reaches store shelves." },
      { title: "Distribution", description: "We ship finished products to distributors in every velayat of the country." },
    ],
  },

  gallery: {
    eyebrow: "Our plant",
    title: "Production site",
    subtitle: "A modern full-cycle industrial complex — from preparing raw materials to shipping finished products.",
    captions: ["Industrial complex", "Bottling line", "Warehouse and logistics", "Quality control laboratory"],
  },

  aboutUs: {
    eyebrow: "About us",
    title: "Our mission is to refresh",
    lead: "We believe a good drink should be honest: natural, fresh and truly delicious.",
    cta: "Product catalog",
    imageAlt: "JASMÍN iced tea bottling hall",
    valuesTitle: "Our values",
    values: [
      { title: "Honesty", description: "Transparent recipes and clear ingredients on every label." },
      { title: "Quality", description: "We never compromise when it comes to taste and freshness." },
      { title: "Care", description: "For our customers, our people and the environment." },
    ],
  },

  contacts: {
    eyebrow: "Contacts",
    title: "Get in touch",
    subtitle: "We are happy to answer questions about JASMÍN products, partnerships and distribution.",
    addressLabel: "Address",
    address: "Industrial zone, Ashgabat, Turkmenistan",
    phoneLabel: "Phone",
    emailLabel: "Email",
    hoursLabel: "Opening hours",
    hours: "Mon–Fri: 9:00–18:00",
    form: {
      title: "Write to us",
      name: "Your name",
      email: "Email",
      phone: "Phone",
      message: "Message",
      optional: "optional",
      send: "Send",
      sending: "Sending…",
      success: "Thank you! Your message has been sent. We will get back to you shortly.",
      error: "We couldn't send your message. Please try again.",
      errors: {
        name: "Enter your name",
        email: "Enter a valid email address",
        message: "Write a message (at least 10 characters)",
      },
    },
  },

  factory: {
    eyebrow: "Production",
    title: "Where we are",
    subtitle: "Our main production complex is located in Ashgabat.",
    addressLabel: "Plant address",
    city: "Ashgabat",
    address: "Industrial zone, 1 Annau street",
  },

  distributors: {
    eyebrow: "Distributors",
    title: "Points of sale across Turkmenistan",
    subtitle: "Five official distributors — one in every velayat of the country.",
  },

  careers: {
    eyebrow: "Careers",
    title: "Work at Mizemez Lezzet",
    subtitle: "Join the team that makes JASMÍN — from the bottling line to the lab and sales.",
    openTitle: "Open positions",
    department: "Department",
    location: "Location",
    employment: "Employment",
    posted: "Posted",
    types: {
      full_time: "Full-time",
      part_time: "Part-time",
      shift: "Shift work",
      internship: "Internship",
    },
    details: "View position",
    apply: "Apply",
    back: "All positions",
    breadcrumb: "Breadcrumb",
    empty: "There are no open positions right now — but you can still send your CV and we'll get in touch.",
    sections: {
      responsibilities: "Responsibilities",
      requirements: "Requirements",
      benefits: "What we offer",
    },
    why: {
      title: "Why Mizemez Lezzet",
      items: [
        {
          title: "Stability",
          text: "Official employment, a fair salary and social guarantees.",
        },
        {
          title: "Modern production",
          text: "New equipment, our own laboratory and high quality standards.",
        },
        {
          title: "Growth and training",
          text: "We train on the job and grow our people within the company.",
        },
      ],
    },
    general: {
      title: "Didn't find the right position?",
      text: "Send us your CV — we'll contact you when a suitable role opens.",
    },
    join: {
      title: "Join our team",
      text: "Grow with Mizemez Lezzet — official employment, training and modern production.",
      openLabel: "Open positions",
      cta: "View positions",
      ctaGeneral: "Send your CV",
    },
    form: {
      title: "Apply for this position",
      generalTitle: "Send your CV",
      subtitle: "Fill in the form — we'll reply within a few working days.",
      name: "Full name",
      phone: "Phone",
      email: "Email",
      message: "Cover letter",
      messagePlaceholder: "A few words about your experience and why this job interests you",
      cv: "CV",
      cvHint: "PDF, DOC or DOCX, up to 5 MB",
      cvChoose: "Attach a file",
      cvRemove: "Remove file",
      optional: "optional",
      consent: "I agree to the processing of my personal data for recruitment.",
      send: "Send application",
      sending: "Sending…",
      successTitle: "Application sent!",
      successText: "Thank you! We'll review your application and contact you by phone or email.",
      sendAnother: "Send another",
      error: "We couldn't send your application. Please try again.",
      errors: {
        name: "Enter your name (at least 2 characters)",
        phone: "Enter a valid phone number",
        email: "Enter a valid email address",
        cv: "Attach a PDF, DOC or DOCX file up to 5 MB",
        consent: "Please agree to the processing of your data",
      },
    },
  },

  footer: {
    tagline: "JASMÍN natural iced tea — a refreshing taste in every bottle.",
    products: "Products",
    company: "Company",
    contacts: "Contacts",
    rights: "All rights reserved.",
  },

  auth: {
    badge: "Account",
    headlineLead: "Your JASMÍN account —",
    headlineAccent: "one sign-in for everyone.",
    highlights: [
      "Customers and partners: news and new flavours first",
      "Distributors: product information and contacts in one place",
      "Team: manage the catalog, news and site content",
    ],
    backToSite: "Back to website",
    backToSiteShort: "Website",
    eyebrow: "Personal account",
    email: "Email",
    emailPlaceholder: "you@company.com",
    errors: {
      emailRequired: "Email is required",
      emailInvalid: "Enter a valid email address",
      passwordRequired: "Password is required",
    },
    login: {
      metaTitle: "Sign in",
      title: "Sign in",
      subtitle: "Welcome back. Sign in to your JASMÍN account.",
      password: "Password",
      forgot: "Forgot password?",
      remember: "Remember me for 30 days",
      submit: "Sign in",
      submitting: "Signing in…",
      errorTitle: "Couldn't sign you in",
      errorInvalid: "The email or password you entered is incorrect.",
      errorGeneric: "Something went wrong. Please try again.",
      welcome: "Welcome back!",
      redirecting: "Taking you to your account…",
      demoTitle: "Demo accounts",
      demoOther: "Any other combination shows the error state.",
      demoAdmin: "Administrator",
      demoUser: "User",
      demoPassword: "Password",
      demoFill: "Fill in",
      needAccess: "Don't have an account?",
      contact: "Contact us",
    },
    reset: {
      metaTitle: "Reset password",
      title: "Forgot password?",
      subtitle: "Enter your email and we'll send you a reset link.",
      submit: "Send reset link",
      back: "Back to sign in",
      sentTitle: "Check your email",
      sentLead: "If an account exists for",
      sentTail: "you'll receive a link to reset your password in a few minutes.",
      tryAgain: "Didn't get it? Try another email",
    },
  },

  notFound: {
    title: "Page not found",
    description: "It may have been moved or no longer exists.",
    back: "Go home",
  },
};

export default en;
