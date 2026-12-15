import { describe, expect, it } from "vitest";
import { isRowToggleKey } from "./multiSelectKeys";

describe("isRowToggleKey", () => {
    it("ticks a row on Space", () => {
        expect(isRowToggleKey(" ")).toBe(true);
    });

    // Return belongs to the dialog around the list.
    it("leaves Return to the dialog", () => {
        expect(isRowToggleKey("Enter")).toBe(false);
    });
});
