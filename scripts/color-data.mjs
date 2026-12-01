import { createHash } from "crypto";

const COLUMN_COUNT = 11;

function parseCSV(content) {
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let index = 0; index < content.length; index += 1) {
        const character = content[index];

        if (character === '"') {
            if (inQuotes && content[index + 1] === '"') {
                field += '"';
                index += 1;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (character === "," && !inQuotes) {
            row.push(field.trim());
            field = "";
        } else if ((character === "\n" || character === "\r") && !inQuotes) {
            if (character === "\r" && content[index + 1] === "\n") {
                index += 1;
            }

            row.push(field.trim());
            if (row.some((value) => value.length > 0)) {
                rows.push(row);
            }
            row = [];
            field = "";
        } else {
            field += character;
        }
    }

    if (inQuotes) {
        throw new Error("The color CSV contains an unterminated quoted field.");
    }

    row.push(field.trim());
    if (row.some((value) => value.length > 0)) {
        rows.push(row);
    }

    return rows;
}

function slugify(value) {
    return value
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "color";
}

export function createColorId(columns) {
    const identity = columns.join("\u0000");
    const checksum = createHash("sha256").update(identity).digest("hex").slice(0, 10);
    return `${slugify(columns[0])}-${slugify(columns[1])}-${checksum}`;
}

export function createColorDataset(content) {
    const rows = parseCSV(content).slice(2);
    const duplicateCounts = new Map();
    const colors = rows.map((columns, index) => {
        if (columns.length !== COLUMN_COUNT) {
            throw new Error(
                `Color row ${index + 3} has ${columns.length} columns; expected ${COLUMN_COUNT}.`,
            );
        }

        if (!columns[0] || !columns[1]) {
            throw new Error(`Color row ${index + 3} is missing a manufacturer or color name.`);
        }

        const baseId = createColorId(columns);
        const duplicateNumber = (duplicateCounts.get(baseId) ?? 0) + 1;
        duplicateCounts.set(baseId, duplicateNumber);
        const id = duplicateNumber === 1 ? baseId : `${baseId}-${duplicateNumber}`;

        return [id, ...columns];
    });

    const ids = new Set(colors.map(([id]) => id));
    if (ids.size !== colors.length) {
        throw new Error("The generated color dataset contains duplicate IDs.");
    }

    return { version: 1, colors };
}
