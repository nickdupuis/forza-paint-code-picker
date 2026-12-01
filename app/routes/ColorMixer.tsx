import type { MetaFunction } from "@remix-run/node";
import { useEffect, useMemo, useState } from "react";
import { useLoaderData } from "@remix-run/react";
import ColorInfo from "~/components/ColorInfo";
import ColorMatchList from "~/components/ColorMatchList";
import ColorPreview from "~/components/ColorPreview";
import PaintActions from "~/components/PaintActions";
import { hsbToRgb } from "~/helpers/hsbToRgb";
import { rgbToHex } from "~/helpers/rgbToHex";
import { loadColors } from "~/helpers/loadColors";
import { createColorHarmony } from "~/helpers/colorHarmony";
import { useColorMatches } from "~/helpers/useColorMatches";
import { CarColor } from "~/types/CarColor";

const MATCH_LIMIT = 8;

const SLIDER_MODES = ["hue", "saturation", "brightness"] as const;
type SliderMode = (typeof SLIDER_MODES)[number];

const SLIDER_LABELS: Record<SliderMode, string> = {
    hue: "Hue",
    saturation: "Saturation",
    brightness: "Brightness",
};

export const meta: MetaFunction = () => {
    return [
        { title: "Forza Color Mixer | Build a Color with HSB Sliders" },
        {
            name: "description",
            content:
                "Drag the hue, saturation, and brightness sliders to mix any Forza Horizon paint color. Get the matching hex code and the closest paint-code matches instantly.",
        },
    ];
};

export default function ColorMixer() {
    const colors = useLoaderData<CarColor[]>();
    const [hsb, setHsb] = useState({ hue: 0, saturation: 0.5, brightness: 0.5 });
    const [selectedMatchId, setSelectedMatchId] = useState<string>("");
    const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">("idle");

    const [r, g, b] = useMemo(
        () => hsbToRgb(hsb.hue, hsb.saturation, hsb.brightness),
        [hsb.hue, hsb.saturation, hsb.brightness],
    );

    const hex = useMemo(() => rgbToHex(r, g, b), [r, g, b]);
    const harmony = useMemo(
        () => createColorHarmony([hsb.hue, hsb.saturation, hsb.brightness]),
        [hsb.hue, hsb.saturation, hsb.brightness],
    );

    const mixedColor = useMemo(
        () =>
            ({
                id: "",
                MAKE: "",
                COLOUR_NAME: "",
                PAINT_TYPE: "",
                COLOR_1_HUE: hsb.hue.toFixed(2),
                COLOR_1_SATURATION: hsb.saturation.toFixed(2),
                COLOR_1_BRIGHTNESS: hsb.brightness.toFixed(2),
                COLOR_2_BRIGHTNESS: "",
                COLOR_2_SATURATION: "",
                COLOR_2_HUE: "",
                COMMENTS: "",
            }) as CarColor,
        [hsb.hue, hsb.saturation, hsb.brightness],
    );

    const matchTarget = useMemo<[number, number, number]>(
        () => [hsb.hue, hsb.saturation, hsb.brightness],
        [hsb.hue, hsb.saturation, hsb.brightness],
    );
    const { closestMatches: bestMatches, isMatching, error: matchError } = useColorMatches(
        colors,
        { kind: "closest", target: matchTarget, limit: MATCH_LIMIT },
    );

    useEffect(() => {
        if (!bestMatches.length) {
            setSelectedMatchId("");
            return;
        }

        const stillVisible = bestMatches.some((match) => match.color.id === selectedMatchId);
        if (!stillVisible) {
            setSelectedMatchId(bestMatches[0].color.id);
        }
    }, [bestMatches, selectedMatchId]);

    const selectedMatch = useMemo(
        () => bestMatches.find((match) => match.color.id === selectedMatchId)?.color ?? null,
        [bestMatches, selectedMatchId],
    );

    const getSliderBackground = (mode: SliderMode): string => {
        switch (mode) {
            case "hue":
                return "linear-gradient(to right, red, orange, yellow, green, cyan, blue, indigo, red)";
            case "saturation":
                return `linear-gradient(to right, white, rgb(${r}, ${g}, ${b}))`;
            case "brightness":
                return `linear-gradient(to right, black, rgb(${r}, ${g}, ${b}))`;
        }
    };

    const handleSliderChange = (mode: SliderMode) => (event: React.ChangeEvent<HTMLInputElement>) => {
        const next = Number.parseFloat(event.target.value) / 100;
        setHsb((current) => ({ ...current, [mode]: next }));
    };

    const handleCopyHex = async () => {
        try {
            await navigator.clipboard.writeText(hex);
            setCopyStatus("copied");
        } catch {
            setCopyStatus("error");
        }
    };

    useEffect(() => {
        if (copyStatus === "idle") {
            return;
        }

        const timeout = window.setTimeout(() => setCopyStatus("idle"), 1800);
        return () => window.clearTimeout(timeout);
    }, [copyStatus]);

    return (
        <div className="flex flex-col lg:flex-row gap-8">
            <div className="order-1 lg:hidden">
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Color Mixer</h1>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                    Drag the sliders to build a color and get its hex code plus the closest paint-code matches.
                </p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 order-2 lg:hidden">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">Mixed Color</h2>
                <ColorPreview selectedColor={mixedColor} />
            </div>

            <aside className="flex-1 order-4 lg:order-2">
                <div className="space-y-6">
                    <div className="hidden lg:block bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6">
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">Mixed Color</h2>
                        <ColorPreview selectedColor={mixedColor} />
                    </div>

                    <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6">
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">Best Match Details</h2>
                        {selectedMatch ? (
                            <>
                                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">{selectedMatch.COLOUR_NAME}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{selectedMatch.MAKE}</p>
                                <PaintActions color={selectedMatch} compact />
                                <div className="flex flex-col xl:flex-row gap-8">
                                    <ColorInfo selectedColor={selectedMatch} />
                                    <ColorPreview selectedColor={selectedMatch} />
                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-gray-500 dark:text-gray-400">Choose a match to see full details and preview.</p>
                        )}
                    </div>
                </div>
            </aside>

            <div className="lg:w-80 flex-shrink-0 space-y-6 order-3 lg:order-1">
                <div className="hidden lg:block">
                    <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Color Mixer</h1>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        Drag the sliders to build a color and get its hex code plus the closest paint-code matches.
                    </p>
                </div>

                <div className="space-y-3">
                    {SLIDER_MODES.map((mode) => (
                        <div key={mode} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                            <div className="flex justify-between items-center mb-1.5">
                                <span className="uppercase font-semibold text-xs tracking-wider text-gray-400">
                                    {SLIDER_LABELS[mode]}
                                </span>
                                <span className="font-mono text-xs text-fuchsia-600 dark:text-fuchsia-400">{hsb[mode].toFixed(2)}</span>
                            </div>
                            <input
                                className="color-slider appearance-none w-full h-3 rounded-full border border-gray-300"
                                style={{ backgroundImage: getSliderBackground(mode) }}
                                type="range"
                                min="0"
                                max="100"
                                value={`${hsb[mode] * 100}`}
                                onChange={handleSliderChange(mode)}
                            />
                        </div>
                    ))}
                </div>

                <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Hex Code</span>
                    <div className="flex items-center gap-2">
                        <input
                            value={hex}
                            readOnly
                            className="flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-gray-100 font-mono focus:outline-none"
                        />
                        <button
                            type="button"
                            onClick={handleCopyHex}
                            className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-200 hover:border-fuchsia-300 dark:hover:border-fuchsia-700 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/40"
                        >
                            Copy
                        </button>
                    </div>
                    {copyStatus === "copied" && <span className="text-xs text-emerald-700 dark:text-emerald-400">Hex copied.</span>}
                    {copyStatus === "error" && (
                        <span className="text-xs text-amber-700 dark:text-amber-400">Could not copy automatically.</span>
                    )}
                </label>

                <section>
                    <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                        Harmony suggestions
                    </h2>
                    <div className="grid grid-cols-2 gap-2">
                        {harmony.map((entry) => {
                            const [red, green, blue] = hsbToRgb(...entry.hsb);
                            return (
                                <button
                                    key={entry.label}
                                    type="button"
                                    onClick={() => setHsb({
                                        hue: entry.hsb[0],
                                        saturation: entry.hsb[1],
                                        brightness: entry.hsb[2],
                                    })}
                                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-2 text-left text-xs text-gray-700 hover:border-fuchsia-300 hover:bg-fuchsia-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:border-fuchsia-700 dark:hover:bg-fuchsia-950/40"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="h-7 w-7 shrink-0 rounded-md border border-gray-200 dark:border-gray-700"
                                        style={{ backgroundColor: `rgb(${red}, ${green}, ${blue})` }}
                                    />
                                    <span className="min-w-0">
                                        <span className="block truncate font-semibold">{entry.label}</span>
                                        <span className="font-mono text-[10px] text-gray-500 dark:text-gray-400">
                                            {entry.hsb[0].toFixed(2)} / {entry.hsb[1].toFixed(2)} / {entry.hsb[2].toFixed(2)}
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                <div className="hidden lg:block">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                        Closest Paint-Code Matches
                    </h3>
                    {isMatching && <p role="status" className="mb-2 text-xs text-gray-500">Finding the closest paints...</p>}
                    {matchError && <p role="alert" className="mb-2 text-xs text-amber-700 dark:text-amber-400">{matchError}</p>}
                    <ColorMatchList
                        matches={bestMatches}
                        selectedId={selectedMatchId}
                        onSelect={setSelectedMatchId}
                    />
                </div>
            </div>

            <div className="order-5 lg:hidden">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">
                    Closest Paint-Code Matches
                </h3>
                {isMatching && <p role="status" className="mb-2 text-xs text-gray-500">Finding the closest paints...</p>}
                {matchError && <p role="alert" className="mb-2 text-xs text-amber-700 dark:text-amber-400">{matchError}</p>}
                <ColorMatchList
                    matches={bestMatches}
                    selectedId={selectedMatchId}
                    onSelect={setSelectedMatchId}
                />
            </div>
        </div>
    );
}

export const clientLoader = async () => {
    return loadColors();
};

clientLoader.hydrate = true;
