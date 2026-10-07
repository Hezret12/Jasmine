import { createRandom } from "@/lib/mock";
import type { User, UserRole, UserStatus } from "@/features/users/types";

const FIRST_NAMES = [
  "Aýna", "Merdan", "Jeren", "Döwlet", "Ogulgerek", "Serdar", "Maýsa", "Batyr", "Gülşat", "Arslan",
  "Leýli", "Kerim", "Bahar", "Rahman", "Selbi", "Yhlas", "Gözel", "Nazar", "Mähri", "Eziz",
  "Aýgül", "Begenç", "Sona", "Myrat",
];

const LAST_NAMES = [
  "Meredow", "Annaýew", "Garaýew", "Orazow", "Hojaýew", "Nuryýew", "Ataýew", "Berdiýew", "Durdyýew", "Ilýasow",
  "Jumaýew", "Kakabaýew", "Mämmedow", "Nazarow", "Öwezow", "Rejepow", "Saparow", "Taganow", "Welmyradow", "Ýazow",
];

const LOCATIONS = [
  "Ashgabat, TM", "Ashgabat, TM", "Änew, TM", "Balkanabat, TM", "Türkmenbaşy, TM", "Daşoguz, TM",
  "Türkmenabat, TM", "Mary, TM", "Tejen, TM", "Baýramaly, TM",
];

const ROLE_WEIGHTS: UserRole[] = ["admin", "manager", "manager", "staff", "staff", "staff", "customer", "customer", "customer", "customer"];
const STATUS_WEIGHTS: UserStatus[] = ["active", "active", "active", "active", "active", "invited", "suspended", "inactive"];

/** ASCII version of a Turkmen name for use in e-mail addresses. */
function toAscii(value: string) {
  const map: Record<string, string> = { ý: "y", ä: "a", ö: "o", ü: "u", ş: "s", ç: "c", ň: "n", ž: "z" };
  return value.toLowerCase().replace(/[ýäöüşçňž]/g, (char) => map[char]);
}

function generateUsers(count: number): User[] {
  const random = createRandom(42);

  return Array.from({ length: count }, (_, index) => {
    const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
    const baseLastName = LAST_NAMES[(index * 7) % LAST_NAMES.length];
    // Turkmen surnames take a feminine "-a" ending.
    const isFeminine = index % 2 === 0;
    const lastName = isFeminine ? `${baseLastName}a` : baseLastName;
    const role = index === 0 ? "admin" : random.pick(ROLE_WEIGHTS);
    const status = index === 0 ? "active" : random.pick(STATUS_WEIGHTS);
    const createdDay = random.int(1, 28);
    const createdMonth = random.int(1, 9);
    // "Customers" are the buyers at distributors and retail partners.
    const isCustomer = role === "customer";
    const ordersCount = isCustomer ? random.int(1, 42) : 0;

    return {
      id: `usr_${String(index + 1).padStart(3, "0")}`,
      firstName,
      lastName,
      email: `${toAscii(firstName)}.${toAscii(lastName)}${index > 23 ? index : ""}@${isCustomer ? "partner.example.tm" : "mizemez.com"}`,
      phone: `+993 (${random.pick([61, 62, 63, 64, 65])}) ${random.int(10, 99)}-${random.int(10, 99)}-${random.int(10, 99)}`,
      role,
      status,
      location: random.pick(LOCATIONS),
      ordersCount,
      totalSpent: ordersCount * random.int(900, 5200),
      createdAt: `2026-${String(createdMonth).padStart(2, "0")}-${String(createdDay).padStart(2, "0")}T${String(random.int(8, 18)).padStart(2, "0")}:${String(random.int(0, 59)).padStart(2, "0")}:00Z`,
      lastActiveAt:
        status === "invited" ? null : `2026-09-${String(random.int(10, 28)).padStart(2, "0")}T${String(random.int(7, 21)).padStart(2, "0")}:15:00Z`,
    };
  });
}

export const mockUsers: User[] = generateUsers(48);

export const mockUserActivity = [
  { id: "act_1", title: "Signed in from Chrome on Windows", date: "2026-09-28T08:12:00Z" },
  { id: "act_2", title: "Updated product “Şetdaly · 500 ml”", date: "2026-09-27T15:40:00Z" },
  { id: "act_3", title: "Marked order #ORD-10466 as shipped", date: "2026-09-27T11:05:00Z" },
  { id: "act_4", title: "Changed account password", date: "2026-09-22T09:30:00Z" },
  { id: "act_5", title: "Accepted team invitation", date: "2026-09-02T14:18:00Z" },
];
