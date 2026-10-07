import type { Localized } from "@/i18n/config";
import type { Flavor, FlavorCategory } from "@/features/catalog/types";

export const flavorCategoryLabels: Record<FlavorCategory, Localized> = {
  black_tea: { ru: "Чёрный чай", tk: "Gara çaý" },
  green_tea: { ru: "Зелёный чай", tk: "Gök çaý" },
  berry: { ru: "Ягодный", tk: "Ir-iýmişli" },
  fruit: { ru: "Фруктовый", tk: "Miweli" },
};

export const mockFlavors: Flavor[] = [
  {
    slug: "gara-lemon",
    status: "published",
    name: "Sowuk Gara Çaý",
    subtitle: { ru: "Холодный чёрный чай с лимоном", tk: "Limonly sowuk gara çaý" },
    description: {
      ru: "Классический холодный чёрный чай с ярким цитрусовым акцентом. Глубокий, насыщенный вкус с освежающей лимонной нотой.",
      tk: "Aýdyň sitrus äheňli nusgawy sowuk gara çaý. Çuň we doýgun tagam serginlediji limon äheňi bilen utgaşýar.",
    },
    ingredients: { ru: "Чёрный чай, лимонный сок, сахар, вода", tk: "Gara çaý, limon şiresi, şeker, suw" },
    category: "black_tea",
    image: "/images/products/gara-lemon.jpg",
    accent: "#FDB813",
  },
  {
    slug: "forest-berries",
    status: "published",
    name: "Tokaý Miweleri",
    subtitle: { ru: "Холодный чай с лесными ягодами", tk: "Tokaý miweli sowuk çaý" },
    description: {
      ru: "Сочный микс черники, ежевики и малины. Насыщенный ягодный вкус с лёгкой кислинкой и естественной сладостью.",
      tk: "Çernikanyň, böwürsleniň we malinanyň şireli garyndysy. Ýeňil turşumtyk we tebigy süýjülikli doýgun ir-iýmiş tagamy.",
    },
    ingredients: { ru: "Чёрный чай, сок лесных ягод, сахар, вода", tk: "Gara çaý, tokaý miweleriniň şiresi, şeker, suw" },
    category: "berry",
    image: "/images/products/forest.jpg",
    accent: "#7B3FA0",
  },
  {
    slug: "green-mint",
    status: "published",
    name: "Sowuk Gök Çaý",
    subtitle: { ru: "Холодный зелёный чай с мятой", tk: "Narpyzly sowuk gök çaý" },
    description: {
      ru: "Лёгкий тонизирующий зелёный чай с ароматом свежей мяты. Идеально утоляет жажду в жаркий день.",
      tk: "Täze narpyz ysly ýeňil we güýçlendiriji gök çaý. Yssy günde teşneligi gandyrmak üçin iň amatly saýlaw.",
    },
    ingredients: { ru: "Зелёный чай, мята, сахар, вода", tk: "Gök çaý, narpyz, şeker, suw" },
    category: "green_tea",
    image: "/images/products/green.jpg",
    accent: "#4CAF50",
  },
  {
    slug: "green-lemon",
    status: "published",
    name: "Gök Çaý Limon",
    subtitle: { ru: "Холодный зелёный чай с лимоном", tk: "Limonly sowuk gök çaý" },
    description: {
      ru: "Деликатный зелёный чай с цитрусовой свежестью. Мягкий вкус с ярким лимонным аккордом.",
      tk: "Sitrus serginligi bilen näzik gök çaý. Aýdyň limon äheňli ýumşak tagam.",
    },
    ingredients: { ru: "Зелёный чай, лимонный сок, сахар, вода", tk: "Gök çaý, limon şiresi, şeker, suw" },
    category: "green_tea",
    image: "/images/products/green-lemon.jpg",
    accent: "#9CCC65",
  },
  {
    slug: "pomegranate",
    status: "published",
    name: "Pomegranate Nar",
    subtitle: { ru: "Холодный чай с гранатом", tk: "Narly sowuk çaý" },
    description: {
      ru: "Рубиновый чай с насыщенным вкусом спелого граната. Благородная терпкость и сладость в каждом глотке.",
      tk: "Bişen naryň doýgun tagamly ýakut reňkli çaý. Her owurtda asylly kekremsilik we süýjülik.",
    },
    ingredients: { ru: "Чёрный чай, гранатовый сок, сахар, вода", tk: "Gara çaý, nar şiresi, şeker, suw" },
    category: "fruit",
    image: "/images/products/pomegranate.jpg",
    accent: "#C0392B",
  },
  {
    slug: "gara-mint",
    status: "published",
    name: "Gara Çaý Mýata",
    subtitle: { ru: "Холодный чёрный чай с мятой", tk: "Narpyzly sowuk gara çaý" },
    description: {
      ru: "Освежающий чёрный чай с прохладной мятой. Глубокий вкус с долгим мятным послевкусием.",
      tk: "Sergin narpyzly serginlediji gara çaý. Uzak dowam edýän narpyz täsirli çuň tagam.",
    },
    ingredients: { ru: "Чёрный чай, мята, сахар, вода", tk: "Gara çaý, narpyz, şeker, suw" },
    category: "black_tea",
    image: "/images/products/gara-mint.jpg",
    accent: "#228B22",
  },
  {
    slug: "peach",
    status: "published",
    name: "Şetdaly",
    subtitle: { ru: "Холодный чай с персиком", tk: "Şetdaly sowuk çaý" },
    description: {
      ru: "Сладкий аромат спелого персика и бархатистый вкус. Мягкий фруктовый характер холодного чая.",
      tk: "Bişen şetdalynyň süýji ysy we mahmal ýaly ýumşak tagam. Sowuk çaýyň mylaýym miwe häsiýeti.",
    },
    ingredients: { ru: "Чёрный чай, персиковый сок, сахар, вода", tk: "Gara çaý, şetdaly şiresi, şeker, suw" },
    category: "fruit",
    image: "/images/products/peach.jpg",
    accent: "#FF8C42",
  },
];
