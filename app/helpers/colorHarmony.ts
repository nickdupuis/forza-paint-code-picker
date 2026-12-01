export interface HarmonyColor {
    label: string;
    hsb: [number, number, number];
}

function wrapHue(hue: number): number {
    const wrapped = hue % 1;
    return wrapped < 0 ? wrapped + 1 : wrapped;
}

export function createColorHarmony(
    base: [number, number, number],
): HarmonyColor[] {
    const [hue, saturation, brightness] = base;

    return [
        { label: "Base", hsb: [wrapHue(hue), saturation, brightness] },
        { label: "Analogous -30 deg", hsb: [wrapHue(hue - 1 / 12), saturation, brightness] },
        { label: "Analogous +30 deg", hsb: [wrapHue(hue + 1 / 12), saturation, brightness] },
        { label: "Complementary", hsb: [wrapHue(hue + 0.5), saturation, brightness] },
        { label: "Triadic A", hsb: [wrapHue(hue + 1 / 3), saturation, brightness] },
        { label: "Triadic B", hsb: [wrapHue(hue + 2 / 3), saturation, brightness] },
    ];
}
