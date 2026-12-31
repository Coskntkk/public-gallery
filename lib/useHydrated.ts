import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** False while the server-rendered HTML is on screen, true once React runs in the browser. */
export function useHydrated(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => true,
        () => false
    );
}
