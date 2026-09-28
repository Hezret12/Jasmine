import { createRandom } from "@/lib/mock";
import type { User, UserRole, UserStatus } from "@/features/users/types";

const FIRST_NAMES = [
  "Olivia", "Liam", "Priya", "Marcus", "Sofia", "Daniel", "Amara", "Noah", "Hannah", "Kenji",
  "Isabella", "Ethan", "Zara", "Lucas", "Maya", "Omar", "Chloe", "Mateo", "Aisha", "Jonas",
  "Elena", "Ravi", "Grace", "Felix",
];

const LAST_NAMES = [
  "Bennett", "Carter", "Raman", "Chen", "Alvarez", "Kim", "Okafor", "Fischer", "Novak", "Tanaka",
  "Rossi", "Walsh", "Haddad", "Silva", "Patel", "Nguyen", "Laurent", "Morales", "Khan", "Berg",
];

const LOCATIONS = [
  "San Francisco, US", "New York, US", "Austin, US", "London, UK", "Berlin, DE", "Toronto, CA",
  "Amsterdam, NL", "Sydney, AU", "Singapore, SG", "Lisbon, PT",
];

const ROLE_WEIGHTS: UserRole[] = ["admin", "manager", "manager", "staff", "staff", "staff", "customer", "customer", "customer", "customer"];
const STATUS_WEIGHTS: UserStatus[] = ["active", "active", "active", "active", "active", "invited", "suspended", "inactive"];

function generateUsers(count: number): User[] {
  const random = createRandom(42);

  return Array.from({ length: count }, (_, index) => {
    const firstName = FIRST_NAMES[index % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(index * 7) % LAST_NAMES.length];
    const role = index === 0 ? "admin" : random.pick(ROLE_WEIGHTS);
    const status = index === 0 ? "active" : random.pick(STATUS_WEIGHTS);
    const createdDay = random.int(1, 28);
    const createdMonth = random.int(1, 9);
    const isCustomer = role === "customer";
    const ordersCount = isCustomer ? random.int(1, 42) : 0;

    return {
      id: `usr_${String(index + 1).padStart(3, "0")}`,
      firstName,
      lastName,
      email: `${firstName}.${lastName}${index > 23 ? index : ""}@${isCustomer ? "mail.example.com" : "jasmine.example.com"}`.toLowerCase(),
      phone: `+1 (${random.int(200, 989)}) 555-${String(random.int(1000, 9999))}`,
      role,
      status,
      location: random.pick(LOCATIONS),
      ordersCount,
      totalSpent: ordersCount * random.int(40, 260),
      createdAt: `2026-${String(createdMonth).padStart(2, "0")}-${String(createdDay).padStart(2, "0")}T${String(random.int(8, 18)).padStart(2, "0")}:${String(random.int(0, 59)).padStart(2, "0")}:00Z`,
      lastActiveAt:
        status === "invited" ? null : `2026-09-${String(random.int(10, 28)).padStart(2, "0")}T${String(random.int(7, 21)).padStart(2, "0")}:15:00Z`,
    };
  });
}

export const mockUsers: User[] = generateUsers(48);

export const mockUserActivity = [
  { id: "act_1", title: "Signed in from Chrome on macOS", date: "2026-09-28T08:12:00Z" },
  { id: "act_2", title: "Updated product “Linen Lounge Set”", date: "2026-09-27T15:40:00Z" },
  { id: "act_3", title: "Marked order #ORD-10466 as shipped", date: "2026-09-27T11:05:00Z" },
  { id: "act_4", title: "Changed account password", date: "2026-09-22T09:30:00Z" },
  { id: "act_5", title: "Accepted team invitation", date: "2026-09-02T14:18:00Z" },
];
