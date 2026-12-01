import type { MetaFunction } from "@remix-run/node";
import type { ClientLoaderFunctionArgs } from "@remix-run/react";
import { useLoaderData } from "@remix-run/react";
import ColorInfo from "~/components/ColorInfo";
import PaintActions from "~/components/PaintActions";
import ColorPreview from "~/components/ColorPreview";
import { loadColors } from "~/helpers/loadColors";
import type { CarColor } from "~/types/CarColor";

function isCarColor(value: unknown): value is CarColor {
    return typeof value === "object"
        && value !== null
        && "id" in value
        && "MAKE" in value
        && "COLOUR_NAME" in value
        && "PAINT_TYPE" in value;
}

export const meta: MetaFunction<typeof clientLoader> = ({ data }) => {
    if (!isCarColor(data)) {
        return [
            { title: "Paint Not Found | Forza Paint Codes" },
            { name: "robots", content: "noindex" },
        ];
    }

    const title = `${data.COLOUR_NAME} ${data.MAKE} Paint Code | Forza`;
    const description = `${data.MAKE} ${data.COLOUR_NAME} Forza paint settings: ${data.PAINT_TYPE}, with exact HSB slider values for every color channel.`;

    return [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:url", content: `https://nickdupuis.github.io/forza-paint-code-picker/colorDatabase/${data.id}` },
    ];
};

export default function ColorId() {
    const selectedColor = useLoaderData<CarColor | null>();

    if (!selectedColor) {
        return (
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-900">
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Paint not found</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Choose another paint from the database.</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-1">{selectedColor.COLOUR_NAME}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">{selectedColor.MAKE}</p>
            <PaintActions color={selectedColor} />
            <div className="flex flex-col lg:flex-row gap-8">
                <ColorInfo selectedColor={selectedColor} />
                <ColorPreview selectedColor={selectedColor} />
            </div>
        </div>
    );
}

export async function clientLoader({ params }: ClientLoaderFunctionArgs) {
    const colors = await loadColors();
    return colors.find((color) => color.id === params.colorId) ?? null;
}

clientLoader.hydrate = true;
