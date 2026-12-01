import { describe, expect, it } from "vitest";
import { hueDistance, normalizeHueValue, similarityScore } from "./colorMatching";

describe("color matching", () => {
    it("treats opposite edges of the hue wheel as adjacent", () => {
        expect(hueDistance(0.99, 0.01)).toBeCloseTo(0.02);
        expect(hueDistance(1, 0)).toBe(0);
    });

    it("normalizes hue values into the zero-to-one range", () => {
        expect(normalizeHueValue(1)).toBe(0);
        expect(normalizeHueValue(-0.2)).toBeCloseTo(0.8);
    });

    it("gives identical colors a perfect score", () => {
        expect(similarityScore([0.25, 0.75, 0.5], [0.25, 0.75, 0.5])).toBe(100);
    });
});
