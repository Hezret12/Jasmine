import type { NewsArticle } from "@/features/news/types";

export const mockNews: NewsArticle[] = [
  {
    slug: "winter-serving-ideas",
    status: "draft",
    publishedAt: "2026-10-20",
    images: ["/images/brand/citrus-mint.jpg"],
    title: {
      ru: "JASMÍN зимой: идеи подачи",
      tk: "JASMÍN gyşda: hödürlemegiň usullary",
      en: "JASMÍN in winter: serving ideas",
    },
    excerpt: {
      ru: "Холодный чай хорош не только летом — делимся идеями для холодного сезона.",
      tk: "Sowuk çaý diňe tomusda däl — sowuk möwsüm üçin pikirlerimizi paýlaşýarys.",
      en: "Iced tea isn't just for summer — here are our ideas for the cold season.",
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
      en: [
        "JASMÍN takes on a new character when served with spices: a cinnamon stick, star anise and a slice of orange.",
        "In upcoming stories we will look at pairings with desserts and at using iced tea in alcohol-free cocktails.",
      ],
    },
  },
  {
    slug: "second-bottling-line",
    status: "published",
    publishedAt: "2026-11-04",
    images: ["/images/factory/bottling-line.jpg", "/images/factory/complex.jpg", "/images/factory/warehouse.jpg"],
    title: {
      ru: "Вторая линия розлива увеличила мощность завода",
      tk: "Ikinji guýujy liniýa zawodyň kuwwatyny artdyrdy",
      en: "A second bottling line boosts plant capacity",
    },
    excerpt: {
      ru: "Новая автоматизированная линия позволит выпускать больше JASMÍN в сезон высокого спроса.",
      tk: "Täze awtomatlaşdyrylan liniýa ýokary isleg möwsüminde has köp JASMÍN öndürmäge mümkinçilik berer.",
      en: "The new automated line will let us produce more JASMÍN during the high-demand season.",
    },
    body: {
      ru: [
        "На заводе Mizemez Lezzet в Ашхабаде запущена вторая автоматизированная линия розлива. Она работает параллельно с действующей и рассчитана на бутылки объёмом 500 мл — основной формат JASMÍN.",
        "Новая линия объединяет розлив, укупорку и нанесение этикетки в едином закрытом контуре. Это снижает контакт продукта с окружающей средой и позволяет стабильно поддерживать качество при росте объёмов.",
        "Запуск второй линии поможет быстрее выполнять заказы дистрибьюторов в летний сезон, когда спрос на холодный чай особенно высок, и сократить сроки поставок во все велаяты страны.",
      ],
      tk: [
        "Mizemez Lezzet-iň Aşgabatdaky zawodynda ikinji awtomatlaşdyrylan guýujy liniýa işe girizildi. Ol hereket edýän liniýa bilen bilelikde işleýär we JASMÍN-iň esasy görnüşi bolan 500 ml göwrümli çüýşeler üçin niýetlenendir.",
        "Täze liniýa guýmagy, gapagyny ýapmagy we etiketka ýelmemegi ýeke-täk ýapyk ulgamda birleşdirýär. Bu önümiň daşky gurşaw bilen galtaşmasyny azaldýar we göwrümler artanda-da hili durnukly saklamaga mümkinçilik berýär.",
        "Ikinji liniýanyň işe girizilmegi sowuk çaýa islegiň aýratyn ýokary bolýan tomus möwsüminde distribýutorlaryň sargytlaryny has çalt ýerine ýetirmäge we ýurduň ähli welaýatlaryna eltip bermegiň möhletlerini gysgaltmaga kömek eder.",
      ],
      en: [
        "A second automated bottling line has been launched at the Mizemez Lezzet plant in Ashgabat. It runs alongside the existing line and is designed for 500 ml bottles — the main JASMÍN format.",
        "The new line combines filling, capping and labelling in a single closed loop. This reduces the product's contact with the environment and keeps quality consistent as volumes grow.",
        "Launching the second line will help us fulfil distributors' orders faster in summer, when demand for iced tea peaks, and shorten delivery times to every velayat in the country.",
      ],
    },
  },
  {
    slug: "quality-lab-expansion",
    status: "published",
    publishedAt: "2026-10-29",
    images: ["/images/factory/laboratory.jpg", "/images/factory/bottling-line.jpg"],
    title: {
      ru: "Лаборатория контроля качества расширила программу испытаний",
      tk: "Hil gözegçiligi barlaghanasy synag maksatnamasyny giňeltdi",
      en: "Quality control laboratory expands its testing programme",
    },
    excerpt: {
      ru: "Каждая партия JASMÍN теперь проходит расширенную проверку по органолептическим и физико-химическим показателям.",
      tk: "Indi JASMÍN-iň her tapgyry organoleptiki we fiziki-himiki görkezijiler boýunça giňeldilen barlagdan geçýär.",
      en: "Every JASMÍN batch now undergoes extended sensory and physico-chemical testing.",
    },
    body: {
      ru: [
        "Заводская лаборатория Mizemez Lezzet получила новое оборудование и расширила программу входного и выходного контроля. Вода, чайное сырьё, фруктовые соки и упаковка проверяются ещё до того, как попадут на производство.",
        "Готовые напитки тестируются на соответствие рецептуре: специалисты оценивают вкус, аромат, цвет, кислотность и содержание сахара. Образцы каждой партии хранятся в лаборатории до окончания срока годности продукции.",
        "Расширенный контроль — часть нашего главного принципа: вкус JASMÍN должен быть одинаково безупречным в каждой бутылке, независимо от того, где и когда она была куплена.",
      ],
      tk: [
        "Mizemez Lezzet zawodynyň barlaghanasy täze enjamlar bilen üpjün edildi we giriş hem-de çykyş gözegçiliginiň maksatnamasyny giňeltdi. Suw, çaý çig maly, miwe şireleri we gaplama önümçilige gelmezden öň barlanýar.",
        "Taýýar içgiler reseptura laýyklygy boýunça synagdan geçirilýär: hünärmenler tagamy, ysy, reňki, turşulygy we şekeriň mukdaryny bahalandyrýarlar. Her tapgyryň nusgalary önümiň ýaramlylyk möhleti gutarýança barlaghanada saklanýar.",
        "Giňeldilen gözegçilik esasy ýörelgämiziň bir bölegidir: JASMÍN-iň tagamy haçan we nireden satyn alnandygyna garamazdan, her çüýşede birmeňzeş kämil bolmalydyr.",
      ],
      en: [
        "The Mizemez Lezzet plant laboratory has received new equipment and expanded its incoming and outgoing inspection programme. Water, tea raw materials, fruit juices and packaging are tested before they ever reach production.",
        "Finished drinks are checked against the recipe: specialists assess taste, aroma, colour, acidity and sugar content. Samples from every batch are kept in the laboratory until the product's best-before date.",
        "Extended control is part of our core principle: JASMÍN must taste equally flawless in every bottle, wherever and whenever it was bought.",
      ],
    },
  },
  {
    slug: "food-expo-ashgabat",
    status: "published",
    publishedAt: "2026-10-16",
    images: ["/images/brand/hero.jpg", "/images/brand/refresh.jpg", "/images/brand/citrus-mint.jpg", "/images/products/peach.jpg"],
    title: {
      ru: "JASMÍN представили на продовольственной выставке в Ашхабаде",
      tk: "JASMÍN Aşgabatdaky azyk önümleriniň sergisinde görkezildi",
      en: "JASMÍN showcased at a food exhibition in Ashgabat",
    },
    excerpt: {
      ru: "Гости стенда попробовали всю линейку холодного чая, а партнёры обсудили новые поставки.",
      tk: "Stendiň myhmanlary sowuk çaýyň ähli tagamlaryndan dadyp gördüler, hyzmatdaşlar bolsa täze üpjünçilikleri maslahatlaşdylar.",
      en: "Visitors to our stand tasted the whole iced tea line-up, and partners discussed new deliveries.",
    },
    body: {
      ru: [
        "Команда Mizemez Lezzet приняла участие в отраслевой выставке продуктов питания и напитков в Ашхабаде. На стенде компании была представлена вся линейка JASMÍN — семь вкусов холодного чая.",
        "Посетители могли продегустировать напитки и узнать, как устроено производство: от отбора чайного листа до розлива. Особый интерес вызвал персиковый Şetdaly — самая новая позиция в линейке.",
        "На выставке прошли встречи с представителями розничных сетей, кафе и ресторанов. По их итогам мы готовим предложения для новых партнёров в сегменте HoReCa.",
      ],
      tk: [
        "Mizemez Lezzet topary Aşgabatda geçirilen azyk önümleriniň we içgileriň pudak sergisine gatnaşdy. Kompaniýanyň stendinde JASMÍN-iň ähli toplumy — sowuk çaýyň ýedi tagamy görkezildi.",
        "Gelýänler içgilerden dadyp görüp, önümçiligiň nähili guralandygy — çaý ýapragyny saýlamakdan guýmaga çenli — bilen tanyşyp bildiler. Toplumyň iň täze tagamy bolan Şetdaly aýratyn gyzyklanma döretdi.",
        "Sergide bölek satuw toplarynyň, kafeleriň we restoranlaryň wekilleri bilen duşuşyklar geçirildi. Olaryň netijeleri boýunça HoReCa ugrunda täze hyzmatdaşlar üçin teklipleri taýýarlaýarys.",
      ],
      en: [
        "The Mizemez Lezzet team took part in an industry food and beverage exhibition in Ashgabat. The company's stand presented the entire JASMÍN line-up — seven flavours of iced tea.",
        "Visitors could taste the drinks and learn how production works: from selecting the tea leaf to bottling. Şetdaly, the peach flavour and newest addition to the range, attracted particular interest.",
        "At the exhibition we met representatives of retail chains, cafés and restaurants. Following these meetings, we are preparing offers for new partners in the HoReCa segment.",
      ],
    },
  },
  {
    slug: "new-distribution-warehouse",
    status: "published",
    publishedAt: "2026-10-08",
    images: ["/images/factory/warehouse.jpg"],
    title: {
      ru: "Новый склад ускорил поставки во все велаяты",
      tk: "Täze ammar ähli welaýatlara eltip bermegi çaltlandyrdy",
      en: "New warehouse speeds up deliveries to every velayat",
    },
    excerpt: {
      ru: "Современный распределительный склад при заводе сократил время отгрузки заказов дистрибьюторам.",
      tk: "Zawoddaky häzirki zaman paýlaýjy ammar distribýutorlara sargytlary ugratmagyň wagtyny gysgaltdy.",
      en: "A modern distribution warehouse at the plant has cut order shipping times for distributors.",
    },
    body: {
      ru: [
        "При заводе Mizemez Lezzet начал работу новый распределительный склад готовой продукции. Стеллажное хранение и адресная система учёта позволяют быстрее комплектовать заказы и точно отслеживать каждую партию.",
        "На складе поддерживается температурный режим, оптимальный для хранения напитков, а продукция отгружается по принципу «первым произведено — первым отгружено». Так покупатели всегда получают свежий JASMÍN.",
        "Новая логистическая схема уже сократила время подготовки отгрузок для официальных дистрибьюторов в Ахалском, Балканском, Дашогузском, Лебапском и Марыйском велаятах.",
      ],
      tk: [
        "Mizemez Lezzet zawodynda taýýar önümleriň täze paýlaýjy ammary işe başlady. Tekjeli saklaýyş we salgyly hasaba alyş ulgamy sargytlary has çalt toplamaga we her tapgyry takyk yzarlamaga mümkinçilik berýär.",
        "Ammarda içgileri saklamak üçin amatly temperatura tertibi saklanýar, önümler bolsa «ilki öndürilen — ilki ugradylýar» ýörelgesi boýunça iberilýär. Şeýlelikde, müşderiler elmydama täze JASMÍN alýarlar.",
        "Täze logistika tertibi Ahal, Balkan, Daşoguz, Lebap we Mary welaýatlaryndaky resmi distribýutorlar üçin ugradylmaly önümleri taýýarlamagyň wagtyny eýýäm gysgaltdy.",
      ],
      en: [
        "A new finished-goods distribution warehouse has opened at the Mizemez Lezzet plant. Rack storage and a location-based inventory system let us pick orders faster and track every batch precisely.",
        "The warehouse maintains the optimal temperature for storing drinks, and products are shipped on a “first produced, first shipped” basis. That way customers always get fresh JASMÍN.",
        "The new logistics set-up has already shortened the time needed to prepare shipments for our official distributors in the Ahal, Balkan, Dashoguz, Lebap and Mary velayats.",
      ],
    },
  },
  {
    slug: "factory-open-day",
    status: "published",
    publishedAt: "2026-09-30",
    images: ["/images/factory/complex.jpg", "/images/factory/bottling-line.jpg", "/images/factory/laboratory.jpg", "/images/factory/warehouse.jpg", "/images/brand/hero.jpg"],
    title: {
      ru: "День открытых дверей на заводе Mizemez Lezzet",
      tk: "Mizemez Lezzet zawodynda açyk gapylar güni",
      en: "Open day at the Mizemez Lezzet plant",
    },
    excerpt: {
      ru: "Студенты и партнёры компании увидели, как создаётся холодный чай JASMÍN.",
      tk: "Talyplar we kompaniýanyň hyzmatdaşlary JASMÍN sowuk çaýynyň nähili döredilýändigini gördüler.",
      en: "Students and company partners saw how JASMÍN iced tea is made.",
    },
    body: {
      ru: [
        "Mizemez Lezzet провёл день открытых дверей на своём производственном комплексе. Гостями завода стали студенты профильных вузов, представители торговых партнёров и журналисты.",
        "Экскурсия охватила весь цикл производства: от зоны приёмки сырья и участка холодной экстракции до линии розлива и лаборатории контроля качества. Технологи рассказали, почему мы отказались от искусственных красителей и ароматизаторов.",
        "Мы планируем сделать такие встречи регулярными: открытость производства — лучший способ показать, что стоит за каждой бутылкой JASMÍN.",
      ],
      tk: [
        "Mizemez Lezzet öz önümçilik toplumynda açyk gapylar gününi geçirdi. Zawodyň myhmanlary ugurdaş ýokary okuw mekdepleriniň talyplary, söwda hyzmatdaşlarynyň wekilleri we žurnalistler boldy.",
        "Gezelenç önümçiligiň tutuş aýlawyny öz içine aldy: çig maly kabul ediş zolagyndan we sowuk ekstraksiýa bölüminden guýujy liniýa we hil gözegçiligi barlaghanasyna çenli. Tehnologlar näme üçin emeli reňkleýjilerden we ys berijilerden ýüz öwrendigimizi gürrüň berdiler.",
        "Şeýle duşuşyklary yzygiderli geçirmegi meýilleşdirýäris: önümçiligiň açyklygy her JASMÍN çüýşesiniň aňyrsynda näme durandygyny görkezmegiň iň gowy usulydyr.",
      ],
      en: [
        "Mizemez Lezzet held an open day at its production complex. Guests included students from specialist universities, representatives of trading partners and journalists.",
        "The tour covered the full production cycle: from the raw material intake area and cold extraction section to the bottling line and quality control laboratory. Our technologists explained why we chose to do without artificial colours and flavourings.",
        "We plan to make these visits a regular event: an open production floor is the best way to show what goes into every bottle of JASMÍN.",
      ],
    },
  },
  {
    slug: "setdaly-launch",
    status: "published",
    publishedAt: "2026-09-15",
    images: ["/images/products/peach.jpg", "/images/brand/refresh.jpg", "/images/products/gara-lemon.jpg"],
    title: { ru: "Новый вкус: Şetdaly", tk: "Täze tagam: Şetdaly", en: "New flavour: Şetdaly" },
    excerpt: {
      ru: "Встречайте персиковый холодный чай — новинку в линейке JASMÍN.",
      tk: "Şetdaly sowuk çaý — JASMÍN toplumynyň täze tagamy bilen tanyş boluň.",
      en: "Meet peach iced tea — the newest addition to the JASMÍN line-up.",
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
      en: [
        "The JASMÍN line-up has gained a new fruit flavour — Şetdaly. The sweet aroma of ripe peach, a velvety taste and a light coolness make it the perfect companion for a warm day.",
        "The drink is based on a natural tea infusion with no artificial colours. Şetdaly comes in the signature 500 ml bottle and is already available from official distributors across the country.",
      ],
    },
  },
  {
    slug: "summer-in-every-sip",
    status: "published",
    publishedAt: "2026-08-22",
    images: ["/images/brand/refresh.jpg"],
    title: { ru: "Лето в каждом глотке", tk: "Her owurtda tomus", en: "Summer in every sip" },
    excerpt: {
      ru: "Как лёд, цитрус и правильная подача делают JASMÍN по-настоящему освежающим.",
      tk: "Buz, sitrus we dogry hödürlemek JASMÍN-i nädip hakyky serginlediji edýär.",
      en: "How ice, citrus and the right serve make JASMÍN truly refreshing.",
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
      en: [
        "The secret of JASMÍN's refreshing taste is balance. Tea infusion, melting ice and ripe citrus together create a sensation that quenches thirst instantly.",
        "To bring out every note of the aroma, serve the iced tea chilled to 6–8 °C, with ice and a slice of lemon. And the 500 ml bottle is a handy size to take on a walk, a trip or to work.",
      ],
    },
  },
  {
    slug: "art-of-iced-tea",
    status: "published",
    publishedAt: "2026-07-10",
    images: ["/images/brand/citrus-mint.jpg"],
    title: { ru: "Искусство холодного чая", tk: "Sowuk çaýyň sungaty", en: "The art of iced tea" },
    excerpt: {
      ru: "От чайного листа до бутылки — путь, который сохраняет аромат.",
      tk: "Çaý ýapragyndan çüýşä çenli — ysy saklaýan ýol.",
      en: "From tea leaf to bottle — a journey that preserves the aroma.",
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
      en: [
        "Making JASMÍN combines tea-drinking tradition with modern technology. Gentle cold extraction preserves the aroma and beneficial properties of the tea leaf, while select fruit adds bright fruity notes.",
        "Every stage — from receiving raw materials to bottling — goes through multi-stage quality control in our own laboratory. That is how we make sure JASMÍN tastes the same from batch to batch.",
      ],
    },
  },
  {
    slug: "pomegranate-taste-and-benefits",
    status: "published",
    publishedAt: "2026-06-03",
    images: ["/images/products/pomegranate.jpg"],
    title: { ru: "Гранат: польза и вкус", tk: "Nar: peýdasy we tagamy", en: "Pomegranate: taste and benefits" },
    excerpt: {
      ru: "Почему гранатовый вкус стал одним из самых любимых в линейке.",
      tk: "Nar tagamy näme üçin toplumyň iň söýgüli tagamlarynyň birine öwrüldi.",
      en: "Why the pomegranate flavour has become one of the line-up's favourites.",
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
      en: [
        "Pomegranate JASMÍN combines a deep ruby colour with the rich notes of ripe pomegranate. Its noble tartness is balanced by a soft sweetness, so the taste is bright but never cloying.",
        "Pomegranate is valued not only for its taste: it is rich in natural antioxidants. We use natural pomegranate juice so that every sip brings both pleasure and goodness.",
      ],
    },
  },
];
