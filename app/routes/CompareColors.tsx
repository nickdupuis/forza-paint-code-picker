import type { MetaFunction } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import ColorInfo from "~/components/ColorInfo";
import ColorPreview from "~/components/ColorPreview";
import { COMPARE_STORAGE_KEY } from "~/components/PaintActions";
import { loadColors } from "~/helpers/loadColors";
import { useColorCollection } from "~/helpers/useColorCollection";
import type { CarColor } from "~/types/CarColor";

export const meta: MetaFunction = () => [
    { title: "Compare Forza Paint Colors" },
    { name: "description", content: "Compare saved Forza paint colors, slider values, and finishes side by side." },
    { name: "robots", content: "noindex, nofollow" },
];

export default function CompareColors() {
    const colors = useLoaderData<CarColor[]>();
    const comparison = useColorCollection(COMPARE_STORAGE_KEY, 4);
    const comparedColors = comparison.ids
        .map((id) => colors.find((color) => color.id === id))
        .filter((color): color is CarColor => color !== undefined);

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Compare paints</h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        Compare up to four paints side by side.
                    </p>
                </div>
                {comparedColors.length > 0 && (
                    <button
                        type="button"
                        onClick={comparison.clear}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:border-red-300 hover:text-red-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Clear comparison
                    </button>
                )}
            </header>

            {comparison.error && <p role="alert" className="text-sm text-amber-700 dark:text-amber-400">{comparison.error}</p>}

            {comparedColors.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center dark:border-gray-700 dark:bg-gray-900">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">No paints selected for comparison.</p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Open a paint and choose “Compare” to add it here.
                    </p>
                    <Link to="/colorDatabase" className="mt-4 inline-flex rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500">
                        Browse paint database
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {comparedColors.map((color) => (
                        <article key={color.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-900">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <Link to={`/colorDatabase/${color.id}`} className="font-bold text-gray-900 hover:text-fuchsia-600 dark:text-gray-100 dark:hover:text-fuchsia-400">
                                        {color.COLOUR_NAME}
                                    </Link>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{color.MAKE}</p>
                                </div>
                                <button
                                    type="button"
                                    aria-label={`Remove ${color.COLOUR_NAME} from comparison`}
                                    onClick={() => comparison.toggle(color.id)}
                                    className="rounded px-2 py-1 text-xs font-semibold text-gray-400 hover:text-red-600"
                                >
                                    Remove
                                </button>
                            </div>
                            <div className="mt-5 space-y-6">
                                <ColorInfo selectedColor={color} />
                                <ColorPreview selectedColor={color} />
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}

export const clientLoader = () => loadColors();
clientLoader.hydrate = true;
