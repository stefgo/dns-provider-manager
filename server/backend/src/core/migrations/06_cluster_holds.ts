import type { MigrationContext } from "./context.js";

/**
 * `cluster_baselines.held` says that a run holds the area back, because the primary lost too
 * much of what the baseline has: how many entries are gone and how many there were, as JSON.
 * NULL while the area is copied as usual. It lives with the baseline it was compared with and
 * goes with it.
 */
export const migration06 = {
    up: async ({ context: db }: MigrationContext) => {
        db.exec("ALTER TABLE cluster_baselines ADD COLUMN held TEXT");
    },
    down: async ({ context: db }: MigrationContext) => {
        db.exec("ALTER TABLE cluster_baselines DROP COLUMN held");
    },
};
