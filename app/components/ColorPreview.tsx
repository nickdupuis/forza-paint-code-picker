import { hsbToRgb } from "~/helpers/hsbToRgb";
import { CarColor } from "~/types/CarColor";

export interface ColorPreviewProps {
    selectedColor?: CarColor;
}

function getPreviewColor(selectedColor: CarColor, colorNumber: 1 | 2) {
    const [red, green, blue] = hsbToRgb(
        Number.parseFloat(selectedColor[`COLOR_${colorNumber}_HUE`]),
        Number.parseFloat(selectedColor[`COLOR_${colorNumber}_SATURATION`]),
        Number.parseFloat(selectedColor[`COLOR_${colorNumber}_BRIGHTNESS`]),
    );

    return { backgroundColor: `rgb(${red}, ${green}, ${blue})` };
}

const ColorPreview = ({ selectedColor }: ColorPreviewProps) => {
    if (!selectedColor) {
        return null;
    }

    return (
        <div className="flex flex-col items-center gap-3">
            <h3 className="text-sm font-bold text-fuchsia-600 dark:text-fuchsia-400 uppercase tracking-wide">Preview</h3>
            <div className="flex gap-4">
                <div className="flex flex-col items-center gap-1.5">
                    <span className="text-xs text-gray-400">Color 1</span>
                    <div
                        style={getPreviewColor(selectedColor, 1)}
                        className="w-24 h-24 rounded-xl border-2 border-gray-200 dark:border-gray-700 shadow-lg shadow-gray-200/50 dark:shadow-black/40"
                    />
                </div>
                {selectedColor.COLOR_2_BRIGHTNESS && (
                    <div className="flex flex-col items-center gap-1.5">
                        <span className="text-xs text-gray-400">Color 2</span>
                        <div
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
