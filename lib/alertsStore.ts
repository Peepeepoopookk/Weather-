/**
 * Tiny browser-only pub/sub store so TopNav can show a live alert count
 * without needing a full React context tree. The AlertsPage writes to it;
 * TopNav reads from it.
 */

type Listener = (count: number) => void;
const listeners = new Set<Listener>();
let _count = 0;

export const alertsStore = {
    getCount: () => _count,
    setCount: (n: number) => {
        _count = n;
        listeners.forEach(l => l(n));
    },
    subscribe: (l: Listener) => {
        listeners.add(l);
        return () => { listeners.delete(l); };
    },
};
