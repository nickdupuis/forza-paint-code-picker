import { describe, expect, it } from "vitest";
import { hsbToOklab, oklabDistance, rgbToOklab } from "./perceptualColor";

describe("perceptual color", () => {
    it("maps black and white to the extremes of Oklab lightness", () => {
        expect(rgbToOklab(0, 0, 0)[0]).toBeCloseTo(0);
        expect(rgbToOklab(255, 255, 255)[0]).toBeCloseTo(1);
    });

    it("finds perceptually nearby colors closer than distant colors", () => {
        const target = hsbToOklab([0, 1, 1]);
        const nearby = hsbToOklab([0.01, 1, 1]);
        const distant = hsbToOklab([0.5, 1, 1]);

        expect(oklabDistance(target, nearby)).toBeLessThan(oklabDistance(target, distant));
    });
});
