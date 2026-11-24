"use client";

/** Better Auth in the browser: sign in, sign up, sign out and the current session. */
import { createAuthClient } from "better-auth/react";
import { adminClient, usernameClient } from "better-auth/client/plugins";

import { ac, roles } from "@/server/auth/permissions";

export const authClient = createAuthClient({
  plugins: [usernameClient(), adminClient({ ac, roles })],
});
