import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProviderZoneInfo } from "../providers/DnsProvider.js";

vi.mock("../config/AppConfig.js", () => ({
    appConfig: { secretKey: "test-secret-key", settings: { activity_level_overrides: "" } },
    secretKeyPersisted: () => true,
}));
vi.mock("../core/Database.js", async () => {
    const { migratedMemoryDatabase } = await import("../testing/memoryDatabase.js");
    return { default: await migratedMemoryDatabase() };
});

/** The zones the token sees; every one of them holds no records. */
const token = vi.hoisted(() => ({ zones: [] as ProviderZoneInfo[] }));
vi.mock("../providers/clients.js", () => ({
    clientFor: () => ({
        zoned: true,
        listZones: async () => token.zones,
        listRecords: async () => [],
        close: async () => undefined,
    }),
}));

import db from "../core/Database.js";
import { ProviderInputSchema } from "@dpm/shared";
import { ProviderRepository } from "../repositories/ProviderRepository.js";
import { ProviderReadService } from "./ProviderReadService.js";
import { ProviderService } from "./ProviderService.js";

const ZONE = { id: "z1", name: "example.com" };

beforeEach(() => db.exec("DELETE FROM provider_zones; DELETE FROM providers; DELETE FROM activity;"));

async function cloudflare() {
    const { id } = ProviderService.create(ProviderInputSchema.parse({ type: "cloudflare", name: "Cloudflare", secret: "t" }), "admin");
    // Saving starts a reading of its own; the one asked for here waits for it.
    await ProviderReadService.read(id);
    return id;
}
const zones = (id: string) => ProviderRepository.findById(id)!.zones.map((z) => z.name);

describe("reading the zones", () => {
    it("takes no zones after some for a failed reading, and keeps the ones before", async () => {
        token.zones = [ZONE];
        const id = await cloudflare();
        token.zones = [];
        expect(await ProviderReadService.read(id)).toBe(false);
        expect(zones(id)).toEqual(["example.com"]);
        expect(ProviderRepository.findById(id)!.lastError).toMatch(/lists no zones any more/);

        token.zones = [ZONE];
        expect(await ProviderReadService.read(id)).toBe(true);
        expect(ProviderRepository.findById(id)!.lastError).toBeNull();
    });

    it("accepts a token that never saw a zone", async () => {
        token.zones = [];
        const id = await cloudflare();
        expect(ProviderRepository.findById(id)!.lastError).toBeNull();
    });
});
