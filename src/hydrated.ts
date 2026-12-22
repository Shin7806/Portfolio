import { useSyncExternalStore } from 'react';
const never = () => () => {};
/**
 * False while React takes over the prerendered HTML, true from then on. Anything that depends on the visitor
 * (theme, saved layout, reduced motion) waits for it, so the first render matches the HTML that was built.
 */
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false);
