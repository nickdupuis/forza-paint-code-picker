import type { ColorMatch } from "~/helpers/colorMatching";

interface ColorMatchListProps {
    matches: ColorMatch[];
    selectedId: string;
    onSelect: (id: string) => void;
    emptyMessage?: string;
}

export default function ColorMatchList({
    matches,
    selectedId,
    onSelect,
    emptyMessage = "No matching paints found.",
}: ColorMatchListProps) {
    if (matches.length === 0) {
        return <p className="text-sm text-gray-500 dark:text-gray-400">{emptyMessage}</p>;
    }

    return (
        <ul className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {matches.map((match) => {
                const isSelected = match.color.id === selectedId;

                return (
                    <li key={match.color.id}>
                        <button
                            type="button"
                            onClick={() => onSelect(match.color.id)}
                            aria-pressed={isSelected}
                            className={`w-full text-left rounded-lg border px-3 py-2 transition ${
                                isSelected
                                    ? "border-fuchsia-300 bg-fuchsia-50 dark:border-fuchsia-700 dark:bg-fuchsia-950/50"
                                    : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-fuchsia-200 dark:hover:border-fuchsia-700 hover:bg-fuchsia-50/40 dark:hover:bg-fuchsia-950/30"
                            }`}
                        >
                            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{match.color.COLOUR_NAME}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{match.color.MAKE}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Match {match.score}%</p>
                        </button>
                    </li>
                );
            })}
        </ul>
    );
}
