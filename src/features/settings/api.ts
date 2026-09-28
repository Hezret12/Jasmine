/**
 * Settings API — MOCK implementation. Later: PATCH /workspace, PATCH /me, PATCH /me/notifications, POST /me/password.
 */
import { simulateLatency } from "@/lib/mock";

export const settingsApi = {
  async save<T>(section: string, values: T): Promise<T> {
    await simulateLatency(800);
    void section;
    return values;
  },
};
