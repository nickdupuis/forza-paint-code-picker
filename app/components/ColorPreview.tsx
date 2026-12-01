import type { CSSProperties } from "react";
import { hsbToRgb } from "~/helpers/hsbToRgb";
import type { CarColor } from "~/types/CarColor";

export interface ColorPreviewProps {
    selectedColor?: CarColor;
}

function getFinishOverlay(paintType: string): string {
    const normalizedType = paintType.toLowerCase();

    if (normalizedType.includes("matte")) {
        return "linear-gradient(145deg, rgba(255,255,255,.12), transparent 55%, rgba(0,0,0,.12))";
    }

    if (normalizedType.includes("flake") || normalizedType.includes("metal")) {
        return "radial-gradient(circle at 20% 20%, rgba(255,255,255,.8) 0 1px, transparent 1.5px), radial-gradient(circle at 70% 60%, rgba(255,255,255,.55) 0 1px, transparent 1.5px), linear-gradient(135deg, rgba(255,255,255,.55), transparent 38%, rgba(0,0,0,.28))";
    }

    if (normalizedType.includes("gloss") || normalizedType.includes("normal")) {
        return "linear-gradient(135deg, rgba(255,255,255,.5), transparent 42%, rgba(0,0,0,.2))";
    }

    return "linear-gradient(135deg, rgba(255,255,255,.3), transparent 45%, rgba(0,0,0,.18))";
}

function getPreviewColor(selectedColor: CarColor, colorNumber: 1 | 2): CSSProperties {
    const [red, green, blue] = hsbToRgb(
        Number.parseFloat(selectedColor[`COLOR_${colorNumber}_HUE`]),
        Number.parseFloat(selectedColor[`COLOR_${colorNumber}_SATURATION`]),
        Number.parseFloat(selectedColor[`COLOR_${colorNumber}_BRIGHTNESS`]),
    );

    return {
        backgroundColor: `rgb(${red}, ${green}, ${blue})`,
        backgroundImage: getFinishOverlay(selectedColor.PAINT_TYPE),
    };
}

const ColorPreview = ({ selectedColor }: ColorPreviewProps) => {
    if (!selectedColor) {
        return null;
    }

    return (
        <div className="flex flex-col items-center gap-3">
            <h3 className="text-sm font-bold text-fuchsia-600 dark:text-fuchsia-400 uppercase tracking-wide">Preview</h3>
            <p className="sr-only">Approximate {selectedColor.PAINT_TYPE} paint finish.</p>
            <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1.5">
                    <span className="text-xs text-gray-400">Color 1</span>
                    <div
                        role="img"
                        aria-label={`Approximate Color 1 ${selectedColor.PAINT_TYPE} preview`}
                        style={getPreviewColor(selectedColor, 1)}
                        className="w-24 h-24 rounded-xl border-2 border-gray-200 dark:border-gray-700 shadow-lg shadow-gray-200/50 dark:shadow-black/40"
                    />
                </div>
                {selectedColor.COLOR_2_BRIGHTNESS && (
                    <div className="flex flex-col items-center gap-1.5">
                        <span className="text-xs text-gray-400">Color 2</span>
                        <div
                            role="img"
                            aria-label={`Approximate Color 2 ${selectedColor.PAINT_TYPE} preview`}
                            style={getPreviewColor(selectedColor, 2)}
                            className="w-24 h-24 rounded-xl border-2 border-gray-200 dark:border-gray-700 shadow-lg shadow-gray-200/50 dark:shadow-black/40"
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default ColorPreview;
