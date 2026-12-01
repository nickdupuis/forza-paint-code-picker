import { hsbToRgb } from "~/helpers/hsbToRgb";

export type OklabColor = [number, number, number];

function linearizeSrgb(channel: number): number {
    const normalized = channel / 255;
    return normalized <= 0.04045
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
}

export function rgbToOklab(red: number, green: number, blue: number): OklabColor {
    const r = linearizeSrgb(red);
    const g = linearizeSrgb(green);
    const b = linearizeSrgb(blue);

    const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
    const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
    const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

    const lRoot = Math.cbrt(l);
    const mRoot = Math.cbrt(m);
    const sRoot = Math.cbrt(s);

    return [
        0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot,
        1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot,
        0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot,
    ];
}

export function hsbToOklab(color: [number, number, number]): OklabColor {
    return rgbToOklab(...hsbToRgb(...color));
}

export function oklabDistance(first: OklabColor, second: OklabColor): number {
    return Math.hypot(
        first[0] - second[0],
        first[1] - second[1],
        first[2] - second[2],
    );
}
