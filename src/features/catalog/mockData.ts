import type { Localized } from "@/i18n/config";
import type { Flavor, FlavorCategory } from "@/features/catalog/types";

export const flavorCategoryLabels: Record<FlavorCategory, Localized> = {
  black_tea: { ru: "Чёрный чай", tk: "Gara çaý", en: "Black tea" },
  green_tea: { ru: "Зелёный чай", tk: "Gök çaý", en: "Green tea" },
  berry: { ru: "Ягодный", tk: "Ir-iýmişli", en: "Berry" },
  fruit: { ru: "Фруктовый", tk: "Miweli", en: "Fruit" },
};

export const mockFlavors: Flavor[] = [
  {
    slug: "gara-lemon",
    status: "published",
    name: "Sowuk Gara Çaý",
    subtitle: { ru: "Холодный чёрный чай с лимоном", tk: "Limonly sowuk gara çaý", en: "Iced black tea with lemon" },
    description: {
      ru: "Классический холодный чёрный чай с ярким цитрусовым акцентом. Глубокий, насыщенный вкус с освежающей лимонной нотой.",
      tk: "Aýdyň sitrus äheňli nusgawy sowuk gara çaý. Çuň we doýgun tagam serginlediji limon äheňi bilen utgaşýar.",
      en: "Classic iced black tea with a bright citrus accent. A deep, rich taste with a refreshing note of lemon.",
    },
    ingredients: {
      ru: "Чёрный чай, лимонный сок, сахар, вода",
      tk: "Gara çaý, limon şiresi, şeker, suw",
      en: "Black tea, lemon juice, sugar, water",
    },
    category: "black_tea",
    image: "/images/products/gara-lemon.jpg",
    accent: "#FDB813",
  },
  {
    slug: "forest-berries",
    status: "published",
    name: "Tokaý Miweleri",
    subtitle: { ru: "Холодный чай с лесными ягодами", tk: "Tokaý miweli sowuk çaý", en: "Iced tea with forest berries" },
    description: {
      ru: "Сочный микс черники, ежевики и малины. Насыщенный ягодный вкус с лёгкой кислинкой и естественной сладостью.",
      tk: "Çernikanyň, böwürsleniň we malinanyň şireli garyndysy. Ýeňil turşumtyk we tebigy süýjülikli doýgun ir-iýmiş tagamy.",
      en: "A juicy mix of blueberries, blackberries and raspberries. A rich berry taste with a light tartness and natural sweetness.",
    },
    ingredients: {
      ru: "Чёрный чай, сок лесных ягод, сахар, вода",
      tk: "Gara çaý, tokaý miweleriniň şiresi, şeker, suw",
      en: "Black tea, forest berry juice, sugar, water",
    },
    category: "berry",
    image: "/images/products/forest.jpg",
    accent: "#7B3FA0",
  },
  {
    slug: "green-mint",
    status: "published",
    name: "Sowuk Gök Çaý",
    subtitle: { ru: "Холодный зелёный чай с мятой", tk: "Narpyzly sowuk gök çaý", en: "Iced green tea with mint" },
    description: {
      ru: "Лёгкий тонизирующий зелёный чай с ароматом свежей мяты. Идеально утоляет жажду в жаркий день.",
      tk: "Täze narpyz ysly ýeňil we güýçlendiriji gök çaý. Yssy günde teşneligi gandyrmak üçin iň amatly saýlaw.",
      en: "A light, invigorating green tea with the aroma of fresh mint. The perfect thirst-quencher on a hot day.",
    },
    ingredients: { ru: "Зелёный чай, мята, сахар, вода", tk: "Gök çaý, narpyz, şeker, suw", en: "Green tea, mint, sugar, water" },
    category: "green_tea",
    image: "/images/products/green.jpg",
    accent: "#4CAF50",
  },
  {
    slug: "green-lemon",
    status: "published",
    name: "Gök Çaý Limon",
    subtitle: { ru: "Холодный зелёный чай с лимоном", tk: "Limonly sowuk gök çaý", en: "Iced green tea with lemon" },
    description: {
      ru: "Деликатный зелёный чай с цитрусовой свежестью. Мягкий вкус с ярким лимонным аккордом.",
      tk: "Sitrus serginligi bilen näzik gök çaý. Aýdyň limon äheňli ýumşak tagam.",
      en: "Delicate green tea with citrus freshness. A mellow taste with a bright lemon note.",
    },
    ingredients: {
      ru: "Зелёный чай, лимонный сок, сахар, вода",
      tk: "Gök çaý, limon şiresi, şeker, suw",
      en: "Green tea, lemon juice, sugar, water",
    },
    category: "green_tea",
    image: "/images/products/green-lemon.jpg",
    accent: "#9CCC65",
  },
  {
    slug: "pomegranate",
    status: "published",
    name: "Pomegranate Nar",
    subtitle: { ru: "Холодный чай с гранатом", tk: "Narly sowuk çaý", en: "Iced tea with pomegranate" },
    description: {
      ru: "Рубиновый чай с насыщенным вкусом спелого граната. Благородная терпкость и сладость в каждом глотке.",
      tk: "Bişen naryň doýgun tagamly ýakut reňkli çaý. Her owurtda asylly kekremsilik we süýjülik.",
      en: "A ruby-red tea with the rich taste of ripe pomegranate. Noble tartness and sweetness in every sip.",
    },
    ingredients: {
      ru: "Чёрный чай, гранатовый сок, сахар, вода",
      tk: "Gara çaý, nar şiresi, şeker, suw",
      en: "Black tea, pomegranate juice, sugar, water",
    },
    category: "fruit",
    image: "/images/products/pomegranate.jpg",
    accent: "#C0392B",
  },
  {
    slug: "gara-mint",
    status: "published",
    name: "Gara Çaý Mýata",
    subtitle: { ru: "Холодный чёрный чай с мятой", tk: "Narpyzly sowuk gara çaý", en: "Iced black tea with mint" },
    description: {
      ru: "Освежающий чёрный чай с прохладной мятой. Глубокий вкус с долгим мятным послевкусием.",
      tk: "Sergin narpyzly serginlediji gara çaý. Uzak dowam edýän narpyz täsirli çuň tagam.",
      en: "Refreshing black tea with cool mint. A deep taste with a long, minty finish.",
    },
    ingredients: { ru: "Чёрный чай, мята, сахар, вода", tk: "Gara çaý, narpyz, şeker, suw", en: "Black tea, mint, sugar, water" },
    category: "black_tea",
    image: "/images/products/gara-mint.jpg",
    accent: "#228B22",
  },
  {
    slug: "peach",
    status: "published",
    name: "Şetdaly",
    subtitle: { ru: "Холодный чай с персиком", tk: "Şetdaly sowuk çaý", en: "Iced tea with peach" },
    description: {
      ru: "Сладкий аромат спелого персика и бархатистый вкус. Мягкий фруктовый характер холодного чая.",
      tk: "Bişen şetdalynyň süýji ysy we mahmal ýaly ýumşak tagam. Sowuk çaýyň mylaýym miwe häsiýeti.",
      en: "The sweet aroma of ripe peach and a velvety taste. The gentle, fruity character of iced tea.",
    },
    ingredients: {
      ru: "Чёрный чай, персиковый сок, сахар, вода",
      tk: "Gara çaý, şetdaly şiresi, şeker, suw",
      en: "Black tea, peach juice, sugar, water",
    },
    category: "fruit",
    image: "/images/products/peach.jpg",
    accent: "#FF8C42",
  },
];
