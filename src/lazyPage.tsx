import { lazy, type ComponentType } from 'react';

/** A page loaded on demand. `preload` fetches it before hydration, so built HTML is taken over instead of redrawn. */
export function lazyPage(load: () => Promise<{ default: ComponentType }>) {
  let Ready: ComponentType | undefined;
  const Lazy = lazy(load);
  const Page = () => Ready ? <Ready /> : <Lazy />;
  return Object.assign(Page, { preload: () => load().then(module => { Ready = module.default; }) });
}
