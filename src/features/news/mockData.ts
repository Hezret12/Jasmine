import type { NewsArticle } from "@/features/news/types";

export const mockNews: NewsArticle[] = [
  {
    slug: "winter-serving-ideas",
    status: "draft",
    publishedAt: "2026-10-20",
    image: "/images/brand/citrus-mint.jpg",
    title: { ru: "JASMÍN зимой: идеи подачи", tk: "JASMÍN gyşda: hödürlemegiň usullary" },
    excerpt: {
      ru: "Холодный чай хорош не только летом — делимся идеями для холодного сезона.",
      tk: "Sowuk çaý diňe tomusda däl — sowuk möwsüm üçin pikirlerimizi paýlaşýarys.",
    },
    body: {
      ru: [
        "JASMÍN раскрывается по-новому, если подать его с пряностями: палочкой корицы, бадьяном и долькой апельсина.",
        "В следующих материалах расскажем о сочетаниях с десертами и о том, как использовать холодный чай в безалкогольных коктейлях.",
      ],
      tk: [
        "JASMÍN-i hoşboý ysly zatlar bilen — darçyn taýajygy, badýan we apelsin dilimi bilen hödürleseňiz, ol täzeçe açylýar.",
        "Indiki makalalarymyzda süýji tagamlar bilen utgaşmalar we sowuk çaýy alkogolsyz kokteýllerde ulanmak barada gürrüň bereris.",
      ],
    },
  },
  {
    slug: "setdaly-launch",
    status: "published",
    publishedAt: "2026-09-15",
    image: "/images/products/peach.jpg",
    title: { ru: "Новый вкус: Şetdaly", tk: "Täze tagam: Şetdaly" },
    excerpt: {
      ru: "Встречайте персиковый холодный чай — новинку в линейке JASMÍN.",
      tk: "Şetdaly sowuk çaý — JASMÍN toplumynyň täze tagamy bilen tanyş boluň.",
    },
    body: {
      ru: [
        "Линейка JASMÍN пополнилась новым фруктовым вкусом — Şetdaly. Сладкий аромат спелого персика, бархатистый вкус и лёгкая прохлада делают его идеальным спутником тёплого дня.",
        "В основе напитка — натуральный чайный настой без искусственных красителей. Şetdaly выпускается в фирменной бутылке объёмом 500 мл и уже доступен у официальных дистрибьюторов по всей стране.",
      ],
      tk: [
        "JASMÍN toplumynyň üsti täze miwe tagamy — Şetdaly bilen ýetirildi. Bişen şetdalynyň süýji ysy, mahmal ýaly ýumşak tagamy we ýeňil serginligi ony yssy günüň iň gowy ýoldaşyna öwürýär.",
        "Içginiň esasynda emeli reňkleýjisiz tebigy çaý demlemesi bar. Şetdaly 500 ml göwrümli nyşanly çüýşede çykarylýar we eýýäm ýurdumyzyň ähli künjegindäki resmi distribýutorlarda elýeterlidir.",
      ],
    },
  },
  {
    slug: "summer-in-every-sip",
    status: "published",
    publishedAt: "2026-08-22",
    image: "/images/brand/refresh.jpg",
    title: { ru: "Лето в каждом глотке", tk: "Her owurtda tomus" },
    excerpt: {
      ru: "Как лёд, цитрус и правильная подача делают JASMÍN по-настоящему освежающим.",
      tk: "Buz, sitrus we dogry hödürlemek JASMÍN-i nädip hakyky serginlediji edýär.",
    },
    body: {
      ru: [
        "Секрет освежающего вкуса JASMÍN — в балансе. Чайный настой, тающий лёд и спелый цитрус вместе создают ощущение, которое мгновенно утоляет жажду.",
        "Чтобы раскрыть все ноты аромата, подавайте холодный чай охлаждённым до 6–8 °C, со льдом и долькой лимона. А объём 500 мл — удобный формат, который легко взять с собой на прогулку, в дорогу или на работу.",
      ],
      tk: [
        "JASMÍN-iň serginlediji tagamynyň syry — sazlaşykda. Çaý demlemesi, ereýän buz we bişen sitrus bilelikde teşneligi derrew gandyrýan duýgyny döredýär.",
        "Ysyň ähli äheňlerini açmak üçin sowuk çaýy 6–8 °C çenli sowadyp, buz we limon dilimi bilen hödürläň. 500 ml göwrüm bolsa gezelenje, ýola ýa-da işe ýanyň bilen almak üçin amatly görnüşdir.",
      ],
    },
  },
  {
    slug: "art-of-iced-tea",
    status: "published",
    publishedAt: "2026-07-10",
    image: "/images/brand/citrus-mint.jpg",
    title: { ru: "Искусство холодного чая", tk: "Sowuk çaýyň sungaty" },
    excerpt: {
      ru: "От чайного листа до бутылки — путь, который сохраняет аромат.",
      tk: "Çaý ýapragyndan çüýşä çenli — ysy saklaýan ýol.",
    },
    body: {
      ru: [
        "Создание JASMÍN — это сочетание традиций чаепития и современных технологий. Бережная холодная экстракция сохраняет аромат и полезные свойства чайного листа, а отборные плоды добавляют напитку яркие фруктовые ноты.",
        "Каждый этап — от приёмки сырья до розлива — проходит многоступенчатый контроль качества в собственной лаборатории. Так мы гарантируем, что вкус JASMÍN остаётся неизменным от партии к партии.",
      ],
      tk: [
        "JASMÍN-i döretmek — çaý içmek däpleriniň we häzirki zaman tehnologiýalarynyň utgaşmasydyr. Aýawly sowuk ekstraksiýa çaý ýapragynyň ysyny we peýdaly häsiýetlerini saklaýar, saýlama miweler bolsa içgä aýdyň miwe äheňlerini goşýar.",
        "Çig maly kabul etmekden gaplamaga çenli her tapgyr öz barlaghanamyzda köp basgançakly hil gözegçiliginden geçýär. Şeýdip, biz JASMÍN-iň tagamynyň her tapgyrda üýtgewsiz galmagyny kepillendirýäris.",
      ],
    },
  },
  {
    slug: "pomegranate-taste-and-benefits",
    status: "published",
    publishedAt: "2026-06-03",
    image: "/images/products/pomegranate.jpg",
    title: { ru: "Гранат: польза и вкус", tk: "Nar: peýdasy we tagamy" },
    excerpt: {
      ru: "Почему гранатовый вкус стал одним из самых любимых в линейке.",
      tk: "Nar tagamy näme üçin toplumyň iň söýgüli tagamlarynyň birine öwrüldi.",
    },
    body: {
      ru: [
        "Гранатовый JASMÍN объединяет глубокий рубиновый цвет и насыщенные ноты спелого граната. Благородная терпкость уравновешена мягкой сладостью, поэтому вкус получается ярким, но не приторным.",
        "Гранат ценят не только за вкус: он богат природными антиоксидантами. Мы используем натуральный гранатовый сок, чтобы каждый глоток дарил и удовольствие, и пользу.",
      ],
      tk: [
        "Narly JASMÍN çuň ýakut reňkini we bişen naryň doýgun äheňlerini birleşdirýär. Asylly kekremsilik ýumşak süýjülik bilen deňagramlaşýar, şonuň üçin tagam aýdyň, ýöne aşa süýji däl.",
        "Nar diňe tagamy üçin däl, eýsem tebigy antioksidantlara baýlygy üçin hem gymmatlydyr. Her owurt hem lezzet, hem peýda bagyşlar ýaly, biz tebigy nar şiresini ulanýarys.",
      ],
    },
  },
];
