/// <reference lib="webworker" />

import { findClosestMatches, findClosestPhotoMatches } from "~/helpers/colorMatching";
import type { CarColor } from "~/types/CarColor";

type WorkerRequest =
    | { type: "initialize"; colors: CarColor[] }
    | { type: "closest"; requestId: number; target: [number, number, number]; limit: number }
    | {
        type: "photo";
        requestId: number;
        target: [number, number, number];
        limit: number;
        brightnessTolerance: number;
    };

let colors: CarColor[] = [];

self.addEventListener("message", (event: MessageEvent<WorkerRequest>) => {
    const request = event.data;

    if (request.type === "initialize") {
        colors = request.colors;
        self.postMessage({ type: "initialized" });
        return;
    }

    if (request.type === "closest") {
        self.postMessage({
            type: "closest",
            requestId: request.requestId,
            matches: findClosestMatches(colors, request.target, request.limit),
        });
        return;
    }

    self.postMessage({
        type: "photo",
        requestId: request.requestId,
        matches: findClosestPhotoMatches(
            colors,
            request.target,
            request.limit,
            request.brightnessTolerance,
        ),
    });
});
