export function parseColorCollection(value: string | null): string[] {
    if (!value) {
        return [];
    }

    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed) || !parsed.every((id) => typeof id === "string")) {
        throw new Error("Saved paint data is invalid.");
    }

    return [...new Set(parsed)];
}

export function toggleColorCollectionId(ids: string[], id: string, limit?: number): string[] {
    if (ids.includes(id)) {
        return ids.filter((existingId) => existingId !== id);
    }

    if (limit !== undefined && ids.length >= limit) {
        return ids;
    }

    return [...ids, id];
}
