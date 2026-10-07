/** Signed-in user shown in the admin header until real authentication exists. */
export const currentUser = {
  id: "usr_001",
  name: "Aýna Meredowa",
  email: "ayna.meredowa@mizemez.com",
  role: "admin",
  roleLabel: "Administrator",
} as const;

/** Credentials accepted by the mock login. Any other combination shows the error state. */
export const DEMO_CREDENTIALS = {
  email: "admin@mizemez.com",
  password: "Password123",
} as const;
