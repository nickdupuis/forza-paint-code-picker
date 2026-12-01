import { describe, expect, it } from "vitest";
import { createColorHarmony } from "./colorHarmony";

describe("color harmony", () => {
    it("preserves the base saturation and brightness", () => {
        const harmony = createColorHarmony([0.1, 0.7, 0.8]);

        expect(harmony).toHaveLength(6);
        expect(harmony.every((entry) => entry.hsb[1] === 0.7 && entry.hsb[2] === 0.8)).toBe(true);
    });

    it("wraps harmony hues around the color wheel", () => {
        const harmony = createColorHarmony([0.98, 0.5, 0.5]);

        expect(harmony.find((entry) => entry.label === "Analogous +30 deg")?.hsb[0]).toBeCloseTo(
            0.063333333,
        );
        expect(harmony.every((entry) => entry.hsb[0] >= 0 && entry.hsb[0] < 1)).toBe(true);
    });
});
