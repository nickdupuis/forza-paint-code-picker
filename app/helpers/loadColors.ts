import type { CarColor } from "~/types/CarColor";

type SerializedColor = [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
];

interface SerializedColorDataset {
    version: number;
    colors: SerializedColor[];
}

let cachedColors: Promise<CarColor[]> | null = null;

function isSerializedColor(value: unknown): value is SerializedColor {
    return Array.isArray(value)
        && value.length === 12
        && value.every((field) => typeof field === "string");
}

export function deserializeColors(value: unknown): CarColor[] {
    if (
        typeof value !== "object"
        || value === null
        || !("version" in value)
        || value.version !== 1
        || !("colors" in value)
        || !Array.isArray(value.colors)
        || !value.colors.every(isSerializedColor)
    ) {
        throw new Error("The color dataset has an unsupported or invalid format.");
    }

    return (value as SerializedColorDataset).colors.map(([
        id,
        make,
        name,
        paintType,
        hue1,
        saturation1,
        brightness1,
        hue2,
        saturation2,
        brightness2,
        comments,
    ]) => ({
        id,
        MAKE: make,
        COLOUR_NAME: name,
        PAINT_TYPE: paintType,
        COLOR_1_HUE: hue1,
        COLOR_1_SATURATION: saturation1,
        COLOR_1_BRIGHTNESS: brightness1,
        COLOR_2_HUE: hue2,
        COLOR_2_SATURATION: saturation2,
        COLOR_2_BRIGHTNESS: brightness2,
        COMMENTS: comments,
    }));
}

export function loadColors(): Promise<CarColor[]> {
    if (!cachedColors) {
        cachedColors = fetch(`${import.meta.env.BASE_URL}colors.json`)
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Failed to load colors (${response.status}).`);
                }
                return response.json();
            })
            .then(deserializeColors)
            .catch((error: unknown) => {
                cachedColors = null;
                throw error;
            });
    }

    return cachedColors;
}
