import { useCallback, useEffect, useState } from "react";
import { parseColorCollection, toggleColorCollectionId } from "~/helpers/colorCollections";

const COLLECTION_EVENT = "forza-color-collection-change";

function eventMatchesKey(event: Event, key: string): boolean {
    return event instanceof CustomEvent && event.detail?.key === key;
}

export function useColorCollection(key: string, limit?: number) {
    const [ids, setIds] = useState<string[]>([]);
    const [error, setError] = useState("");

    const reload = useCallback(() => {
        try {
            setIds(parseColorCollection(window.localStorage.getItem(key)));
            setError("");
        } catch (error) {
            setError(error instanceof Error ? error.message : "Saved paint data could not be loaded.");
        }
    }, [key]);

    useEffect(() => {
        reload();

        const handleStorage = (event: StorageEvent) => {
            if (event.key === key) {
                reload();
            }
        };
        const handleLocalChange = (event: Event) => {
            if (eventMatchesKey(event, key)) {
                reload();
            }
        };

        window.addEventListener("storage", handleStorage);
        window.addEventListener(COLLECTION_EVENT, handleLocalChange);
        return () => {
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener(COLLECTION_EVENT, handleLocalChange);
        };
    }, [key, reload]);

    const save = useCallback((nextIds: string[]) => {
        try {
            window.localStorage.setItem(key, JSON.stringify(nextIds));
            setIds(nextIds);
            setError("");
            window.dispatchEvent(new CustomEvent(COLLECTION_EVENT, { detail: { key } }));
        } catch (error) {
            setError(error instanceof Error ? error.message : "Saved paints could not be updated.");
        }
    }, [key]);

    const toggle = useCallback((id: string) => {
        const nextIds = toggleColorCollectionId(ids, id, limit);
        if (nextIds === ids) {
            setError(limit ? `You can compare up to ${limit} paints at once.` : "Collection was not updated.");
            return;
        }
        save(nextIds);
    }, [ids, limit, save]);

    const clear = useCallback(() => save([]), [save]);

    return { ids, error, toggle, clear };
}
