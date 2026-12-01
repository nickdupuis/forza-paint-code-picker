import { describe, expect, it } from "vitest";
import { findDominantColors } from "./dominantColors";

describe("dominant colors", () => {
    it("orders colors by frequency and ignores transparent pixels", () => {
        const pixels = new Uint8ClampedArray([
            255, 0, 0, 255,
            255, 0, 0, 255,
            255, 0, 0, 255,
            0, 0, 255, 255,
            0, 255, 0, 0,
        ]);

        expect(findDominantColors(pixels)).toEqual([
            [255, 0, 0],
            [0, 0, 255],
        ]);
    });

    it("removes nearly identical quantization buckets", () => {
        const pixels = new Uint8ClampedArray([
            100, 0, 0, 255,
            101, 0, 0, 255,
            0, 0, 200, 255,
        ]);

        expect(findDominantColors(pixels, 6)).toHaveLength(2);
    });
});
