import { useEffect, useState } from "react";
import { useColorCollection } from "~/helpers/useColorCollection";
import type { CarColor } from "~/types/CarColor";

export const FAVORITES_STORAGE_KEY = "forza-favorite-colors";
export const COMPARE_STORAGE_KEY = "forza-compare-colors";
const COMPARE_LIMIT = 4;

interface PaintActionsProps {
    color: CarColor;
    compact?: boolean;
}

function formatPaint(color: CarColor): string {
    const lines = [
        `${color.MAKE} - ${color.COLOUR_NAME}`,
        `Paint type: ${color.PAINT_TYPE}`,
        `Color 1: H ${color.COLOR_1_HUE}, S ${color.COLOR_1_SATURATION}, B ${color.COLOR_1_BRIGHTNESS}`,
    ];

    if (color.COLOR_2_BRIGHTNESS) {
        lines.push(
            `Color 2: H ${color.COLOR_2_HUE}, S ${color.COLOR_2_SATURATION}, B ${color.COLOR_2_BRIGHTNESS}`,
        );
    }

    return lines.join("\n");
}

function getShareUrl(color: CarColor): string {
    const path = `${import.meta.env.BASE_URL}colorDatabase/${encodeURIComponent(color.id)}`;
    return new URL(path, window.location.origin).toString();
}

function getDataIssueUrl(color: CarColor): string {
    const params = new URLSearchParams({
        title: `Paint data correction: ${color.MAKE} - ${color.COLOUR_NAME}`,
        body: [
            `Paint: ${color.MAKE} - ${color.COLOUR_NAME}`,
            `Paint ID: ${color.id}`,
            "",
            "What should be corrected?",
            "",
            "Source or supporting evidence:",
            "",
            formatPaint(color),
        ].join("\n"),
    });

    return `https://github.com/nickdupuis/forza-paint-code-picker/issues/new?${params.toString()}`;
}

export default function PaintActions({ color, compact = false }: PaintActionsProps) {
    const favorites = useColorCollection(FAVORITES_STORAGE_KEY);
    const comparison = useColorCollection(COMPARE_STORAGE_KEY, COMPARE_LIMIT);
    const [status, setStatus] = useState<"idle" | "recipe" | "link" | "error">("idle");
    const isFavorite = favorites.ids.includes(color.id);
    const isComparing = comparison.ids.includes(color.id);

    useEffect(() => {
        if (status === "idle") {
            return;
        }

        const timeout = window.setTimeout(() => setStatus("idle"), 1800);
        return () => window.clearTimeout(timeout);
    }, [status]);

    const copy = async (value: string, success: "recipe" | "link") => {
        try {
            await navigator.clipboard.writeText(value);
            setStatus(success);
        } catch {
            setStatus("error");
        }
    };

    const buttonClass =
        "rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-fuchsia-300 dark:hover:border-fuchsia-700 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/40";

    return (
        <div className={compact ? "mt-4" : "mb-6"}>
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    aria-pressed={isFavorite}
                    onClick={() => favorites.toggle(color.id)}
                    className={`${buttonClass} ${isFavorite ? "border-fuchsia-300 text-fuchsia-700 dark:border-fuchsia-700 dark:text-fuchsia-300" : ""}`}
                >
                    {isFavorite ? "Saved" : "Save paint"}
                </button>
                <button
                    type="button"
                    aria-pressed={isComparing}
                    onClick={() => comparison.toggle(color.id)}
                    className={`${buttonClass} ${isComparing ? "border-fuchsia-300 text-fuchsia-700 dark:border-fuchsia-700 dark:text-fuchsia-300" : ""}`}
                >
                    {isComparing ? "In comparison" : "Compare"}
                </button>
                <button type="button" onClick={() => void copy(formatPaint(color), "recipe")} className={buttonClass}>
                    Copy sliders
                </button>
                <button type="button" onClick={() => void copy(getShareUrl(color), "link")} className={buttonClass}>
                    Copy paint link
                </button>
                <a
                    href={getDataIssueUrl(color)}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClass}
                >
                    Report data
                </a>
            </div>
            <div className="mt-2 min-h-4" aria-live="polite">
                {status === "recipe" && <p className="text-xs text-emerald-700 dark:text-emerald-400">Slider values copied.</p>}
                {status === "link" && <p className="text-xs text-emerald-700 dark:text-emerald-400">Paint link copied.</p>}
                {status === "error" && <p className="text-xs text-amber-700 dark:text-amber-400">Could not copy automatically.</p>}
                {favorites.error && <p className="text-xs text-amber-700 dark:text-amber-400">{favorites.error}</p>}
                {comparison.error && <p className="text-xs text-amber-700 dark:text-amber-400">{comparison.error}</p>}
            </div>
        </div>
    );
}
