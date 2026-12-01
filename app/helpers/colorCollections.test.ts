import { describe, expect, it } from "vitest";
import { parseColorCollection, toggleColorCollectionId } from "./colorCollections";

describe("color collections", () => {
    it("parses and de-duplicates stored paint IDs", () => {
        expect(parseColorCollection('["paint-a","paint-b","paint-a"]')).toEqual([
            "paint-a",
            "paint-b",
        ]);
    });

    it("toggles paint membership and enforces a collection limit", () => {
        expect(toggleColorCollectionId(["paint-a"], "paint-b", 2)).toEqual([
            "paint-a",
            "paint-b",
        ]);
        expect(toggleColorCollectionId(["paint-a", "paint-b"], "paint-c", 2)).toEqual([
            "paint-a",
            "paint-b",
        ]);
        expect(toggleColorCollectionId(["paint-a"], "paint-a", 2)).toEqual([]);
    });

    it("rejects malformed saved state", () => {
        expect(() => parseColorCollection('{"not":"an array"}')).toThrow(
            "Saved paint data is invalid",
        );
    });
});
