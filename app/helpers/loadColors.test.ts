import { describe, expect, it } from "vitest";
import { deserializeColors } from "./loadColors";

describe("loadColors", () => {
    it("deserializes generated color tuples", () => {
        const [color] = deserializeColors({
            version: 1,
            colors: [[
                "make-paint-hash",
                "Make",
                "Paint",
                "Normal",
                "0.1 L",
                "0.2 R",
                "0.3 L",
                "",
                "",
                "",
                "Paint note",
                "",
            ]],
        });

        expect(color).toMatchObject({
            id: "make-paint-hash",
            MAKE: "Make",
            COLOUR_NAME: "Paint",
            COLOR_1_HUE: "0.1 L",
            COMMENTS: "Paint note",
        });
    });

    it("rejects unsupported datasets", () => {
        expect(() => deserializeColors({ version: 2, colors: [] })).toThrow(
            "unsupported or invalid",
        );
        expect(() => deserializeColors({ version: 1, colors: [[]] })).toThrow(
            "unsupported or invalid",
        );
    });
});
