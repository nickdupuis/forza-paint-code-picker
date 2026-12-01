import { describe, expect, it } from "vitest";
import { hsbToRgb } from "./hsbToRgb";

describe("hsbToRgb", () => {
    it("converts primary colors", () => {
        expect(hsbToRgb(0, 1, 1)).toEqual([255, 0, 0]);
        expect(hsbToRgb(1 / 3, 1, 1)).toEqual([0, 255, 0]);
        expect(hsbToRgb(2 / 3, 1, 1)).toEqual([0, 0, 255]);
    });

    it("wraps hue values at the ends of the color wheel", () => {
        expect(hsbToRgb(1, 0.82, 0.84)).toEqual(hsbToRgb(0, 0.82, 0.84));
        expect(hsbToRgb(-0.25, 1, 1)).toEqual([128, 0, 255]);
    });

    it("clamps saturation and brightness", () => {
        expect(hsbToRgb(0, 2, 1.5)).toEqual([255, 0, 0]);
        expect(hsbToRgb(0, -1, -0.5)).toEqual([0, 0, 0]);
    });
});
