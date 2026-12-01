import { describe, expect, it } from "vitest";
import { parseColorCollection, toggleColorCollectionId } from "./colorCollections";

describe("color collections", () => {
    it("parses and de-duplicates stored paint IDs", () => {
        expect(parseColorCollection('["paint-a","paint-b","paint-a"]')).toEqual([
            "paint-a",
            "paint-b",
        ]);
    });

    it("toggles paint membership", () => {
        expect(toggleColorCollectionId(["paint-a"], "paint-b")).toEqual([
            "paint-a",
            "paint-b",
        ]);
        expect(toggleColorCollectionId(["paint-a"], "paint-a")).toEqual([]);
    });

    it("rejects malformed saved state", () => {
        expect(() => parseColorCollection('{"not":"an array"}')).toThrow(
            "Saved paint data is invalid",
        );
    });
});
