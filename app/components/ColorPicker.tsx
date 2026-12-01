import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CarColor } from "~/types/CarColor";

export interface ColorPickerProps {
    colors: CarColor[];
    handleColorChange: (color: CarColor) => void;
    initialColor?: CarColor;
}

interface SearchableSelectProps {
    label: string;
    options: string[];
    value: string;
    placeholder: string;
    onChange: (value: string) => void;
}

function SearchableSelect({ label, options, value, placeholder, onChange }: SearchableSelectProps) {
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    const listboxId = useId();

    const filtered = search
        ? options.filter((option) => option.toLowerCase().includes(search.toLowerCase()))
        : options;

    const selectOption = (option: string) => {
        onChange(option);
        setIsOpen(false);
        setSearch("");
        setActiveIndex(0);
    };

    useEffect(() => {
        const handleClick = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    return (
        <div ref={ref} className="relative flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</span>
            <input
                type="text"
                role="combobox"
                aria-expanded={isOpen}
                aria-controls={listboxId}
                aria-activedescendant={isOpen && filtered[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
                className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-fuchsia-400 focus:border-transparent"
                placeholder={placeholder}
                value={isOpen ? search : value}
                onChange={(event) => {
                    setSearch(event.target.value);
                    setIsOpen(true);
                    setActiveIndex(0);
                }}
                onFocus={() => {
                    setIsOpen(true);
                    setSearch("");
                }}
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        setIsOpen(false);
                    } else if (event.key === "ArrowDown") {
                        event.preventDefault();
                        setIsOpen(true);
                        if (filtered.length > 0) {
                            setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
                        }
                    } else if (event.key === "ArrowUp") {
                        event.preventDefault();
                        setIsOpen(true);
                        setActiveIndex((index) => Math.max(index - 1, 0));
                    } else if (event.key === "Enter" && isOpen && filtered[activeIndex]) {
                        event.preventDefault();
                        selectOption(filtered[activeIndex]);
                    }
                }}
            />
            {isOpen && (
                <ul
                    id={listboxId}
                    role="listbox"
                    className="absolute top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-20"
                >
                    {filtered.length === 0 && (
                        <li className="px-3 py-2 text-sm text-gray-400">No results</li>
                    )}
                    {filtered.map((option, index) => (
                        <li key={`${option}-${index}`} role="presentation">
                            <button
                                id={`${listboxId}-${index}`}
                                type="button"
                                role="option"
                                aria-selected={option === value}
                                onMouseEnter={() => setActiveIndex(index)}
                                className={`w-full px-3 py-2 text-left text-sm hover:bg-fuchsia-50 hover:text-fuchsia-600 dark:hover:bg-fuchsia-950/50 dark:hover:text-fuchsia-300 ${index === activeIndex || option === value ? "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950/50 dark:text-fuchsia-300" : "text-gray-900 dark:text-gray-100"}`}
                                onClick={() => selectOption(option)}
                            >
                                {option}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

const ColorPicker = ({ colors, handleColorChange, initialColor }: ColorPickerProps) => {
    const [selectedManufacturer, setSelectedManufacturer] = useState(initialColor?.MAKE || "");
    const [selectedColorName, setSelectedColorName] = useState(initialColor?.COLOUR_NAME || "");

    const manufacturers = useMemo(
        () => [...new Set(colors.map((color) => color.MAKE))].filter(Boolean).sort(),
        [colors],
    );
    const colorNameOptions = useMemo(
        () => colors.filter((color) => color.MAKE === selectedManufacturer),
        [colors, selectedManufacturer],
    );

    const selectManufacturer = (manufacturer: string) => {
        setSelectedManufacturer(manufacturer);
        const firstColor = colors.find((color) => color.MAKE === manufacturer);
        if (firstColor) {
            setSelectedColorName(firstColor.COLOUR_NAME);
            handleColorChange(firstColor);
        }
    };

    const selectColorName = (colorName: string) => {
        setSelectedColorName(colorName);
        const color = colorNameOptions.find((option) => option.COLOUR_NAME === colorName);
        if (color) {
            handleColorChange(color);
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <SearchableSelect
                label="Manufacturer"
                options={manufacturers}
                value={selectedManufacturer}
                placeholder="Search manufacturers..."
                onChange={selectManufacturer}
            />
            <SearchableSelect
                label="Color"
                options={colorNameOptions.map((color) => color.COLOUR_NAME)}
                value={selectedColorName}
                placeholder="Search colors..."
                onChange={selectColorName}
            />
        </div>
    );
};

export default ColorPicker;
