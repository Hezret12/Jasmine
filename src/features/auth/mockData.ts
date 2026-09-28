/** Signed-in user shown in the admin header until real authentication exists. */
export const currentUser = {
  id: "usr_001",
  name: "Olivia Bennett",
  email: "olivia@jasmine.example.com",
  role: "admin",
  roleLabel: "Administrator",
} as const;

/** Credentials accepted by the mock login. Any other combination shows the error state. */
export const DEMO_CREDENTIALS = {
  email: "admin@jasmine.dev",
  password: "Password123",
} as const;
