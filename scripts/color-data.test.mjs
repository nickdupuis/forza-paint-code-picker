import { describe, expect, it } from "vitest";
import { createColorDataset, createColorId } from "./color-data.mjs";

const HEADER = "Header\nFields\n";

describe("color data generation", () => {
    it("creates stable IDs without depending on row position", () => {
        const first = ["Make", "First Paint", "Normal", "0.1 L", "0.2 R", "0.3 L", "", "", "", "", ""];
        const second = ["Make", "Second Paint", "Normal", "0.4 L", "0.5 R", "0.6 L", "", "", "", "", ""];

        const firstDataset = createColorDataset(`${HEADER}${first.join(",")}\n${second.join(",")}\n`);
        const secondDataset = createColorDataset(`${HEADER}${second.join(",")}\n${first.join(",")}\n`);

        expect(firstDataset.colors.map(([id]) => id).sort()).toEqual(
            secondDataset.colors.map(([id]) => id).sort(),
        );
        expect(createColorId(first)).toBe(firstDataset.colors[0][0]);
    });

    it("preserves commas and escaped quotes in comments", () => {
        const row = [
            "Make",
            "Paint",
            "Normal",
            "0.1 L",
            "0.2 R",
            "0.3 L",
            "",
            "",
            "",
            'Code "ABC", revision 2',
            "",
        ];
        const csv = row.map((value) => `"${value.replaceAll('"', '""')}"`).join(",");

        expect(createColorDataset(`${HEADER}${csv}\n`).colors[0][10]).toBe(row[9]);
    });

    it("rejects malformed rows", () => {
        expect(() => createColorDataset(`${HEADER}Make,Paint\n`)).toThrow(
            "has 2 columns; expected 11",
        );
    });

    it("disambiguates exact duplicate records deterministically", () => {
        const row = ["Make", "Paint", "Normal", "0.1 L", "0.2 R", "0.3 L", "", "", "", "", ""];
        const dataset = createColorDataset(`${HEADER}${row.join(",")}\n${row.join(",")}\n`);

        expect(dataset.colors[0][0]).not.toBe(dataset.colors[1][0]);
        expect(dataset.colors[1][0]).toMatch(/-2$/);
    });
});
