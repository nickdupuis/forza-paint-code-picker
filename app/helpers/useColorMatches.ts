import { useEffect, useRef, useState } from "react";
import type { ColorMatch, PhotoColorMatches } from "~/helpers/colorMatching";
import type { CarColor } from "~/types/CarColor";

type WorkerResponse =
    | { type: "initialized" }
    | { type: "closest"; requestId: number; matches: ColorMatch[] }
    | { type: "photo"; requestId: number; matches: PhotoColorMatches };

interface MatchRequest {
    kind: "closest" | "photo";
    target: [number, number, number] | null;
    limit: number;
    brightnessTolerance?: number;
}

export function useColorMatches(
    colors: CarColor[],
    request: MatchRequest,
) {
    const workerRef = useRef<Worker | null>(null);
    const requestIdRef = useRef(0);
    const [closestMatches, setClosestMatches] = useState<ColorMatch[]>([]);
    const [photoMatches, setPhotoMatches] = useState<PhotoColorMatches>({
        primary: [],
        secondary: [],
    });
    const [isMatching, setIsMatching] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const worker = new Worker(new URL("../workers/colorMatcher.worker.ts", import.meta.url), {
            type: "module",
        });
        workerRef.current = worker;

        worker.addEventListener("message", (event: MessageEvent<WorkerResponse>) => {
            const response = event.data;
            if (response.type === "initialized") {
                return;
            }
            if (response.requestId !== requestIdRef.current) {
                return;
            }

            setIsMatching(false);
            if (response.type === "closest") {
                setClosestMatches(response.matches);
            } else {
                setPhotoMatches(response.matches);
            }
        });
        worker.addEventListener("error", () => {
            setIsMatching(false);
            setError("Color matching could not be completed. Refresh the page and try again.");
        });
        worker.postMessage({ type: "initialize", colors });

        return () => {
            worker.terminate();
            workerRef.current = null;
        };
    }, [colors]);

    useEffect(() => {
        const worker = workerRef.current;
        if (!worker || !request.target) {
            setClosestMatches([]);
            setPhotoMatches({ primary: [], secondary: [] });
            setIsMatching(false);
            return;
        }

        const requestId = requestIdRef.current + 1;
        requestIdRef.current = requestId;
        setIsMatching(true);
        setError("");
        worker.postMessage({
            type: request.kind,
            requestId,
            target: request.target,
            limit: request.limit,
            ...(request.kind === "photo"
                ? { brightnessTolerance: request.brightnessTolerance ?? PHOTO_DEFAULT_TOLERANCE }
                : {}),
        });
    }, [
        colors,
        request.brightnessTolerance,
        request.kind,
        request.limit,
        request.target,
    ]);

    return { closestMatches, photoMatches, isMatching, error };
}

const PHOTO_DEFAULT_TOLERANCE = 0.25;
