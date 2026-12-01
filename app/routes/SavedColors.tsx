import type { MetaFunction } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { COMPARE_STORAGE_KEY, FAVORITES_STORAGE_KEY } from "~/components/PaintActions";
import ColorPreview from "~/components/ColorPreview";
import { loadColors } from "~/helpers/loadColors";
import { useColorCollection } from "~/helpers/useColorCollection";
import type { CarColor } from "~/types/CarColor";

export const meta: MetaFunction = () => [
    { title: "Saved Forza Paints | Paint Code Picker" },
    { name: "description", content: "View and manage your locally saved Forza paint colors." },
    { name: "robots", content: "noindex, nofollow" },
];

export default function SavedColors() {
    const colors = useLoaderData<CarColor[]>();
    const favorites = useColorCollection(FAVORITES_STORAGE_KEY);
    const comparison = useColorCollection(COMPARE_STORAGE_KEY, 4);
    const savedColors = favorites.ids
        .map((id) => colors.find((color) => color.id === id))
        .filter((color): color is CarColor => color !== undefined);

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Saved paints</h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        Your paint library is stored on this device.
                    </p>
                </div>
                {savedColors.length > 0 && (
                    <button
                        type="button"
                        onClick={favorites.clear}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:border-red-300 hover:text-red-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                    >
                        Clear saved paints
                    </button>
                )}
            </header>

            {favorites.error && <p role="alert" className="text-sm text-amber-700 dark:text-amber-400">{favorites.error}</p>}
            {comparison.error && <p role="alert" className="text-sm text-amber-700 dark:text-amber-400">{comparison.error}</p>}

            {savedColors.length === 0 ? (
                <div className="rounded-2xl border border-gray-200 bg-gray-50 p-8 text-center dark:border-gray-700 dark:bg-gray-900">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">No saved paints yet.</p>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Open any paint and choose “Save paint” to build your library.
                    </p>
                    <Link to="/colorDatabase" className="mt-4 inline-flex rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white hover:bg-fuchsia-500">
                        Browse paint database
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {savedColors.map((color) => (
                        <article key={color.id} className="rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-700 dark:bg-gray-900">
                            <Link to={`/colorDatabase/${color.id}`} className="hover:text-fuchsia-600 dark:hover:text-fuchsia-400">
                                <h2 className="font-bold text-gray-900 dark:text-gray-100">{color.COLOUR_NAME}</h2>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{color.MAKE}</p>
                            </Link>
                            <div className="mt-4 flex items-end justify-between gap-3">
                                <ColorPreview selectedColor={color} />
                                <div className="flex flex-col gap-2">
                                    <button
                                        type="button"
                                        onClick={() => comparison.toggle(color.id)}
                                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:border-fuchsia-300 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                                    >
                                        {comparison.ids.includes(color.id) ? "In comparison" : "Compare"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => favorites.toggle(color.id)}
                                        className="rounded-lg px-3 py-2 text-xs font-semibold text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400"
                                    >
                                        Remove
                                    </button>
                                </div>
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
