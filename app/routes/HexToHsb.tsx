import type { MetaFunction } from "@remix-run/node";
import { useEffect, useMemo, useState } from "react";
import { useLoaderData } from "@remix-run/react";
import ColorDisplay from "~/components/ColorDisplay";
import ColorInfo from "~/components/ColorInfo";
import ColorMatchList from "~/components/ColorMatchList";
import ColorPreview from "~/components/ColorPreview";
import PaintActions from "~/components/PaintActions";
import { hexToHsb } from "~/helpers/hexToHSB";
import { loadColors } from "~/helpers/loadColors";
import { useColorMatches } from "~/helpers/useColorMatches";
import { CarColor } from "~/types/CarColor";

const HEX_MATCH_LIMIT = 8;

function normalizeHex(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) {
        return null;
    }

    const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
    return /^#([0-9A-Fa-f]{3}){1,2}$/.test(withHash) ? withHash : null;
}

export const meta: MetaFunction = () => {
    return [
        { title: "Hex to HSB Converter for Forza Horizon | Paint Code Tool" },
        { name: "description", content: "Convert any hex color code to Forza Horizon HSB slider values. Paste a hex code and get the exact hue, saturation, and brightness values for the in-game paint editor." },
    ];
};

export default function HexToHsb() {
    const colors = useLoaderData<CarColor[]>();
    const [hex, setHex] = useState("");
    const [selectedMatchId, setSelectedMatchId] = useState<string>("");

    const normalizedHex = useMemo(() => normalizeHex(hex), [hex]);

    const color = useMemo(() => {
        if (!normalizedHex) {
            return undefined;
        }

        const convertedHex = hexToHsb(normalizedHex);

        return {
            id: "",
            MAKE: "",
            COLOUR_NAME: "",
            PAINT_TYPE: "",
            COLOR_1_HUE: convertedHex[0].toFixed(2),
            COLOR_1_SATURATION: convertedHex[1].toFixed(2),
            COLOR_1_BRIGHTNESS: convertedHex[2].toFixed(2),
            COLOR_2_BRIGHTNESS: "",
            COLOR_2_SATURATION: "",
            COLOR_2_HUE: "",
            COMMENTS: "",
        } as CarColor;
    }, [normalizedHex]);

    const matchTarget = useMemo(
        () => normalizedHex ? hexToHsb(normalizedHex) : null,
        [normalizedHex],
    );
    const { closestMatches: bestMatches, isMatching, error: matchError } = useColorMatches(
        colors,
        { kind: "closest", target: matchTarget, limit: HEX_MATCH_LIMIT },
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

    const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setHex(e.target.value);
    };

    return (
        <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-72 flex-shrink-0">
                <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Input Hex Code</span>
                    <input
                        value={hex}
                        onChange={handleHexChange}
                        placeholder="#FF5500"
                        className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent font-mono"
                    />
                </label>
                {!normalizedHex && hex.trim().length > 0 && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-2">Enter a valid hex color such as #FF5500.</p>
                )}
                {color && (
                    <div className="mt-6">
                        <ColorDisplay colorNumber={1} selectedColor={color} />
                    </div>
                )}

                <div className="mt-6">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-2">Closest Paint-Code Matches</h3>
                    {isMatching && <p role="status" className="mb-2 text-xs text-gray-500">Finding the closest paints...</p>}
                    {matchError && <p role="alert" className="mb-2 text-xs text-amber-700 dark:text-amber-400">{matchError}</p>}
                    {!normalizedHex ? (
                        <p className="text-sm text-gray-500 dark:text-gray-400">Enter a valid hex to see matches.</p>
                    ) : (
                        <ColorMatchList
                            matches={bestMatches}
                            selectedId={selectedMatchId}
                            onSelect={setSelectedMatchId}
                        />
                    )}
                </div>
            </div>
            <aside className="flex-1">
                <div className="space-y-6">
                    <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6">
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-4">Hex Preview</h2>
                        <ColorPreview selectedColor={color} />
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
        </div>
    );
}

export const clientLoader = async () => {
    return loadColors();
};

clientLoader.hydrate = true;