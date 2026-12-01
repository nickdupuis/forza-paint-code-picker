import { oklabDistance, rgbToOklab } from "~/helpers/perceptualColor";

export type RgbColor = [number, number, number];

interface ColorBucket {
    red: number;
    green: number;
    blue: number;
    count: number;
}

export function findDominantColors(
    pixels: Uint8ClampedArray,
    limit = 6,
): RgbColor[] {
    const buckets = new Map<string, ColorBucket>();

    for (let index = 0; index < pixels.length; index += 4) {
        if (pixels[index + 3] < 128) {
            continue;
        }

        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        const key = `${Math.floor(red / 24)}-${Math.floor(green / 24)}-${Math.floor(blue / 24)}`;
        const bucket = buckets.get(key) ?? { red: 0, green: 0, blue: 0, count: 0 };

        bucket.red += red;
        bucket.green += green;
        bucket.blue += blue;
        bucket.count += 1;
        buckets.set(key, bucket);
    }

    const candidates = [...buckets.values()]
        .sort((first, second) => second.count - first.count)
        .map((bucket): RgbColor => [
            Math.round(bucket.red / bucket.count),
            Math.round(bucket.green / bucket.count),
            Math.round(bucket.blue / bucket.count),
        ]);
    const selected: RgbColor[] = [];

    for (const candidate of candidates) {
        const perceptualCandidate = rgbToOklab(...candidate);
        const isDistinct = selected.every(
            (color) => oklabDistance(perceptualCandidate, rgbToOklab(...color)) >= 0.08,
        );

        if (isDistinct) {
            selected.push(candidate);
        }
        if (selected.length === limit) {
            break;
        }
    }

    return selected;
}
